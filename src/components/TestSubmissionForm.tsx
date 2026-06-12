import React, { useState, useEffect } from "react";
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { Send, RotateCcw, CheckCircle, Database, AlertCircle, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TestSubmission } from "../types";

interface TestSubmissionFormProps {
  userId: string;
  userEmail: string;
}

export default function TestSubmissionForm({ userId, userEmail }: TestSubmissionFormProps) {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [submissions, setSubmissions] = useState<TestSubmission[]>([]);

  // Real-time listener for current user's test submissions
  useEffect(() => {
    const q = query(
      collection(db, "tests"),
      where("userId", "==", userId),
      orderBy("submittedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: TestSubmission[] = [];
        snapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() } as TestSubmission);
        });
        setSubmissions(docs);
      },
      (error) => {
        // Handle snapshot errors correctly with our utility
        try {
          handleFirestoreError(error, OperationType.GET, "tests");
        } catch (wrappedError: any) {
          setErrorMsg("讀取測試資料失敗：" + wrappedError.message);
        }
      }
    );

    return () => unsubscribe();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMsg("請輸入測試內容，欄位不可為空。");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccess(false);

    try {
      await addDoc(collection(db, "tests"), {
        userId,
        userEmail,
        content: content.trim(),
        submittedAt: serverTimestamp()
      });
      
      setSuccess(true);
      setContent(""); // Reset field upon success
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error("Firestore Write Failed:", err);
      try {
        handleFirestoreError(err, OperationType.WRITE, "tests");
      } catch (wrappedError: any) {
        setErrorMsg("儲存至 Firestore 失敗：" + wrappedError.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setContent("");
    setErrorMsg("");
    setSuccess(false);
  };

  return (
    <div id="test-view-container" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:p-8"
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Firestore 繁體中文測試網頁</h2>
            <p className="text-slate-400 text-xs">測試與驗證 Firestore 雲端資料庫之雙向寫入功能</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm border border-emerald-100 flex items-center space-x-2"
            >
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span>儲存成功！資料已寫入 Firestore。</span>
            </motion.div>
          )}

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 flex items-center space-x-2"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="font-mono text-xs break-all">{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              目前登入身分
            </label>
            <div className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm text-slate-700 font-mono">
              {userEmail}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              輸入測試文字內容
            </label>
            <textarea
              id="test-text-input"
              rows={5}
              required
              placeholder="請在此處輸入您要儲存至 Firestore 的繁體中文文字內容..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-800 transition-all font-sans text-sm"
            />
          </div>

          <div className="flex space-x-3">
            <button
              id="test-clear-btn"
              type="button"
              onClick={handleClear}
              className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-250 text-slate-600 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 border border-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>清除重填</span>
            </button>

            <button
              id="test-submit-btn"
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-md shadow-emerald-100 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? "儲存中..." : "送出寫入"}</span>
            </button>
          </div>
        </form>
      </motion.div>

      {/* History Listing Card */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:p-8 flex flex-col"
      >
        <h3 className="text-lg font-bold text-slate-800 mb-2">我的儲存紀錄 (Firestore即時讀取)</h3>
        <p className="text-slate-400 text-xs mb-4">如下顯示僅屬於您的隨機寫入歷史紀錄（即時更新）</p>

        <div className="flex-1 overflow-y-auto space-y-3 max-h-[400px] pr-2">
          {submissions.length === 0 ? (
            <div className="h-48 border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center text-slate-350">
              <Database className="w-10 h-10 mb-2" />
              <p className="text-sm">尚未有任何儲存紀錄</p>
            </div>
          ) : (
            submissions.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 bg-slate-50 border border-slate-150 rounded-xl"
              >
                <p className="text-slate-800 text-sm whitespace-pre-wrap font-sans break-all mb-2">
                  {item.content}
                </p>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>ID: {item.id.slice(0, 8)}...</span>
                  <span>
                    {item.submittedAt?.seconds 
                      ? new Date(item.submittedAt.seconds * 1000).toLocaleString() 
                      : "寫入中..."}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}
