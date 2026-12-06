import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  Loader2,
  Eye,
  Bell,
  Check,
  XCircle,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { RiskBadge, RoleBadge } from '../components/RiskBadge';
import { ExplainModal } from '../components/ExplainModal';

const PIPELINE_STEPS = [
  'Ingest',
  'Validate',
  'Resolve Entities',
  'Build Graph',
  'Detect Communities / Rank Key Players / Predict Links',
  'Calculate Risk',
  'Generate Alerts',
];

export function RiskAlertsPage({
  persons,
  alerts,
  onAlertAction,
  onRunComplete,
  officerMode = false,
}) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');

  // Pipeline simulation state
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [lastRunDone, setLastRunDone] = useState(false);

  const handleRunAnalysis = () => {
    if (isRunning) return;
    setIsRunning(true);
    setLastRunDone(false);
    setCurrentStepIdx(0);

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      if (step < PIPELINE_STEPS.length) {
        setCurrentStepIdx(step);
      } else {
        clearInterval(interval);
        setIsRunning(false);
        setCurrentStepIdx(PIPELINE_STEPS.length);
        setLastRunDone(true);
        if (onRunComplete) onRunComplete();
      }
    }, 450);
  };

  const filteredPersons = persons
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.groupName.toLowerCase().includes(search.toLowerCase());
      const matchesRisk = riskFilter === 'All' || p.riskCategory === riskFilter;
      return matchesSearch && matchesRisk;
    })
    .sort((a, b) => b.riskScore - a.riskScore);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            {officerMode ? 'Entity Risk Factors & Explainability' : 'Risk Scoring & Alert Triage'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {officerMode
              ? 'Inspect explainable AI risk scores, confidence levels, and source-cited risk factors.'
              : 'Execute the analytical pipeline, review automated alerts, and inspect entity risk explanations.'}
          </p>
        </div>

        {!officerMode && (
          <button
            onClick={handleRunAnalysis}
            disabled={isRunning}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-500/50 text-navy-950 font-semibold text-sm transition-colors shadow-lg shadow-cyan-500/20 self-start sm:self-auto"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running Pipeline...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Run Analysis
              </>
            )}
          </button>
        )}
      </div>

      {/* Pipeline Progress Stepper (visible when running or completed) */}
      {!officerMode && (isRunning || lastRunDone) && (
        <div className="bg-navy-900 border border-cyan-500/30 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {isRunning ? 'Executing Analytical Pipeline...' : 'Pipeline Completed Successfully'}
            </div>
            <span className="font-mono text-xs text-slate-400">
              {Math.min(currentStepIdx + (isRunning ? 1 : 0), PIPELINE_STEPS.length)} /{' '}
              {PIPELINE_STEPS.length} stages
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
            {PIPELINE_STEPS.map((label, idx) => {
              const done = idx < currentStepIdx || lastRunDone;
              const active = isRunning && idx === currentStepIdx;
              return (
                <div
                  key={label}
                  className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 transition-all ${
                    done
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                      : active
                      ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-sm'
                      : 'bg-navy-850 border-slate-800 text-slate-500'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : active ? (
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-700 text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                  )}
                  <span className="leading-tight font-medium">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Alerts Section (Analyst Mode) */}
      {!officerMode && (
        <div className="bg-navy-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Automated Intelligence Alerts</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {alerts.filter((a) => a.status === 'Active').length} Active
            </span>
          </div>

          {isRunning ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 rounded-lg bg-slate-800/60 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-navy-850/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <RiskBadge category={alert.severity} />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">{alert.entityName}</span>
                        <span className="font-mono text-xs text-slate-500">{alert.entityId}</span>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                            alert.status === 'Active'
                              ? 'bg-red-500/15 text-red-300'
                              : alert.status === 'Acknowledged'
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {alert.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">{alert.triggerReason}</p>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500 font-mono">
                        <span>Source: {alert.dataSource}</span>
                        <span>•</span>
                        <span>{alert.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pl-8 lg:pl-0">
                    <button
                      onClick={() => onAlertAction(alert.id, 'Acknowledged')}
                      disabled={alert.status === 'Acknowledged'}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 disabled:opacity-40 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Acknowledge
                    </button>
                    <button
                      onClick={() => onAlertAction(alert.id, 'Dismissed')}
                      disabled={alert.status === 'Dismissed'}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 disabled:opacity-40 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Persons Risk Table */}
      <div className="bg-navy-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Entity Risk Scores & Explanations</h3>
            <p className="text-xs text-slate-400">Click "Explain" to inspect top 5 contributing factors</p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, ID, group..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none w-48"
              />
            </div>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="All">All Risk</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {isRunning ? (
          <div className="p-5 space-y-2.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-11 rounded-lg bg-slate-800/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-850 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Person</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Community</th>
                  <th className="py-3 px-4">Risk Score</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4 text-right">Explainability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {filteredPersons.map((person) => (
                  <tr key={person.id} className="hover:bg-navy-850/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-cyan-400">{person.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-100">{person.name}</div>
                      <div className="text-[11px] text-slate-400">{person.location}</div>
                    </td>
                    <td className="py-3 px-4">
                      <RoleBadge role={person.role} />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300">{person.groupName}</td>
                    <td className="py-3 px-4 font-mono font-bold text-white">{person.riskScore}</td>
                    <td className="py-3 px-4">
                      <RiskBadge category={person.riskCategory} />
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-cyan-300">{person.confidence}%</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedPerson(person)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Explain
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Explain Modal */}
      <ExplainModal person={selectedPerson} onClose={() => setSelectedPerson(null)} />
    </div>
  );
}
