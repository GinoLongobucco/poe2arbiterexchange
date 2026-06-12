# Path of Exile 2 Commodity Arbitrage Scanner

A lightweight, high-performance real-time arbitrage scanner designed specifically for Path of Exile 2 currency markets and stackable trade goods.

## Features

- **Built-in Ange Currency Exchange Simulator**: Simulates active player listings across multiple currency channels (Chaos Orb, Exalted Orb, Divine Orb).
- **Automated Collection & Database Sync**: Normalizes pricing data to Divine Orb equivalents, tracks volume liquidity, and writes opportunities to an SQLite database.
- **Liquidity Guard**: Filters out listings with insufficient stock or low estimated return to avoid scanning dead markets.
- **Modern Premium Dashboard**: Stunning dark mode, glassmorphic layout, dynamic flashing updates, and selectable sorting metrics.

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
1. Clone or copy files into your local directory.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

- **Development Server** (Runs with `nodemon` for auto-reloading):
  ```bash
  npm run dev
  ```

- **Production Server**:
  ```bash
  npm start
  ```

- **Run Automated Verification Tests**:
  ```bash
  node test-engine.js
  ```

Once running, navigate to [http://localhost:3000](http://localhost:3000) in your web browser.

---

## System Architecture

```mermaid
graph TD
    A[Ange Mock API] -->|GET /api/external/angie/listings| B[Market Collector]
    B -->|Saves raw| C[(SQLite DB: raw_listings)]
    C --> D[Currency & Commodity Normalizer]
    D -->|Converts to Divine equivalents| E[(SQLite DB: normalized_listings)]
    E --> F[Arbitrage & Liquidity Engine]
    F -->|Computes profit/spread| G[(SQLite DB: arbitrage_opportunities)]
    G --> H[Express API: /api/opportunities]
    H --> I[Frontend Dashboard]
```

### Table Schema

1. **`raw_listings`**: Stores raw unnormalized order book entries fetched from the Ange exchange interface.
2. **`currency_rates`**: Tracks current exchange rates for Exalted Orbs and Chaos Orbs relative to Divine Orbs.
3. **`normalized_listings`**: Stores converted item prices calculated in Divine Orb equivalents.
4. **`arbitrage_opportunities`**: Pre-calculated opportunities ranked by overall profit potential.
