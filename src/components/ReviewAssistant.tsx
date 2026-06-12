import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, Brain, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  time: Date;
}

export default function ReviewAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      sender: "bot",
      text: "哈囉！我是您的 SmartSprout AI 智慧複習助手。👋\n您可以問我任何關於英文單字的問題，例如同義詞解析、文法造句，或者讓我幫您設計快速背單字的測驗與計畫！\n\n您可以使用下方的快速複習助手功能，或是直接在對話框輸入！",
      time: new Date()
    }
  ]);
  const [inputVal, setInputVal] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });
      const data = await res.json();
      
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: data.reply || "我剛才分神了，請再跟我說一次！",
        time: new Date()
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text: "連線至 Gemini 伺服器端發生錯誤，請確認您的 GEMINI_API_KEY 是否正確配置。",
        time: new Date()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    { label: "📅 規劃單字複習時程", prompt: "請幫我規劃一個適合上班族的『15天高效英文單字複習時程表』，每天花15分鐘，如何安排最合理？" },
    { label: "🧩 聯想背單字妙招", prompt: "請教我如何使用『字首字根聯想法』或有趣的關聯故事，來高效記憶英文生字？" },
    { label: "✍️ 造五個高級會話句子", prompt: "請精選5個托福或多益高頻單字，造出具有生動工作情境、結構優美的高級商務英文例句，並附翻譯。" },
    { label: "💡 列出同義字比較", prompt: "請幫我比較『Ephemeral』, 'Transient', 與 'Momentary' 在日常用法與正式語彙中的細微語境差異。" }
  ];

  return (
    <div id="ai-assistant-container" className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Dynamic Tutor Chat area */}
      <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[600px]">
        {/* Tutor Header Info bar */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
              <Brain className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <h3 className="font-bold text-sm">SmartSprout 學習導師</h3>
              <p className="text-[10px] text-emerald-100/85">由 Gemini 3.5-Flash 提供即時對談智慧服務</p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500/30 border border-emerald-400 px-2.5 py-0.5 rounded-full font-semibold">
            線上
          </span>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/55 scrollbar">
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex space-x-3 max-w-[85%] ${
                  msg.sender === "user" ? "ml-auto flex-row-reverse space-x-reverse" : ""
                }`}
              >
                {/* Avatar Icon */}
                <div className={`p-2 rounded-xl flex-shrink-0 h-10 w-10 flex items-center justify-center ${
                  msg.sender === "user" 
                    ? "bg-emerald-100 text-emerald-700" 
                    : "bg-white border border-slate-100 text-teal-600 shadow-xs"
                }`}>
                  {msg.sender === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>

                {/* Message Bubble text representation */}
                <div className="space-y-1">
                  <div className={`p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.sender === "user"
                      ? "bg-emerald-600 text-white rounded-tr-none"
                      : "bg-white text-slate-800 border border-slate-100 shadow-sm rounded-tl-none font-sans"
                  }`}>
                    {msg.text}
                  </div>
                  <span className={`block text-[9px] text-slate-400 font-mono ${
                    msg.sender === "user" ? "text-right" : ""
                  }`}>
                    {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div className="flex space-x-3 max-w-[80%]">
              <div className="p-2 rounded-xl bg-white border border-slate-100 text-teal-600 shadow-xs h-10 w-10 flex items-center justify-center">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center space-x-2 text-slate-500 text-xs shadow-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                <span>學習導師正在仔細構思中...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input box */}
        <div className="p-4 bg-white border-t border-slate-100">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputVal);
            }}
            className="flex space-x-2"
          >
            <input
              id="chat-user-input"
              type="text"
              required
              disabled={loading}
              placeholder="向 AI 導師詢問任何英文背單字、文法發問或進行單字測驗..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-250 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-800 font-sans text-sm transition-all"
            />
            <button
              id="send-chat-btn"
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all disabled:opacity-40 shadow-md shadow-emerald-50 cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* Suggested review helper cards */}
      <div className="xl:col-span-1 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>智能快速複習助理</span>
          </h4>
          <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
            不知道該問些什麼嗎？點擊以下預設的熱門指令，立刻讓隨身 AI 顧問提供專業的教學指南與自學練習！
          </p>

          <div className="space-y-2.5">
            {quickPrompts.map((btn, index) => (
              <button
                key={index}
                onClick={() => handleSend(btn.prompt)}
                disabled={loading}
                className="w-full text-left px-4 py-3 border border-slate-150 hover:border-emerald-300 hover:bg-emerald-50/15 rounded-xl text-xs font-semibold text-slate-650 transition-all cursor-pointer flex justify-between items-center group disabled:opacity-50"
              >
                <span>{btn.label}</span>
                <span className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity ml-1">&rarr;</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-amber-500/10 border border-amber-200 rounded-2xl p-5 flex space-x-3 text-amber-800 text-xs shadow-xs">
          <Brain className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="font-bold">溫馨小提醒</h5>
            <p className="leading-relaxed text-slate-600">
              您可以直接複製您單字庫裡的英文生字（如 ephemeral），詢問「請告訴我 ephemeral 該如何搭配常見片語使用」，使學習更有連結！
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
