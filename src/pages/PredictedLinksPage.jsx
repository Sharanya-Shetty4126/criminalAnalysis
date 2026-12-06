import React from 'react';
import { GitBranch, Check, X, Sparkles, ArrowRight } from 'lucide-react';
import { GROUP_MAP } from '../data/mockData';

export function PredictedLinksPage({ predictedLinks, persons, onUpdateStatus }) {
  const personMap = Object.fromEntries(persons.map((p) => [p.id, p]));

  const counts = {
    Pending: predictedLinks.filter((l) => l.status === 'Pending').length,
    Confirmed: predictedLinks.filter((l) => l.status === 'Confirmed').length,
    Rejected: predictedLinks.filter((l) => l.status === 'Rejected').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-cyan-400" />
            AI-Predicted Hidden Links
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Missing edges inferred via GraphSAGE, Adamic-Adar, and spatio-temporal co-occurrence
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
            Pending: {counts.Pending}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            Confirmed: {counts.Confirmed}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
            Rejected: {counts.Rejected}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {predictedLinks.map((link) => {
          const fromP = personMap[link.from];
          const toP = personMap[link.to];
          if (!fromP || !toP) return null;

          const fromGroup = GROUP_MAP[fromP.groupId];
          const toGroup = GROUP_MAP[toP.groupId];
          const pct = Math.round(link.probability * 100);

          const statusStyles = {
            Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
            Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
            Rejected: 'bg-red-500/15 text-red-300 border-red-500/30',
          };

          return (
            <div
              key={link.id}
              className="bg-navy-900 border border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
            >
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs text-slate-500">{link.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                      statusStyles[link.status]
                    }`}
                  >
                    {link.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2 py-0.5 rounded">
                    <Sparkles className="w-3 h-3" />
                    {link.modelFeature}
                  </span>
                </div>

                {/* Entities */}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <div className="flex items-center gap-2 bg-navy-850 px-3 py-1.5 rounded-lg border border-slate-800">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: fromGroup?.color }}
                    />
                    <span className="font-semibold text-white">{fromP.name}</span>
                    <span className="text-xs text-slate-400">({fromP.groupName})</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 px-2">
                    <span className="border-b border-dashed border-cyan-400/60 pb-0.5">
                      {link.type}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex items-center gap-2 bg-navy-850 px-3 py-1.5 rounded-lg border border-slate-800">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: toGroup?.color }}
                    />
                    <span className="font-semibold text-white">{toP.name}</span>
                    <span className="text-xs text-slate-400">({toP.groupName})</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{link.reason}</p>
              </div>

              {/* Probability & Actions */}
              <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 lg:w-52 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-5">
                <div className="w-full max-w-[180px]">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Link Probability</span>
                    <span className="font-mono font-bold text-cyan-400">{pct}%</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 85 ? 'bg-cyan-400' : pct >= 75 ? 'bg-amber-400' : 'bg-slate-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateStatus(link.id, 'Confirmed')}
                    disabled={link.status === 'Confirmed'}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      link.status === 'Confirmed'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Confirm
                  </button>
                  <button
                    onClick={() => onUpdateStatus(link.id, 'Rejected')}
                    disabled={link.status === 'Rejected'}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      link.status === 'Rejected'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/40 cursor-default'
                        : 'bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/35'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
