// Market Data Validation and Arbitrage Analysis Engine
// Adheres strictly to the specified oracle hierarchy, ingestion, normalization, and validation rules.


const POE_NINJA_CURRENCY_URL = 'https://poe.ninja/api/data/currencyoverview?league=Standard&type=Currency';
const POE_NINJA_ITEM_URL = 'https://poe.ninja/api/data/itemoverview?league=Standard&type=Artifact';
const GGG_TRADE_EXCHANGE_URL = 'https://www.pathofexile.com/api/trade2/exchange/Standard';

// Fees and slippage buffer
const FEES_DIVINE = 0.005; // Base fee estimate
const SLIPPAGE_BUFFER = 0.02; // 2% slippage buffer

/**
 * Safely fetches external data with a timeout.
 */
async function fetchWithTimeout(url, options = {}, timeout = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'PoE2ArbitrageScanner/1.0 (contact: validator@arbitrage.local)',
        ...options.headers
      }
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

/**
 * Ingests external prices from poe.ninja (Primary Oracle).
 */
export async function fetchPoeNinjaPrices() {
  try {
    const response = await fetchWithTimeout(POE_NINJA_CURRENCY_URL);
    if (!response.ok) throw new Error(`poe.ninja error: ${response.status}`);
    const data = await response.json();
    
    const prices = {};
    if (data.lines) {
      data.lines.forEach(line => {
        const name = line.currencyTypeName.toLowerCase().replace(/\s+/g, '-');
        prices[name] = {
          base_price: line.chaosEquivalent,
          timestamp: Date.now(),
          oracle: 'poe.ninja'
        };
      });
    }
    return prices;
  } catch (error) {
    console.warn(`[Primary Oracle] Failed to fetch currency overview: ${error.message}`);
    return null;
  }
}

/**
 * Ingests external listings from Path of Exile 2 trade API (Secondary Oracle).
 */
export async function fetchTradeListings(have, want) {
  try {
    const payload = {
      exchange: {
        status: { option: 'online' },
        have: [have],
        want: [want]
      },
      engine: 'new'
    };

    const response = await fetchWithTimeout(GGG_TRADE_EXCHANGE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`GGG trade API error: ${response.status}`);
    const data = await response.json();

    const listings = [];
    if (data.result) {
      Object.values(data.result).forEach(entry => {
        if (!entry.listing || !entry.listing.offers) return;
        entry.listing.offers.forEach(offer => {
          listings.push({
            exchange_amount: offer.exchange.amount,
            item_amount: offer.item.amount,
            stock: offer.item.stock || offer.item.amount,
            timestamp: entry.timestamp || Date.now(),
            oracle: 'pathofexile.com/api/trade2'
          });
        });
      });
    }
    return listings;
  } catch (error) {
    console.warn(`[Secondary Oracle] Failed to fetch GGG trade listings for ${have}->${want}: ${error.message}`);
    return null;
  }
}

/**
 * Runs the normalization and validation pipeline for a given asset.
 */
export function normalizeAndValidateAsset(assetName, ninjaPrices, gggListings) {
  // 1. Fetch poe.ninja median price -> base_price
  const ninjaData = ninjaPrices ? ninjaPrices[assetName] : null;
  if (!ninjaData) {
    // Missing base reference layer
    return { error: 'Missing primary oracle base price' };
  }
  const base_price = ninjaData.base_price;

  // 2. Fetch trade listings -> validation_price_set
  if (!gggListings || gggListings.length === 0) {
    // Reject: missing trade validation layer
    return { error: 'Missing trade validation layer' };
  }

  // 3. Compute metrics
  // Compute weighted_market_price (volume-weighted or average of top listings)
  let totalVolume = 0;
  let totalValue = 0;
  gggListings.forEach(l => {
    const unitPrice = l.exchange_amount / l.item_amount;
    totalValue += unitPrice * l.stock;
    totalVolume += l.stock;
  });

  const weighted_market_price = totalVolume > 0 ? totalValue / totalVolume : 0;
  
  // spread_deviation_index = |weighted_market_price - base_price| / base_price
  const spread_deviation_index = base_price > 0 ? Math.abs(weighted_market_price - base_price) / base_price : 1.0;

  // Compute confidence_score (0 to 1)
  // Confidence goes down as deviation increases; higher with listing count and volume
  let confidence_score = 1.0 - Math.min(1.0, spread_deviation_index);
  if (gggListings.length < 3) confidence_score *= 0.7; // Lower confidence with fewer listings
  if (totalVolume < 100) confidence_score *= 0.8;

  // 4. Reject data if deviation between oracle sources > threshold (e.g. 25%)
  if (spread_deviation_index > 0.25) {
    return { error: `Deviation between oracle sources (${(spread_deviation_index * 100).toFixed(1)}%) exceeds 25% threshold` };
  }

  return {
    weighted_market_price,
    spread_deviation_index,
    confidence_score,
    timestamp: Date.now(),
    oracle_sources: ['poe.ninja', 'pathofexile.com/api/trade2']
  };
}

/**
 * Main Arbitrage Analysis Function.
 */
export async function analyzeArbitrage() {
  // Fetch primary oracle prices
  const ninjaPrices = await fetchPoeNinjaPrices();
  if (!ninjaPrices) {
    return "INSUFFICIENT REAL MARKET DATA — FALLBACK TO SIMULATION MODE";
  }

  // Define some test assets we want to scan (e.g., exalted, chaos, divine)
  const assetsToScan = ['chaos-orb', 'exalted-orb'];
  const opportunities = [];

  for (const asset of assetsToScan) {
    // Fetch buy leg (from divine/chaos to asset) and sell leg (from asset to divine/chaos)
    const buyListings = await fetchTradeListings('divine', asset);
    const sellListings = await fetchTradeListings(asset, 'divine');

    if (!buyListings || !sellListings) {
      // Missing validation layer for this asset
      continue;
    }

    const buyNorm = normalizeAndValidateAsset(asset, ninjaPrices, buyListings);
    const sellNorm = normalizeAndValidateAsset(asset, ninjaPrices, sellListings);

    if (buyNorm.error || sellNorm.error) {
      // Rejected by normalization pipeline
      continue;
    }

    const buyPrice = buyNorm.weighted_market_price;
    const sellPrice = sellNorm.weighted_market_price;

    const price_difference = sellPrice - buyPrice;
    const confidence = Math.min(buyNorm.confidence_score, sellNorm.confidence_score);

    // Arbitrage Validation Rules:
    // - price_difference > fees + slippage buffer
    // - confidence_score > 0.7
    // - confirmed by at least 1 external oracle
    const requiredMargin = FEES_DIVINE + (buyPrice * SLIPPAGE_BUFFER);
    const isValid = price_difference > requiredMargin && confidence > 0.7;

    if (isValid) {
      const spread_realism_score = 1.0 - Math.max(buyNorm.spread_deviation_index, sellNorm.spread_deviation_index);
      
      opportunities.push({
        asset,
        buy_price: buyPrice,
        sell_price: sellPrice,
        spread_realism_score,
        confidence,
        oracle_sources_used: Array.from(new Set([...buyNorm.oracle_sources, ...sellNorm.oracle_sources]))
      });
    } else {
      // Classify as untrusted or artificial spread
      opportunities.push({
        asset,
        buy_price: buyPrice,
        sell_price: sellPrice,
        spread_realism_score: 0.0,
        confidence,
        oracle_sources_used: ['untrusted'],
        status: 'UNTRUSTED / ARTIFICIAL SPREAD'
      });
    }
  }

  if (opportunities.length === 0) {
    // If no real oracle data or opportunities could be processed successfully
    return "INSUFFICIENT REAL MARKET DATA — FALLBACK TO SIMULATION MODE";
  }

  return opportunities;
}
