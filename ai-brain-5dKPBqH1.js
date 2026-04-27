import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { Brain, User, Bot, Loader2, Send } from "lucide-react";
const SUGGESTED_QUESTIONS = ["What is the best strategy for Bank Nifty options this week?", "Explain Iron Condor strategy for Nifty monthly expiry", "How do I calculate the Greeks for ATM options?", "What is Put-Call Ratio and how to interpret it?", "Explain Open Interest analysis for support/resistance", "What is the impact of India VIX on options pricing?", "How to select strikes for covered call writing?", "Explain the concept of max pain in options"];
function AIBrain() {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "Namaste! I am TradeIQ Pro AI, your expert in Indian stock markets and options trading. Ask me anything about NSE/BSE markets, F&O strategies, technical analysis, or trading concepts. How can I help you today?"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);
  async function sendMessage(content) {
    if (!content.trim() || loading) return;
    const userMsg = {
      role: "user",
      content: content.trim()
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content
      }));
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: apiMessages
        })
      });
      const data = await res.json();
      setMessages([...newMessages, {
        role: "assistant",
        content: data.response || "Sorry, I could not process that request."
      }]);
    } catch {
      setMessages([...newMessages, {
        role: "assistant",
        content: "Network error. Please check your connection and try again."
      }]);
    } finally {
      setLoading(false);
    }
  }
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col h-full", children: [
    /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 pb-3 border-b border-gray-800 shrink-0", children: [
      /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-white flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Brain, { className: "w-5 h-5 text-green-400" }),
        "AI Brain"
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 mt-1", children: "Expert AI for Indian Markets & Options Trading" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 overflow-y-auto p-4 md:p-6 space-y-4", children: [
      messages.map((msg, i) => /* @__PURE__ */ jsxs("div", { className: `flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`, children: [
        /* @__PURE__ */ jsx("div", { className: `w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-blue-600" : "bg-green-800"}`, children: msg.role === "user" ? /* @__PURE__ */ jsx(User, { className: "w-4 h-4 text-white" }) : /* @__PURE__ */ jsx(Bot, { className: "w-4 h-4 text-green-300" }) }),
        /* @__PURE__ */ jsx("div", { className: `max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-200"}`, children: msg.content.split("\n").map((line, j) => /* @__PURE__ */ jsxs("span", { children: [
          line,
          j < msg.content.split("\n").length - 1 && /* @__PURE__ */ jsx("br", {})
        ] }, j)) })
      ] }, i)),
      loading && /* @__PURE__ */ jsxs("div", { className: "flex gap-3", children: [
        /* @__PURE__ */ jsx("div", { className: "w-8 h-8 rounded-full bg-green-800 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsx(Bot, { className: "w-4 h-4 text-green-300" }) }),
        /* @__PURE__ */ jsxs("div", { className: "bg-gray-800 rounded-xl px-4 py-3 flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 text-green-400 animate-spin" }),
          /* @__PURE__ */ jsx("span", { className: "text-sm text-gray-400", children: "Analyzing markets..." })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { ref: bottomRef })
    ] }),
    messages.length <= 1 && /* @__PURE__ */ jsxs("div", { className: "px-4 md:px-6 pb-2 shrink-0", children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-500 mb-2", children: "Suggested questions:" }),
      /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: SUGGESTED_QUESTIONS.slice(0, 4).map((q) => /* @__PURE__ */ jsx("button", { onClick: () => sendMessage(q), className: "text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors text-left", children: q }, q)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "p-4 md:p-6 pt-3 border-t border-gray-800 shrink-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsx("textarea", { ref: inputRef, value: input, onChange: (e) => setInput(e.target.value), onKeyDown: handleKeyDown, placeholder: "Ask about Nifty options, strategies, Greeks... (Enter to send)", rows: 2, className: "flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-600 resize-none" }),
        /* @__PURE__ */ jsx("button", { onClick: () => sendMessage(input), disabled: loading || !input.trim(), className: "px-4 bg-green-600 hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-colors flex items-center gap-2 shrink-0", children: /* @__PURE__ */ jsx(Send, { className: "w-4 h-4" }) })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-xs text-gray-600 mt-2", children: "For educational purposes only. Not financial advice." })
    ] })
  ] });
}
export {
  AIBrain as component
};
