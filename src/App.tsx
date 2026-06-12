import React, { useState, useEffect } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";
import Auth from "./components/Auth";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import WordCard from "./components/WordCard";
import AddWordForm from "./components/AddWordForm";
import ReviewAssistant from "./components/ReviewAssistant";
import TestSubmissionForm from "./components/TestSubmissionForm";
import { ViewType, Vocabulary } from "./types";
import { Search, Filter, BookOpen, Smile, Info, BookOpenCheck, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<ViewType>("library");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Vocabulary list states
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [loadingVocabs, setLoadingVocabs] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | "learning" | "mastered">("all");

  // Track authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  // Real-time synchronization of vocabulary words for logged-in user
  useEffect(() => {
    if (!user) {
      setVocabularies([]);
      return;
    }

    setLoadingVocabs(true);
    const q = query(
      collection(db, "vocabularies"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Vocabulary[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Vocabulary);
        });
        
        // Sort in memory to avoid needing complex Firestore composite indexes
        list.sort((a, b) => {
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        });

        setVocabularies(list);
        setLoadingVocabs(false);
      },
      (error) => {
        console.error("Vocabulary stream failed:", error);
        setLoadingVocabs(false);
        try {
          handleFirestoreError(error, OperationType.GET, "vocabularies");
        } catch (err) {
          // Fail gracefully in background
        }
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Card toggling status function
  const handleToggleStatus = async (id: string, currentStatus: "learning" | "mastered") => {
    const newStatus = currentStatus === "learning" ? "mastered" : "learning";
    try {
      const docRef = doc(db, "vocabularies", id);
      await updateDoc(docRef, { status: newStatus });
    } catch (err: any) {
      console.error("Failed to toggle status:", err);
      handleFirestoreError(err, OperationType.UPDATE, `vocabularies/${id}`);
    }
  };

  // Delete status function
  const handleDeleteWord = async (id: string) => {
    if (!window.confirm("確定要刪除此單字嗎？此動作將無法復原。")) return;
    try {
      const docRef = doc(db, "vocabularies", id);
      await deleteDoc(docRef);
    } catch (err: any) {
      console.error("Failed to delete vocabulary:", err);
      handleFirestoreError(err, OperationType.DELETE, `vocabularies/${id}`);
    }
  };

  // Update AI Sentence example on card callback
  const handleUpdateExample = async (id: string, sentence: string, translation: string) => {
    try {
      const docRef = doc(db, "vocabularies", id);
      await updateDoc(docRef, {
        exampleSentence: sentence,
        exampleTranslation: translation
      });
    } catch (err: any) {
      console.error("Failed to update example sentence:", err);
      handleFirestoreError(err, OperationType.UPDATE, `vocabularies/${id}`);
    }
  };

  // Filter and search computation
  const filteredVocabularies = vocabularies.filter((item) => {
    const matchesSearch = 
      item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.translation.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === "all") return matchesSearch;
    return matchesSearch && item.status === statusFilter;
  });

  if (authChecking) {
    return (
      <div id="loader-full" className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-600 mb-2" />
        <p className="text-slate-500 text-sm font-semibold">SmartSprout 載入中...</p>
      </div>
    );
  }

  // Not logged in -> Render login/register page
  if (!user) {
    return <Auth />;
  }

  // Logged in user dashboard layout
  return (
    <div id="app-root" className="min-h-screen bg-slate-50/50 flex flex-col">
      {/* Navbar header */}
      <Navbar 
        userEmail={user.email} 
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)} 
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Responsive Sidebar component */}
        <Sidebar
          currentView={currentView}
          onViewChange={setCurrentView}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main working content context */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <AnimatePresence mode="wait">
            {currentView === "library" && (
              <motion.div
                key="library-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* Search, Filter tool belt */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-4 md:p-6 flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full md:max-w-md">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Search className="w-4.5 h-4.5" />
                    </span>
                    <input
                      id="word-search-input"
                      type="text"
                      placeholder="搜尋英文單字或中文解釋..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:bg-white text-slate-800 transition-all font-sans text-sm outline-none"
                    />
                  </div>

                  <div className="flex space-x-2 w-full md:w-auto">
                    <button
                      id="filter-all-btn"
                      onClick={() => setStatusFilter("all")}
                      className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        statusFilter === "all"
                          ? "bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-100"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      全部 ({vocabularies.length})
                    </button>
                    <button
                      id="filter-learning-btn"
                      onClick={() => setStatusFilter("learning")}
                      className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        statusFilter === "learning"
                          ? "bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-100"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      學習中 ({vocabularies.filter(v => v.status === "learning").length})
                    </button>
                    <button
                      id="filter-mastered-btn"
                      onClick={() => setStatusFilter("mastered")}
                      className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        statusFilter === "mastered"
                          ? "bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-100"
                          : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      已掌握 ({vocabularies.filter(v => v.status === "mastered").length})
                    </button>
                  </div>
                </div>

                {/* Dashboard statistics belt */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-all hover:border-slate-300">
                    <div className="p-3 bg-slate-50 rounded-xl text-slate-600">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">字彙總量</span>
                      <span className="text-xl font-extrabold text-slate-800">{vocabularies.length}</span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-all hover:border-slate-300">
                    <div className="p-3 bg-orange-100/40 rounded-xl text-orange-600">
                      <Smile className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">學習中</span>
                      <span className="text-xl font-extrabold text-slate-800">
                        {vocabularies.filter(v => v.status === "learning").length}
                      </span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-all hover:border-slate-300">
                    <div className="p-3 bg-emerald-100/40 rounded-xl text-emerald-600">
                      <BookOpenCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">已掌握</span>
                      <span className="text-xl font-extrabold text-slate-800 text-emerald-600">
                        {vocabularies.filter(v => v.status === "mastered").length}
                      </span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4 transition-all hover:border-slate-300">
                    <div className="p-3 bg-teal-100/40 rounded-xl text-teal-600">
                      <Info className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">掌握比率</span>
                      <span className="text-xl font-extrabold text-slate-800">
                        {vocabularies.length > 0 
                          ? Math.round((vocabularies.filter(v => v.status === "mastered").length / vocabularies.length) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vocabulary card grid */}
                {loadingVocabs ? (
                  <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-2" />
                    <p className="text-sm font-semibold">讀取智慧生字庫中...</p>
                  </div>
                ) : filteredVocabularies.length === 0 ? (
                  <div className="h-80 border-2 border-dashed border-slate-100 rounded-2xl bg-white flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                    <BookOpen className="w-12 h-12 text-slate-250 mb-3" />
                    <p className="font-bold text-slate-700 mb-1">找不到相關英文單字</p>
                    <p className="text-xs text-slate-400 max-w-sm mb-4">您可以變更狀態篩選、嘗試其他關鍵字，或者立即手動新增您的人生第一個智慧單字！</p>
                    <button
                      id="go-add-word-btn"
                      onClick={() => setCurrentView("add")}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl tracking-wide transition-all cursor-pointer shadow-md shadow-emerald-50"
                    >
                      新增生字
                    </button>
                  </div>
                ) : (
                  <motion.div 
                    layout
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    <AnimatePresence>
                      {filteredVocabularies.map((vocab) => (
                        <WordCard
                          key={vocab.id}
                          vocabulary={vocab}
                          onToggleStatus={handleToggleStatus}
                          onDelete={handleDeleteWord}
                          onUpdateExample={handleUpdateExample}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </motion.div>
            )}

            {currentView === "add" && (
              <AddWordForm
                userId={user.uid}
                onSuccess={() => {
                  setTimeout(() => setCurrentView("library"), 1500);
                }}
              />
            )}

            {currentView === "assistant" && <ReviewAssistant />}

            {currentView === "test" && (
              <TestSubmissionForm userId={user.uid} userEmail={user.email || ""} />
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
