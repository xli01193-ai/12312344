import React from "react";
import { ViewType } from "../types";
import { BookOpen, PlusCircle, Sparkles, Database, X, GraduationCap, ChevronRight, User } from "lucide-react";
import { auth } from "../firebase";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ currentView, onViewChange, isOpen, onClose }: SidebarProps) {
  const menuItems = [
    { id: "library" as ViewType, label: "我的單字庫", icon: BookOpen, desc: "查看我的單字儲存清單" },
    { id: "add" as ViewType, label: "新增單字", icon: PlusCircle, desc: "手動新增英文單字庫" },
    { id: "assistant" as ViewType, label: "AI 複習助手", icon: Sparkles, desc: "專屬智慧單字隨身教練" },
    { id: "test" as ViewType, label: "Firestore 測試", icon: Database, desc: "繁體中文寫入與即時測試" }
  ];

  const userInitial = auth.currentUser?.email ? auth.currentUser.email[0].toUpperCase() : "U";

  return (
    <>
      {/* Mobile Sidebar Overlay black background */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-45 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar navigation panel */}
      <aside
        className={`fixed inset-y-0 left-0 bg-slate-900 text-slate-300 border-r border-slate-800 w-72 z-50 transform lg:translate-x-0 lg:static transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col justify-between p-6">
          <div className="space-y-6">
            {/* Header branding in sidebar (mobile close btn) */}
            <div className="flex items-center justify-between pb-6 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </div>
                <div>
                  <h4 className="font-bold text-white text-base tracking-tight">SmartSprout</h4>
                  <p className="text-[10px] text-slate-500">智慧單字系統</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 lg:hidden cursor-pointer border border-slate-700"
                title="關閉選單"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Menu List */}
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-tab-${item.id}`}
                    onClick={() => {
                      onViewChange(item.id);
                      onClose(); // Auto close on mobile click
                    }}
                    className={`w-full flex items-center justify-between p-3 px-4 rounded-xl transition-all group cursor-pointer ${
                      isActive
                        ? "bg-emerald-550/10 text-emerald-400 border border-emerald-500/20"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-3 text-left">
                      <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-white"}`} />
                      <div>
                        <div className="text-xs font-bold font-sans tracking-wide">{item.label}</div>
                        <div className={`text-[9px] ${isActive ? "text-emerald-500/80" : "text-slate-500"}`}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
                      isActive ? "text-emerald-400 translate-x-0.5" : "text-slate-500 group-hover:translate-x-0.5 group-hover:text-white"
                    }`} />
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar User Footer info matches design perfectly */}
          <div className="space-y-4">
            <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-white border-2 border-slate-600 font-bold text-sm">
                {userInitial}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">
                  {auth.currentUser?.email || "user@smartsprout.io"}
                </p>
                <p className="text-[9px] text-slate-500 font-mono">已登入系統</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono flex items-center justify-between">
              <span>版本：v1.2.0</span>
              <span>雲端同步中</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
