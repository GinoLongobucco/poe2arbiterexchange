import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase, getArbitrageOpportunities, getDashboardStats } from './db.js';
import { runMarketCycle } from './engine.js';
import { generateMockListings } from './angie-mock-api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve Static Frontend files
app.use(express.static(path.join(__dirname, 'public')));

// 1. Mock Angie API Endpoint (For simulation/collector to consume)
app.get('/api/external/angie/listings', (req, res) => {
  try {
    const data = generateMockListings();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate mock listings', details: error.message });
  }
});

// 2. Opportunities Endpoint
app.get('/api/opportunities', async (req, res) => {
  try {
    const opportunities = await getArbitrageOpportunities();
    res.json(opportunities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch opportunities', details: error.message });
  }
});

// 3. Trigger Collector Manual Run Endpoint
app.post('/api/collector/trigger', async (req, res) => {
  try {
    const opportunities = await runMarketCycle();
    res.json({ success: true, message: 'Market collector cycle executed successfully', data: opportunities });
  } catch (error) {
    res.status(500).json({ error: 'Failed to execute market collector cycle', details: error.message });
  }
});

// 4. General Stats & Rates Endpoint
app.get('/api/market-status', async (req, res) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch status stats', details: error.message });
  }
});

// Start the server and initialize database
async function startServer() {
  try {
    await initializeDatabase();
    
    // Perform initial run to seed DB with listings and opportunities immediately
    console.log('Seeding initial data...');
    await runMarketCycle();
    
    app.listen(PORT, () => {
      console.log(`===================================================`);
      console.log(`PoE2 Arbitrage Scanner running at http://localhost:${PORT}`);
      console.log(`===================================================`);
    });

    // Schedule background collector cycles every 15 seconds to simulate active market feeds
    setInterval(async () => {
      try {
        console.log('Running scheduled background market collector scan...');
        await runMarketCycle();
      } catch (err) {
        console.error('Scheduled market collector scan failed:', err);
      }
    }, 15000);

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
