# Path of Exile 2 Live Arbitrage Engine: Final Production Architecture Specification (v1.0)

This document defines the complete production-grade architecture for a listing-backed, execution-aware arbitrage engine for Path of Exile 2.

The system must never rely on:
- RelativePrice
- Historical averages
- Cached spreads
- Aggregated price indices
- Theoretical profitability

All opportunities must be derived exclusively from live GGG Currency Exchange order books and validated through executable trade simulation.

The objective is simple:
> Never report an arbitrage opportunity unless a real player could realistically execute it and realize the profit.

---

## 1. System Architecture Overview

```mermaid
graph TD
    A[PoE2 Scout Discovery Layer] --> B[Candidate Queue]
    B --> C[GGG Rate Limit Controller]
    C --> D[GGG Exchange Acquisition]
    D --> E[Raw Listing Parser]
    E --> F[Order Book Builder]
    F --> G[Depth VWAP Sanitation]
    G --> H[Liquidity Validation]
    H --> I[Market Impact Validation]
    I --> J[Execution Path Simulator]
    J --> K[Opportunity Decay Analysis]
    K --> L[Scoring Engine]
    L --> M[Dashboard Output]
```

---

## 2. Core Principles

The engine must satisfy the following rules:
- **Rule 1**: Every opportunity must be backed by live GGG listings.
- **Rule 2**: Every opportunity must contain executable liquidity on every leg.
- **Rule 3**: Profitability must be determined through order book simulation.
- **Rule 4**: All slippage must be modeled.
- **Rule 5**: The engine must assume spreads decay rapidly.
- **Rule 6**: The engine must reject opportunities that only exist because of small-volume bait orders.
- **Rule 7**: The engine must reject opportunities that require consuming most of the available liquidity.

---

## 3. Acquisition Layer

### GGG API
- **Endpoint**: `POST https://www.pathofexile.com/api/trade2/exchange/{league}`
- **Headers**:
  ```http
  Content-Type: application/json
  User-Agent: PoE2ArbitrageScanner/1.0
  Cookie: POESESSID={session}
  ```

### Stored Fields
Store:
```json
{
  "account_name": "...",
  "character_name": "...",
  "whisper": "...",
  "exchange_currency": "...",
  "exchange_amount": 0,
  "item_currency": "...",
  "item_amount": 0,
  "stock": 0,
  "listing_id": "..."
}
```

Ignore:
```json
{
  "item": null,
  "extended": {},
  "flavourText": []
}
```

---

## 4. Price Normalization

Never use:
- `RelativePrice`
- `IndexPrice`
- `HistoricalPrice`

Compute prices directly from listing ratios.

### Buy Price
Paying currency $C$ for commodity $X$:
$$\text{BuyPrice} = \frac{\text{exchange.amount}}{\text{item.amount}}$$

### Sell Price
Receiving currency $C$ for commodity $X$:
$$\text{SellPrice} = \frac{\text{item.amount}}{\text{exchange.amount}}$$

This permanently eliminates inversion bugs.

---

## 5. Rate Limit Handling

GGG enforces:
- `10 requests / 90 seconds`

Violation results in:
- `300 second lockout`

Required controls:
- **Request Delay**: $10.5$ seconds minimum
- **Batching**: $8$ commodities per request
- **Maximum scan**: $32$ commodities ($4\text{ requests} = 42\text{ seconds}$)

---

## 6. Listing Persistence Tracking

Store consecutive snapshots: $T_0, T_1, T_2, \dots$

For every listing, track `ListingPersistence`:
- Seen once $\rightarrow 0.5$
- Seen twice $\rightarrow 0.8$
- Seen 3+ times $\rightarrow 1.0$

Persistent listings are considered more reliable.

---

## 7. Order Book Structure

```json
{
  "commodity": "fertile-catalyst",
  "buy_book": {},
  "sell_book": {},
  "metadata": {
    "unique_buyers": 0,
    "unique_sellers": 0,
    "snapshot_count": 0
  }
}
```

---

## 8. Depth-Based VWAP Sanitation

The engine must never use **Best Bid**, **Best Ask**, or **Median Price** as they are easily manipulated. Instead, calculate:

$$\text{DepthVWAP}(D) = \frac{\sum (P_i \times V_i)}{D}$$

Where:
$$\sum V_i = D$$

- **Depth target ($D$)**: $100$ units minimum.
- If depth cannot satisfy target: **Reject market**.

---

## 9. Liquidity Validation Layer

Minimum requirements:
- **Exit Buyers**: At least 3 unique buyers.
- **Executable Volume**: $\ge 50$ units.
- **Largest Buyer Share**:
  $$\text{LargestBuyerShare} = \frac{\text{LargestBuyerVolume}}{\text{TotalBuyerVolume}}$$
  - $>70\% \rightarrow$ severe penalty
  - $>90\% \rightarrow$ reject
- **Largest Seller Share**:
  $$\text{LargestSellerShare} = \frac{\text{LargestSellerVolume}}{\text{TotalSellerVolume}}$$
  - $>70\% \rightarrow$ severe penalty
  - $>90\% \rightarrow$ reject

---

## 10. Market Impact Validation

The engine must estimate how much liquidity is consumed:

$$\text{MarketImpact} = \frac{\text{ConsumedDepth}}{\text{TotalBookDepth}}$$

Rules:
- $>50\% \rightarrow$ severe penalty
- $>80\% \rightarrow$ reject

*Reason*: If the trader consumes most of the order book, the spread becomes self-destructive.

---

## 11. Multi-Currency Market Graph

Represent the exchange as a directed graph where:
- **Nodes**: Currency/Commodity types (`Divine`, `Chaos`, `Exalted`, `Catalyst`, `Alchemy`, `Essence`)
- **Edges**: Live order books

---

## 12. Cycle Discovery

Do **NOT** use Bellman-Ford directly. Yield depends on capital size:

$$f(100\text{ div}) \ne f(500\text{ div})$$

Instead:
1. Enumerate candidate cycles, e.g.:
   - $\text{Div} \rightarrow \text{Chaos} \rightarrow \text{Commodity} \rightarrow \text{Div}$
   - $\text{Div} \rightarrow \text{Chaos} \rightarrow \text{Commodity} \rightarrow \text{Exalt} \rightarrow \text{Div}$
   - $\text{Div} \rightarrow \text{Exalt} \rightarrow \text{Commodity} \rightarrow \text{Div}$
   - $\text{Div} \rightarrow \text{Commodity} \rightarrow \text{Chaos} \rightarrow \text{Div}$
2. Fully simulate execution for every cycle.

---

## 13. Execution Simulator

All simulations start with **100 Divine** (or user-configured capital).

Requirements:
- **Consume Ask Depth**: Buying must consume depth progressively.
- **Consume Bid Depth**: Selling must consume depth progressively.
- **Model Slippage**: Prices must worsen naturally as depth is consumed.
- **Track Leftover Inventory**:
  $$\text{SlippageInventory} = \text{Leftover Unsold Quantity}$$
  $$\text{LiquidityFactor} = \frac{\text{SoldQuantity}}{\text{BoughtQuantity}}$$

---

## 14. Gold Cost Handling

The exchange requires gold. The engine must calculate:
- **Total Gold Required** for the entire route.
- **Display**: Do **NOT** convert gold into Divine. Gold has no direct market exchange rate.
  ```text
  Expected Profit: 12.4 Divine
  Required Gold: 178,000
  ```

---

## 15. Opportunity Decay Modeling

Track spread evolution: $\text{Spread}(T_0), \text{Spread}(T_1), \text{Spread}(T_2), \dots$

Calculate:
$$\text{DecayFactor} = \frac{\text{CurrentSpread}}{\text{InitialSpread}}$$

*Example*: $12\% \rightarrow 9\% \rightarrow 6\%$ yielding $\text{DecayFactor} = 0.50$. Apply score penalty.

---

## 16. Book Stability Score

Measure survival signals rather than using arbitrary AFK assumptions:
- Listing persistence
- Volume survival
- Book refresh frequency
- **ListingPersistence**:
  - Seen once $\rightarrow 0.5$
  - Seen twice $\rightarrow 0.8$
  - Seen 3+ times $\rightarrow 1.0$

---

## 17. Execution Risk

Calculate:
$$\text{RiskScore} = \text{Trades} \times \text{AvgFillTime} \times \text{Volatility}$$

Do **NOT** use $1 - \text{RiskScore}$ (can become negative). Instead use:
$$\text{ExecutionRiskFactor} = \frac{1}{1 + \text{RiskScore}}$$
or
$$\text{ExecutionRiskFactor} = e^{-\text{RiskScore}}$$

---

## 18. Collusion Detection

Reject opportunities where:
- The same account appears on both sides of a cycle.
- The largest buyer matches the largest seller (indicates potential wash trading).

---

## 19. Hard Filters

Ignore anything below:
- **Minimum Profit**: $\ge 5$ Divine
- **Minimum ROI**: $\ge 5\%$

---

## 20. Capital Efficiency

$$\text{CapitalEfficiency} = \frac{\text{NetProfitDiv}}{\text{CapitalUsed}}$$

Higher efficiency receives higher ranking.

---

## 21. Final Scoring Model

$$\text{Score} = \text{NetProfitDiv} \times \text{ROIFactor} \times \text{LiquidityFactor} \times \text{CapitalEfficiency} \times \text{BookStabilityScore} \times \text{DecayFactor} \times \text{ExecutionRiskFactor} \times \text{MarketImpactFactor}$$

Where:
- $\text{ROIFactor} = \ln(1 + \text{ROI})$
- $\text{LiquidityFactor} = \frac{\text{SoldQty}}{\text{BoughtQty}}$
- $\text{CapitalEfficiency} = \frac{\text{Profit}}{\text{Capital}}$
- $\text{MarketImpactFactor} = 1 - \text{MarketImpact}$

---

## 22. Output Requirements

The engine must never display **Theoretical Spread** as the primary metric. Instead, display:
- Cycle
- Starting Capital
- Expected Ending Capital
- Net Profit
- ROI
- Required Gold
- Market Impact
- Book Stability
- Opportunity Decay
- Execution Risk
- Final Score

---

## Final Objective

The engine's purpose is not to find spreads. The engine's purpose is to find executable profit. Every reported opportunity must survive live GGG validation, depth consumption, liquidity checks, concentration checks, market impact analysis, opportunity decay analysis, and execution risk penalties before being shown.
