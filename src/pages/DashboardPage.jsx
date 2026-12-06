import React from 'react';
import {
  Users,
  Network,
  AlertOctagon,
  BellRing,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { CRIMINAL_GROUPS } from '../data/mockData';
import { RiskBadge } from '../components/RiskBadge';

export function DashboardPage({ persons, alerts, onNavigate, userRole }) {
  const totalPersons = persons.length;
  const totalGroups = CRIMINAL_GROUPS.length;
  const highRiskCount = persons.filter((p) => p.riskCategory === 'High').length;
  const activeAlerts = alerts.filter((a) => a.status === 'Active');

  const riskDistribution = [
    { name: 'High Risk', value: persons.filter((p) => p.riskCategory === 'High').length, color: '#ef4444' },
    { name: 'Medium Risk', value: persons.filter((p) => p.riskCategory === 'Medium').length, color: '#f59e0b' },
    { name: 'Low Risk', value: persons.filter((p) => p.riskCategory === 'Low').length, color: '#10b981' },
  ];

  const groupSizes = CRIMINAL_GROUPS.map((g) => ({
    name: g.name.split(' ')[0],
    fullName: g.name,
    members: persons.filter((p) => p.groupId === g.id).length,
    highRisk: persons.filter((p) => p.groupId === g.id && p.riskCategory === 'High').length,
    color: g.color,
  }));

  const stats = [
    {
      label: 'Total Persons',
      value: totalPersons,
      sub: 'Resolved entities in graph',
      icon: Users,
      accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    },
    {
      label: 'Criminal Groups',
      value: totalGroups,
      sub: 'Louvain-detected communities',
      icon: Network,
      accent: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    },
    {
      label: 'High-Risk Persons',
      value: highRiskCount,
      sub: 'Score ≥ 75 (priority leads)',
      icon: AlertOctagon,
      accent: 'text-red-400 bg-red-500/10 border-red-500/30',
    },
    {
      label: 'Active Alerts',
      value: activeAlerts.length,
      sub: 'Pending officer/analyst triage',
      icon: BellRing,
      accent: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Intelligence Overview</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Network summary across {totalPersons} synthetic entities and {totalGroups} detected syndicates
          </p>
        </div>
        {userRole === 'Analyst' && (
          <button
            onClick={() => onNavigate('network')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-xs transition-colors self-start sm:self-auto"
          >
            Open Network Explorer
            <ArrowUpRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-navy-900 border border-slate-800 rounded-xl p-5 flex items-start justify-between hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="text-xs font-medium text-slate-400">{s.label}</div>
                <div className="text-3xl font-bold text-white mt-1.5 font-mono">{s.value}</div>
                <div className="text-[11px] text-slate-500 mt-1">{s.sub}</div>
              </div>
              <div className={`p-2.5 rounded-lg border ${s.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Donut */}
        <div className="bg-navy-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Risk Score Distribution</h3>
              <p className="text-xs text-slate-400">Low (&lt;45) • Medium (45–74) • High (75+)</p>
            </div>
          </div>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-2">
            {riskDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300">{item.name}:</span>
                <span className="font-mono font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Group Sizes Bar Chart */}
        <div className="bg-navy-900 border border-slate-800 rounded-xl p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">Detected Criminal Group Sizes</h3>
            <p className="text-xs text-slate-400">Total members vs. High-Risk nodes per syndicate</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={groupSizes} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="members" name="Total Members" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                <Bar dataKey="highRisk" name="High-Risk" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded bg-cyan-400" />
              <span className="text-slate-300">Total Members</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded bg-red-500" />
              <span className="text-slate-300">High-Risk Members</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-navy-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Recent System Alerts</h3>
            <p className="text-xs text-slate-400">Latest automated anomaly & centrality triggers</p>
          </div>
          {userRole === 'Analyst' && (
            <button
              onClick={() => onNavigate('risk')}
              className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Manage All Alerts →
            </button>
          )}
        </div>
        <div className="divide-y divide-slate-800/80">
          {alerts.slice(0, 5).map((alert) => (
            <div
              key={alert.id}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-navy-850/60 transition-colors"
            >
              <div className="flex items-start gap-3">
                <RiskBadge category={alert.severity} />
                <div>
                  <div className="text-sm font-medium text-slate-100">
                    {alert.entityName}{' '}
                    <span className="font-mono text-xs text-slate-500">({alert.entityId})</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{alert.triggerReason}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0 pl-8 sm:pl-0">
                <span className="font-mono text-cyan-400/90">{alert.dataSource}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {alert.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
