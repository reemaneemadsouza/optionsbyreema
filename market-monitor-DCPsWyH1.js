import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from "react";
import { Eye, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
const newsPool = ["RBI keeps repo rate unchanged; focus on inflation target", "FII net buyers; ₹3,245 Cr equity inflow recorded today", "Nifty 50 consolidates near all-time high resistance", "Bank Nifty sees strong PUT writing at 56000 strike", "India VIX drops to 3-month low; signals calm markets", "Options expiry week begins; increased IV across strikes", "Crude oil at $83/bbl; positive for Indian current account", "IT sector rallies 2.1% on strong US tech earnings", "Midcap and Smallcap indices outperform benchmarks", "SEBI tightens F&O rules; impact on retail participation", "Q4 results season: Expectations high for banking sector", "DII continue buying in domestic equities; ₹2,100 Cr"];
function generateFIIDII() {
  const rows = [];
  const today = /* @__PURE__ */ new Date();
  for (let i = 4; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const fiiBuy = Math.round(4e3 + Math.random() * 8e3);
    const fiiSell = Math.round(3e3 + Math.random() * 8e3);
    const diiBuy = Math.round(2e3 + Math.random() * 6e3);
    const diiSell = Math.round(1500 + Math.random() * 5e3);
    rows.push({
      date: d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      }),
      fiiBuy,
      fiiSell,
      fiiNet: fiiBuy - fiiSell,
      diiBuy,
      diiSell,
      diiNet: diiBuy - diiSell
    });
  }
  return rows;
}
const GAINERS_LOSERS = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "SBIN", "AXISBANK", "KOTAKBANK", "LT", "BAJFINANCE", "WIPRO", "TECHM", "MARUTI", "ULTRACEMCO", "ASIANPAINT"];
function generateMovers() {
  const all = GAINERS_LOSERS.map((sym) => {
    const price = Math.round(500 + Math.random() * 3500);
    const pct = (Math.random() - 0.5) * 8;
    return {
      symbol: sym,
      price,
      change: Math.round(price * pct / 100),
      pct: Math.round(pct * 100) / 100
    };
  });
  all.sort((a, b) => b.pct - a.pct);
  return {
    gainers: all.slice(0, 5),
    losers: all.slice(-5).reverse()
  };
}
function MarketMonitor() {
  const [vix, setVix] = useState(14.2);
  const [pcr, setPcr] = useState({
    NIFTY: 1.12,
    BANKNIFTY: 0.95,
    FINNIFTY: 1.08
  });
  const [fiiDii, setFiiDii] = useState(generateFIIDII);
  const [breadth, setBreadth] = useState({
    advances: 1245,
    declines: 542,
    unchanged: 73
  });
  const [movers, setMovers] = useState(generateMovers);
  const [newsIdx, setNewsIdx] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(/* @__PURE__ */ new Date());
  const refresh = useCallback(() => {
    setVix(Math.round((12.5 + Math.random() * 6) * 100) / 100);
    setPcr({
      NIFTY: Math.round((0.75 + Math.random() * 0.7) * 100) / 100,
      BANKNIFTY: Math.round((0.7 + Math.random() * 0.7) * 100) / 100,
      FINNIFTY: Math.round((0.8 + Math.random() * 0.6) * 100) / 100
    });
    setFiiDii(generateFIIDII());
    setBreadth({
      advances: Math.floor(800 + Math.random() * 800),
      declines: Math.floor(200 + Math.random() * 700),
      unchanged: Math.floor(40 + Math.random() * 120)
    });
    setMovers(generateMovers());
    setNewsIdx((i) => (i + 1) % newsPool.length);
    setLastUpdate(/* @__PURE__ */ new Date());
  }, []);
  useEffect(() => {
    const interval = setInterval(refresh, 5e3);
    return () => clearInterval(interval);
  }, [refresh]);
  const total = breadth.advances + breadth.declines + breadth.unchanged;
  const advPct = Math.round(breadth.advances / total * 100);
  const decPct = Math.round(breadth.declines / total * 100);
  return /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 space-y-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3", children: [
      /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-white flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Eye, { className: "w-5 h-5 text-cyan-400" }),
        "Market Monitor"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-gray-500", children: [
        /* @__PURE__ */ jsx(RefreshCw, { className: "w-3 h-3 animate-spin" }),
        lastUpdate.toLocaleTimeString("en-IN")
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-400 uppercase tracking-wider", children: "India VIX" }),
        /* @__PURE__ */ jsx("div", { className: `text-3xl font-bold mt-1 ${vix < 15 ? "text-green-400" : vix < 20 ? "text-yellow-400" : "text-red-400"}`, children: vix }),
        /* @__PURE__ */ jsx("div", { className: `text-xs mt-1 ${vix < 15 ? "text-green-600" : vix < 20 ? "text-yellow-600" : "text-red-600"}`, children: vix < 15 ? "Low - Markets Calm" : vix < 20 ? "Moderate Volatility" : "High - Caution" })
      ] }),
      Object.entries(pcr).map(([idx, val]) => /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-gray-400 uppercase tracking-wider", children: [
          idx,
          " PCR"
        ] }),
        /* @__PURE__ */ jsx("div", { className: `text-3xl font-bold mt-1 ${val > 1.2 ? "text-green-400" : val < 0.8 ? "text-red-400" : "text-yellow-400"}`, children: val }),
        /* @__PURE__ */ jsx("div", { className: `text-xs mt-1 ${val > 1.2 ? "text-green-600" : val < 0.8 ? "text-red-600" : "text-yellow-600"}`, children: val > 1.2 ? "Bullish (PUT heavy)" : val < 0.8 ? "Bearish (CALL heavy)" : "Neutral" })
      ] }, idx))
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 mb-3", children: "Market Breadth (NSE)" }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-4 mb-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-green-400", children: breadth.advances }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500", children: "Advances" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-red-400", children: breadth.declines }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500", children: "Declines" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-gray-400", children: breadth.unchanged }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500", children: "Unchanged" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "h-3 bg-gray-800 rounded-full overflow-hidden flex", children: [
        /* @__PURE__ */ jsx("div", { className: "bg-green-500 h-full transition-all duration-500", style: {
          width: `${advPct}%`
        } }),
        /* @__PURE__ */ jsx("div", { className: "bg-red-500 h-full transition-all duration-500", style: {
          width: `${decPct}%`
        } })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-xs text-gray-500 mt-1", children: [
        /* @__PURE__ */ jsxs("span", { children: [
          advPct,
          "% Advancing"
        ] }),
        /* @__PURE__ */ jsxs("span", { children: [
          decPct,
          "% Declining"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 mb-3", children: "FII / DII Activity (₹ Cr)" }),
      /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "text-xs text-gray-500 border-b border-gray-800", children: [
          /* @__PURE__ */ jsx("th", { className: "text-left py-2", children: "Date" }),
          /* @__PURE__ */ jsx("th", { className: "text-right py-2", children: "FII Buy" }),
          /* @__PURE__ */ jsx("th", { className: "text-right py-2", children: "FII Sell" }),
          /* @__PURE__ */ jsx("th", { className: "text-right py-2", children: "FII Net" }),
          /* @__PURE__ */ jsx("th", { className: "text-right py-2", children: "DII Buy" }),
          /* @__PURE__ */ jsx("th", { className: "text-right py-2", children: "DII Sell" }),
          /* @__PURE__ */ jsx("th", { className: "text-right py-2", children: "DII Net" })
        ] }) }),
        /* @__PURE__ */ jsx("tbody", { children: fiiDii.map((row) => /* @__PURE__ */ jsxs("tr", { className: "border-b border-gray-800/50 hover:bg-gray-800/30", children: [
          /* @__PURE__ */ jsx("td", { className: "py-2 text-gray-300", children: row.date }),
          /* @__PURE__ */ jsx("td", { className: "py-2 text-right text-green-400", children: row.fiiBuy.toLocaleString("en-IN") }),
          /* @__PURE__ */ jsx("td", { className: "py-2 text-right text-red-400", children: row.fiiSell.toLocaleString("en-IN") }),
          /* @__PURE__ */ jsxs("td", { className: `py-2 text-right font-medium ${row.fiiNet > 0 ? "text-green-400" : "text-red-400"}`, children: [
            row.fiiNet > 0 ? "+" : "",
            row.fiiNet.toLocaleString("en-IN")
          ] }),
          /* @__PURE__ */ jsx("td", { className: "py-2 text-right text-green-400", children: row.diiBuy.toLocaleString("en-IN") }),
          /* @__PURE__ */ jsx("td", { className: "py-2 text-right text-red-400", children: row.diiSell.toLocaleString("en-IN") }),
          /* @__PURE__ */ jsxs("td", { className: `py-2 text-right font-medium ${row.diiNet > 0 ? "text-green-400" : "text-red-400"}`, children: [
            row.diiNet > 0 ? "+" : "",
            row.diiNet.toLocaleString("en-IN")
          ] })
        ] }, row.date)) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsxs("h3", { className: "text-sm font-semibold text-green-400 mb-3 flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(TrendingUp, { className: "w-4 h-4" }),
          " Top Gainers"
        ] }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2", children: movers.gainers.map((m) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-gray-300 font-medium", children: m.symbol }),
          /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
            /* @__PURE__ */ jsx("span", { className: "text-sm text-white", children: m.price.toLocaleString("en-IN") }),
            /* @__PURE__ */ jsxs("span", { className: "text-xs text-green-400 ml-2", children: [
              "+",
              m.pct,
              "%"
            ] })
          ] })
        ] }, m.symbol)) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsxs("h3", { className: "text-sm font-semibold text-red-400 mb-3 flex items-center gap-1", children: [
          /* @__PURE__ */ jsx(TrendingDown, { className: "w-4 h-4" }),
          " Top Losers"
        ] }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2", children: movers.losers.map((m) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-gray-300 font-medium", children: m.symbol }),
          /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
            /* @__PURE__ */ jsx("span", { className: "text-sm text-white", children: m.price.toLocaleString("en-IN") }),
            /* @__PURE__ */ jsxs("span", { className: "text-xs text-red-400 ml-2", children: [
              m.pct,
              "%"
            ] })
          ] })
        ] }, m.symbol)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-sm font-semibold text-gray-400 mb-3", children: "Market News" }),
      /* @__PURE__ */ jsx("div", { className: "space-y-2.5", children: [0, 1, 2, 3, 4].map((offset) => /* @__PURE__ */ jsxs("div", { className: "flex gap-3 items-start", children: [
        /* @__PURE__ */ jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-300", children: newsPool[(newsIdx + offset) % newsPool.length] })
      ] }, offset)) })
    ] })
  ] });
}
export {
  MarketMonitor as component
};
