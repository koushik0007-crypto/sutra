"use client";

import { Bell, User, LogOut } from "lucide-react";
import { SearchBar } from "./search-bar";
import { useAuth } from "./auth-provider";
import { useState } from "react";

export function TopBar() {
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="flex items-center justify-between px-6 py-4 glass border-b border-white/[0.06] sticky top-0 z-40" style={{ borderRadius: 0, borderTop: "none", borderLeft: "none", borderRight: "none" }}>
      <SearchBar />

      <div className="flex items-center gap-3">
        <button className="relative p-2.5 rounded-xl hover:bg-white/[0.04] text-slate-400 hover:text-slate-200 transition-all">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#0A0B0D]" />
        </button>

        <div className="relative">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-white/[0.04] transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500/20 to-amber-500/10 flex items-center justify-center border border-white/[0.08]">
              <User className="w-4 h-4 text-slate-300" />
            </div>
            <span className="text-sm text-slate-300 hidden sm:block">{user?.name || "Investor"}</span>
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 glass z-50 py-2 min-w-[160px] animate-fade-blur">
              <div className="px-4 py-2 border-b border-white/[0.06]">
                <p className="text-sm text-slate-200">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <button 
                onClick={() => { logout(); setShowMenu(false); }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition-colors text-left"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
