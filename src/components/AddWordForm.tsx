import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { PlusCircle, Sparkles, CheckCircle2, AlertCircle, RefreshCw, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AddWordFormProps {
  userId: string;
  onSuccess: () => void;
}

export default function AddWordForm({ userId, onSuccess }: AddWordFormProps) {
  const [word, setWord] = useState<string>("");
  const [translation, setTranslation] = useState<string>("");
  const [generateAISentence, setGenerateAISentence] = useState<boolean>(true);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccess(false);

    if (!word.trim() || !translation.trim()) {
      setErrorMsg("單字和中文意思皆為必填項目。");
      return;
    }

    setLoading(true);

    try {
      let exampleSentence = "";
      let exampleTranslation = "";

      if (generateAISentence) {
        try {
          const res = await fetch("/api/gemini/generate-example", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ word: word.trim(), translation: translation.trim() })
          });
          const data = await res.json();
          if (data.exampleSentence) {
            exampleSentence = data.exampleSentence;
            exampleTranslation = data.exampleTranslation || "";
          }
        } catch (aiErr) {
          console.warn("Pre-generating example sentence failed:", aiErr);
          // Don't crash database write if AI fails during saving
        }
      }

      await addDoc(collection(db, "vocabularies"), {
        userId,
        word: word.trim(),
        translation: translation.trim(),
        status: "learning",
        exampleSentence,
        exampleTranslation,
        createdAt: serverTimestamp()
      });

      setSuccess(true);
      setWord("");
      setTranslation("");
      onSuccess();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error("Failed to add vocabulary document:", err);
      try {
        handleFirestoreError(err, OperationType.WRITE, "vocabularies");
      } catch (wrappedError: any) {
        setErrorMsg("單字存儲至雲端失敗：" + wrappedError.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
          <PlusCircle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">加入新單字庫</h2>
          <p className="text-slate-400 text-xs">手動新增英文生字並同步儲存，預留 Gemini AI 情境支援</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl text-sm border border-emerald-100 flex items-center space-x-2"
          >
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>新增成功！單字已儲存至您的智慧單字庫。</span>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 flex items-center space-x-2"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-mono text-xs break-all">{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            英文單字 (English Word)
          </label>
          <input
            id="add-word-input"
            type="text"
            required
            placeholder="例如: Resilience"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:bg-white text-slate-800 transition-all outline-none font-sans text-sm font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            中文意思 (Chinese Translation)
          </label>
          <input
            id="add-translation-input"
            type="text"
            required
            placeholder="例如: 韌性，適應力"
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:bg-white text-slate-800 transition-all outline-none font-sans text-sm font-medium"
          />
        </div>

        {/* Dynamic Pre-generate AI sentence config */}
        <div className="flex items-center space-x-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <input
            id="generate-ai-checkbox"
            type="checkbox"
            checked={generateAISentence}
            onChange={(e) => setGenerateAISentence(e.target.checked)}
            className="w-4.5 h-4.5 text-emerald-500 bg-slate-100 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
          />
          <div className="flex-1">
            <label htmlFor="generate-ai-checkbox" className="block text-xs font-bold text-slate-700 cursor-pointer flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>自動使用 Gemini AI 生成情境例句</span>
            </label>
            <p className="text-[10px] text-slate-450 mt-0.5">勾選後將在儲存單字時，自動調用伺服器端之 Gemini 生成精準例句與翻譯。</p>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            id="clear-form-btn"
            type="button"
            onClick={() => {
              setWord("");
              setTranslation("");
            }}
            className="px-4 py-3 text-sm text-slate-400 hover:text-slate-650 font-bold transition-colors cursor-pointer"
          >
            清除重填
          </button>
          <button
            id="save-word-btn"
            type="submit"
            disabled={loading}
            className="flex-1 py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-100 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{generateAISentence ? "AI 生成例句與儲存中..." : "儲存中..."}</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-5 h-5" />
                <span>儲存並加入字庫</span>
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
