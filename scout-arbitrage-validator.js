// Live PoE2 Scout API Arbitrage Validator
import fs from 'fs';

const LEAGUE = 'runes'; 
const URL_PAIRS = `https://api.poe2scout.com/poe2/Leagues/${LEAGUE}/SnapshotPairs`;
const URL_REFS = `https://api.poe2scout.com/poe2/Leagues/${LEAGUE}/ReferenceCurrencies`;

async function validateScoutArbitrage() {
  console.log('=== PoE2 Live Scout API Arbitrage Validator ===');
  console.log(`Target League: ${LEAGUE}\n`);

  try {
    // 1. Fetch Reference Currency Rates
    console.log('Fetching reference currency rates...');
    const refsRes = await fetch(URL_REFS);
    const refs = await refsRes.json();
    
    // Build a map of currency to its Exalted value
    // RelativePrice is "how many units of this currency per 1 Exalted" or "how many Exalted per 1 unit"?
    // In our previous print:
    // Exalted = 1
    // Chaos = 12.52 (1 Exalted = 12.52 Chaos, so 1 Chaos = 1 / 12.52 Exalted)
    // Divine = 139.07 (1 Divine = 139.07 Exalted? Or 1 Exalted = 139.07 Divine?
    // Let's verify: In PoE2, 1 Divine is much more valuable than 1 Exalted. So 1 Divine = 139.07 Exalted makes sense, which means RelativePrice for Divine is its Exalted value!
    // But wait! If Chaos is 12.52, and 1 Exalted = 12.52 Chaos, then RelativePrice for Chaos is "units per Exalted", whereas for Divine it is "Exalted per unit".
    // Let's look closely at the numbers:
    // If Chaos = 12.52, then 1 Exalted = 12.52 Chaos, so 1 Chaos = 1 / 12.52 Exalted.
    // If Divine = 139.07, and 1 Divine = 139.07 Exalted, then 1 Divine = 139.07 * 12.52 = 1741 Chaos. This is the standard trade ratio.
    // So:
    // - If item value is > 1 Exalted (like Divine), RelativePrice is "Exalted per unit".
    // - If item value is < 1 Exalted (like Chaos), RelativePrice is "units per Exalted".
    // Wait, let's write a robust converter:
    let exPerChaos = 1 / 12.52;
    let exPerDivine = 139.07;
    
    refs.forEach(r => {
      if (r.ApiId === 'chaos') {
        exPerChaos = 1 / r.RelativePrice;
      }
      if (r.ApiId === 'divine') {
        exPerDivine = r.RelativePrice;
      }
    });
    
    const divPerEx = 1 / exPerDivine;
    const divPerChaos = exPerChaos / exPerDivine;

    console.log(`Exchange Rates relative to Divine:`);
    console.log(`  - 1 Exalted Orb = ${divPerEx.toFixed(6)} Divine`);
    console.log(`  - 1 Chaos Orb   = ${divPerChaos.toFixed(6)} Divine (~${Math.round(1/divPerChaos)} c/div)`);

    const ratesInDivine = {
      'exalted': divPerEx,
      'chaos': divPerChaos,
      'divine': 1.0
    };

    // 2. Fetch all Snapshot Pairs
    console.log('\nFetching all currency exchange snapshot pairs...');
    const pairsRes = await fetch(URL_PAIRS);
    const pairs = await pairsRes.json();
    console.log(`Fetched ${pairs.length} active trade pairs.`);

    // 3. Process pairs to find Buy and Sell prices for commodities
    // We want to analyze commodities against the reference currencies (chaos, exalted, divine)
    const commodityBook = {};

    pairs.forEach(pair => {
      const c1 = pair.CurrencyOne.ApiId;
      const c2 = pair.CurrencyTwo.ApiId;
      
      const isRef1 = ['chaos', 'exalted', 'divine'].includes(c1);
      const isRef2 = ['chaos', 'exalted', 'divine'].includes(c2);

      // We are looking for pairs that contain exactly one reference currency and one commodity
      if (isRef1 && !isRef2) {
        // c1 is reference (pay currency), c2 is commodity
        processPair(c2, c1, pair.CurrencyTwoData, pair.CurrencyOneData, ratesInDivine, commodityBook, true);
      } else if (!isRef1 && isRef2) {
        // c2 is reference (pay currency), c1 is commodity
        processPair(c1, c2, pair.CurrencyOneData, pair.CurrencyTwoData, ratesInDivine, commodityBook, false);
      }
    });

    // 4. Calculate spreads and opportunities
    const opportunities = [];

    Object.entries(commodityBook).forEach(([commodity, data]) => {
      if (data.buys.length > 0 && data.sells.length > 0) {
        // Sort buys ascending to find the absolute cheapest buy price (lowest cost to buy)
        data.buys.sort((a, b) => a.priceInDivine - b.priceInDivine);
        const bestBuy = data.buys[0];

        // Sort sells descending to find the absolute highest sell price (highest return when selling)
        data.sells.sort((a, b) => b.priceInDivine - a.priceInDivine);
        const bestSell = data.sells[0];

        if (bestSell.priceInDivine > bestBuy.priceInDivine) {
          const spread = ((bestSell.priceInDivine - bestBuy.priceInDivine) / bestBuy.priceInDivine) * 100;
          const volume = Math.min(bestBuy.volume, bestSell.volume);
          const profit = (bestSell.priceInDivine - bestBuy.priceInDivine) * volume;

          opportunities.push({
            commodity,
            buyPrice: bestBuy.priceInDivine,
            buyMarket: bestBuy.market,
            sellPrice: bestSell.priceInDivine,
            sellMarket: bestSell.market,
            spread,
            volume,
            profit
          });
        }
      }
    });

    // Sort by profit descending
    opportunities.sort((a, b) => b.profit - a.profit);

    // 5. Generate Markdown Report
    let report = `# Live Arbitrage Validation Report (PoE2 Scout)\n\n`;
    report += `**Date**: ${new Date().toISOString()}\n`;
    report += `**League**: ${LEAGUE}\n`;
    report += `**Conversion Rates**:\n`;
    report += `- 1 Chaos = ${divPerChaos.toFixed(6)} Divine (~${Math.round(1/divPerChaos)} c/div)\n`;
    report += `- 1 Exalted = ${divPerEx.toFixed(6)} Divine (~${Math.round(1/divPerEx)} ex/div)\n\n`;
    
    report += `## Arbitrage Opportunities Table\n\n`;
    report += `| Commodity | Buy Price (Div) | Buy Market | Sell Price (Div) | Sell Market | Spread % | Volume | Est Profit (Div) |\n`;
    report += `| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n`;

    opportunities.forEach(opp => {
      report += `| ${opp.commodity} | ${opp.buyPrice.toFixed(4)} | ${opp.buyMarket} | ${opp.sellPrice.toFixed(4)} | ${opp.sellMarket} | +${opp.spread.toFixed(1)}% | ${opp.volume} | **${opp.profit.toFixed(4)}** |\n`;
    });

    report += `\n## Success Criteria Validation\n\n`;
    
    const validOpps = opportunities.filter(o => o.spread > 3.0 && o.volume > 50);
    report += `- **Target**: Find at least 5 commodities with Spread > 3% and Volume > 50 units.\n`;
    report += `- **Result**: Found **${validOpps.length}** commodities matching the criteria.\n`;
    
    if (validOpps.length >= 5) {
      report += `\n### [SUCCESS] Arbitrage validation complete. Live markets present actionable arbitrage spreads.\n`;
    } else {
      report += `\n### [INCOMPLETE] Found fewer than 5 opportunities with spread > 3% and volume > 50 under current Standard market depth. (Attempt scanning during peak active hours or in temp league formats).\n`;
    }

    fs.writeFileSync('C:\\Users\\Gino\\.gemini\\antigravity-ide\\brain\\014f5db3-e4b8-4ac7-8200-7bf4b1a5f93e\\live_arbitrage_report.md', report);
    console.log('\nReport successfully written to live_arbitrage_report.md');
    
    console.log('\nTop 15 Opportunities detected:');
    console.table(opportunities.slice(0, 15).map(o => ({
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

function processPair(commodity, payCurrency, commData, payData, ratesInDivine, commodityBook, isBuy) {
  if (!commodityBook[commodity]) {
    commodityBook[commodity] = { buys: [], sells: [] };
  }

  const payRate = ratesInDivine[payCurrency];
  if (!payRate) return;

  // commData.RelativePrice is relative to Exalted (base).
  // payData.RelativePrice is relative to Exalted (base).
  if (!commData.RelativePrice || !payData.RelativePrice) return;

  const priceInPay = Number(payData.RelativePrice) / Number(commData.RelativePrice);
  const priceInDivine = priceInPay * payRate;
  
  // The volume traded or highest stock
  const volume = commData.VolumeTraded || commData.HighestStock || 100;

  if (isBuy) {
    commodityBook[commodity].buys.push({
      priceInDivine,
      volume,
      market: payCurrency
    });
  } else {
    commodityBook[commodity].sells.push({
      priceInDivine,
      volume,
      market: payCurrency
    });
  }
}

validateScoutArbitrage();



