import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from "react";
import { Zap, RefreshCw, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { g as getIndexSpotPrices, b as getCurrentMonthlyExpiry, c as getMonthLabel, e as generateOHLCV, d as getATMStrike } from "./router-CblFDxgo.js";
import { c as calculateRSI, a as calculateMACD, b as calculateEMA, d as calculateVWAP, g as generateSignal } from "./indicators-oxD0_Ekz.js";
import "@tanstack/react-router";
import "@anthropic-ai/sdk";
const SYMBOLS = ["NIFTY", "BANKNIFTY", "FINNIFTY", "SENSEX", "MIDCPNIFTY", "BANKEX"];
const STOCKS = ["RELIANCE", "TCS", "HDFC BANK", "INFOSYS", "ICICI BANK"];
function computeSignalData(symbol, spotPrice) {
  const vol = symbol === "BANKNIFTY" ? 8e-3 : symbol === "SENSEX" ? 6e-3 : 6e-3;
  const bars = generateOHLCV(spotPrice, vol, 100);
  const closes = bars.map((b) => b.close);
  const volumes = bars.map((b) => b.volume);
  const rsi = calculateRSI(closes);
  const {
    macd,
    signal: macdSignal,
    histogram
  } = calculateMACD(closes);
  const ema9Arr = calculateEMA(closes, 9);
  const ema20Arr = calculateEMA(closes, 20);
  const ema50Arr = calculateEMA(closes, 50);
  const vwap = calculateVWAP(closes, volumes);
  const ema9 = ema9Arr[ema9Arr.length - 1] ?? spotPrice;
  const ema20 = ema20Arr[ema20Arr.length - 1] ?? spotPrice;
  const ema50 = ema50Arr[ema50Arr.length - 1] ?? spotPrice;
  const {
    signal: sig,
    strength,
    reason
  } = generateSignal(rsi, macd, ema9, ema50, spotPrice);
  const slPct = sig === "BUY" ? -8e-3 : sig === "SELL" ? 8e-3 : -5e-3;
  const tgtPct = sig === "BUY" ? 0.018 : sig === "SELL" ? -0.018 : 0.01;
  const entry = Math.round(spotPrice * 100) / 100;
  const stopLoss = Math.round(spotPrice * (1 + slPct) * 100) / 100;
  const target = Math.round(spotPrice * (1 + tgtPct) * 100) / 100;
  const indicators = {
    rsi: Math.round(rsi * 100) / 100,
    macd: Math.round(macd * 100) / 100,
    macdSignal: Math.round(macdSignal * 100) / 100,
    macdHistogram: Math.round(histogram * 100) / 100,
    ema9: Math.round(ema9 * 100) / 100,
    ema20: Math.round(ema20 * 100) / 100,
    ema50: Math.round(ema50 * 100) / 100,
    vwap: Math.round(vwap * 100) / 100
  };
  const patterns = [{
    name: "Bullish Engulfing",
    found: rsi < 45 && macd > 0,
    bias: "bullish"
  }, {
    name: "Bearish Divergence",
    found: rsi > 65 && macd < 0,
    bias: "bearish"
  }, {
    name: "Golden Cross (EMA 9/20)",
    found: ema9 > ema20,
    bias: "bullish"
  }, {
    name: "Death Cross (EMA 9/20)",
    found: ema9 < ema20,
    bias: "bearish"
  }, {
    name: "VWAP Support",
    found: spotPrice > vwap,
    bias: "bullish"
  }, {
    name: "VWAP Resistance",
    found: spotPrice < vwap,
    bias: "bearish"
  }];
  const atmStrike = getATMStrike(symbol, spotPrice);
  const optionType = sig === "SELL" ? "PE" : "CE";
  const optionStrike = sig === "BUY" ? atmStrike : sig === "SELL" ? atmStrike : atmStrike;
  const optionLTP = Math.round((spotPrice * 8e-3 + Math.random() * spotPrice * 5e-3) * 100) / 100;
  const optionSL = Math.round(optionLTP * 0.85 * 100) / 100;
  const optionTarget = Math.round(optionLTP * 2.2 * 100) / 100;
  return {
    indicators,
    signal: {
      signal: sig,
      strength,
      entry,
      stopLoss,
      target,
      reason
    },
    patterns,
    optionRec: {
      strike: optionStrike,
      type: optionType,
      month: getMonthLabel(),
      buy: optionLTP,
      sl: optionSL,
      target: optionTarget,
      expiry: getCurrentMonthlyExpiry()
    }
  };
}
function SignalBadge({
  signal
}) {
  if (signal === "BUY") return /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1 text-green-400 font-bold", children: [
    /* @__PURE__ */ jsx(TrendingUp, { className: "w-4 h-4" }),
    " BUY"
  ] });
  if (signal === "SELL") return /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1 text-red-400 font-bold", children: [
    /* @__PURE__ */ jsx(TrendingDown, { className: "w-4 h-4" }),
    " SELL"
  ] });
  return /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1 text-yellow-400 font-bold", children: [
    /* @__PURE__ */ jsx(Minus, { className: "w-4 h-4" }),
    " HOLD"
  ] });
}
function AISignals() {
  const [selectedSymbol, setSelectedSymbol] = useState("NIFTY");
  const [prices, setPrices] = useState(getIndexSpotPrices());
  const [data, setData] = useState(() => {
    const p = getIndexSpotPrices();
    return computeSignalData("NIFTY", p["NIFTY"] ?? 23897);
  });
  const [lastUpdate, setLastUpdate] = useState(/* @__PURE__ */ new Date());
  const refresh = useCallback(() => {
    const newPrices = getIndexSpotPrices();
    setPrices(newPrices);
    const spotPrice2 = newPrices[selectedSymbol] ?? 23897;
    setData(computeSignalData(selectedSymbol, spotPrice2));
    setLastUpdate(/* @__PURE__ */ new Date());
  }, [selectedSymbol]);
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 5e3);
    return () => clearInterval(interval);
  }, [refresh]);
  const spotPrice = prices[selectedSymbol] ?? 23897;
  const {
    indicators,
    signal,
    patterns,
    optionRec
  } = data;
  const signalBg = signal.signal === "BUY" ? "bg-green-900/20 border-green-800" : signal.signal === "SELL" ? "bg-red-900/20 border-red-800" : "bg-yellow-900/20 border-yellow-800";
  return /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 space-y-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3", children: [
      /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-white flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Zap, { className: "w-5 h-5 text-yellow-400" }),
        "AI Signal Analysis"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-gray-500", children: [
        /* @__PURE__ */ jsx(RefreshCw, { className: "w-3 h-3 animate-spin" }),
        "Updated ",
        lastUpdate.toLocaleTimeString("en-IN")
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: [...SYMBOLS, ...STOCKS].map((sym) => /* @__PURE__ */ jsx("button", { onClick: () => setSelectedSymbol(sym), className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedSymbol === sym ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`, children: sym }, sym)) }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-end justify-between", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "text-sm text-gray-400", children: [
            selectedSymbol,
            " Spot"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-4xl font-bold text-white mt-1", children: spotPrice.toLocaleString("en-IN") })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
          /* @__PURE__ */ jsx("div", { className: "text-sm text-gray-500", children: "Signal Strength" }),
          /* @__PURE__ */ jsxs("div", { className: "text-2xl font-bold text-blue-400", children: [
            signal.strength,
            "%"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-3 h-2 bg-gray-800 rounded-full overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: `h-full rounded-full transition-all duration-500 ${signal.signal === "BUY" ? "bg-green-400" : signal.signal === "SELL" ? "bg-red-400" : "bg-yellow-400"}`, style: {
        width: `${signal.strength}%`
      } }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider", children: "Technical Indicators" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-3", children: [{
          label: "RSI (14)",
          value: indicators.rsi.toFixed(2),
          status: indicators.rsi < 30 ? "Oversold" : indicators.rsi > 70 ? "Overbought" : "Neutral",
          color: indicators.rsi < 30 ? "text-green-400" : indicators.rsi > 70 ? "text-red-400" : "text-yellow-400"
        }, {
          label: "MACD",
          value: indicators.macd.toFixed(2),
          status: indicators.macd > 0 ? "Bullish" : "Bearish",
          color: indicators.macd > 0 ? "text-green-400" : "text-red-400"
        }, {
          label: "Signal Line",
          value: indicators.macdSignal.toFixed(2),
          status: `Histogram: ${indicators.macdHistogram.toFixed(2)}`,
          color: "text-blue-400"
        }, {
          label: "EMA 9",
          value: indicators.ema9.toLocaleString("en-IN"),
          status: spotPrice > indicators.ema9 ? "Above EMA" : "Below EMA",
          color: spotPrice > indicators.ema9 ? "text-green-400" : "text-red-400"
        }, {
          label: "EMA 20",
          value: indicators.ema20.toLocaleString("en-IN"),
          status: spotPrice > indicators.ema20 ? "Above EMA" : "Below EMA",
          color: spotPrice > indicators.ema20 ? "text-green-400" : "text-red-400"
        }, {
          label: "EMA 50",
          value: indicators.ema50.toLocaleString("en-IN"),
          status: spotPrice > indicators.ema50 ? "Above EMA" : "Below EMA",
          color: spotPrice > indicators.ema50 ? "text-green-400" : "text-red-400"
        }, {
          label: "VWAP",
          value: indicators.vwap.toLocaleString("en-IN"),
          status: spotPrice > indicators.vwap ? "Above VWAP" : "Below VWAP",
          color: spotPrice > indicators.vwap ? "text-green-400" : "text-red-400"
        }].map(({
          label,
          value,
          status,
          color
        }) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between py-1.5 border-b border-gray-800 last:border-0", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-gray-400", children: label }),
          /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
            /* @__PURE__ */ jsx("span", { className: "text-sm font-mono font-medium text-white", children: value }),
            /* @__PURE__ */ jsx("span", { className: `text-xs ml-2 ${color}`, children: status })
          ] })
        ] }, label)) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: `border rounded-xl p-5 ${signalBg}`, children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
            /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 uppercase tracking-wider", children: "Trade Signal" }),
            /* @__PURE__ */ jsx(SignalBadge, { signal: signal.signal })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "bg-gray-900/60 rounded-lg p-3 text-center", children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500", children: "Entry" }),
              /* @__PURE__ */ jsx("div", { className: "text-sm font-bold text-white mt-1", children: signal.entry.toLocaleString("en-IN") })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-gray-900/60 rounded-lg p-3 text-center", children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500", children: "Stop Loss" }),
              /* @__PURE__ */ jsx("div", { className: "text-sm font-bold text-red-400 mt-1", children: signal.stopLoss.toLocaleString("en-IN") })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-gray-900/60 rounded-lg p-3 text-center", children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500", children: "Target" }),
              /* @__PURE__ */ jsx("div", { className: "text-sm font-bold text-green-400 mt-1", children: signal.target.toLocaleString("en-IN") })
            ] })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-400 mt-3", children: signal.reason })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-700 rounded-xl p-4", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider", children: "Option Trade Recommendation" }),
          /* @__PURE__ */ jsxs("div", { className: "font-mono text-sm space-y-1.5", children: [
            /* @__PURE__ */ jsxs("div", { className: "text-white font-bold text-base", children: [
              selectedSymbol,
              " ",
              optionRec.strike,
              " ",
              optionRec.type,
              " (Monthly - ",
              optionRec.month,
              ")"
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500", children: [
              "Expiry: ",
              optionRec.expiry
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-2 space-y-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "BUY:" }),
                /* @__PURE__ */ jsx("span", { className: "text-green-400 font-bold", children: optionRec.buy })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Stoploss:" }),
                /* @__PURE__ */ jsx("span", { className: "text-red-400 font-bold", children: optionRec.sl })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Target:" }),
                /* @__PURE__ */ jsx("span", { className: "text-green-400 font-bold", children: optionRec.target })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between border-t border-gray-800 pt-1 mt-1", children: [
                /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "R:R Ratio:" }),
                /* @__PURE__ */ jsxs("span", { className: "text-blue-400 font-bold", children: [
                  "1:",
                  ((optionRec.target - optionRec.buy) / (optionRec.buy - optionRec.sl)).toFixed(1)
                ] })
              ] })
            ] })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider", children: "Pattern Analysis" }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2", children: patterns.map((p) => /* @__PURE__ */ jsxs("div", { className: `flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${p.found ? p.bias === "bullish" ? "bg-green-900/20 border border-green-800 text-green-400" : p.bias === "bearish" ? "bg-red-900/20 border border-red-800 text-red-400" : "bg-yellow-900/20 border border-yellow-800 text-yellow-400" : "bg-gray-800/50 border border-gray-700 text-gray-600"}`, children: [
        /* @__PURE__ */ jsx("div", { className: `w-2 h-2 rounded-full shrink-0 ${p.found ? p.bias === "bullish" ? "bg-green-400" : "bg-red-400" : "bg-gray-600"}` }),
        p.name
      ] }, p.name)) })
    ] })
  ] });
}
export {
  AISignals as component
};
