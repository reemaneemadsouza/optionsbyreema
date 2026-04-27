import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from "react";
import { FileBarChart, RefreshCw } from "lucide-react";
import { g as getIndexSpotPrices, c as getMonthLabel, b as getCurrentMonthlyExpiry, e as generateOHLCV, a as generateOptionChainData, d as getATMStrike } from "./router-CblFDxgo.js";
import { c as calculateRSI, a as calculateMACD, b as calculateEMA, g as generateSignal } from "./indicators-oxD0_Ekz.js";
import "@tanstack/react-router";
import "@anthropic-ai/sdk";
const INDICES = [{
  label: "Nifty 50",
  symbol: "NIFTY",
  strike_interval: 50
}, {
  label: "Bank Nifty",
  symbol: "BANKNIFTY",
  strike_interval: 100
}, {
  label: "Fin Nifty",
  symbol: "FINNIFTY",
  strike_interval: 50
}, {
  label: "Nifty Midcap Select",
  symbol: "MIDCPNIFTY",
  strike_interval: 25
}, {
  label: "BSE Sensex",
  symbol: "SENSEX",
  strike_interval: 100
}, {
  label: "BSE Bankex",
  symbol: "BANKEX",
  strike_interval: 100
}];
function computeAnalysis(symbol, label, spotPrice) {
  const vol = symbol === "BANKNIFTY" || symbol === "BANKEX" ? 9e-3 : symbol === "SENSEX" ? 6e-3 : 7e-3;
  const bars = generateOHLCV(spotPrice, vol, 100);
  const closes = bars.map((b) => b.close);
  const rsi = calculateRSI(closes);
  const {
    macd
  } = calculateMACD(closes);
  const ema9 = calculateEMA(closes, 9);
  const ema21 = calculateEMA(closes, 21);
  const e9 = ema9[ema9.length - 1] ?? spotPrice;
  const e21 = ema21[ema21.length - 1] ?? spotPrice;
  const {
    signal,
    strength,
    reason
  } = generateSignal(rsi, macd, e9, e21, spotPrice);
  const bias = signal === "BUY" ? "bullish" : signal === "SELL" ? "bearish" : "neutral";
  const interval = symbol === "BANKNIFTY" || symbol === "BANKEX" || symbol === "SENSEX" ? 100 : symbol === "MIDCPNIFTY" ? 25 : 50;
  const atmStrike = getATMStrike(symbol, spotPrice);
  let ceStrike = atmStrike;
  let peStrike = atmStrike;
  let ceType = "ATM";
  let peType = "ATM";
  if (bias === "bullish") {
    ceStrike = atmStrike;
    peStrike = atmStrike + interval;
    peType = "OTM";
  } else if (bias === "bearish") {
    peStrike = atmStrike;
    ceStrike = atmStrike - interval;
    ceType = "OTM";
  }
  const chainData = generateOptionChainData(symbol, spotPrice);
  const ceRow = chainData.find((r) => r.strikePrice === ceStrike) ?? chainData[Math.floor(chainData.length / 2)];
  const peRow = chainData.find((r) => r.strikePrice === peStrike) ?? chainData[Math.floor(chainData.length / 2)];
  const ceLTP = ceRow?.CE.lastPrice ?? Math.round(spotPrice * 7e-3);
  const peLTP = peRow?.PE.lastPrice ?? Math.round(spotPrice * 7e-3);
  let entryMethod = "A";
  let entryMethodDesc = "";
  if (bias === "bullish") {
    entryMethod = "A";
    entryMethodDesc = "Method A: Buy ATM CE on dip to EMA support. Place order at or below VWAP.";
  } else if (bias === "bearish") {
    entryMethod = "B";
    entryMethodDesc = "Method B: Buy ATM PE on rally to resistance. Wait for price rejection confirmation.";
  } else {
    entryMethod = "C";
    entryMethodDesc = "Method C: Iron Condor - Sell OTM CE+PE, buy further OTM for hedge. Range-bound strategy.";
  }
  let strategy = "";
  let strategyReason = reason;
  if (bias === "bullish") {
    strategy = rsi < 40 ? "Long CE + Bull Call Spread" : "Long ATM CE";
  } else if (bias === "bearish") {
    strategy = rsi > 60 ? "Long PE + Bear Put Spread" : "Long ATM PE";
  } else {
    strategy = "Iron Condor / Short Straddle";
  }
  const delta = bias === "bullish" ? 0.52 : bias === "bearish" ? -0.52 : 0.5;
  const theta = -Math.round(ceLTP * 0.03 * 100) / 100;
  const vega = Math.round(spotPrice * 3e-4 * 100) / 100;
  const gamma = Math.round(15e-4 / spotPrice * 1e4) / 1e4;
  const rr = 2.2;
  return {
    symbol,
    label,
    spotPrice,
    atmStrike,
    expiry: getCurrentMonthlyExpiry(),
    month: getMonthLabel(),
    bias,
    biasStrength: strength,
    recommendedCE: {
      strike: ceStrike,
      type: ceType,
      ltp: ceLTP,
      sl: Math.round(ceLTP * 0.78 * 100) / 100,
      target: Math.round(ceLTP * 2.2 * 100) / 100
    },
    recommendedPE: {
      strike: peStrike,
      type: peType,
      ltp: peLTP,
      sl: Math.round(peLTP * 0.78 * 100) / 100,
      target: Math.round(peLTP * 2.2 * 100) / 100
    },
    greeks: {
      delta,
      theta,
      vega,
      gamma
    },
    strategy,
    strategyReason,
    entryMethod,
    entryMethodDesc,
    rr,
    rsi: Math.round(rsi * 100) / 100,
    macd: Math.round(macd * 100) / 100
  };
}
function AnalysisCard({
  result
}) {
  const biasBg = result.bias === "bullish" ? "border-green-800/50" : result.bias === "bearish" ? "border-red-800/50" : "border-yellow-800/50";
  const biasColor = result.bias === "bullish" ? "text-green-400" : result.bias === "bearish" ? "text-red-400" : "text-yellow-400";
  return /* @__PURE__ */ jsxs("div", { className: `bg-gray-900 border rounded-xl p-5 ${biasBg}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white", children: result.label }),
        /* @__PURE__ */ jsxs("div", { className: "text-sm text-gray-400 mt-0.5", children: [
          "Spot: ",
          /* @__PURE__ */ jsx("span", { className: "text-white font-medium", children: result.spotPrice.toLocaleString("en-IN") }),
          " | ATM: ",
          /* @__PURE__ */ jsx("span", { className: "text-blue-400 font-medium", children: result.atmStrike }),
          " | Expiry: ",
          /* @__PURE__ */ jsx("span", { className: "text-purple-400", children: result.expiry })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
        /* @__PURE__ */ jsx("div", { className: `text-sm font-bold uppercase ${biasColor}`, children: result.bias }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500", children: [
          "Strength: ",
          result.biasStrength,
          "%"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-4 mb-4 text-xs", children: [
      /* @__PURE__ */ jsxs("span", { className: "text-gray-400", children: [
        "RSI: ",
        /* @__PURE__ */ jsx("span", { className: result.rsi < 30 ? "text-green-400" : result.rsi > 70 ? "text-red-400" : "text-white", children: result.rsi })
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "text-gray-400", children: [
        "MACD: ",
        /* @__PURE__ */ jsx("span", { className: result.macd > 0 ? "text-green-400" : "text-red-400", children: result.macd })
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "text-gray-400", children: [
        "Strategy: ",
        /* @__PURE__ */ jsx("span", { className: "text-yellow-400", children: result.strategy })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3 mb-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-green-900/10 border border-green-800/30 rounded-lg p-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-green-500 mb-1", children: [
          result.recommendedCE.type,
          " CE Recommendation"
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "font-mono text-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-white font-bold", children: [
            result.symbol,
            " ",
            result.recommendedCE.strike,
            " CE"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500 mb-1", children: [
            "(",
            result.month,
            ")"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs space-y-0.5", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Buy: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: result.recommendedCE.ltp })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "SL: " }),
              /* @__PURE__ */ jsx("span", { className: "text-red-400", children: result.recommendedCE.sl })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Tgt: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: result.recommendedCE.target })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-red-900/10 border border-red-800/30 rounded-lg p-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-red-500 mb-1", children: [
          result.recommendedPE.type,
          " PE Recommendation"
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "font-mono text-sm", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-white font-bold", children: [
            result.symbol,
            " ",
            result.recommendedPE.strike,
            " PE"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500 mb-1", children: [
            "(",
            result.month,
            ")"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs space-y-0.5", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Buy: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: result.recommendedPE.ltp })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "SL: " }),
              /* @__PURE__ */ jsx("span", { className: "text-red-400", children: result.recommendedPE.sl })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Tgt: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: result.recommendedPE.target })
            ] })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-800/50 rounded-lg p-3 mb-3", children: [
      /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-400 mb-2 font-semibold", children: "Greeks (ATM)" }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-4 gap-2 text-xs text-center", children: [{
        label: "Delta",
        value: result.greeks.delta.toFixed(2),
        color: result.greeks.delta > 0 ? "text-green-400" : "text-red-400"
      }, {
        label: "Theta",
        value: result.greeks.theta.toFixed(2),
        color: "text-red-400"
      }, {
        label: "Vega",
        value: result.greeks.vega.toFixed(2),
        color: "text-blue-400"
      }, {
        label: "Gamma",
        value: result.greeks.gamma.toFixed(4),
        color: "text-yellow-400"
      }].map(({
        label,
        value,
        color
      }) => /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { className: "text-gray-500", children: label }),
        /* @__PURE__ */ jsx("div", { className: `font-mono font-medium ${color}`, children: value })
      ] }, label)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-blue-900/10 border border-blue-800/30 rounded-lg p-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "text-xs text-blue-400 font-semibold mb-1", children: [
        "Entry Method ",
        result.entryMethod,
        " | R:R = 1:",
        result.rr
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-400", children: result.entryMethodDesc }),
      /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 mt-1", children: result.strategyReason })
    ] })
  ] });
}
function FileAnalysis() {
  const [selected, setSelected] = useState(["NIFTY", "BANKNIFTY"]);
  const [prices, setPrices] = useState(getIndexSpotPrices());
  const [results, setResults] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(/* @__PURE__ */ new Date());
  const refresh = useCallback(() => {
    const newPrices = getIndexSpotPrices();
    setPrices(newPrices);
    const newResults = INDICES.filter((idx) => selected.includes(idx.symbol)).map((idx) => computeAnalysis(idx.symbol, idx.label, newPrices[idx.symbol] ?? 23897));
    setResults(newResults);
    setLastUpdate(/* @__PURE__ */ new Date());
  }, [selected]);
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 5e3);
    return () => clearInterval(interval);
  }, [refresh]);
  function toggleSymbol(sym) {
    setSelected((prev) => prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]);
  }
  return /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 space-y-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3", children: [
      /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-white flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(FileBarChart, { className: "w-5 h-5 text-orange-400" }),
        "File / Index Analysis"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-gray-500", children: [
        /* @__PURE__ */ jsx(RefreshCw, { className: "w-3 h-3 animate-spin" }),
        lastUpdate.toLocaleTimeString("en-IN")
      ] })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-400", children: "Full technical analysis for monthly expiry options. Select indices to analyze:" }),
    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: INDICES.map(({
      label,
      symbol
    }) => /* @__PURE__ */ jsx("button", { onClick: () => toggleSymbol(symbol), className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selected.includes(symbol) ? "bg-orange-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`, children: label }, symbol)) }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 xl:grid-cols-2 gap-4", children: results.map((r) => /* @__PURE__ */ jsx(AnalysisCard, { result: r }, r.symbol)) }),
    results.length === 0 && /* @__PURE__ */ jsx("div", { className: "text-center py-12 text-gray-500", children: "Select at least one index to view analysis" })
  ] });
}
export {
  FileAnalysis as component
};
