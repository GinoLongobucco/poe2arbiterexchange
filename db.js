import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'poe2_arbitrage.db');

const sqlite = sqlite3.verbose();
const db = new sqlite.Database(dbPath);

const dbRun = promisify(db.run.bind(db));
const dbAll = promisify(db.all.bind(db));
const dbGet = promisify(db.get.bind(db));

export async function initializeDatabase() {
  console.log('Initializing SQLite Database for Redesigned Specification...');
  
  // Drop old tables to migrate schema cleanly
  await dbRun(`DROP TABLE IF EXISTS raw_listings`);
  await dbRun(`DROP TABLE IF EXISTS normalized_listings`);
  await dbRun(`DROP TABLE IF EXISTS arbitrage_opportunities`);

  // Create tables for raw listings in GGG-style structures
  await dbRun(`
    CREATE TABLE IF NOT EXISTS raw_listings (
      id TEXT PRIMARY KEY,
      account_name TEXT,
      character_name TEXT,
      whisper TEXT,
      exchange_currency TEXT,
      exchange_amount INTEGER,
      item_currency TEXT,
      item_amount INTEGER,
      stock INTEGER,
      timestamp INTEGER,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS currency_rates (
      currency_name TEXT PRIMARY KEY,
      value_in_divine REAL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS arbitrage_opportunities (
      cycle_path TEXT PRIMARY KEY,
      starting_capital REAL,
      ending_capital REAL,
      net_profit_divine REAL,
      roi REAL,
      required_gold INTEGER,
      executable_volume INTEGER,
      market_impact REAL,
      book_stability REAL,
      opportunity_decay REAL,
      execution_risk REAL,
      final_score REAL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`CREATE INDEX IF NOT EXISTS idx_raw_exchange ON raw_listings(exchange_currency)`);
  await dbRun(`CREATE INDEX IF NOT EXISTS idx_raw_item ON raw_listings(item_currency)`);

  // Initial rates seed
  const defaultRates = [
    { name: 'divine', value: 1.0 },
    { name: 'exalted', value: 0.08 },
    { name: 'chaos', value: 0.0067 }
  ];

  for (const rate of defaultRates) {
    await dbRun(
      `INSERT INTO currency_rates (currency_name, value_in_divine) 
       VALUES (?, ?) 
       ON CONFLICT(currency_name) DO UPDATE SET 
         value_in_divine = excluded.value_in_divine,
         updated_at = CURRENT_TIMESTAMP`,
      [rate.name, rate.value]
    );
  }

  console.log('Database initialized successfully.');
}

export async function saveRawListings(listings) {
  // Clear old listings
  await dbRun('DELETE FROM raw_listings');
  
  const stmt = db.prepare(`
    INSERT INTO raw_listings (id, account_name, character_name, whisper, exchange_currency, exchange_amount, item_currency, item_amount, stock, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const runStmt = promisify(stmt.run.bind(stmt));
  
  for (const listing of listings) {
    const info = listing.listing;
    const offer = info.offers[0];
    await runStmt([
      listing.id,
      info.account.name,
      info.account.lastCharacterName,
      info.whisper,
      offer.exchange.currency,
      offer.exchange.amount,
      offer.item.currency,
      offer.item.amount,
      offer.item.stock,
      listing.timestamp || Date.now()
    ]);
  }
  
  await promisify(stmt.finalize.bind(stmt))();
}

export async function getRawListings() {
  return await dbAll('SELECT * FROM raw_listings');
}

export async function saveArbitrageOpportunities(opportunities) {
  await dbRun('DELETE FROM arbitrage_opportunities');
  
  const stmt = db.prepare(`
    INSERT INTO arbitrage_opportunities (
      cycle_path, starting_capital, ending_capital, net_profit_divine, roi, 
      required_gold, executable_volume, market_impact, book_stability, 
      opportunity_decay, execution_risk, final_score
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const runStmt = promisify(stmt.run.bind(stmt));
  
  for (const opp of opportunities) {
    await runStmt([
      opp.cycle_path,
      opp.starting_capital,
      opp.ending_capital,
      opp.net_profit_divine,
      opp.roi,
      opp.required_gold,
      opp.executable_volume,
      opp.market_impact,
      opp.book_stability,
      opp.opportunity_decay,
      opp.execution_risk,
      opp.final_score
    ]);
  }
  
  await promisify(stmt.finalize.bind(stmt))();
}

export async function getCurrencyRates() {
  return await dbAll('SELECT * FROM currency_rates');
}

export async function updateCurrencyRate(name, value) {
  await dbRun(
    `INSERT INTO currency_rates (currency_name, value_in_divine) 
     VALUES (?, ?) 
     ON CONFLICT(currency_name) DO UPDATE SET 
       value_in_divine = excluded.value_in_divine,
       updated_at = CURRENT_TIMESTAMP`,
    [name, value]
  );
}

export async function getArbitrageOpportunities() {
  return await dbAll('SELECT * FROM arbitrage_opportunities ORDER BY final_score DESC');
}

export async function getDashboardStats() {
  const opportunityCount = await dbGet('SELECT COUNT(*) as count FROM arbitrage_opportunities');
  const maxProfit = await dbGet('SELECT MAX(net_profit_divine) as max_profit FROM arbitrage_opportunities');
  const rates = await dbAll('SELECT * FROM currency_rates');
  
  return {
    opportunityCount: opportunityCount.count,
    maxProfit: maxProfit.max_profit || 0,
    rates: rates.reduce((acc, curr) => {
      acc[curr.currency_name] = curr.value_in_divine;
      return acc;
    }, {})
  };
}

export { dbRun, dbAll, dbGet };
