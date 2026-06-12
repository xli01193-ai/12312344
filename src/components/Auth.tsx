import React, { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../firebase";
import { BookOpen, User, Lock, Mail, ChevronRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Auth() {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("請填寫所有欄位");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      let localizedError = "發生錯誤，請稍後再試。";
      if (err.code === "auth/email-already-in-use") {
        localizedError = "此電子信箱已被註冊。";
      } else if (err.code === "auth/invalid-email") {
        localizedError = "無效的電子信箱格式。";
      } else if (err.code === "auth/weak-password") {
        localizedError = "密碼強度不足，至少需要 6 個字元。";
      } else if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        localizedError = "電子信箱或密碼輸入錯誤。";
      }
      setError(localizedError);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      let localizedError = "Google 快速登入失敗。";
      if (err.code === "auth/unauthorized-domain") {
        localizedError = `未授權的網域！目前網域 ("${window.location.hostname}") 尚未在您的 Firebase 專案中被授權。請登入 Firebase Console -> Authentication -> 設定 -> 「經授權的網域」中，將此網域新增後即可順利登入！`;
      } else if (err.code === "auth/popup-blocked") {
        localizedError = "登入視窗被瀏覽器封鎖，請在上方允許快顯視窗再重試。";
      } else if (err.code === "auth/popup-closed-by-user") {
        localizedError = "您已取消 Google 登入。";
      } else if (err.code === "auth/cancelled-popup-request") {
        localizedError = "多個登入視窗已開啟，請重整理頁面再試。";
      } else if (err.message) {
        localizedError = `Google 登入失敗: ${err.message}`;
      }
      setError(localizedError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-page" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 overflow-hidden"
      >
        {/* Decorative Header */}
        <div className="bg-emerald-600 px-8 py-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 rounded-full blur-3xl opacity-50 -mr-10 -mt-10"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-teal-500 rounded-full blur-2xl opacity-45 -ml-8 -mb-8"></div>
          
          <div className="relative flex items-center space-x-3 mb-2">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl">
              <BookOpen className="w-6 h-6 text-emerald-100" />
            </div>
            <h1 className="text-2xl font-bold font-sans tracking-wide">SmartSprout</h1>
          </div>
          <p className="text-emerald-100 font-sans text-sm font-medium">智慧單字學習系統</p>
        </div>

        {/* Auth Box */}
        <div className="p-8">
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl mb-6">
            <button
              id="tab-login"
              type="button"
              onClick={() => { setIsLogin(true); setError(""); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                isLogin 
                  ? "bg-white text-emerald-700 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              登入帳號
            </button>
            <button
              id="tab-signup"
              type="button"
              onClick={() => { setIsLogin(false); setError(""); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                !isLogin 
                  ? "bg-white text-emerald-700 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              註冊新帳號
            </button>
          </div>

          <h2 className="text-xl font-bold text-slate-800 font-sans mb-1">
            {isLogin ? "歡迎回來！" : "創立您的學習帳戶"}
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            {isLogin ? "登入以同步您的智慧單字庫與學習進度" : "開啟高效率、AI 自動化例句句型的單字學習之旅"}
          </p>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                電子信箱 (Email)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  id="auth-email-input"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-800 transition-all font-sans text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                密碼 (Password)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  id="auth-password-input"
                  type="password"
                  required
                  placeholder={isLogin ? "••••••••" : "設定 6 位數以上的密碼"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-800 transition-all font-sans text-sm"
                />
              </div>
            </div>

            <button
              id="submit-auth-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-md shadow-emerald-100 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-6 cursor-pointer"
            >
              <span>{loading ? "處理中..." : isLogin ? "登入學習系統" : "註冊並開始學習"}</span>
              {!loading && <ChevronRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Clean separator block */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-205"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-slate-400 font-sans font-semibold">或者</span>
            </div>
          </div>

          {/* Google Quick Sign-In Button */}
          <button
            id="google-signin-btn"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl font-bold transition-all flex items-center justify-center space-x-3 disabled:opacity-50 cursor-pointer shadow-xs active:scale-95"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            <span className="font-sans text-sm">Google 一鍵快速登入</span>
          </button>

          {/* Prompt Information */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center space-x-1 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>資料庫安全性規則已配置為測試模式</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
