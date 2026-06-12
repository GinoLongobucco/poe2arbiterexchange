import { analyzeArbitrage } from './market-data-validator.js';

async function testValidator() {
  console.log('Starting Market Data Validation and Arbitrage Analysis Engine Test...');
  try {
    const results = await analyzeArbitrage();
    console.log('\n--- ANALYSIS RESULT ---');
    if (typeof results === 'string') {
      console.log(results);
    } else {
      console.log(JSON.stringify(results, null, 2));
    }
    console.log('-----------------------\n');
  } catch (error) {
    console.error('Validator execution encountered an error:', error);
  }
}

testValidator();
