import React, { useState } from 'react';
import { Shield, Lock, UserCheck, ArrowRight, Database } from 'lucide-react';
import { DATA_METADATA } from '../data/mockData';

const ROLE_PRESETS = [
  {
    role: 'Analyst',
    name: 'Dr. Priya Nair',
    department: 'Graph & Threat Intelligence',
    badge: 'Network • Risk • Alerts • Predicted Links',
    desc: 'Explore entity graphs, run AI risk pipelines, inspect centrality, and triage predicted links.',
  },
  {
    role: 'Investigating Officer',
    name: 'Insp. Arjun Nair',
    department: 'Special Operations Unit',
    badge: 'Cases • Intelligence Reports • Risk Factors',
    desc: 'Manage active case files, attach suspects, inspect risk factors, and export Intelligence Reports.',
  },
  {
    role: 'Admin',
    name: 'DCP Rajeshwar Rao',
    department: 'Command & Governance',
    badge: 'Manage Users • Audit Logs • Dashboard',
    desc: 'Oversee RBAC user access, system status, and immutable analyst/officer audit trails.',
  },
];

export function LoginPage({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState('Analyst');
  const [badgeId, setBadgeId] = useState('DEMO-IND-26189');

  const currentPreset = ROLE_PRESETS.find((r) => r.role === selectedRole) || ROLE_PRESETS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({
      role: currentPreset.role,
      name: currentPreset.name,
      department: currentPreset.department,
      badgeId: badgeId.trim() || 'DEMO-IND-26189',
    });
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      {/* Subtle command-center grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(34,211,238,0.15), transparent 40%), radial-gradient(circle at 80% 80%, rgba(168,85,247,0.12), transparent 40%)',
        }}
      />

      <div className="relative z-10 max-w-4xl w-full mx-auto my-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-4">
            <Database className="w-3.5 h-3.5" />
            SIH26189 • SYNTHETIC DATA PROTOTYPE
          </div>
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shadow-lg shadow-cyan-500/10">
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              AI-Powered Criminal Network Analysis System
            </h1>
          </div>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Select an operational role below to launch the command-center demo. No real authentication or live database is used.
          </p>
        </div>

        {/* Login Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-navy-900/95 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            1. Select Demo Role (Controls Sidebar Access)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-6">
            {ROLE_PRESETS.map((preset) => {
              const active = selectedRole === preset.role;
              return (
                <button
                  type="button"
                  key={preset.role}
                  onClick={() => setSelectedRole(preset.role)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    active
                      ? 'bg-cyan-500/10 border-cyan-400/70 shadow-md shadow-cyan-500/10'
                      : 'bg-navy-850/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-sm font-semibold ${active ? 'text-cyan-300' : 'text-white'}`}>
                      {preset.role}
                    </span>
                    {active && <UserCheck className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <div className="text-xs text-slate-300 font-medium mb-2">{preset.name}</div>
                  <div className="text-[11px] font-mono text-cyan-400/90 mb-2">{preset.badge}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">{preset.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Operator Name (Preset)
              </label>
              <input
                type="text"
                readOnly
                value={currentPreset.name}
                className="w-full px-3.5 py-2.5 rounded-lg bg-navy-950 border border-slate-800 text-sm text-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Demo Badge / Session ID
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-navy-950 border border-slate-800 text-sm font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
                  placeholder="DEMO-IND-26189"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-cyan-500/20"
          >
            Enter Command Center as {currentPreset.role}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center text-xs text-slate-500 mt-8">
        <span className="font-semibold text-amber-400/80">NOTICE:</span> {DATA_METADATA.disclaimer}
      </footer>
    </div>
  );
}
