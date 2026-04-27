import { jsx, jsxs } from "react/jsx-runtime";
import { useRef, useEffect, useState } from "react";
import { BarChart2 } from "lucide-react";
const chartTypeMap = {
  candlestick: 1,
  bar: 0,
  line: 2,
  area: 3
};
function TradingViewWidget({
  symbol = "NSE:NIFTY",
  height = 500,
  interval = "D",
  chartType = "candlestick"
}) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);
  useEffect(() => {
    const containerId = `tv_widget_${Math.random().toString(36).slice(2)}`;
    if (containerRef.current) {
      containerRef.current.id = containerId;
    }
    function initWidget() {
      if (!containerRef.current || !window.TradingView) return;
      widgetRef.current = new window.TradingView.widget({
        autosize: true,
        symbol,
        interval,
        timezone: "Asia/Kolkata",
        theme: "dark",
        style: String(chartTypeMap[chartType] ?? 1),
        locale: "en",
        toolbar_bg: "#0f172a",
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: containerId,
        hide_side_toolbar: false,
        withdateranges: true,
        save_image: false,
        studies: ["RSI@tv-basicstudies", "MACD@tv-basicstudies", "BB@tv-basicstudies"],
        show_popup_button: true,
        popup_width: "1000",
        popup_height: "650",
        no_referral_id: true,
        backgroundColor: "rgba(3, 7, 18, 1)",
        gridColor: "rgba(55, 65, 81, 0.3)"
      });
    }
    if (window.TradingView) {
      initWidget();
    } else {
      const existingScript = document.querySelector('script[src*="tradingview.com/tv.js"]');
      if (existingScript) {
        existingScript.addEventListener("load", initWidget);
      } else {
        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/tv.js";
        script.async = true;
        script.onload = initWidget;
        document.head.appendChild(script);
      }
    }
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [symbol, interval, chartType]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: containerRef,
      style: { height, width: "100%" },
      className: "rounded-lg overflow-hidden"
    }
  );
}
const SYMBOLS = [{
  label: "NIFTY 50",
  value: "NSE:NIFTY"
}, {
  label: "BANK NIFTY",
  value: "NSE:BANKNIFTY"
}, {
  label: "FIN NIFTY",
  value: "NSE:FINNIFTY"
}, {
  label: "SENSEX",
  value: "BSE:SENSEX"
}, {
  label: "MIDCAP NIFTY",
  value: "NSE:MIDCPNIFTY"
}, {
  label: "BANKEX",
  value: "BSE:BANKEX"
}, {
  label: "RELIANCE",
  value: "NSE:RELIANCE"
}, {
  label: "TCS",
  value: "NSE:TCS"
}, {
  label: "HDFC BANK",
  value: "NSE:HDFCBANK"
}, {
  label: "INFOSYS",
  value: "NSE:INFY"
}, {
  label: "ICICI BANK",
  value: "NSE:ICICIBANK"
}];
const INTERVALS = [{
  label: "1m",
  value: "1"
}, {
  label: "5m",
  value: "5"
}, {
  label: "15m",
  value: "15"
}, {
  label: "30m",
  value: "30"
}, {
  label: "1h",
  value: "60"
}, {
  label: "1D",
  value: "D"
}, {
  label: "1W",
  value: "W"
}];
const CHART_TYPES = [{
  label: "Candles",
  value: "candlestick"
}, {
  label: "Line",
  value: "line"
}, {
  label: "Bar",
  value: "bar"
}, {
  label: "Area",
  value: "area"
}];
function TradingViewPage() {
  const [symbol, setSymbol] = useState("NSE:NIFTY");
  const [interval, setInterval] = useState("D");
  const [chartType, setChartType] = useState("candlestick");
  const [customSymbol, setCustomSymbol] = useState("");
  const activeSymbol = customSymbol.trim() ? customSymbol.trim().toUpperCase() : symbol;
  return /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 space-y-4", children: [
    /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-white flex items-center gap-2", children: [
      /* @__PURE__ */ jsx(BarChart2, { className: "w-5 h-5 text-blue-400" }),
      "Advanced Charts"
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "text-xs text-gray-400 uppercase tracking-wider mb-2 block", children: "Symbol" }),
        /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: SYMBOLS.map(({
          label,
          value
        }) => /* @__PURE__ */ jsx("button", { onClick: () => {
          setSymbol(value);
          setCustomSymbol("");
        }, className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${symbol === value && !customSymbol ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`, children: label }, value)) }),
        /* @__PURE__ */ jsx("div", { className: "mt-2 flex gap-2", children: /* @__PURE__ */ jsx("input", { type: "text", value: customSymbol, onChange: (e) => setCustomSymbol(e.target.value), placeholder: "Custom symbol (e.g. NSE:TATAMOTORS)", className: "flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-6", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "text-xs text-gray-400 uppercase tracking-wider mb-2 block", children: "Interval" }),
          /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: INTERVALS.map(({
            label,
            value
          }) => /* @__PURE__ */ jsx("button", { onClick: () => setInterval(value), className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${interval === value ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`, children: label }, value)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "text-xs text-gray-400 uppercase tracking-wider mb-2 block", children: "Chart Type" }),
          /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: CHART_TYPES.map(({
            label,
            value
          }) => /* @__PURE__ */ jsx("button", { onClick: () => setChartType(value), className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${chartType === value ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`, children: label }, value)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "bg-gray-900 border border-gray-800 rounded-xl overflow-hidden", children: /* @__PURE__ */ jsx(TradingViewWidget, { symbol: activeSymbol, interval, chartType, height: 580 }) }),
    /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-600 text-center", children: "Charts powered by TradingView. All market data is delayed." })
  ] });
}
export {
  TradingViewPage as component
};
