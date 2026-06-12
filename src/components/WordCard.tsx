import React, { useState } from "react";
import { Vocabulary } from "../types";
import { Sparkles, CheckCircle2, Circle, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface WordCardProps {
  key?: string;
  vocabulary: Vocabulary;
  onToggleStatus: (id: string, currentStatus: "learning" | "mastered") => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdateExample: (id: string, sentence: string, translation: string) => Promise<void>;
}

export default function WordCard({ vocabulary, onToggleStatus, onDelete, onUpdateExample }: WordCardProps) {
  const [loadingAI, setLoadingAI] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(true);

  const handleGenerateAI = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch("/api/gemini/generate-example", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: vocabulary.word,
          translation: vocabulary.translation
        }),
      });
      const data = await res.json();
      if (data.exampleSentence && data.exampleTranslation) {
        await onUpdateExample(vocabulary.id, data.exampleSentence, data.exampleTranslation);
      }
    } catch (err) {
      console.error("AI Generation failed in card:", err);
    } finally {
      setLoadingAI(false);
    }
  };

  const isMastered = vocabulary.status === "mastered";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`relative group bg-white rounded-2xl border transition-all duration-300 p-6 flex flex-col justify-between shadow-xs ${
        isMastered 
          ? "border-emerald-250 shadow-sm bg-emerald-50/5 hover:shadow-md" 
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <div>
        {/* Upper Header including Word and Status Badge */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 pr-2">
            <h3 className="text-2xl font-bold text-slate-900 leading-tight tracking-tight font-sans">
              {vocabulary.word}
            </h3>
            
            {/* Togglable Translation Section */}
            <div className="mt-1 min-h-6">
              <AnimatePresence mode="wait">
                {showExplanation ? (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-slate-500 text-sm font-medium font-sans"
                  >
                    {vocabulary.translation}
                  </motion.p>
                ) : (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-slate-350 text-xs italic"
                  >
                    翻譯已隱藏
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Status Badge */}
          <span 
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border whitespace-nowrap ${
              isMastered
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-orange-50 text-orange-700 border-orange-200"
            }`}
          >
            {isMastered ? <CheckCircle2 className="w-3 h-3" /> : <Circle className="w-3 h-3" />}
            <span>{isMastered ? "已掌握" : "學習中"}</span>
          </span>
        </div>

        {/* AI Sentence Block */}
        <div className="mb-4">
          {vocabulary.exampleSentence ? (
            <div className="bg-slate-50 rounded-xl p-4 flex-1 border border-slate-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-1 h-4 bg-emerald-400 rounded-full"></div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                  AI 範例
                </span>
              </div>
              <p className="text-sm text-slate-700 italic font-medium leading-relaxed">
                "{vocabulary.exampleSentence}"
              </p>
              <p className="text-xs text-slate-400 mt-2 font-sans">
                翻譯：{vocabulary.exampleTranslation}
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-4 flex-1 border border-dashed border-slate-300 flex items-center justify-center min-h-[96px]">
              <p className="text-xs text-slate-400 font-sans">尚未生成 AI 例句</p>
            </div>
          )}
        </div>
      </div>

      {/* Button Controls and utility actions */}
      <div className="mt-2 space-y-3">
        {/* Toggle translate status and Delete icons shown beautifully in Card controls */}
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              title={showExplanation ? "隱藏中文翻譯" : "顯示中文翻譯"}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {showExplanation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => onDelete(vocabulary.id)}
              title="刪除單字"
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[9px] text-slate-400 font-mono">
            ID: {vocabulary.id.slice(0, 5)}
          </div>
        </div>

        {/* Action button rows matches footer panel spacing */}
        <div className="flex gap-2">
          <button
            onClick={() => onToggleStatus(vocabulary.id, vocabulary.status)}
            className="flex-1 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 transition-colors cursor-pointer font-sans"
          >
            切換狀態
          </button>
          {vocabulary.exampleSentence ? (
            <button
              onClick={handleGenerateAI}
              disabled={loadingAI}
              className="flex-1 py-2 text-xs font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100 rounded-lg transition-colors cursor-pointer font-sans inline-flex items-center justify-center gap-1"
            >
              {loadingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              <span>重新生成</span>
            </button>
          ) : (
            <button
              onClick={handleGenerateAI}
              disabled={loadingAI}
              className="flex-1 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg shadow-sm transition-all cursor-pointer font-sans inline-flex items-center justify-center gap-1"
            >
              {loadingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              <span>AI 生成例句</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
