import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  FileText,
  Printer,
  UserPlus,
  X,
  MapPin,
  Link2,
  ShieldAlert,
} from 'lucide-react';
import { RiskBadge, RoleBadge } from '../components/RiskBadge';
import { DATA_METADATA } from '../data/mockData';

export function CasesReportsPage({
  cases,
  setCases,
  persons,
  relationships,
  currentUser,
  addToast,
}) {
  const [selectedCaseId, setSelectedCaseId] = useState(cases[0]?.id || '');
  const [showReport, setShowReport] = useState(true);
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [attachPersonId, setAttachPersonId] = useState('');

  const personMap = Object.fromEntries(persons.map((p) => [p.id, p]));
  const selectedCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const handleCreateCase = (e) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;
    const newId = `CASE-2026-${120 + cases.length}`;
    const created = {
      id: newId,
      title: newCaseTitle.trim(),
      officer: currentUser.name,
      status: 'Active Investigation',
      createdAt: '2026-12-06',
      personIds: ['P01', 'P02'],
      locations: ['Bengaluru', 'Hyderabad'],
      notes: 'Newly opened case file created during operational briefing.',
      sourceRecords: ['FIR-2025-0412', 'CDR-2025-8831'],
    };
    setCases((prev) => [created, ...prev]);
    setSelectedCaseId(newId);
    setNewCaseTitle('');
    setShowReport(true);
    addToast(`Created case ${newId}.`, 'success');
  };

  const handleAttachPerson = () => {
    if (!attachPersonId || !selectedCase) return;
    if (selectedCase.personIds.includes(attachPersonId)) {
      addToast('Entity is already attached to this case.', 'warning');
      return;
    }
    const p = personMap[attachPersonId];
    setCases((prev) =>
      prev.map((c) =>
        c.id === selectedCase.id
          ? {
              ...c,
              personIds: [...c.personIds, attachPersonId],
              locations: Array.from(new Set([...c.locations, p.location])),
              sourceRecords: Array.from(new Set([...c.sourceRecords, ...p.sourceRecords])),
            }
          : c
      )
    );
    setAttachPersonId('');
    addToast(`Attached ${p.name} (${p.id}) to ${selectedCase.id}.`, 'success');
  };

  const handleRemovePerson = (pid) => {
    if (!selectedCase) return;
    setCases((prev) =>
      prev.map((c) =>
        c.id === selectedCase.id
          ? { ...c, personIds: c.personIds.filter((id) => id !== pid) }
          : c
      )
    );
    addToast(`Removed ${pid} from ${selectedCase.id}.`, 'info');
  };

  const casePersons = selectedCase
    ? selectedCase.personIds.map((id) => personMap[id]).filter(Boolean)
    : [];

  const caseEdges = selectedCase
    ? relationships.filter(
        (e) =>
          selectedCase.personIds.includes(e.from) && selectedCase.personIds.includes(e.to)
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-cyan-400" />
            Cases & Intelligence Reports
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Create/select investigation cases, attach suspect entities, and export source-cited intelligence briefs
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Case List & Create */}
        <div className="lg:col-span-4 space-y-4 no-print">
          <form
            onSubmit={handleCreateCase}
            className="bg-navy-900 border border-slate-800 rounded-xl p-4 space-y-3"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Create New Case
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCaseTitle}
                onChange={(e) => setNewCaseTitle(e.target.value)}
                placeholder="Case title (e.g. NH-44 Narcotics Ring)"
                className="flex-1 px-3 py-2 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-xs inline-flex items-center gap-1 transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Create
              </button>
            </div>
          </form>

          <div className="bg-navy-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Case Files ({cases.length})
            </div>
            <div className="divide-y divide-slate-800/80">
              {cases.map((c) => {
                const active = selectedCase?.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCaseId(c.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      active ? 'bg-cyan-500/10 border-l-2 border-l-cyan-400' : 'hover:bg-navy-850/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan-400">{c.id}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {c.personIds.length} persons
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white mt-1">{c.title}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Lead: {c.officer} • {c.createdAt}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Case Details & Intelligence Report */}
        {selectedCase && (
          <div className="lg:col-span-8 space-y-5">
            {/* Attach Persons & Generate Controls */}
            <div className="bg-navy-900 border border-slate-800 rounded-xl p-5 space-y-4 no-print">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs text-cyan-400">{selectedCase.id}</span>
                  <h3 className="text-lg font-bold text-white">{selectedCase.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setShowReport(true);
                      addToast(`Generated Intelligence Report for ${selectedCase.id}.`, 'success');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-xs transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Generate Intelligence Report
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium text-xs transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    Download PDF
                  </button>
                </div>
              </div>

              {/* Attach Person Bar */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-800">
                <select
                  value={attachPersonId}
                  onChange={(e) => setAttachPersonId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="">Select person to attach to case...</option>
                  {persons
                    .filter((p) => !selectedCase.personIds.includes(p.id))
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} — {p.name} ({p.role}, {p.groupName})
                      </option>
                    ))}
                </select>
                <button
                  onClick={handleAttachPerson}
                  disabled={!attachPersonId}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 border border-slate-700 text-xs font-medium transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Attach Person
                </button>
              </div>

              {/* Attached chips */}
              <div className="flex flex-wrap gap-2">
                {casePersons.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-navy-850 border border-slate-700 text-xs text-slate-200"
                  >
                    <span className="font-mono text-cyan-400">{p.id}</span>
                    {p.name}
                    <button
                      onClick={() => handleRemovePerson(p.id)}
                      className="text-slate-500 hover:text-red-400 ml-0.5"
                      title="Detach person"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Formatted Intelligence Report */}
            {showReport && (
              <div className="bg-navy-900 border border-slate-700/80 rounded-xl p-6 space-y-6 print-only-container">
                <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                      INTELLIGENCE BRIEF • SYNTHETIC DEMO RECORD
                    </div>
                    <h4 className="text-lg font-bold text-white mt-1">
                      {selectedCase.id}: {selectedCase.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Investigating Lead: {selectedCase.officer} • Status: {selectedCase.status} • Date:{' '}
                      {selectedCase.createdAt}
                    </p>
                  </div>
                  <div className="text-xs font-mono px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 self-start">
                    DECISION-SUPPORT ONLY
                  </div>
                </div>

                {/* Summary Notes */}
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    1. Executive Assessment
                  </h5>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {selectedCase.notes} Network analysis covers{' '}
                    <span className="font-semibold">{casePersons.length} entities</span> and{' '}
                    <span className="font-semibold">{caseEdges.length} documented links</span>{' '}
                    [Ref: {selectedCase.sourceRecords.join(', ')}].
                  </p>
                </div>

                {/* Key Locations */}
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    2. Geographic Footprint
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedCase.locations.map((loc) => (
                      <span
                        key={loc}
                        className="px-2.5 py-1 rounded bg-navy-850 border border-slate-800 text-xs text-slate-200"
                      >
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Members & Roles */}
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    3. Attached Entities, Roles & Primary Risk Factors
                  </h5>
                  <div className="space-y-2.5">
                    {casePersons.map((p) => (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-lg bg-navy-850 border border-slate-800 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-cyan-400">{p.id}</span>
                            <span className="font-semibold text-sm text-white">{p.name}</span>
                            <RoleBadge role={p.role} />
                          </div>
                          <RiskBadge category={p.riskCategory} score={p.riskScore} />
                        </div>
                        <p className="text-xs text-slate-300">
                          <ShieldAlert className="w-3.5 h-3.5 text-red-400 inline mr-1" />
                          Lead Risk Indicator: {p.topRiskFactors[0]?.factor}{' '}
                          <span className="font-mono text-cyan-400">
                            [Source: {p.topRiskFactors[0]?.sourceRecord}]
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Documented Links */}
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-cyan-400" />
                    4. Observed Inter-Entity Links ({caseEdges.length})
                  </h5>
                  {caseEdges.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No direct edges between currently attached entities.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {caseEdges.map((edge) => (
                        <li
                          key={edge.id}
                          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded bg-navy-850 border border-slate-800"
                        >
                          <span>
                            <span className="font-semibold text-white">
                              {personMap[edge.from]?.name}
                            </span>{' '}
                            <span className="text-cyan-400 font-mono">[{edge.type}]</span>{' '}
                            <span className="font-semibold text-white">
                              {personMap[edge.to]?.name}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            Record: {edge.sourceRecord} ({edge.timestamp})
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                  {DATA_METADATA.disclaimer}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
