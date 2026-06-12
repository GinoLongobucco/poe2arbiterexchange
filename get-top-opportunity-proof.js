import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'poe2_arbitrage.db');
const db = new sqlite3.Database(dbPath);

const dbAll = promisify(db.all.bind(db));
const dbGet = promisify(db.get.bind(db));

async function getProof() {
  const top = await dbGet('SELECT * FROM arbitrage_opportunities ORDER BY final_score DESC LIMIT 1');
  if (!top) {
    console.log('No opportunities found in DB.');
    process.exit(0);
  }

  console.log('================ TOP OPPORTUNITY ===============');
  console.log(`Cycle Path: ${top.cycle_path}`);
  console.log(`Net Profit: ${top.net_profit_divine} Divine`);
  console.log(`Ending Capital: ${top.ending_capital} Divine`);
  console.log(`Gold Cost: ${top.required_gold}`);
  console.log(`Executable Vol: ${top.executable_volume}`);
  console.log(`Score: ${top.final_score}`);
  console.log('================================================\n');

  const pathNodes = top.cycle_path.split(' -> ');

  for (let i = 0; i < pathNodes.length - 1; i++) {
    const from = pathNodes[i];
    const to = pathNodes[i + 1];
    const listings = await dbAll(
      `SELECT * FROM raw_listings 
       WHERE exchange_currency = ? AND item_currency = ?`,
      [from, to]
    );

    console.log(`Leg ${i + 1}: ${from} -> ${to} (Found ${listings.length} listings)`);
    
    // Calculate unit prices
    const processed = listings.map(l => ({
      id: l.id,
      account: l.account_name,
      character: l.character_name,
      unitPrice: l.exchange_amount / l.item_amount,
      stock: l.stock,
      exchange_amount: l.exchange_amount,
      item_amount: l.item_amount,
      whisper: l.whisper
    })).sort((a, b) => a.unitPrice - b.unitPrice);

    processed.forEach((p, idx) => {
      console.log(`  [Listing ${idx + 1}] ID: ${p.id} | Account: ${p.account} | UnitPrice: ${p.unitPrice.toFixed(6)} | Stock: ${p.stock}`);
      console.log(`      Offer: paying ${p.exchange_amount} ${from} to receive ${p.item_amount} ${to}`);
      console.log(`      Whisper: "${p.whisper}"`);
    });
    console.log();
  }
  process.exit(0);
}

getProof();
