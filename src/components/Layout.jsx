import React, { useState } from 'react';
import {
  LayoutDashboard,
  Share2,
  ShieldAlert,
  GitBranch,
  FolderKanban,
  Users,
  ScrollText,
  LogOut,
  Shield,
  Menu,
  X,
  Database,
} from 'lucide-react';
import { DATA_METADATA } from '../data/mockData';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Analyst', 'Investigating Officer'] },
  { id: 'network', label: 'Network Explorer', icon: Share2, roles: ['Analyst'] },
  { id: 'risk', label: 'Risk & Alerts', icon: ShieldAlert, roles: ['Analyst'] },
  { id: 'predicted', label: 'Predicted Links', icon: GitBranch, roles: ['Analyst'] },
  { id: 'cases', label: 'Cases & Reports', icon: FolderKanban, roles: ['Investigating Officer'] },
  { id: 'risk-factors', label: 'Risk Factors', icon: ShieldAlert, roles: ['Investigating Officer'] },
  { id: 'admin-users', label: 'Manage Users', icon: Users, roles: ['Admin'] },
  { id: 'admin-logs', label: 'Audit Logs', icon: ScrollText, roles: ['Admin'] },
];

export function Layout({ user, activePage, onNavigate, onLogout, activeAlertCount, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  const roleBadgeColor = {
    Admin: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
    Analyst: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    'Investigating Officer': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  };

  return (
    <div className="min-h-screen flex bg-navy-950 text-slate-100">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden no-print"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-navy-900 border-r border-slate-800/90 flex flex-col transition-transform duration-200 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/90">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
              <Shield className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">CNAS Command</div>
              <div className="text-[10px] font-mono text-cyan-400">SIH26189 • PROTOTYPE</div>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            {user.role} Workspace
          </div>
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.id === 'risk' && activeAlertCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                    {activeAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Synthetic Data Tag & Logout */}
        <div className="p-3 border-t border-slate-800/90 space-y-2.5">
          <div className="px-3 py-2 rounded-lg bg-navy-950/80 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>100% Synthetic Mock Data</span>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/25 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Switch Role / Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-navy-900/90 backdrop-blur border-b border-slate-800/90 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-semibold text-white truncate">
                AI-Powered Criminal Network Analysis System
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Law Enforcement Decision-Support Command Center (Demo)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-800/70 border border-slate-700/70 text-[11px] font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              PIPELINE READY
            </div>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-semibold text-slate-100">{user.name}</div>
                <div className="text-[11px] text-slate-400">{user.department}</div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                  roleBadgeColor[user.role] || roleBadgeColor.Analyst
                }`}
              >
                {user.role}
              </span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">{children}</main>

        {/* Persistent Footer Disclaimer */}
        <footer className="px-4 lg:px-6 py-3 bg-navy-900/70 border-t border-slate-800/80 text-center text-xs text-slate-400 no-print">
          <span className="font-semibold text-amber-400/90">NOTICE:</span> {DATA_METADATA.disclaimer}
        </footer>
      </div>
    </div>
  );
}
