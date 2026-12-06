import React from 'react';
import { X, ShieldAlert, FileText, Activity, MapPin } from 'lucide-react';
import { RiskBadge, RoleBadge } from './RiskBadge';
import { GROUP_MAP } from '../data/mockData';

export function ExplainModal({ person, onClose }) {
  if (!person) return null;
  const group = GROUP_MAP[person.groupId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 no-print">
      <div className="bg-navy-900 border border-slate-700/80 rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 bg-navy-850 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                {person.id}
              </span>
              <h3 className="text-lg font-semibold text-white">{person.name}</h3>
              <RiskBadge category={person.riskCategory} score={person.riskScore} />
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
              <span>Aliases: {person.aliases.join(', ')}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {person.location}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-navy-850 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Role</div>
              <div className="mt-1">
                <RoleBadge role={person.role} />
              </div>
            </div>
            <div className="bg-navy-850 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Community</div>
              <div className="mt-1 text-xs font-medium text-slate-200 flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: group?.color || '#22d3ee' }}
                />
                {person.groupName}
              </div>
            </div>
            <div className="bg-navy-850 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Risk Score</div>
              <div className="mt-0.5 text-xl font-bold text-white">
                {person.riskScore}
                <span className="text-xs font-normal text-slate-400"> / 100</span>
              </div>
            </div>
            <div className="bg-navy-850 border border-slate-800 rounded-lg p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Model Confidence</div>
              <div className="mt-0.5 text-xl font-bold text-cyan-400">{person.confidence}%</div>
            </div>
          </div>

          {/* Centrality Scores */}
          <div className="bg-navy-850 border border-slate-800 rounded-lg p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
              <Activity className="w-4 h-4 text-cyan-400" />
              Graph Centrality Metrics
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Degree</span>
                  <span className="font-mono text-slate-200">{person.centrality.degree.toFixed(2)}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 rounded-full"
                    style={{ width: `${person.centrality.degree * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Betweenness</span>
                  <span className="font-mono text-slate-200">{person.centrality.betweenness.toFixed(2)}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${person.centrality.betweenness * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">PageRank</span>
                  <span className="font-mono text-slate-200">{person.centrality.pageRank.toFixed(2)}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-400 rounded-full"
                    style={{ width: `${person.centrality.pageRank * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top 5 Risk Factors */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              Top 5 Contributing Risk Factors (Explainable AI)
            </div>
            <div className="space-y-2.5">
              {person.topRiskFactors.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-navy-850 border border-slate-800 rounded-lg p-3 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-cyan-300 text-xs font-mono flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm text-slate-200">{item.factor}</p>
                      <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-mono text-cyan-400/90">
                        <FileText className="w-3 h-3" />
                        Source: {item.sourceRecord}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-slate-800 text-amber-300 shrink-0">
                    +{item.weight} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            Note: Synthetic demo data. Decision-support only — risk factors indicate investigative leads, not proof of guilt.
          </p>
        </div>
      </div>
    </div>
  );
}
