// Verification test suite for PoE2 Live Arbitrage Engine Refactor
import { initializeDatabase, getArbitrageOpportunities, getDashboardStats } from './db.js';
import { runMarketCycle } from './engine.js';

async function verifyScanner() {
  console.log('=== PoE2 Live Arbitrage Verification Test Suite ===');
  
  try {
    // 1. Initialize Database
    await initializeDatabase();
    console.log('✔ Database initialized.');
    
    // 2. Run Market Cycle Simulation
    console.log('Running test market cycle with progressive depth consumption...');
    const opps = await runMarketCycle();
    console.log(`✔ Market cycle completed. Returned ${opps.length} opportunities.`);
    
    // 3. Fetch from DB
    const dbOpps = await getArbitrageOpportunities();
    const stats = await getDashboardStats();
    
    console.log('✔ DB records retrieved successfully.');
    console.log(`Active opportunities count: ${stats.opportunityCount}`);
    console.log(`Max profit estimated: ${stats.maxProfit} Divine`);

    if (dbOpps.length > 0) {
      console.log('\nValidating top opportunity:');
      const top = dbOpps[0];
      console.log(`Cycle: ${top.cycle_path}`);
      console.log(`Net Profit: ${top.net_profit_divine.toFixed(4)} div`);
      console.log(`ROI: ${top.roi.toFixed(2)}%`);
      console.log(`Gold Required: ${top.required_gold}`);
      console.log(`Executable Vol: ${top.executable_volume}`);
      console.log(`Market Impact: ${(top.market_impact * 100).toFixed(1)}%`);
      console.log(`Book Stability: ${top.book_stability.toFixed(2)}`);
      console.log(`Execution Risk: ${top.execution_risk.toFixed(4)}`);
      console.log(`Final Score: ${top.final_score.toFixed(4)}`);

      // Verify assertions
      if (top.net_profit_divine >= 5.0) {
        console.log('✔ Minimum Profit filter asserted (>= 5 Divine).');
      } else {
        throw new Error(`Minimum Profit filter breached! Net profit: ${top.net_profit_divine}`);
      }

      if (top.roi >= 5.0) {
        console.log('✔ Minimum ROI filter asserted (>= 5%).');
      } else {
        throw new Error(`Minimum ROI filter breached! ROI: ${top.roi}`);
      }

      if (top.executable_volume >= 50) {
        console.log('✔ Minimum Executable Volume gate asserted (>= 50 units).');
      } else {
        throw new Error(`Executable volume gate breached! Vol: ${top.executable_volume}`);
      }

      if (top.market_impact <= 0.80) {
        console.log('✔ Market Impact gate asserted (<= 80%).');
      } else {
        throw new Error(`Market Impact gate breached! Impact: ${top.market_impact}`);
      }
    } else {
      console.log('⚠ No opportunities passed the hard filters. This is expected if margins are tight.');
    }
    
    console.log('\n=== ALL VERIFICATION TESTS PASSED ===');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ VERIFICATION TEST FAILED:', error);
    process.exit(1);
  }
}

verifyScanner();
