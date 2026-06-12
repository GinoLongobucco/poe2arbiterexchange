// Mock GGG Exchange API Simulator for PoE2 Currency Exchange Listings
// Generates raw, order-by-order exchange listings structure that mirrors GGG trade responses.

const COMMODITIES = [
  { id: 'fertile-catalyst', name: 'Fertile Catalyst', baseDivine: 0.015 },
  { id: 'prismatic-catalyst', name: 'Prismatic Catalyst', baseDivine: 0.025 },
  { id: 'omen-of-amelioration', name: 'Omen of Amelioration', baseDivine: 0.85 },
  { id: 'distilled-isolation', name: 'Distilled Isolation', baseDivine: 0.65 },
  { id: 'alch', name: 'Orb of Alchemy', baseDivine: 0.012 }
];

const CURRENCIES = ['chaos', 'exalted', 'divine'];

// Keep track of listing snapshots across calls to simulate Persistence and Decay
let snapshotCounter = 0;
let persistentAccounts = {}; // key -> count

export function generateMockListings() {
  snapshotCounter++;
  const listings = [];
  let idCounter = 1;

  // Fluctuating rates
  const activeChaosRate = 0.0055 + Math.random() * 0.0015; // ~130 to 180 c/div
  const activeExaltedRate = 0.075 + Math.random() * 0.015; // ~10 to 13 ex/div

  const rates = {
    'divine': 1.0,
    'chaos': activeChaosRate,
    'exalted': activeExaltedRate
  };

  const getAccount = (key) => {
    if (!persistentAccounts[key]) {
      persistentAccounts[key] = {
        name: `Seller_${Math.floor(Math.random() * 1000)}#${Math.floor(1000 + Math.random() * 9000)}`,
        lastCharacterName: `Char_${Math.floor(1000 + Math.random() * 9000)}`,
        seenCount: 0
      };
    }
    persistentAccounts[key].seenCount++;
    // Introduce random rotation/clearing to simulate players going offline/AFK
    if (Math.random() < 0.15) {
      delete persistentAccounts[key];
    }
    return persistentAccounts[key] || {
      name: `Seller_Temp#${Math.floor(1000 + Math.random() * 9000)}`,
      lastCharacterName: `Char_Temp`
    };
  };

  // Generate inter-currency trade books
  // Chaos <-> Divine
  for (let i = 0; i < 8; i++) {
    const account = getAccount(`c_d_${i}`);
    const spreadOffset = (Math.random() - 0.5) * 0.04;
    // Divine -> Chaos (selling divine, wanting chaos)
    listings.push({
      id: `list_c_d_sell_${idCounter++}`,
      listing: {
        account: { name: account.name, lastCharacterName: account.lastCharacterName },
        offers: [{
          exchange: { currency: 'divine', amount: 1 },
          item: { currency: 'chaos', amount: Math.floor((1 / activeChaosRate) * (1 + spreadOffset)), stock: Math.floor(1000 + Math.random() * 5000) }
        }],
        whisper: `@${account.lastCharacterName} Hi, I'd like to buy...`
      },
      timestamp: Date.now() - Math.floor(Math.random() * 600000)
    });

    // Chaos -> Divine (selling chaos, wanting divine)
    listings.push({
      id: `list_c_d_buy_${idCounter++}`,
      listing: {
        account: { name: account.name, lastCharacterName: account.lastCharacterName },
        offers: [{
          exchange: { currency: 'chaos', amount: Math.floor((1 / activeChaosRate) * (1 - spreadOffset)) },
          item: { currency: 'divine', amount: 1, stock: Math.floor(10 + Math.random() * 100) }
        }],
        whisper: `@${account.lastCharacterName} Hi, I'd like to buy...`
      },
      timestamp: Date.now() - Math.floor(Math.random() * 600000)
    });
  }

  // Exalted <-> Divine
  for (let i = 0; i < 8; i++) {
    const account = getAccount(`e_d_${i}`);
    const spreadOffset = (Math.random() - 0.5) * 0.04;
    // Exalted -> Divine (selling exalted, wanting divine)
    listings.push({
      id: `list_e_d_sell_${idCounter++}`,
      listing: {
        account: { name: account.name, lastCharacterName: account.lastCharacterName },
        offers: [{
          exchange: { currency: 'exalted', amount: 10 },
          item: { currency: 'divine', amount: Math.floor((10 * activeExaltedRate) * (1 + spreadOffset)), stock: Math.floor(10 + Math.random() * 50) }
        }],
        whisper: `@${account.lastCharacterName} Hi, I'd like to buy...`
      },
      timestamp: Date.now() - Math.floor(Math.random() * 600000)
    });

    // Divine -> Exalted (selling divine, wanting exalted)
    listings.push({
      id: `list_e_d_buy_${idCounter++}`,
      listing: {
        account: { name: account.name, lastCharacterName: account.lastCharacterName },
        offers: [{
          exchange: { currency: 'divine', amount: 1 },
          item: { currency: 'exalted', amount: Math.floor((1 / activeExaltedRate) * (1 - spreadOffset)), stock: Math.floor(50 + Math.random() * 200) }
        }],
        whisper: `@${account.lastCharacterName} Hi, I'd like to buy...`
      },
      timestamp: Date.now() - Math.floor(Math.random() * 600000)
    });
  }

  // Generate commodity listings
  for (const item of COMMODITIES) {
    for (const currency of CURRENCIES) {
      const rate = rates[currency];
      const basePriceInCurrency = item.baseDivine / rate;

      // Sell leg (Trader buys commodity using currency, so sellers offer commodity for currency)
      // have currency, want commodity
      for (let i = 0; i < 6; i++) {
        const account = getAccount(`comm_sell_${item.id}_${currency}_${i}`);
        // Add random spread variance to create arbitrage opportunities
        const pricingVariance = 0.85 + Math.random() * 0.25; // 85% to 110% of base rate
        const offerAmount = 10;
        const exchangeAmount = Math.max(1, Math.round(basePriceInCurrency * offerAmount * pricingVariance));

        listings.push({
          id: `list_comm_sell_${item.id}_${idCounter++}`,
          listing: {
            account: { name: account.name, lastCharacterName: account.lastCharacterName },
            offers: [{
              exchange: { currency: currency, amount: exchangeAmount },
              item: { currency: item.id, amount: offerAmount, stock: Math.floor(100 + Math.random() * 2000) }
            }],
            whisper: `@${account.lastCharacterName} Hi, I'd like to buy...`
          },
          timestamp: Date.now() - Math.floor(Math.random() * 900000)
        });
      }

      // Buy leg (Trader sells commodity for currency, so buyers offer currency for commodity)
      // have commodity, want currency
      for (let i = 0; i < 6; i++) {
        const account = getAccount(`comm_buy_${item.id}_${currency}_${i}`);
        const pricingVariance = 0.95 + Math.random() * 0.25; // 95% to 120% of base rate
        const offerAmount = Math.floor(50 + Math.random() * 500);
        const exchangeAmount = 10;
        const pricePerComm = basePriceInCurrency * pricingVariance;
        const commToPay = Math.max(1, Math.round(exchangeAmount / pricePerComm));

        listings.push({
          id: `list_comm_buy_${item.id}_${idCounter++}`,
          listing: {
            account: { name: account.name, lastCharacterName: account.lastCharacterName },
            offers: [{
              exchange: { currency: item.id, amount: commToPay },
              item: { currency: currency, amount: exchangeAmount, stock: Math.floor(50 + Math.random() * 500) }
            }],
            whisper: `@${account.lastCharacterName} Hi, I'd like to buy...`
          },
          timestamp: Date.now() - Math.floor(Math.random() * 900000)
        });
      }
    }
  }

  return {
    rates,
    listings,
    snapshotCounter
  };
}
