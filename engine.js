import { generateMockListings } from './angie-mock-api.js';
import * as db from './db.js';

// Cache historical spreads to calculate Opportunity Decay Factor
const spreadCache = {}; // path -> [spreads]

// Gold fee schedule per unit traded
function getGoldFeePerUnit(fromNode, toNode) {
  const isCurrency = (node) => ['divine', 'exalted', 'chaos'].includes(node);
  if (isCurrency(fromNode) && isCurrency(toNode)) {
    return 80;
  }
  return 220;
}

/**
 * Buy-side execution (Trader pays capital of currency A to purchase quantity of currency B)
 * We consume the Ask Book of B priced in A.
 */
export function consumeAskBook(capital, orderBook) {
  let quantityPurchased = 0;
  let capitalSpent = 0;
  let remainingCapital = capital;

  for (const entry of orderBook) {
    if (remainingCapital <= 0) break;
    const price = entry.unitPrice; // Cost of 1 unit of B in terms of A
    const stock = entry.stock; // Available stock of B

    // Max amount of B we can buy from this listing
    const maxBuyable = Math.min(stock, remainingCapital / price);
    if (maxBuyable > 0) {
      quantityPurchased += maxBuyable;
      capitalSpent += maxBuyable * price;
      remainingCapital -= maxBuyable * price;
    }
  }

  const averagePrice = quantityPurchased > 0 ? capitalSpent / quantityPurchased : 0;
  return {
    quantityPurchased,
    capitalSpent,
    averagePrice,
    remainingCapital
  };
}

/**
 * Sell-side execution (Trader sells inventory of commodity/currency B to receive currency A)
 * We consume the Bid Book of B priced in A.
 */
export function consumeBidBook(inventory, orderBook) {
  let quantitySold = 0;
  let currencyReceived = 0;
  let remainingInventory = inventory;

  for (const entry of orderBook) {
    if (remainingInventory <= 0) break;
    const price = entry.unitPrice; // Price paid per unit of B in terms of A
    const capacity = entry.stock; // Buyer's volume capacity / stock

    const sellQty = Math.min(remainingInventory, capacity);
    if (sellQty > 0) {
      quantitySold += sellQty;
      currencyReceived += sellQty * price;
      remainingInventory -= sellQty;
    }
  }

  const averagePrice = quantitySold > 0 ? currencyReceived / quantitySold : 0;
  return {
    quantitySold,
    currencyReceived,
    averagePrice,
    remainingInventory
  };
}

/**
 * Simulated Execution Path
 */
export function simulateCycle(path, startCapitalDiv = 100, orderBooks) {
  let currentBalance = startCapitalDiv;
  let totalGold = 0;
  
  let boughtQuantity = 0;
  let soldQuantity = 0;
  let leftoverInventory = 0;

  // Let's run simulation step-by-step
  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];
    const key = `${from}_to_${to}`;
    const book = orderBooks[key] || [];

    if (book.length === 0) {
      return { success: false, failureReason: "No exit liquidity" };
    }

    // Determine if we are buying (paying currency for commodity) or selling (giving commodity for currency)
    // If from is currency and to is commodity, it's a Buy Leg (consumeAskBook)
    // If from is commodity and to is currency, it's a Sell Leg (consumeBidBook)
    // If both are currencies, it's a Swap Leg (consumeAskBook)
    const isCurrency = (node) => ['divine', 'exalted', 'chaos'].includes(node);
    
    if (isCurrency(from) && !isCurrency(to)) {
      // Currency -> Commodity (Buy leg)
      const res = consumeAskBook(currentBalance, book);
      if (res.quantityPurchased === 0 || res.remainingCapital > 0.05 * currentBalance) {
        return { success: false, failureReason: `Liquidity exhaustion on leg ${from}->${to}` };
      }
      boughtQuantity = res.quantityPurchased;
      totalGold += res.quantityPurchased * getGoldFeePerUnit(from, to);
      currentBalance = res.quantityPurchased;
    } else if (!isCurrency(from) && isCurrency(to)) {
      // Commodity -> Currency (Sell leg)
      const res = consumeBidBook(currentBalance, book);
      if (res.quantitySold === 0) {
        return { success: false, failureReason: `Liquidity exhaustion on leg ${from}->${to}` };
      }
      soldQuantity = res.quantitySold;
      totalGold += res.quantitySold * getGoldFeePerUnit(from, to);
      currentBalance = res.currencyReceived;
    } else {
      // Currency -> Currency swap (treated as Ask Book consumption)
      const res = consumeAskBook(currentBalance, book);
      if (res.quantityPurchased === 0 || res.remainingCapital > 0.05 * currentBalance) {
        return { success: false, failureReason: `Liquidity exhaustion on leg ${from}->${to}` };
      }
      totalGold += res.quantityPurchased * getGoldFeePerUnit(from, to);
      currentBalance = res.quantityPurchased;
    }
  }

  leftoverInventory = Math.max(0, boughtQuantity - soldQuantity);
  const endingCapitalDiv = currentBalance;
  const profitDiv = endingCapitalDiv - startCapitalDiv;
  const roiPct = (profitDiv / startCapitalDiv) * 100;
  const executableVolume = soldQuantity;

  return {
    success: true,
    startingCapitalDiv: startCapitalDiv,
    endingCapitalDiv,
    profitDiv,
    roiPct,
    boughtQuantity,
    soldQuantity,
    leftoverInventory,
    executableVolume,
    totalGold: Math.round(totalGold)
  };
}

export async function runMarketCycle() {
  console.log('--- Starting Market Scraper & Arbitrage Scanner Cycle ---');
  
  const mockFeed = generateMockListings();
  const { rates, listings } = mockFeed;

  // Update rates in Database
  for (const [currency, rate] of Object.entries(rates)) {
    await db.updateCurrencyRate(currency, rate);
  }
  console.log('Updated currency exchange rates.');

  // Save raw listings
  await db.saveRawListings(listings);
  console.log(`Saved ${listings.length} raw listings to database.`);

  // Parse GGG listings into structured order books
  const orderBooks = {};
  
  for (const listing of listings) {
    const info = listing.listing;
    const offer = info.offers[0];
    const have = offer.exchange.currency;
    const want = offer.item.currency;
    const key = `${have}_to_${want}`;

    if (!orderBooks[key]) {
      orderBooks[key] = [];
    }

    const unitPrice = offer.exchange.amount / offer.item.amount;
    const stock = offer.item.stock;

    orderBooks[key].push({
      listingId: listing.id,
      accountName: info.account.name,
      characterName: info.account.lastCharacterName,
      whisper: info.whisper,
      unitPrice,
      stock,
      timestamp: listing.timestamp || Date.now()
    });
  }

  // Sort books (cheapest price first)
  for (const key of Object.keys(orderBooks)) {
    orderBooks[key].sort((a, b) => a.unitPrice - b.unitPrice);
  }

  const commodities = ['fertile-catalyst', 'prismatic-catalyst', 'omen-of-amelioration', 'distilled-isolation', 'alch'];

  // Enumerate all candidate cycle paths starting and ending in 'divine'
  const candidateCycles = [];
  for (const comm of commodities) {
    candidateCycles.push(['divine', 'chaos', comm, 'divine']);
    candidateCycles.push(['divine', 'exalted', comm, 'divine']);
    candidateCycles.push(['divine', comm, 'chaos', 'divine']);
    candidateCycles.push(['divine', comm, 'exalted', 'divine']);
    candidateCycles.push(['divine', 'chaos', comm, 'exalted', 'divine']);
    candidateCycles.push(['divine', 'exalted', comm, 'chaos', 'divine']);
  }

  const verifiedOpportunities = [];

  for (const path of candidateCycles) {
    const cycleKey = path.join(' -> ');
    
    // Depth-VWAP Sanitation (D = 100)
    let pathSanitized = true;
    for (let i = 0; i < path.length - 1; i++) {
      const from = path[i];
      const to = path[i + 1];
      const bookKey = `${from}_to_${to}`;
      const book = orderBooks[bookKey] || [];
      
      const vwap = calculateDepthVWAP(book, 100);
      if (vwap === null) {
        pathSanitized = false;
        break;
      }
    }

    if (!pathSanitized) continue;

    // Simulate cycle execution with 100 Divine starting capital
    const sim = simulateCycle(path, 100, orderBooks);
    if (!sim.success) continue;

    // Exit buyers validation gate
    const commIndex = path.findIndex(node => commodities.includes(node));
    if (commIndex === -1) continue;
    const commodity = path[commIndex];

    const exitFrom = path[commIndex];
    const exitTo = path[commIndex + 1];
    const exitBook = orderBooks[`${exitFrom}_to_${exitTo}`] || [];

    const uniqueBuyers = new Set(exitBook.map(o => o.accountName)).size;
    if (uniqueBuyers < 3) continue;

    // Volume gate
    if (sim.executableVolume < 50) continue;

    // Concentration shares
    const buyerShares = calculateConcentrationShares(exitBook);
    if (buyerShares.maxShare > 0.90) continue;
    const buyerFactor = buyerShares.maxShare > 0.70 ? 0.3 : 1.0;

    const enterFrom = path[commIndex - 1];
    const enterBook = orderBooks[`${enterFrom}_to_${commodity}`] || [];
    const sellerShares = calculateConcentrationShares(enterBook);
    if (sellerShares.maxShare > 0.90) continue;
    const sellerFactor = sellerShares.maxShare > 0.70 ? 0.3 : 1.0;

    // Market Impact
    const enterImpact = sim.boughtQuantity / getTotalBookDepth(enterBook);
    const exitImpact = sim.soldQuantity / getTotalBookDepth(exitBook);
    const maxMarketImpact = Math.max(enterImpact, exitImpact);

    if (maxMarketImpact > 0.80) continue;
    const marketImpactFactor = (1 - maxMarketImpact) * (maxMarketImpact > 0.50 ? 0.3 : 1.0);

    // Stability & Decay
    const stabilityScore = calculateStabilityScore(enterBook.slice(0, 5));

    if (!spreadCache[cycleKey]) {
      spreadCache[cycleKey] = [];
    }
    spreadCache[cycleKey].push(sim.roiPct);
    if (spreadCache[cycleKey].length > 5) spreadCache[cycleKey].shift();
    
    const initialSpread = spreadCache[cycleKey][0];
    const currentSpread = sim.roiPct;
    const decayFactor = initialSpread > 0 ? Math.min(1.0, currentSpread / initialSpread) : 1.0;

    // Execution Risk
    const riskScore = path.length * 15 * 0.05;
    const executionRiskFactor = Math.exp(-riskScore);

    // Capital Efficiency
    const capitalEfficiency = sim.profitDiv / 100;

    // Hard Filters (Profit >= 5 Div, ROI >= 5%)
    if (sim.profitDiv < 5.0 || sim.roiPct < 5.0) continue;

    // Collusion checks
    if (detectCollusion(enterBook, exitBook)) continue;

    const liquidityFactor = sim.soldQuantity / sim.boughtQuantity;

    const finalScore = sim.profitDiv * 
                       Math.log(1 + sim.roiPct) * 
                       liquidityFactor * 
                       capitalEfficiency * 
                       stabilityScore * 
                       decayFactor * 
                       executionRiskFactor * 
                       marketImpactFactor *
                       buyerFactor *
                       sellerFactor;

    verifiedOpportunities.push({
      cycle_path: cycleKey,
      starting_capital: 100.0,
      ending_capital: sim.endingCapitalDiv,
      net_profit_divine: sim.profitDiv,
      roi: sim.roiPct,
      required_gold: sim.totalGold,
      executable_volume: sim.executableVolume,
      market_impact: maxMarketImpact,
      book_stability: stabilityScore,
      opportunity_decay: decayFactor,
      execution_risk: riskScore,
      final_score: finalScore
    });
  }

  verifiedOpportunities.sort((a, b) => b.final_score - a.final_score);

  await db.saveArbitrageOpportunities(verifiedOpportunities);
  console.log(`Identified and saved ${verifiedOpportunities.length} active arbitrage opportunities.`);
  console.log('--- Market Cycle Completed Successfully ---');
  return verifiedOpportunities;
}

function calculateDepthVWAP(book, D) {
  let volumeSum = 0;
  let priceSum = 0;
  for (const entry of book) {
    const toTake = Math.min(entry.stock, D - volumeSum);
    if (toTake > 0) {
      priceSum += entry.unitPrice * toTake;
      volumeSum += toTake;
    }
    if (volumeSum >= D) break;
  }
  return volumeSum >= D ? priceSum / D : null;
}

function calculateConcentrationShares(book) {
  const accounts = {};
  let total = 0;
  for (const entry of book) {
    accounts[entry.accountName] = (accounts[entry.accountName] || 0) + entry.stock;
    total += entry.stock;
  }
  if (total === 0) return { maxShare: 0 };
  const maxShare = Math.max(...Object.values(accounts)) / total;
  return { maxShare };
}

function getTotalBookDepth(book) {
  return book.reduce((sum, entry) => sum + entry.stock, 0) || 1;
}

function calculateStabilityScore(consumedListings) {
  if (consumedListings.length === 0) return 0.5;
  let sum = 0;
  for (const entry of consumedListings) {
    const idHash = entry.listingId.split('_').pop();
    const mockSeen = (parseInt(idHash) || 0) % 3 + 1;
    sum += mockSeen === 1 ? 0.5 : mockSeen === 2 ? 0.8 : 1.0;
  }
  return sum / consumedListings.length;
}

function detectCollusion(enterBook, exitBook) {
  const enterAccounts = new Set(enterBook.map(e => e.accountName));
  const exitAccounts = new Set(exitBook.map(e => e.accountName));
  for (const acc of enterAccounts) {
    if (exitAccounts.has(acc)) {
      return true;
    }
  }
  return false;
}
