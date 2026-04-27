import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Activity, Zap, BarChart2, Link2, Eye, FileBarChart, Brain, TrendingUp, TrendingDown } from "lucide-react";
import { g as getIndexSpotPrices } from "./router-CblFDxgo.js";
import "@anthropic-ai/sdk";
const indexSymbols = ["NIFTY", "BANKNIFTY", "FINNIFTY", "SENSEX", "MIDCPNIFTY", "BANKEX"];
const newsItems = ["RBI holds repo rate steady at 6.5%; markets react positively", "FII net buyers in equity segment; ₹2,340 Cr inflow today", "Nifty IT index surges 1.8% on strong quarterly results", "Bank Nifty tests key resistance at 56500 level", "India VIX falls to 13.8; signals reduced market volatility", "Options expiry week: Max pain at 23800 for Nifty", "Crude oil softens; positive for Indian markets", "Midcap index outperforms benchmarks for 3rd consecutive session"];
const quickLinks = [{
  to: "/ai-signals",
  label: "AI Signals",
  icon: Zap,
  desc: "Real-time trade signals",
  color: "text-yellow-400"
}, {
  to: "/trading-view",
  label: "Live Charts",
  icon: BarChart2,
  desc: "TradingView advanced charts",
  color: "text-blue-400"
}, {
  to: "/option-chain",
  label: "Option Chain",
  icon: Link2,
  desc: "Full OI & greeks data",
  color: "text-purple-400"
}, {
  to: "/market-monitor",
  label: "Market Monitor",
  icon: Eye,
  desc: "VIX, PCR, FII/DII",
  color: "text-cyan-400"
}, {
  to: "/file-analysis",
  label: "File Analysis",
  icon: FileBarChart,
  desc: "Monthly expiry analysis",
  color: "text-orange-400"
}, {
  to: "/ai-brain",
  label: "AI Brain",
  icon: Brain,
  desc: "Ask your AI trader",
  color: "text-green-400"
}];
function IndexCard({
  symbol,
  price,
  prevPrice
}) {
  const change = price - prevPrice;
  const changePct = change / prevPrice * 100;
  const isUp = change >= 0;
  return /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-2", children: [
      /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-gray-400", children: symbol }),
      isUp ? /* @__PURE__ */ jsx(TrendingUp, { className: "w-4 h-4 text-green-400" }) : /* @__PURE__ */ jsx(TrendingDown, { className: "w-4 h-4 text-red-400" })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "text-xl font-bold text-white", children: price.toLocaleString("en-IN") }),
    /* @__PURE__ */ jsxs("div", { className: `text-sm font-medium mt-1 ${isUp ? "text-green-400" : "text-red-400"}`, children: [
      isUp ? "+" : "",
      change.toFixed(2),
      " (",
      isUp ? "+" : "",
      changePct.toFixed(2),
      "%)"
    ] })
  ] });
}
function Home() {
  const [prices, setPrices] = useState(getIndexSpotPrices());
  const [prevPrices, setPrevPrices] = useState({
    ...prices
  });
  const [vix, setVix] = useState(13.85);
  const [newsIdx, setNewsIdx] = useState(0);
  const [time, setTime] = useState(/* @__PURE__ */ new Date());
  useEffect(() => {
    const interval = setInterval(() => {
      setPrevPrices({
        ...prices
      });
      setPrices(getIndexSpotPrices());
      setVix(Math.round((13 + Math.random() * 4) * 100) / 100);
      setTime(/* @__PURE__ */ new Date());
      setNewsIdx((i) => (i + 1) % newsItems.length);
    }, 5e3);
    return () => clearInterval(interval);
  }, [prices]);
  return /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("h1", { className: "text-2xl font-bold text-white flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Activity, { className: "w-6 h-6 text-green-400" }),
          "Trading Dashboard"
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "text-sm text-gray-500 mt-1", children: [
          time.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          }),
          " IST"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2", children: [
        /* @__PURE__ */ jsx("div", { className: "w-2 h-2 rounded-full bg-green-400 animate-pulse" }),
        /* @__PURE__ */ jsx("span", { className: "text-sm text-gray-300", children: "Live" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h2", { className: "text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3", children: "Market Indices" }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3", children: indexSymbols.map((sym) => /* @__PURE__ */ jsx(IndexCard, { symbol: sym, price: prices[sym] || 0, prevPrice: prevPrices[sym] || prices[sym] || 0 }, sym)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-sm text-gray-400 mb-1", children: "India VIX" }),
        /* @__PURE__ */ jsx("div", { className: `text-3xl font-bold ${vix < 15 ? "text-green-400" : vix < 20 ? "text-yellow-400" : "text-red-400"}`, children: vix }),
        /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500 mt-1", children: vix < 15 ? "Low Volatility - Bullish" : vix < 20 ? "Moderate Volatility" : "High Volatility - Caution" }),
        /* @__PURE__ */ jsx("div", { className: "mt-3 h-1.5 bg-gray-800 rounded-full overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: `h-full rounded-full transition-all duration-500 ${vix < 15 ? "bg-green-400" : vix < 20 ? "bg-yellow-400" : "bg-red-400"}`, style: {
          width: `${Math.min(vix / 40 * 100, 100)}%`
        } }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-sm text-gray-400 mb-3", children: "Market News Feed" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2", children: [newsItems[newsIdx], newsItems[(newsIdx + 1) % newsItems.length], newsItems[(newsIdx + 2) % newsItems.length]].map((item, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2 text-sm", children: [
          /* @__PURE__ */ jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" }),
          /* @__PURE__ */ jsx("span", { className: "text-gray-300", children: item })
        ] }, i)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h2", { className: "text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3", children: "Quick Access" }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3", children: quickLinks.map(({
        to,
        label,
        icon: Icon,
        desc,
        color
      }) => /* @__PURE__ */ jsxs(Link, { to, className: "bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-600 hover:bg-gray-800 transition-all group", children: [
        /* @__PURE__ */ jsx(Icon, { className: `w-6 h-6 ${color} mb-2 group-hover:scale-110 transition-transform` }),
        /* @__PURE__ */ jsx("div", { className: "text-sm font-semibold text-white", children: label }),
        /* @__PURE__ */ jsx("div", { className: "text-xs text-gray-500 mt-0.5", children: desc })
      ] }, to)) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "bg-yellow-900/10 border border-yellow-800/30 rounded-lg p-3 text-xs text-yellow-600", children: "Disclaimer: TradeIQ Pro provides data for educational purposes only. Not SEBI registered. Not financial advice. Trade at your own risk." })
  ] });
}
export {
  Home as component
};
