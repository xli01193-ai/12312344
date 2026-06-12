import React from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { LogOut, User, BookOpen, Menu } from "lucide-react";

interface NavbarProps {
  userEmail: string | null;
  onMenuToggle: () => void;
}

export default function Navbar({ userEmail, onMenuToggle }: NavbarProps) {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out error", err);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 h-16 sticky top-0 z-40 flex items-center justify-between">
      {/* Mobile Drawer Trigger & App Brand */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onMenuToggle}
          className="p-1.5 hover:bg-slate-150 rounded-lg text-slate-500 lg:hidden cursor-pointer"
          title="切換側邊欄"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2.5">
          <div className="p-1 px-2.5 bg-emerald-500 rounded-lg text-white font-bold text-xs uppercase tracking-wider">
            Sleek
          </div>
          <span className="font-bold text-slate-800 tracking-tight font-sans text-base">
            單字儀表板
          </span>
        </div>
      </div>

      {/* User Session Info & Log out button */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {userEmail && (
          <div className="hidden md:flex items-center space-x-2">
            <div className="bg-slate-50 border border-slate-250 px-3 py-1.5 rounded-xl flex items-center space-x-2 text-xs text-slate-600 font-medium font-mono">
              <User className="w-3.5 h-3.5 text-emerald-500" />
              <span>{userEmail}</span>
            </div>
          </div>
        )}

        <button
          id="logout-btn"
          onClick={handleLogout}
          className="flex items-center space-x-2 text-xs font-bold px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">登出</span>
        </button>
      </div>
    </header>
  );
}
