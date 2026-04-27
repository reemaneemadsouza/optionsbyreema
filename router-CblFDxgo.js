import { createRootRoute, HeadContent, Scripts, createFileRoute, lazyRouteComponent, createRouter } from "@tanstack/react-router";
import { jsxs, jsx } from "react/jsx-runtime";
import "react";
import Anthropic from "@anthropic-ai/sdk";
const Route$a = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TradeIQ Pro - AI Trading Platform" }
    ]
  }),
  shellComponent: RootDocument
});
function RootDocument({ children }) {
  return /* @__PURE__ */ jsxs("html", { lang: "en", className: "dark", children: [
    /* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }),
    /* @__PURE__ */ jsxs("body", { className: "bg-gray-950 text-gray-100 min-h-screen", children: [
      children,
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
const $$splitComponentImporter$6 = () => import("./trading-view-Dxp_RMXu.js");
const Route$9 = createFileRoute("/trading-view")({
  component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
const $$splitComponentImporter$5 = () => import("./option-chain-C-Rcae0X.js");
const Route$8 = createFileRoute("/option-chain")({
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./market-monitor-DCPsWyH1.js");
const Route$7 = createFileRoute("/market-monitor")({
  component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
const $$splitComponentImporter$3 = () => import("./file-analysis-DR_mD_Iw.js");
const Route$6 = createFileRoute("/file-analysis")({
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./ai-signals-CJf3CsH1.js");
const Route$5 = createFileRoute("/ai-signals")({
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./ai-brain-5dKPBqH1.js");
const Route$4 = createFileRoute("/ai-brain")({
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./index-uTTSyFGa.js");
const Route$3 = createFileRoute("/")({
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const Route$2 = createFileRoute("/api/option-chain")({
  // @ts-expect-error - server handlers
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const symbol = url.searchParams.get("symbol") || "NIFTY";
        try {
          const baseUrl = "https://www.nseindia.com";
          const homeRes = await fetch(baseUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
              Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
              "Accept-Language": "en-US,en;q=0.5"
            }
          });
          const cookies = homeRes.headers.get("set-cookie") || "";
          const apiUrl = `${baseUrl}/api/option-chain-indices?symbol=${symbol}`;
          const res = await fetch(apiUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
              Accept: "application/json",
              Cookie: cookies,
              Referer: baseUrl
            }
          });
          if (!res.ok) throw new Error(`NSE returned ${res.status}`);
          const data = await res.json();
          return Response.json({ success: true, data });
        } catch (error) {
          return Response.json(
            { success: false, error: String(error) },
            { status: 500 }
          );
        }
      }
    }
  }
});
function generateOHLCV(basePrice, volatility, bars) {
  const result = [];
  let price = basePrice;
  const now = Date.now();
  const barMs = 5 * 60 * 1e3;
  for (let i = bars - 1; i >= 0; i--) {
    const open = price;
    const change = (Math.random() - 0.48) * volatility * price;
    const close = Math.max(price + change, price * 0.9);
    const high = Math.max(open, close) * (1 + Math.random() * 5e-3);
    const low = Math.min(open, close) * (1 - Math.random() * 5e-3);
    const volume = Math.floor(5e4 + Math.random() * 2e5);
    result.push({
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
      time: now - i * barMs
    });
    price = close;
  }
  return result;
}
const basePrices = {
  NIFTY: 23897,
  BANKNIFTY: 56089,
  FINNIFTY: 26141,
  SENSEX: 76664,
  MIDCPNIFTY: 12500,
  BANKEX: 56500
};
function getIndexSpotPrices() {
  const prices = {};
  for (const [key, base] of Object.entries(basePrices)) {
    const fluctuation = (Math.random() - 0.5) * 4e-3 * base;
    prices[key] = Math.round((base + fluctuation) * 100) / 100;
  }
  return prices;
}
function generateOptionChainData(symbol, spotPrice) {
  const strikes = getStrikes(symbol, spotPrice);
  return strikes.map((strike) => {
    const moneyness = (spotPrice - strike) / spotPrice;
    const atmness = Math.abs(moneyness);
    const ceIV = 12 + atmness * 80 + Math.random() * 3;
    const ceIntrinsic = Math.max(0, spotPrice - strike);
    const ceTimeValue = Math.max(1, ceIV / 100 * spotPrice * 0.15 * Math.exp(-atmness * 8));
    const ceLTP = Math.round((ceIntrinsic + ceTimeValue) * 100) / 100;
    const peIV = 13 + atmness * 80 + Math.random() * 3;
    const peIntrinsic = Math.max(0, strike - spotPrice);
    const peTimeValue = Math.max(1, peIV / 100 * spotPrice * 0.15 * Math.exp(-atmness * 8));
    const peLTP = Math.round((peIntrinsic + peTimeValue) * 100) / 100;
    const ceOI = Math.floor((Math.random() * 0.5 + 0.1) * 1e6 * Math.exp(-atmness * 5));
    const peOI = Math.floor((Math.random() * 0.5 + 0.1) * 1e6 * Math.exp(-atmness * 5));
    return {
      strikePrice: strike,
      CE: {
        openInterest: ceOI,
        changeinOpenInterest: Math.floor((Math.random() - 0.4) * ceOI * 0.15),
        totalTradedVolume: Math.floor(ceOI * (0.05 + Math.random() * 0.1)),
        impliedVolatility: Math.round(ceIV * 100) / 100,
        lastPrice: ceLTP,
        change: Math.round((Math.random() - 0.45) * ceLTP * 0.1 * 100) / 100
      },
      PE: {
        openInterest: peOI,
        changeinOpenInterest: Math.floor((Math.random() - 0.4) * peOI * 0.15),
        totalTradedVolume: Math.floor(peOI * (0.05 + Math.random() * 0.1)),
        impliedVolatility: Math.round(peIV * 100) / 100,
        lastPrice: peLTP,
        change: Math.round((Math.random() - 0.45) * peLTP * 0.1 * 100) / 100
      }
    };
  });
}
function getStrikeInterval(symbol) {
  const intervals = {
    NIFTY: 50,
    BANKNIFTY: 100,
    FINNIFTY: 50,
    SENSEX: 100,
    MIDCPNIFTY: 25,
    BANKEX: 100
  };
  return intervals[symbol] || 50;
}
function getStrikes(symbol, spotPrice) {
  const interval = getStrikeInterval(symbol);
  const atmStrike = Math.round(spotPrice / interval) * interval;
  const strikes = [];
  for (let i = -12; i <= 12; i++) {
    strikes.push(atmStrike + i * interval);
  }
  return strikes;
}
function getATMStrike(symbol, spotPrice) {
  const interval = getStrikeInterval(symbol);
  return Math.round(spotPrice / interval) * interval;
}
function getCurrentMonthlyExpiry() {
  const now = /* @__PURE__ */ new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const lastDay = new Date(year, month + 1, 0);
  const dayOfWeek = lastDay.getDay();
  const daysToThursday = dayOfWeek >= 4 ? dayOfWeek - 4 : dayOfWeek + 3;
  const lastThursday = new Date(lastDay);
  lastThursday.setDate(lastDay.getDate() - daysToThursday);
  if (lastThursday < now) {
    const nextMonth = new Date(year, month + 2, 0);
    const nDow = nextMonth.getDay();
    const nDays = nDow >= 4 ? nDow - 4 : nDow + 3;
    nextMonth.setDate(nextMonth.getDate() - nDays);
    return nextMonth.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }
  return lastThursday.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function getMonthLabel() {
  const now = /* @__PURE__ */ new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[now.getMonth()] + " " + now.getFullYear();
}
const Route$1 = createFileRoute("/api/market-data")({
  // @ts-expect-error - server handlers
  server: {
    handlers: {
      GET: async () => {
        const prices = getIndexSpotPrices();
        const vix = Math.round((13.5 + Math.random() * 4) * 100) / 100;
        const fiiDii = [
          {
            date: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN"),
            fiiBuy: Math.round(5e3 + Math.random() * 8e3),
            fiiSell: Math.round(4e3 + Math.random() * 8e3),
            diiBuy: Math.round(3e3 + Math.random() * 6e3),
            diiSell: Math.round(2500 + Math.random() * 5e3)
          }
        ];
        const pcr = {
          NIFTY: Math.round((0.8 + Math.random() * 0.6) * 100) / 100,
          BANKNIFTY: Math.round((0.7 + Math.random() * 0.7) * 100) / 100,
          FINNIFTY: Math.round((0.75 + Math.random() * 0.6) * 100) / 100
        };
        const breadth = {
          advances: Math.floor(900 + Math.random() * 600),
          declines: Math.floor(300 + Math.random() * 600),
          unchanged: Math.floor(50 + Math.random() * 100)
        };
        return Response.json({
          prices,
          vix,
          fiiDii,
          pcr,
          breadth,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
    }
  }
});
const Route = createFileRoute("/api/ai-chat")({
  // @ts-expect-error - server handlers
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages, context } = await request.json();
        const anthropic = new Anthropic();
        const response = await anthropic.messages.create({
          model: "claude-haiku-4-5",
          max_tokens: 1024,
          system: `You are TradeIQ Pro AI, an expert in Indian stock markets, options trading, F&O analysis, and technical analysis. You help traders analyze opportunities, understand Greeks, and make informed decisions about NSE/BSE markets including Nifty, BankNifty, Finnifty and individual stocks. Current date: ${(/* @__PURE__ */ new Date()).toLocaleDateString("en-IN")}`,
          messages: messages || [{ role: "user", content: context || "Hello" }]
        });
        return Response.json({
          response: response.content[0].type === "text" ? response.content[0].text : "Unable to process"
        });
      }
    }
  }
});
const TradingViewRoute = Route$9.update({
  id: "/trading-view",
  path: "/trading-view",
  getParentRoute: () => Route$a
});
const OptionChainRoute = Route$8.update({
  id: "/option-chain",
  path: "/option-chain",
  getParentRoute: () => Route$a
});
const MarketMonitorRoute = Route$7.update({
  id: "/market-monitor",
  path: "/market-monitor",
  getParentRoute: () => Route$a
});
const FileAnalysisRoute = Route$6.update({
  id: "/file-analysis",
  path: "/file-analysis",
  getParentRoute: () => Route$a
});
const AiSignalsRoute = Route$5.update({
  id: "/ai-signals",
  path: "/ai-signals",
  getParentRoute: () => Route$a
});
const AiBrainRoute = Route$4.update({
  id: "/ai-brain",
  path: "/ai-brain",
  getParentRoute: () => Route$a
});
const IndexRoute = Route$3.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$a
});
const ApiOptionChainRoute = Route$2.update({
  id: "/api/option-chain",
  path: "/api/option-chain",
  getParentRoute: () => Route$a
});
const ApiMarketDataRoute = Route$1.update({
  id: "/api/market-data",
  path: "/api/market-data",
  getParentRoute: () => Route$a
});
const ApiAiChatRoute = Route.update({
  id: "/api/ai-chat",
  path: "/api/ai-chat",
  getParentRoute: () => Route$a
});
const rootRouteChildren = {
  IndexRoute,
  AiBrainRoute,
  AiSignalsRoute,
  FileAnalysisRoute,
  MarketMonitorRoute,
  OptionChainRoute,
  TradingViewRoute,
  ApiAiChatRoute,
  ApiMarketDataRoute,
  ApiOptionChainRoute
};
const routeTree = Route$a._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const router2 = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  generateOptionChainData as a,
  getCurrentMonthlyExpiry as b,
  getMonthLabel as c,
  getATMStrike as d,
  generateOHLCV as e,
  getIndexSpotPrices as g,
  router as r
};
