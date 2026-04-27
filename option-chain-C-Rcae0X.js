import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from "react";
import { Link2, RefreshCw } from "lucide-react";
import { g as getIndexSpotPrices, a as generateOptionChainData, b as getCurrentMonthlyExpiry, c as getMonthLabel, d as getATMStrike } from "./router-CblFDxgo.js";
import "@tanstack/react-router";
import "@anthropic-ai/sdk";
const SYMBOLS = ["NIFTY", "BANKNIFTY", "FINNIFTY", "SENSEX", "MIDCPNIFTY", "BANKEX"];
function formatOI(oi) {
  if (oi >= 1e6) return (oi / 1e6).toFixed(2) + "M";
  if (oi >= 1e3) return (oi / 1e3).toFixed(1) + "K";
  return String(oi);
}
function calculateMaxPain(chain) {
  let minLoss = Infinity;
  let maxPainStrike = chain[0]?.strikePrice ?? 0;
  for (const row of chain) {
    const strike = row.strikePrice;
    let totalLoss = 0;
    for (const r of chain) {
      totalLoss += r.CE.openInterest * Math.max(0, strike - r.strikePrice);
      totalLoss += r.PE.openInterest * Math.max(0, r.strikePrice - strike);
    }
    if (totalLoss < minLoss) {
      minLoss = totalLoss;
      maxPainStrike = strike;
    }
  }
  return maxPainStrike;
}
function OptionChain() {
  const [selectedSymbol, setSelectedSymbol] = useState("NIFTY");
  const [prices, setPrices] = useState(getIndexSpotPrices());
  const [chain, setChain] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(/* @__PURE__ */ new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fetchChain = useCallback(async (symbol, spotPrice) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/option-chain?symbol=${symbol}`);
      const json = await res.json();
      if (json.success && json.data?.records?.data) {
        const nseData = json.data.records.data.filter((d) => d.CE && d.PE).map((d) => ({
          strikePrice: d.strikePrice,
          CE: {
            openInterest: d.CE.openInterest,
            changeinOpenInterest: d.CE.changeinOpenInterest,
            totalTradedVolume: d.CE.totalTradedVolume,
            impliedVolatility: d.CE.impliedVolatility,
            lastPrice: d.CE.lastPrice,
            change: d.CE.change
          },
          PE: {
            openInterest: d.PE.openInterest,
            changeinOpenInterest: d.PE.changeinOpenInterest,
            totalTradedVolume: d.PE.totalTradedVolume,
            impliedVolatility: d.PE.impliedVolatility,
            lastPrice: d.PE.lastPrice,
            change: d.PE.change
          }
        }));
        setChain(nseData);
      } else {
        throw new Error("API failed");
      }
    } catch {
      setError("Using simulated data (NSE API unavailable)");
      setChain(generateOptionChainData(symbol, spotPrice));
    }
    setLoading(false);
    setLastUpdate(/* @__PURE__ */ new Date());
  }, []);
  const refresh = useCallback(() => {
    const newPrices = getIndexSpotPrices();
    setPrices(newPrices);
    const spot2 = newPrices[selectedSymbol] ?? 23897;
    fetchChain(selectedSymbol, spot2);
  }, [selectedSymbol, fetchChain]);
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 5e3);
    return () => clearInterval(interval);
  }, [refresh]);
  const spot = prices[selectedSymbol] ?? 23897;
  const atm = getATMStrike(selectedSymbol, spot);
  const maxPain = chain.length > 0 ? calculateMaxPain(chain) : atm;
  const expiry = getCurrentMonthlyExpiry();
  const month = getMonthLabel();
  const maxCEOI = chain.reduce((max, r) => r.CE.openInterest > max.oi ? {
    oi: r.CE.openInterest,
    strike: r.strikePrice
  } : max, {
    oi: 0,
    strike: 0
  });
  const maxPEOI = chain.reduce((max, r) => r.PE.openInterest > max.oi ? {
    oi: r.PE.openInterest,
    strike: r.strikePrice
  } : max, {
    oi: 0,
    strike: 0
  });
  const ceRow = chain.find((r) => r.strikePrice === atm);
  const peRow = chain.find((r) => r.strikePrice === atm);
  const ceLTP = ceRow?.CE.lastPrice ?? 0;
  const peLTP = peRow?.PE.lastPrice ?? 0;
  return /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 space-y-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3", children: [
      /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-white flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Link2, { className: "w-5 h-5 text-purple-400" }),
        "Option Chain"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-gray-500", children: [
        loading && /* @__PURE__ */ jsx(RefreshCw, { className: "w-3 h-3 animate-spin" }),
        lastUpdate.toLocaleTimeString("en-IN")
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: SYMBOLS.map((sym) => /* @__PURE__ */ jsx("button", { onClick: () => setSelectedSymbol(sym), className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedSymbol === sym ? "bg-purple-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`, children: sym }, sym)) }),
    error && /* @__PURE__ */ jsx("div", { className: "text-xs text-yellow-500 bg-yellow-900/10 border border-yellow-800/30 rounded px-3 py-1.5", children: error }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3", children: [{
      label: "Spot Price",
      value: spot.toLocaleString("en-IN"),
      color: "text-white"
    }, {
      label: "ATM Strike",
      value: atm.toLocaleString("en-IN"),
      color: "text-blue-400"
    }, {
      label: "Max Pain",
      value: maxPain.toLocaleString("en-IN"),
      color: "text-yellow-400"
    }, {
      label: "Expiry",
      value: expiry,
      color: "text-purple-400"
    }].map(({
      label,
      value,
      color
    }) => /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-3", children: [
      /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-400", children: label }),
      /* @__PURE__ */ jsx("div", { className: `text-sm font-bold mt-1 ${color}`, children: value })
    ] }, label)) }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-green-900/10 border border-green-800/30 rounded-xl p-3", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs text-green-600 uppercase", children: "Max PE OI (Support)" }),
        /* @__PURE__ */ jsx("div", { className: "text-lg font-bold text-green-400 mt-1", children: maxPEOI.strike.toLocaleString("en-IN") }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500", children: [
          "OI: ",
          formatOI(maxPEOI.oi)
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-red-900/10 border border-red-800/30 rounded-xl p-3", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs text-red-600 uppercase", children: "Max CE OI (Resistance)" }),
        /* @__PURE__ */ jsx("div", { className: "text-lg font-bold text-red-400 mt-1", children: maxCEOI.strike.toLocaleString("en-IN") }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500", children: [
          "OI: ",
          formatOI(maxCEOI.oi)
        ] })
      ] })
    ] }),
    ceLTP > 0 && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-green-800/40 rounded-xl p-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs text-green-500 uppercase tracking-wider mb-2", children: "CE Trade Signal (Bullish)" }),
        /* @__PURE__ */ jsxs("div", { className: "font-mono text-sm space-y-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-white font-bold", children: [
            selectedSymbol,
            " ",
            atm,
            " CE (Monthly - ",
            month,
            ")"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500", children: [
            "Expiry: ",
            expiry
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between mt-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "BUY:" }),
            /* @__PURE__ */ jsx("span", { className: "text-green-400 font-bold", children: ceLTP })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "SL:" }),
            /* @__PURE__ */ jsx("span", { className: "text-red-400 font-bold", children: Math.round(ceLTP * 0.8 * 100) / 100 })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Target:" }),
            /* @__PURE__ */ jsx("span", { className: "text-green-400 font-bold", children: Math.round(ceLTP * 2 * 100) / 100 })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-red-800/40 rounded-xl p-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs text-red-500 uppercase tracking-wider mb-2", children: "PE Trade Signal (Bearish)" }),
        /* @__PURE__ */ jsxs("div", { className: "font-mono text-sm space-y-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-white font-bold", children: [
            selectedSymbol,
            " ",
            atm,
            " PE (Monthly - ",
            month,
            ")"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-500", children: [
            "Expiry: ",
            expiry
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between mt-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "BUY:" }),
            /* @__PURE__ */ jsx("span", { className: "text-green-400 font-bold", children: peLTP })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "SL:" }),
            /* @__PURE__ */ jsx("span", { className: "text-red-400 font-bold", children: Math.round(peLTP * 0.8 * 100) / 100 })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsx("span", { className: "text-gray-400", children: "Target:" }),
            /* @__PURE__ */ jsx("span", { className: "text-green-400 font-bold", children: Math.round(peLTP * 2 * 100) / 100 })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "bg-gray-900 border border-gray-800 rounded-xl overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-xs", children: [
      /* @__PURE__ */ jsxs("thead", { children: [
        /* @__PURE__ */ jsxs("tr", { className: "bg-gray-800 text-gray-400", children: [
          /* @__PURE__ */ jsx("th", { className: "px-2 py-2 text-right", colSpan: 5, children: "CALLS" }),
          /* @__PURE__ */ jsx("th", { className: "px-3 py-2 text-center bg-blue-900/30 text-blue-300 font-bold", children: "STRIKE" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-2 text-left", colSpan: 5, children: "PUTS" })
        ] }),
        /* @__PURE__ */ jsxs("tr", { className: "bg-gray-800/80 text-gray-500 border-b border-gray-700", children: [
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-right", children: "OI" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-right", children: "Chng OI" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-right", children: "Vol" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-right", children: "IV" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-right", children: "LTP" }),
          /* @__PURE__ */ jsx("th", { className: "px-3 py-1.5 text-center bg-blue-900/20" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-left", children: "LTP" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-left", children: "IV" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-left", children: "Vol" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-left", children: "Chng OI" }),
          /* @__PURE__ */ jsx("th", { className: "px-2 py-1.5 text-left", children: "OI" })
        ] })
      ] }),
      /* @__PURE__ */ jsx("tbody", { children: chain.map((row) => {
        const isATM = row.strikePrice === atm;
        return /* @__PURE__ */ jsxs("tr", { className: `border-b border-gray-800/50 hover:bg-gray-800/30 ${isATM ? "bg-blue-900/10" : ""}`, children: [
          /* @__PURE__ */ jsx("td", { className: "px-2 py-1.5 text-right text-gray-300", children: formatOI(row.CE.openInterest) }),
          /* @__PURE__ */ jsxs("td", { className: `px-2 py-1.5 text-right ${row.CE.changeinOpenInterest > 0 ? "text-green-400" : "text-red-400"}`, children: [
            row.CE.changeinOpenInterest > 0 ? "+" : "",
            formatOI(row.CE.changeinOpenInterest)
          ] }),
          /* @__PURE__ */ jsx("td", { className: "px-2 py-1.5 text-right text-gray-400", children: formatOI(row.CE.totalTradedVolume) }),
          /* @__PURE__ */ jsxs("td", { className: "px-2 py-1.5 text-right text-yellow-400", children: [
            row.CE.impliedVolatility.toFixed(1),
            "%"
          ] }),
          /* @__PURE__ */ jsx("td", { className: `px-2 py-1.5 text-right font-medium ${row.CE.change > 0 ? "text-green-400" : row.CE.change < 0 ? "text-red-400" : "text-gray-300"}`, children: row.CE.lastPrice }),
          /* @__PURE__ */ jsxs("td", { className: `px-3 py-1.5 text-center font-bold ${isATM ? "text-blue-300 bg-blue-900/20" : "text-gray-300"}`, children: [
            row.strikePrice,
            isATM ? " ★" : ""
          ] }),
          /* @__PURE__ */ jsx("td", { className: `px-2 py-1.5 text-left font-medium ${row.PE.change > 0 ? "text-green-400" : row.PE.change < 0 ? "text-red-400" : "text-gray-300"}`, children: row.PE.lastPrice }),
          /* @__PURE__ */ jsxs("td", { className: "px-2 py-1.5 text-left text-yellow-400", children: [
            row.PE.impliedVolatility.toFixed(1),
            "%"
          ] }),
          /* @__PURE__ */ jsx("td", { className: "px-2 py-1.5 text-left text-gray-400", children: formatOI(row.PE.totalTradedVolume) }),
          /* @__PURE__ */ jsxs("td", { className: `px-2 py-1.5 text-left ${row.PE.changeinOpenInterest > 0 ? "text-green-400" : "text-red-400"}`, children: [
            row.PE.changeinOpenInterest > 0 ? "+" : "",
            formatOI(row.PE.changeinOpenInterest)
          ] }),
          /* @__PURE__ */ jsx("td", { className: "px-2 py-1.5 text-left text-gray-300", children: formatOI(row.PE.openInterest) })
        ] }, row.strikePrice);
      }) })
    ] }) }) })
  ] });
}
export {
  OptionChain as component
};
