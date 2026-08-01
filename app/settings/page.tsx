"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { useAuth } from "@/components/auth-provider";
import { User, Mail, Lock, Bell, Shield, Palette } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    filingUpdates: true,
    newsDigest: false,
  });

  return (
    <div className="flex h-screen bg-[#0A0B0D] text-slate-200 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-semibold text-slate-100 mb-6">Settings</h1>

            {/* Profile */}
            <section className="glass p-6 mb-6">
              <div className="flex items-center gap-3 mb-5">
                <User className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-medium text-slate-100">Profile</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Display Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-emerald-500/30" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Email</label>
                  <input type="email" value={email} disabled
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-slate-500 outline-none cursor-not-allowed" />
                </div>
                <button className="px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-medium hover:bg-emerald-500/15 transition-all">
                  Save Changes
                </button>
              </div>
            </section>

            {/* Password */}
            <section className="glass p-6 mb-6">
              <div className="flex items-center gap-3 mb-5">
                <Lock className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-medium text-slate-100">Change Password</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Current Password</label>
                  <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-emerald-500/30" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-emerald-500/30" />
                </div>
                <button className="px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-medium hover:bg-emerald-500/15 transition-all">
                  Update Password
                </button>
              </div>
            </section>

            {/* Notifications */}
            <section className="glass p-6">
              <div className="flex items-center gap-3 mb-5">
                <Bell className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-medium text-slate-100">Notifications</h2>
              </div>
              <div className="space-y-4">
                {[
                  { key: "priceAlerts" as const, label: "Price Alerts", desc: "Get notified when stocks hit your target prices" },
                  { key: "filingUpdates" as const, label: "Filing Updates", desc: "New quarterly results and announcements" },
                  { key: "newsDigest" as const, label: "Weekly News Digest", desc: "Summary of news from your watchlist" },
                ].map((item) => (
                  <label key={item.key} className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="text-sm text-slate-200">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.desc}</p>
                    </div>
                    <div className={`w-10 h-5 rounded-full transition-colors relative ${notifications[item.key] ? "bg-emerald-500/40" : "bg-white/[0.08]"}`}
                      onClick={() => setNotifications((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}>
                      <div className={`w-4 h-4 rounded-full bg-emerald-400 absolute top-0.5 transition-all ${notifications[item.key] ? "left-5" : "left-0.5"}`} />
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
