import React from 'react';

export function RiskBadge({ category, score }) {
  const styles = {
    High: 'bg-red-500/15 text-red-400 border-red-500/35',
    Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    Low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[category] || styles.Low
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          category === 'High'
            ? 'bg-red-400'
            : category === 'Medium'
            ? 'bg-amber-400'
            : 'bg-emerald-400'
        }`}
      />
      {category}
      {typeof score === 'number' ? ` (${score})` : ''}
    </span>
  );
}

export function RoleBadge({ role }) {
  const styles = {
    Leader: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    Broker: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    Financier: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Courier: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
        styles[role] || styles.Courier
      }`}
    >
      {role}
    </span>
  );
}
