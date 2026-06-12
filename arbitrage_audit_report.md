# Live Arbitrage Audit Report

**Generated**: 2026-06-12T00:19:14.422Z
**League**: runes
**Reference Rates**:
- 1 Chaos = 0.000574 Divine (~1742 c/div)
- 1 Exalted = 0.007190 Divine (~139 ex/div)

## Summary of Audited Opportunities

Below is a detailed audit of the top 20 opportunities, checking for parser inconsistencies or actual market inefficiencies.

### [1] Commodity: `verisium` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1231.1%**
- **Executable Volume**: **50000 units**
- **Estimated Profit**: **1091687.2110 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297488,
  "Buy_Pair": "chaos <-> verisium",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "18.41658129",
      "RelativePrice": "0.00119188",
      "StockValue": "209.93908180",
      "VolumeTraded": 50000,
      "HighestStock": 569973
    },
    "payData": {
      "ValueTraded": "59.59415422",
      "RelativePrice": "3.68331626",
      "StockValue": "0E-8",
      "VolumeTraded": 5,
      "HighestStock": 0
    }
  },
  "Sell_Pair_ID": 82298052,
  "Sell_Pair": "verisium <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "454.17757292",
      "RelativePrice": "0.00033494",
      "StockValue": "1722.02843728",
      "VolumeTraded": 1233067,
      "HighestStock": 4675212
    },
    "payData": {
      "ValueTraded": "413.00000000",
      "RelativePrice": "1.09970357",
      "StockValue": "100.00000000",
      "VolumeTraded": 413,
      "HighestStock": 100
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `3.68331626`
  - Commodity RelativePrice: `0.00119188`
  - Price in Pay Currency: `3.68331626 / 0.00119188 = 3090.3415`
  - Price in Divine: `3090.3415 * 0.000574 = **1.773551 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.09970357`
  - Commodity RelativePrice: `0.00033494`
  - Price in Pay Currency: `1.09970357 / 0.00033494 = 3283.2853`
  - Price in Divine: `3283.2853 * 0.007190 = **23.607296 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1231.1%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [2] Commodity: `perfect-essence-of-enhancement` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+811260.6%**
- **Executable Volume**: **25 units**
- **Estimated Profit**: **392.3982 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297459,
  "Buy_Pair": "chaos <-> perfect-essence-of-enhancement",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "40.18120399",
      "RelativePrice": "2.38376617",
      "StockValue": "424.31351415",
      "VolumeTraded": 25,
      "HighestStock": 264
    },
    "payData": {
      "ValueTraded": "59.59415422",
      "RelativePrice": "8.03624080",
      "StockValue": "0E-8",
      "VolumeTraded": 5,
      "HighestStock": 0
    }
  },
  "Sell_Pair_ID": 82297726,
  "Sell_Pair": "perfect-essence-of-enhancement <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "117.32911566",
      "RelativePrice": "3.73710511",
      "StockValue": "880.77199149",
      "VolumeTraded": 73,
      "HighestStock": 548
    },
    "payData": {
      "ValueTraded": "272.80867320",
      "RelativePrice": "58.66455783",
      "StockValue": "272.80867320",
      "VolumeTraded": 2,
      "HighestStock": 2
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `8.03624080`
  - Commodity RelativePrice: `2.38376617`
  - Price in Pay Currency: `8.03624080 / 2.38376617 = 3.3712`
  - Price in Divine: `3.3712 * 0.000574 = **0.001935 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `58.66455783`
  - Commodity RelativePrice: `3.73710511`
  - Price in Pay Currency: `58.66455783 / 3.73710511 = 15.6979`
  - Price in Divine: `15.6979 * 1.000000 = **15.697861 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+811260.6%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [3] Commodity: `vaal-armourers-infuser` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1561387.1%**
- **Executable Volume**: **158 units**
- **Estimated Profit**: **259.0220 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297453,
  "Buy_Pair": "chaos <-> vaal-armourers-infuser",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "10278.50247641",
      "RelativePrice": "65.10095581",
      "StockValue": "23224.21129163",
      "VolumeTraded": 158,
      "HighestStock": 357
    },
    "payData": {
      "ValueTraded": "10285.95101808",
      "RelativePrice": "11.91019986",
      "StockValue": "13730.49313190",
      "VolumeTraded": 863,
      "HighestStock": 1152
    }
  },
  "Sell_Pair_ID": 82297702,
  "Sell_Pair": "vaal-armourers-infuser <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "67786.07329379",
      "RelativePrice": "73.56932550",
      "StockValue": "306923.89040315",
      "VolumeTraded": 1042,
      "HighestStock": 4718
    },
    "payData": {
      "ValueTraded": "76659.23716920",
      "RelativePrice": "120.61578878",
      "StockValue": "101212.01775720",
      "VolumeTraded": 562,
      "HighestStock": 742
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `11.91019986`
  - Commodity RelativePrice: `65.10095581`
  - Price in Pay Currency: `11.91019986 / 65.10095581 = 0.1829`
  - Price in Divine: `0.1829 * 0.000574 = **0.000105 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `120.61578878`
  - Commodity RelativePrice: `73.56932550`
  - Price in Pay Currency: `120.61578878 / 73.56932550 = 1.6395`
  - Price in Divine: `1.6395 * 1.000000 = **1.639485 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1561387.1%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [4] Commodity: `greater-essence-of-enhancement` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1722381.4%**
- **Executable Volume**: **22 units**
- **Estimated Profit**: **86.4751 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297460,
  "Buy_Pair": "chaos <-> greater-essence-of-enhancement",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "17.45008722",
      "RelativePrice": "4.87588535",
      "StockValue": "27.76150240",
      "VolumeTraded": 22,
      "HighestStock": 35
    },
    "payData": {
      "ValueTraded": "107.26947759",
      "RelativePrice": "1.93889858",
      "StockValue": "35.75649253",
      "VolumeTraded": 9,
      "HighestStock": 3
    }
  },
  "Sell_Pair_ID": 82297729,
  "Sell_Pair": "greater-essence-of-enhancement <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "41.24566070",
      "RelativePrice": "5.24632064",
      "StockValue": "722.59224808",
      "VolumeTraded": 52,
      "HighestStock": 911
    },
    "payData": {
      "ValueTraded": "272.80867320",
      "RelativePrice": "20.62283035",
      "StockValue": "0E-8",
      "VolumeTraded": 2,
      "HighestStock": 0
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `1.93889858`
  - Commodity RelativePrice: `4.87588535`
  - Price in Pay Currency: `1.93889858 / 4.87588535 = 0.3977`
  - Price in Divine: `0.3977 * 0.000574 = **0.000228 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `20.62283035`
  - Commodity RelativePrice: `5.24632064`
  - Price in Pay Currency: `20.62283035 / 5.24632064 = 3.9309`
  - Price in Divine: `3.9309 * 1.000000 = **3.930913 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1722381.4%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [5] Commodity: `vaal-cultivation-orb` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1692188.9%**
- **Executable Volume**: **86 units**
- **Estimated Profit**: **56.1587 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297456,
  "Buy_Pair": "chaos <-> vaal-cultivation-orb",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "13847.61377260",
      "RelativePrice": "168.94249766",
      "StockValue": "10627.23847665",
      "VolumeTraded": 86,
      "HighestStock": 66
    },
    "payData": {
      "ValueTraded": "14529.05479843",
      "RelativePrice": "11.35981442",
      "StockValue": "27723.20054236",
      "VolumeTraded": 1219,
      "HighestStock": 2326
    }
  },
  "Sell_Pair_ID": 82297708,
  "Sell_Pair": "vaal-cultivation-orb <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "125272.59901263",
      "RelativePrice": "183.39194869",
      "StockValue": "536675.54307081",
      "VolumeTraded": 778,
      "HighestStock": 3333
    },
    "payData": {
      "ValueTraded": "142678.93608360",
      "RelativePrice": "119.76347898",
      "StockValue": "338828.37211441",
      "VolumeTraded": 1046,
      "HighestStock": 2484
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `11.35981442`
  - Commodity RelativePrice: `168.94249766`
  - Price in Pay Currency: `11.35981442 / 168.94249766 = 0.0672`
  - Price in Divine: `0.0672 * 0.000574 = **0.000039 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `119.76347898`
  - Commodity RelativePrice: `183.39194869`
  - Price in Pay Currency: `119.76347898 / 183.39194869 = 0.6530`
  - Price in Divine: `0.6530 * 1.000000 = **0.653047 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1692188.9%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [6] Commodity: `alch` ✅ **[VALID SPREAD]**

- **Calculated Spread**: **+87.7%**
- **Executable Volume**: **4505 units**
- **Estimated Profit**: **46.7077 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297498,
  "Buy_Pair": "chaos <-> alch",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "1687.84767296",
      "RelativePrice": "0.46564134",
      "StockValue": "9982.46690306",
      "VolumeTraded": 4505,
      "HighestStock": 26644
    },
    "payData": {
      "ValueTraded": "2097.71422848",
      "RelativePrice": "9.59004360",
      "StockValue": "2121.55189017",
      "VolumeTraded": 176,
      "HighestStock": 178
    }
  },
  "Sell_Pair_ID": 82298102,
  "Sell_Pair": "alch <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "35730.29279179",
      "RelativePrice": "0.34844338",
      "StockValue": "36390.44542215",
      "VolumeTraded": 95367,
      "HighestStock": 97129
    },
    "payData": {
      "ValueTraded": "33230.00000000",
      "RelativePrice": "1.07524203",
      "StockValue": "9656.00000000",
      "VolumeTraded": 33230,
      "HighestStock": 9656
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `9.59004360`
  - Commodity RelativePrice: `0.46564134`
  - Price in Pay Currency: `9.59004360 / 0.46564134 = 20.5953`
  - Price in Divine: `20.5953 * 0.000574 = **0.011820 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.07524203`
  - Commodity RelativePrice: `0.34844338`
  - Price in Pay Currency: `1.07524203 / 0.34844338 = 3.0858`
  - Price in Divine: `3.0858 * 0.007190 = **0.022188 Divine**`

#### 3. Auditor Analysis & Verdict
> [!NOTE]
> **Actionable Trade**: The spread (+87.7%) is within standard market fluctuation parameters (under 100%). Volume is verified. This represents a legitimate cross-market arbitrage opportunity where the buying power in Chaos differs from Exalted.

---

### [7] Commodity: `ancient-rib` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1437734.4%**
- **Executable Volume**: **146 units**
- **Estimated Profit**: **37.8372 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297452,
  "Buy_Pair": "chaos <-> ancient-rib",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "71401.10248610",
      "RelativePrice": "430.79226275",
      "StockValue": "56240.59442398",
      "VolumeTraded": 146,
      "HighestStock": 115
    },
    "payData": {
      "ValueTraded": "62895.67036201",
      "RelativePrice": "13.53062393",
      "StockValue": "66959.99167970",
      "VolumeTraded": 5277,
      "HighestStock": 5618
    }
  },
  "Sell_Pair_ID": 82297700,
  "Sell_Pair": "ancient-rib <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "346735.49084004",
      "RelativePrice": "507.33178507",
      "StockValue": "1279840.30963102",
      "VolumeTraded": 709,
      "HighestStock": 2617
    },
    "payData": {
      "ValueTraded": "359698.23561421",
      "RelativePrice": "131.48861996",
      "StockValue": "520928.16147542",
      "VolumeTraded": 2637,
      "HighestStock": 3819
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `13.53062393`
  - Commodity RelativePrice: `430.79226275`
  - Price in Pay Currency: `13.53062393 / 430.79226275 = 0.0314`
  - Price in Divine: `0.0314 * 0.000574 = **0.000018 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `131.48861996`
  - Commodity RelativePrice: `507.33178507`
  - Price in Pay Currency: `131.48861996 / 507.33178507 = 0.2592`
  - Price in Divine: `0.2592 * 1.000000 = **0.259177 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1437734.4%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [8] Commodity: `ancient-concentrated-liquid-isolation` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+6714293.1%**
- **Executable Volume**: **3 units**
- **Estimated Profit**: **7.8940 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297454,
  "Buy_Pair": "chaos <-> ancient-concentrated-liquid-isolation",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "21.97544100",
      "RelativePrice": "35.75649253",
      "StockValue": "219.75441004",
      "VolumeTraded": 3,
      "HighestStock": 30
    },
    "payData": {
      "ValueTraded": "107.26947759",
      "RelativePrice": "2.44171567",
      "StockValue": "11.91883084",
      "VolumeTraded": 9,
      "HighestStock": 1
    }
  },
  "Sell_Pair_ID": 82297704,
  "Sell_Pair": "ancient-concentrated-liquid-isolation <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "51.27602901",
      "RelativePrice": "19.48633380",
      "StockValue": "637.28778910",
      "VolumeTraded": 7,
      "HighestStock": 87
    },
    "payData": {
      "ValueTraded": "136.40433660",
      "RelativePrice": "51.27602901",
      "StockValue": "272.80867320",
      "VolumeTraded": 1,
      "HighestStock": 2
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `2.44171567`
  - Commodity RelativePrice: `35.75649253`
  - Price in Pay Currency: `2.44171567 / 35.75649253 = 0.0683`
  - Price in Divine: `0.0683 * 0.000574 = **0.000039 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `51.27602901`
  - Commodity RelativePrice: `19.48633380`
  - Price in Pay Currency: `51.27602901 / 19.48633380 = 2.6314`
  - Price in Divine: `2.6314 * 1.000000 = **2.631384 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+6714293.1%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [9] Commodity: `craiceanns-rune-of-warding` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+712667.2%**
- **Executable Volume**: **5 units**
- **Estimated Profit**: **7.3140 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297457,
  "Buy_Pair": "chaos <-> craiceanns-rune-of-warding",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "151.66571879",
      "RelativePrice": "16.30997905",
      "StockValue": "2346.82743819",
      "VolumeTraded": 19,
      "HighestStock": 294
    },
    "payData": {
      "ValueTraded": "309.88960194",
      "RelativePrice": "5.83329688",
      "StockValue": "35.75649253",
      "VolumeTraded": 26,
      "HighestStock": 3
    }
  },
  "Sell_Pair_ID": 82297714,
  "Sell_Pair": "craiceanns-rune-of-warding <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "39.91203126",
      "RelativePrice": "27.28086732",
      "StockValue": "1141.48409409",
      "VolumeTraded": 5,
      "HighestStock": 143
    },
    "payData": {
      "ValueTraded": "136.40433660",
      "RelativePrice": "39.91203126",
      "StockValue": "0E-8",
      "VolumeTraded": 1,
      "HighestStock": 0
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `5.83329688`
  - Commodity RelativePrice: `16.30997905`
  - Price in Pay Currency: `5.83329688 / 16.30997905 = 0.3577`
  - Price in Divine: `0.3577 * 0.000574 = **0.000205 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `39.91203126`
  - Commodity RelativePrice: `27.28086732`
  - Price in Pay Currency: `39.91203126 / 27.28086732 = 1.4630`
  - Price in Divine: `1.4630 * 1.000000 = **1.463004 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+712667.2%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [10] Commodity: `artificers` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+2859.2%**
- **Executable Volume**: **106 units**
- **Estimated Profit**: **6.5095 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297489,
  "Buy_Pair": "chaos <-> artificers",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "26.93218865",
      "RelativePrice": "0.89953440",
      "StockValue": "290.91845292",
      "VolumeTraded": 106,
      "HighestStock": 1145
    },
    "payData": {
      "ValueTraded": "95.35064675",
      "RelativePrice": "3.36652358",
      "StockValue": "143.02597012",
      "VolumeTraded": 8,
      "HighestStock": 12
    }
  },
  "Sell_Pair_ID": 82298058,
  "Sell_Pair": "artificers <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "3082.71929194",
      "RelativePrice": "0.16953762",
      "StockValue": "4182.87379076",
      "VolumeTraded": 12133,
      "HighestStock": 16463
    },
    "payData": {
      "ValueTraded": "2057.00000000",
      "RelativePrice": "1.49864817",
      "StockValue": "734.00000000",
      "VolumeTraded": 2057,
      "HighestStock": 734
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `3.36652358`
  - Commodity RelativePrice: `0.89953440`
  - Price in Pay Currency: `3.36652358 / 0.89953440 = 3.7425`
  - Price in Divine: `3.7425 * 0.000574 = **0.002148 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.49864817`
  - Commodity RelativePrice: `0.16953762`
  - Price in Pay Currency: `1.49864817 / 0.16953762 = 8.8396`
  - Price in Divine: `8.8396 * 0.007190 = **0.063558 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+2859.2%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [11] Commodity: `etcher` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+186.8%**
- **Executable Volume**: **754 units**
- **Estimated Profit**: **3.7521 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297519,
  "Buy_Pair": "chaos <-> etcher",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "824.51382185",
      "RelativePrice": "1.67559160",
      "StockValue": "1705.89066589",
      "VolumeTraded": 754,
      "HighestStock": 1560
    },
    "payData": {
      "ValueTraded": "1263.39606943",
      "RelativePrice": "7.77843228",
      "StockValue": "870.07465159",
      "VolumeTraded": 106,
      "HighestStock": 73
    }
  },
  "Sell_Pair_ID": 82298153,
  "Sell_Pair": "etcher <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "17807.96762442",
      "RelativePrice": "1.01443046",
      "StockValue": "7602.14865981",
      "VolumeTraded": 16285,
      "HighestStock": 6952
    },
    "payData": {
      "ValueTraded": "16520.00000000",
      "RelativePrice": "1.07796414",
      "StockValue": "13247.00000000",
      "VolumeTraded": 16520,
      "HighestStock": 13247
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `7.77843228`
  - Commodity RelativePrice: `1.67559160`
  - Price in Pay Currency: `7.77843228 / 1.67559160 = 4.6422`
  - Price in Divine: `4.6422 * 0.000574 = **0.002664 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.07796414`
  - Commodity RelativePrice: `1.01443046`
  - Price in Pay Currency: `1.07796414 / 1.01443046 = 1.0626`
  - Price in Divine: `1.0626 * 0.007190 = **0.007640 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+186.8%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [12] Commodity: `perfect-storm-rune` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1447262.8%**
- **Executable Volume**: **4 units**
- **Estimated Profit**: **2.6852 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297458,
  "Buy_Pair": "chaos <-> perfect-storm-rune",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "651.19747562",
      "RelativePrice": "154.94480097",
      "StockValue": "8628.36655196",
      "VolumeTraded": 4,
      "HighestStock": 53
    },
    "payData": {
      "ValueTraded": "619.77920387",
      "RelativePrice": "12.52302838",
      "StockValue": "417.15907953",
      "VolumeTraded": 52,
      "HighestStock": 35
    }
  },
  "Sell_Pair_ID": 82297718,
  "Sell_Pair": "perfect-storm-rune <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "4883.98106715",
      "RelativePrice": "181.87244880",
      "StockValue": "95237.63080939",
      "VolumeTraded": 30,
      "HighestStock": 585
    },
    "payData": {
      "ValueTraded": "5456.17346400",
      "RelativePrice": "122.09952668",
      "StockValue": "4364.93877120",
      "VolumeTraded": 40,
      "HighestStock": 32
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `12.52302838`
  - Commodity RelativePrice: `154.94480097`
  - Price in Pay Currency: `12.52302838 / 154.94480097 = 0.0808`
  - Price in Divine: `0.0808 * 0.000574 = **0.000046 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `122.09952668`
  - Commodity RelativePrice: `181.87244880`
  - Price in Pay Currency: `122.09952668 / 181.87244880 = 0.6713`
  - Price in Divine: `0.6713 * 1.000000 = **0.671347 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1447262.8%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [13] Commodity: `omen-of-refreshment` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1164.3%**
- **Executable Volume**: **77 units**
- **Estimated Profit**: **2.6293 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297491,
  "Buy_Pair": "chaos <-> omen-of-refreshment",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "19.77519831",
      "RelativePrice": "0.77395005",
      "StockValue": "185.93822830",
      "VolumeTraded": 77,
      "HighestStock": 724
    },
    "payData": {
      "ValueTraded": "59.59415422",
      "RelativePrice": "3.95503966",
      "StockValue": "11.91883084",
      "VolumeTraded": 5,
      "HighestStock": 1
    }
  },
  "Sell_Pair_ID": 82298070,
  "Sell_Pair": "omen-of-refreshment <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "303.81895590",
      "RelativePrice": "0.22316145",
      "StockValue": "531.87578840",
      "VolumeTraded": 1183,
      "HighestStock": 2071
    },
    "payData": {
      "ValueTraded": "264.00000000",
      "RelativePrice": "1.15082938",
      "StockValue": "600.00000000",
      "VolumeTraded": 264,
      "HighestStock": 600
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `3.95503966`
  - Commodity RelativePrice: `0.77395005`
  - Price in Pay Currency: `3.95503966 / 0.77395005 = 5.1102`
  - Price in Divine: `5.1102 * 0.000574 = **0.002933 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.15082938`
  - Commodity RelativePrice: `0.22316145`
  - Price in Pay Currency: `1.15082938 / 0.22316145 = 5.1569`
  - Price in Divine: `5.1569 * 0.007190 = **0.037079 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1164.3%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [14] Commodity: `perfect-desert-rune` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+2062047.5%**
- **Executable Volume**: **3 units**
- **Estimated Profit**: **2.2969 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297449,
  "Buy_Pair": "chaos <-> perfect-desert-rune",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "520.51164587",
      "RelativePrice": "178.78246265",
      "StockValue": "1388.03105566",
      "VolumeTraded": 3,
      "HighestStock": 8
    },
    "payData": {
      "ValueTraded": "536.34738796",
      "RelativePrice": "11.56692546",
      "StockValue": "131.10713928",
      "VolumeTraded": 45,
      "HighestStock": 11
    }
  },
  "Sell_Pair_ID": 82297688,
  "Sell_Pair": "perfect-desert-rune <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "7807.67468811",
      "RelativePrice": "175.81003384",
      "StockValue": "30363.17934265",
      "VolumeTraded": 45,
      "HighestStock": 175
    },
    "payData": {
      "ValueTraded": "7911.45152280",
      "RelativePrice": "134.61508083",
      "StockValue": "2318.87372220",
      "VolumeTraded": 58,
      "HighestStock": 17
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `11.56692546`
  - Commodity RelativePrice: `178.78246265`
  - Price in Pay Currency: `11.56692546 / 178.78246265 = 0.0647`
  - Price in Divine: `0.0647 * 0.000574 = **0.000037 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `134.61508083`
  - Commodity RelativePrice: `175.81003384`
  - Price in Pay Currency: `134.61508083 / 175.81003384 = 0.7657`
  - Price in Divine: `0.7657 * 1.000000 = **0.765685 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+2062047.5%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [15] Commodity: `the-runefathers-alloy` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+100573.9%**
- **Executable Volume**: **2 units**
- **Estimated Profit**: **0.5614 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297451,
  "Buy_Pair": "chaos <-> the-runefathers-alloy",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "234.73892477",
      "RelativePrice": "53.63473880",
      "StockValue": "469.47784955",
      "VolumeTraded": 2,
      "HighestStock": 4
    },
    "payData": {
      "ValueTraded": "107.26947759",
      "RelativePrice": "26.08210275",
      "StockValue": "238.37661687",
      "VolumeTraded": 9,
      "HighestStock": 20
    }
  },
  "Sell_Pair_ID": 82297698,
  "Sell_Pair": "the-runefathers-alloy <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "2816.86709728",
      "RelativePrice": "238.70758905",
      "StockValue": "2464.75871012",
      "VolumeTraded": 24,
      "HighestStock": 21
    },
    "payData": {
      "ValueTraded": "5728.98213720",
      "RelativePrice": "67.06826422",
      "StockValue": "8047.85585940",
      "VolumeTraded": 42,
      "HighestStock": 59
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `26.08210275`
  - Commodity RelativePrice: `53.63473880`
  - Price in Pay Currency: `26.08210275 / 53.63473880 = 0.4863`
  - Price in Divine: `0.4863 * 0.000574 = **0.000279 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `67.06826422`
  - Commodity RelativePrice: `238.70758905`
  - Price in Pay Currency: `67.06826422 / 238.70758905 = 0.2810`
  - Price in Divine: `0.2810 * 1.000000 = **0.280964 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+100573.9%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [16] Commodity: `preserved-jawbone` ✅ **[VALID SPREAD]**

- **Calculated Spread**: **+42.1%**
- **Executable Volume**: **210 units**
- **Estimated Profit**: **0.5233 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297538,
  "Buy_Pair": "chaos <-> preserved-jawbone",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "211.33238733",
      "RelativePrice": "1.07837041",
      "StockValue": "3369.24206085",
      "VolumeTraded": 210,
      "HighestStock": 3348
    },
    "payData": {
      "ValueTraded": "226.45778603",
      "RelativePrice": "11.12275723",
      "StockValue": "11.91883084",
      "VolumeTraded": 19,
      "HighestStock": 1
    }
  },
  "Sell_Pair_ID": 82298200,
  "Sell_Pair": "preserved-jawbone <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "10172.13224346",
      "RelativePrice": "0.92748318",
      "StockValue": "2260.25019972",
      "VolumeTraded": 10108,
      "HighestStock": 2246
    },
    "payData": {
      "ValueTraded": "9375.00000000",
      "RelativePrice": "1.08502744",
      "StockValue": "10711.00000000",
      "VolumeTraded": 9375,
      "HighestStock": 10711
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `11.12275723`
  - Commodity RelativePrice: `1.07837041`
  - Price in Pay Currency: `11.12275723 / 1.07837041 = 10.3144`
  - Price in Divine: `10.3144 * 0.000574 = **0.005919 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.08502744`
  - Commodity RelativePrice: `0.92748318`
  - Price in Pay Currency: `1.08502744 / 0.92748318 = 1.1699`
  - Price in Divine: `1.1699 * 0.007190 = **0.008411 Divine**`

#### 3. Auditor Analysis & Verdict
> [!NOTE]
> **Actionable Trade**: The spread (+42.1%) is within standard market fluctuation parameters (under 100%). Volume is verified. This represents a legitimate cross-market arbitrage opportunity where the buying power in Chaos differs from Exalted.

---

### [17] Commodity: `adaptive-catalyst` ✅ **[VALID SPREAD]**

- **Calculated Spread**: **+86.9%**
- **Executable Volume**: **197 units**
- **Estimated Profit**: **0.4403 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297477,
  "Buy_Pair": "chaos <-> adaptive-catalyst",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "313.35165435",
      "RelativePrice": "2.05705710",
      "StockValue": "2185.50849276",
      "VolumeTraded": 197,
      "HighestStock": 1374
    },
    "payData": {
      "ValueTraded": "405.24024868",
      "RelativePrice": "9.21622513",
      "StockValue": "524.42855712",
      "VolumeTraded": 34,
      "HighestStock": 44
    }
  },
  "Sell_Pair_ID": 82298013,
  "Sell_Pair": "adaptive-catalyst <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "15583.27998808",
      "RelativePrice": "1.54261509",
      "StockValue": "8104.19633962",
      "VolumeTraded": 9797,
      "HighestStock": 5095
    },
    "payData": {
      "ValueTraded": "15113.00000000",
      "RelativePrice": "1.03111758",
      "StockValue": "10912.00000000",
      "VolumeTraded": 15113,
      "HighestStock": 10912
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `9.21622513`
  - Commodity RelativePrice: `2.05705710`
  - Price in Pay Currency: `9.21622513 / 2.05705710 = 4.4803`
  - Price in Divine: `4.4803 * 0.000574 = **0.002571 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.03111758`
  - Commodity RelativePrice: `1.54261509`
  - Price in Pay Currency: `1.03111758 / 1.54261509 = 0.6684`
  - Price in Divine: `0.6684 * 0.007190 = **0.004806 Divine**`

#### 3. Auditor Analysis & Verdict
> [!NOTE]
> **Actionable Trade**: The spread (+86.9%) is within standard market fluctuation parameters (under 100%). Volume is verified. This represents a legitimate cross-market arbitrage opportunity where the buying power in Chaos differs from Exalted.

---

### [18] Commodity: `uncut-skill-gem-17` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+17189.9%**
- **Executable Volume**: **20 units**
- **Estimated Profit**: **0.4187 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297549,
  "Buy_Pair": "chaos <-> uncut-skill-gem-17",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "10.24253519",
      "RelativePrice": "5.36347388",
      "StockValue": "22.53357741",
      "VolumeTraded": 20,
      "HighestStock": 44
    },
    "payData": {
      "ValueTraded": "107.26947759",
      "RelativePrice": "1.13805947",
      "StockValue": "0E-8",
      "VolumeTraded": 9,
      "HighestStock": 0
    }
  },
  "Sell_Pair_ID": 82298229,
  "Sell_Pair": "uncut-skill-gem-17 <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "529.02694241",
      "RelativePrice": "0.41819942",
      "StockValue": "3672.46099128",
      "VolumeTraded": 1033,
      "HighestStock": 7171
    },
    "payData": {
      "ValueTraded": "432.00000000",
      "RelativePrice": "1.22459940",
      "StockValue": "29.00000000",
      "VolumeTraded": 432,
      "HighestStock": 29
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `1.13805947`
  - Commodity RelativePrice: `5.36347388`
  - Price in Pay Currency: `1.13805947 / 5.36347388 = 0.2122`
  - Price in Divine: `0.2122 * 0.000574 = **0.000122 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.22459940`
  - Commodity RelativePrice: `0.41819942`
  - Price in Pay Currency: `1.22459940 / 0.41819942 = 2.9283`
  - Price in Divine: `2.9283 * 0.007190 = **0.021055 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+17189.9%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [19] Commodity: `eshs-catalyst` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+111.7%**
- **Executable Volume**: **684 units**
- **Estimated Profit**: **0.3932 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297527,
  "Buy_Pair": "chaos <-> eshs-catalyst",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "5077.23903924",
      "RelativePrice": "9.93235904",
      "StockValue": "27434.90568573",
      "VolumeTraded": 684,
      "HighestStock": 3696
    },
    "payData": {
      "ValueTraded": "6793.73358089",
      "RelativePrice": "8.90743691",
      "StockValue": "8915.28547106",
      "VolumeTraded": 570,
      "HighestStock": 748
    }
  },
  "Sell_Pair_ID": 82298175,
  "Sell_Pair": "eshs-catalyst <-> exalted",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "75861.67102494",
      "RelativePrice": "6.99911937",
      "StockValue": "28852.67272739",
      "VolumeTraded": 10220,
      "HighestStock": 3887
    },
    "payData": {
      "ValueTraded": "71531.00000000",
      "RelativePrice": "1.06054258",
      "StockValue": "11988.00000000",
      "VolumeTraded": 71531,
      "HighestStock": 11988
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `8.90743691`
  - Commodity RelativePrice: `9.93235904`
  - Price in Pay Currency: `8.90743691 / 9.93235904 = 0.8968`
  - Price in Divine: `0.8968 * 0.000574 = **0.000515 Divine**`

- **Sell Pricing Path (Market: exalted)**:
  - Pay Currency RelativePrice: `1.06054258`
  - Commodity RelativePrice: `6.99911937`
  - Price in Pay Currency: `1.06054258 / 6.99911937 = 0.1515`
  - Price in Divine: `0.1515 * 0.007190 = **0.001089 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+111.7%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

### [20] Commodity: `breachlords-amalgam` ⚠️ **[SUSPICIOUS SPREAD > 100%]**

- **Calculated Spread**: **+1105567.8%**
- **Executable Volume**: **2 units**
- **Estimated Profit**: **0.3009 Divine**

#### 1. Raw Source Listings
```json
{
  "Buy_Pair_ID": 82297462,
  "Buy_Pair": "chaos <-> breachlords-amalgam",
  "Buy_Market_Data": {
    "commData": {
      "ValueTraded": "1772.83741125",
      "RelativePrice": "667.45452725",
      "StockValue": "2659.25611688",
      "VolumeTraded": 2,
      "HighestStock": 3
    },
    "payData": {
      "ValueTraded": "1334.90905449",
      "RelativePrice": "15.82890546",
      "StockValue": "4743.69467578",
      "VolumeTraded": 112,
      "HighestStock": 398
    }
  },
  "Sell_Pair_ID": 82297734,
  "Sell_Pair": "breachlords-amalgam <-> divine",
  "Sell_Market_Data": {
    "commData": {
      "ValueTraded": "99278.89503020",
      "RelativePrice": "896.37135480",
      "StockValue": "163987.46054095",
      "VolumeTraded": 112,
      "HighestStock": 185
    },
    "payData": {
      "ValueTraded": "100393.59173760",
      "RelativePrice": "134.88980303",
      "StockValue": "123173.11594980",
      "VolumeTraded": 736,
      "HighestStock": 903
    }
  }
}
```

#### 2. Normalization & Divine Conversion Math
- **Buy Pricing Path (Market: chaos)**:
  - Pay Currency RelativePrice: `15.82890546`
  - Commodity RelativePrice: `667.45452725`
  - Price in Pay Currency: `15.82890546 / 667.45452725 = 0.0237`
  - Price in Divine: `0.0237 * 0.000574 = **0.000014 Divine**`

- **Sell Pricing Path (Market: divine)**:
  - Pay Currency RelativePrice: `134.88980303`
  - Commodity RelativePrice: `896.37135480`
  - Price in Pay Currency: `134.88980303 / 896.37135480 = 0.1505`
  - Price in Divine: `0.1505 * 1.000000 = **0.150484 Divine**`

#### 3. Auditor Analysis & Verdict
> [!WARNING]
> **Parser Error Flagged**: The spread (+1105567.8%) is mathematically anomalous. This occurs because GGG represents exchange rates relative to Exalted either as `units/exalted` (RelativePrice > 1) or `exalted/unit` (RelativePrice < 1). Dividing these raw numbers directly without inverting cheap currency ratios causes a double-inversion mathematical error, exaggerating the value of cheap commodities by orders of magnitude. This is a parser anomaly, not an actionable market trade.

---

