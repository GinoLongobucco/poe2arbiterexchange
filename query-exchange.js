const LEAGUE = 'Standard'; 
const URL = `https://www.pathofexile.com/api/trade2/exchange/${LEAGUE}`;

const payload = {
  exchange: {
    status: {
      option: 'online'
    },
    have: ['chaos'],
    want: ['divine']
  },
  engine: 'new'
};

async function executeSearch() {
  console.log(`Querying GGG Exchange API for League: ${LEAGUE}...`);
  try {
    const response = await fetch(URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'PoE2ArbitrageScanner/1.0 (contact: developer@arbitrage.local)'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const results = Object.values(data.result || {});

    console.log(`Found ${data.total || 0} listings. Printing first 10:\n`);

    results.slice(0, 10).forEach((entry, index) => {
      const listing = entry.listing;
      if (!listing || !listing.offers || listing.offers.length === 0) return;

      const seller = listing.account ? listing.account.name : 'Unknown';
      const lastChar = listing.account ? listing.account.lastCharacterName : '';
      
      listing.offers.forEach(offer => {
        const askAmount = offer.exchange.amount;
        const askCurrency = offer.exchange.currency;
        const offerAmount = offer.item.amount;
        const offerCurrency = offer.item.currency;
        const stock = offer.item.stock;

        // Construct whisper message
        let whisper = listing.whisper || '';
        whisper = whisper
          .replace('{0}', `${offerAmount} ${offerCurrency}`)
          .replace('{1}', `${askAmount} ${askCurrency}`);

        console.log(`[${index + 1}] Seller: ${seller} (Char: ${lastChar})`);
        console.log(`    Wants to exchange: ${askAmount} ${askCurrency} for your ${offerAmount} ${offerCurrency}`);
        console.log(`    Stock: ${stock} units`);
        console.log(`    Whisper command: "${whisper}"`);
        console.log('-'.repeat(60));
      });
    });

  } catch (error) {
    console.error('Exchange query failed:', error.message);
  }
}

executeSearch();
