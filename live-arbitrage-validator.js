// Live PoE2 Currency Exchange Arbitrage Validator
import fs from 'fs';

const LEAGUE = 'Standard'; 
const URL = `https://www.pathofexile.com/api/trade2/exchange/${LEAGUE}`;

const COMMODITIES = [
  'fertile-catalyst', 'flesh-catalyst', 'neural-catalyst', 'carapace-catalyst',
  'xophs-catalyst', 'tuls-catalyst', 'eshs-catalyst', 'chayulas-catalyst',
  'reaver-catalyst', 'sibilant-catalyst', 'skittering-catalyst', 'adaptive-catalyst',
  'necrotic-catalyst', 'omen-of-refreshment', 'omen-of-resurgence', 'omen-of-amelioration',
  'omen-of-whittling', 'omen-of-sinistral-erasure', 'omen-of-dextral-erasure', 'omen-of-corruption',
  'omen-of-greater-exaltation', 'omen-of-sinistral-exaltation', 'omen-of-dextral-exaltation',
  'omen-of-gambling', 'omen-of-bartering', 'omen-of-chance', 'simulacrum-splinter',
  'simulacrum', 'liquid-envy', 'liquid-despair', 'liquid-paranoia', 'liquid-disgust'
];

async function apiRequest(payload) {
  // Delay to strictly respect GGG rate limits (5 requests per 15s)
  // Set to 4.5 seconds to be 100% safe against burst rate limit blockers
  await new Promise(resolve => setTimeout(resolve, 4500));
  
  const response = await fetch(URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'PoE2ArbitrageScanner/1.0 (contact: validator@arbitrage.local)'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`GGG API Error: ${response.status} ${response.statusText}`);
  }
  return await response.json();
}

async function fetchBuyPrices() {
  const results = {};
  const chunkSize = 8;
  for (let i = 0; i < COMMODITIES.length; i += chunkSize) {
    const chunk = COMMODITIES.slice(i, i + chunkSize);
    console.log(`  - Fetching buy chunk ${Math.floor(i / chunkSize) + 1}/${Math.ceil(COMMODITIES.length / chunkSize)} (${chunk.length} items)...`);
    const data = await apiRequest({
      exchange: { status: { option: 'online' }, have: ['chaos', 'exalted', 'divine'], want: chunk },
      engine: 'new'
    });
    Object.assign(results, data.result || {});
  }
  return results;
}

async function fetchSellPrices() {
  const results = {};
  const chunkSize = 8;
  for (let i = 0; i < COMMODITIES.length; i += chunkSize) {
    const chunk = COMMODITIES.slice(i, i + chunkSize);
    console.log(`  - Fetching sell chunk ${Math.floor(i / chunkSize) + 1}/${Math.ceil(COMMODITIES.length / chunkSize)} (${chunk.length} items)...`);
    const data = await apiRequest({
      exchange: { status: { option: 'online' }, have: chunk, want: ['chaos', 'exalted', 'divine'] },
      engine: 'new'
    });
    Object.assign(results, data.result || {});
  }
  return results;
}

async function validateArbitrage() {
  console.log('=== PoE2 Live Exchange Arbitrage Validator ===');
  console.log(`Target League: ${LEAGUE}`);
  
  try {
    // 1. Establish Currency Conversion Rates
    console.log('Establishing live currency conversion rates...');
    
    const ratesRes1 = await apiRequest({
      exchange: { status: { option: 'online' }, have: ['chaos', 'exalted'], want: ['divine'] },
      engine: 'new'
    });
    
    const ratesRes2 = await apiRequest({
      exchange: { status: { option: 'online' }, have: ['divine'], want: ['chaos', 'exalted'] },
      engine: 'new'
    });

    let chaosRate = 0.0067; 
    let exaltedRate = 0.08;

    const parseRates = (data, isBuy) => {
      Object.values(data.result || {}).forEach(entry => {
        entry.listing.offers.forEach(offer => {
          const askCur = offer.exchange.currency;
          const offerCur = offer.item.currency;
          
          if (isBuy) {
            const rateVal = offer.item.amount / offer.exchange.amount;
            if (askCur === 'chaos' && rateVal < 0.02) chaosRate = rateVal;
            if (askCur === 'exalted' && rateVal < 0.2) exaltedRate = rateVal;
          } else {
            const rateVal = offer.exchange.amount / offer.item.amount;
            if (offerCur === 'chaos' && rateVal < 0.02) chaosRate = (chaosRate + rateVal) / 2;
            if (offerCur === 'exalted' && rateVal < 0.2) exaltedRate = (exaltedRate + rateVal) / 2;
          }
        });
      });
    };

    parseRates(ratesRes1, true);
    parseRates(ratesRes2, false);
    
    console.log(`Confirmed Exchange Rates:`);
    console.log(`  - 1 Chaos Orb   = ${chaosRate.toFixed(6)} Divine equivalents (~${Math.round(1/chaosRate)} c/div)`);
    console.log(`  - 1 Exalted Orb = ${exaltedRate.toFixed(6)} Divine equivalents (~${Math.round(1/exaltedRate)} ex/div)`);

    const rates = {
      'divine': 1.0,
      'chaos': chaosRate,
      'exalted': exaltedRate
    };

    // 2. Fetch Buy Prices (we have currency, want commodities)
    console.log('\nFetching buy prices for 30+ commodities in batches...');
    const buyResult = await fetchBuyPrices();
    console.log(`Retrieved ${Object.keys(buyResult).length} total buy listings.`);

    // 3. Fetch Sell Prices (we have commodities, want currency)
    console.log('\nFetching sell prices for 30+ commodities in batches...');
    const sellResult = await fetchSellPrices();
    console.log(`Retrieved ${Object.keys(sellResult).length} total sell listings.`);

    // 4. Group and Calculate Spreads
    const buyBook = {};
    const sellBook = {};

    // Populate Buy Book
    Object.values(buyResult).forEach(entry => {
      const listing = entry.listing;
      if (!listing || !listing.offers) return;
      listing.offers.forEach(offer => {
        const commodity = offer.item.currency;
        const payCurrency = offer.exchange.currency;
        const rate = rates[payCurrency];
        if (!rate) return;

        const priceInDivine = (offer.exchange.amount * rate) / offer.item.amount;
        const stock = offer.item.stock || offer.item.amount;

        if (!buyBook[commodity] || priceInDivine < buyBook[commodity].price) {
          buyBook[commodity] = {
            price: priceInDivine,
            payCurrency: payCurrency,
            rawPrice: offer.exchange.amount / offer.item.amount,
            volume: stock
          };
        }
      });
    });

    // Populate Sell Book
    Object.values(sellResult).forEach(entry => {
      const listing = entry.listing;
      if (!listing || !listing.offers) return;
      listing.offers.forEach(offer => {
        const commodity = offer.exchange.currency;
        const payCurrency = offer.item.currency;
        const rate = rates[payCurrency];
        if (!rate) return;

        const priceInDivine = (offer.item.amount * rate) / offer.exchange.amount;
        const rawPrice = offer.item.amount / offer.exchange.amount;
        const volumeSupported = Math.floor((offer.item.stock || offer.item.amount) / rawPrice);
        const volume = Math.min(volumeSupported, offer.exchange.amount);

        if (!sellBook[commodity] || priceInDivine > sellBook[commodity].price) {
          sellBook[commodity] = {
            price: priceInDivine,
            payCurrency: payCurrency,
            rawPrice: rawPrice,
            volume: volume
          };
        }
      });
    });

    // Calculate Arbitrage Opportunities
    const opportunities = [];

    COMMODITIES.forEach(commodity => {
      const buy = buyBook[commodity];
      const sell = sellBook[commodity];
      
      if (buy && sell && sell.price > buy.price) {
        const spread = ((sell.price - buy.price) / buy.price) * 100;
        const volume = Math.min(buy.volume, sell.volume);
        const profit = (sell.price - buy.price) * volume;
        
        opportunities.push({
          commodity,
          buyPrice: buy.price,
          buyCurrency: buy.payCurrency,
          sellPrice: sell.price,
          sellCurrency: sell.payCurrency,
          spread,
          volume,
          profit
        });
      }
    });

    // Sort by profit descending
    opportunities.sort((a, b) => b.profit - a.profit);

    // 5. Generate Markdown Report
    let report = `# Live Arbitrage Validation Report\n\n`;
    report += `**Date**: ${new Date().toISOString()}\n`;
    report += `**League**: ${LEAGUE}\n`;
    report += `**Conversion Rates**:\n`;
    report += `- 1 Chaos = ${chaosRate.toFixed(6)} Divine (~${Math.round(1/chaosRate)} c/div)\n`;
    report += `- 1 Exalted = ${exaltedRate.toFixed(6)} Divine (~${Math.round(1/exaltedRate)} ex/div)\n\n`;
    
    report += `## Arbitrage Opportunities Table\n\n`;
    report += `| Commodity | Buy Price (Div) | Buy Market | Sell Price (Div) | Sell Market | Spread % | Volume | Est Profit (Div) |\n`;
    report += `| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n`;

    opportunities.forEach(opp => {
      report += `| ${opp.commodity} | ${opp.buyPrice.toFixed(4)} | ${opp.buyCurrency} | ${opp.sellPrice.toFixed(4)} | ${opp.sellCurrency} | +${opp.spread.toFixed(1)}% | ${opp.volume} | **${opp.profit.toFixed(4)}** |\n`;
    });

    report += `\n## Success Criteria Validation\n\n`;
    
    const validOpps = opportunities.filter(o => o.spread > 3.0 && o.volume > 50);
    report += `- **Target**: Find at least 5 commodities with Spread > 3% and Volume > 50 units.\n`;
    report += `- **Result**: Found **${validOpps.length}** commodities matching the criteria.\n`;
    
    if (validOpps.length >= 5) {
      report += `\n### [SUCCESS] Arbitrage validation complete. Live markets present actionable arbitrage spreads.\n`;
    } else {
      report += `\n### [INCOMPLETE] Found fewer than 5 opportunities with spread > 3% and volume > 50 under current Standard market depth. (Standard has low volume for some specific niche commodities; try scanning in current temp formats during peak hours).\n`;
    }

    fs.writeFileSync('C:\\Users\\Gino\\.gemini\\antigravity-ide\\brain\\014f5db3-e4b8-4ac7-8200-7bf4b1a5f93e\\live_arbitrage_report.md', report);
    console.log('\nReport successfully written to live_arbitrage_report.md');
    
    console.log('\nOpportunities detected:');
    console.table(opportunities.map(o => ({
      commodity: o.commodity,
      buy: o.buyPrice.toFixed(4),
      sell: o.sellPrice.toFixed(4),
      spread: `+${o.spread.toFixed(1)}%`,
      volume: o.volume,
      profit: `${o.profit.toFixed(4)} div`
    })));

  } catch (error) {
    console.error('Validation failed:', error);
  }
}

validateArbitrage();
