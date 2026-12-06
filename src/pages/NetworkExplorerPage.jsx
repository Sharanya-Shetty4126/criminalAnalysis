import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Network, DataSet } from 'vis-network/standalone';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Users,
  Star,
  GitBranch,
  Route,
  X,
  FileText,
  Activity,
  ShieldAlert,
  MapPin,
} from 'lucide-react';
import { CRIMINAL_GROUPS, GROUP_MAP } from '../data/mockData';
import { RiskBadge, RoleBadge } from '../components/RiskBadge';

function findShortestPathBFS(startId, endId, nodes, edges) {
  if (!startId || !endId || startId === endId) return null;
  const nodeSet = new Set(nodes.map((n) => n.id));
  if (!nodeSet.has(startId) || !nodeSet.has(endId)) return null;

  const adj = {};
  nodes.forEach((n) => {
    adj[n.id] = [];
  });
  edges.forEach((e) => {
    if (adj[e.from] && adj[e.to]) {
      adj[e.from].push({ neighbor: e.to, edgeId: e.id });
      adj[e.to].push({ neighbor: e.from, edgeId: e.id });
    }
  });

  const queue = [[startId]];
  const visited = new Set([startId]);
  const parentEdge = {};

  while (queue.length > 0) {
    const path = queue.shift();
    const curr = path[path.length - 1];
    if (curr === endId) {
      const edgeIds = [];
      for (let i = 0; i < path.length - 1; i++) {
        const key = `${path[i]}->${path[i + 1]}`;
        edgeIds.push(parentEdge[key]);
      }
      return { nodeIds: path, edgeIds };
    }
    for (const { neighbor, edgeId } of adj[curr] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        parentEdge[`${curr}->${neighbor}`] = edgeId;
        queue.push([...path, neighbor]);
      }
    }
  }
  return null;
}

export function NetworkExplorerPage({ persons, relationships, predictedLinks }) {
  const containerRef = useRef(null);
  const networkRef = useRef(null);

  // Filters
  const [groupFilter, setGroupFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');

  // Toggles
  const [showCommunities, setShowCommunities] = useState(true);
  const [highlightKeyPlayers, setHighlightKeyPlayers] = useState(false);
  const [showPredictedLinks, setShowPredictedLinks] = useState(false);

  // Shortest Path Tool
  const [pathStart, setPathStart] = useState('P01');
  const [pathEnd, setPathEnd] = useState('P22');
  const [activePath, setActivePath] = useState(null);
  const [pathMessage, setPathMessage] = useState('');

  // Selected Node Side Panel
  const [selectedPerson, setSelectedPerson] = useState(null);

  const personMap = useMemo(
    () => Object.fromEntries(persons.map((p) => [p.id, p])),
    [persons]
  );

  // Top 5 Key Players by combined centrality
  const top5Ids = useMemo(() => {
    const sorted = [...persons].sort(
      (a, b) =>
        b.centrality.pageRank +
        b.centrality.betweenness -
        (a.centrality.pageRank + a.centrality.betweenness)
    );
    return new Set(sorted.slice(0, 5).map((p) => p.id));
  }, [persons]);

  // Filtered nodes & edges
  const filteredPersons = useMemo(() => {
    return persons.filter((p) => {
      if (groupFilter !== 'All' && p.groupId !== groupFilter) return false;
      if (roleFilter !== 'All' && p.role !== roleFilter) return false;
      if (riskFilter !== 'All' && p.riskCategory !== riskFilter) return false;
      return true;
    });
  }, [persons, groupFilter, roleFilter, riskFilter]);

  const filteredNodeIds = useMemo(
    () => new Set(filteredPersons.map((p) => p.id)),
    [filteredPersons]
  );

  const visibleEdges = useMemo(() => {
    const base = relationships.filter(
      (e) => filteredNodeIds.has(e.from) && filteredNodeIds.has(e.to)
    );
    if (!showPredictedLinks) return base;
    const pred = predictedLinks
      .filter((l) => l.status !== 'Rejected' && filteredNodeIds.has(l.from) && filteredNodeIds.has(l.to))
      .map((l) => ({
        ...l,
        isPredicted: true,
      }));
    return [...base, ...pred];
  }, [relationships, predictedLinks, showPredictedLinks, filteredNodeIds]);

  // Path finder handler
  const handleFindPath = () => {
    const result = findShortestPathBFS(pathStart, pathEnd, filteredPersons, visibleEdges);
    if (!result) {
      setActivePath(null);
      setPathMessage('No path found between selected persons under current filters.');
    } else {
      setActivePath(result);
      const names = result.nodeIds.map((id) => personMap[id]?.name || id).join(' → ');
      setPathMessage(`Shortest path (${result.nodeIds.length - 1} hops): ${names}`);
    }
  };

  const clearPath = () => {
    setActivePath(null);
    setPathMessage('');
  };

  // Build & update vis-network
  useEffect(() => {
    if (!containerRef.current) return;

    const pathNodeSet = new Set(activePath?.nodeIds || []);
    const pathEdgeSet = new Set(activePath?.edgeIds || []);

    const visNodes = new DataSet(
      filteredPersons.map((p) => {
        const groupColor = GROUP_MAP[p.groupId]?.color || '#22d3ee';
        const isHighRisk = p.riskCategory === 'High';
        const isKeyPlayer = highlightKeyPlayers && top5Ids.has(p.id);
        const isInPath = pathNodeSet.has(p.id);
        const dimmedByPath = activePath && !isInPath;
        const dimmedByKey = highlightKeyPlayers && !isKeyPlayer;

        const baseSize = 14 + Math.round(p.centrality.pageRank * 18);

        let fillColor = showCommunities ? groupColor : '#475569';
        let borderColor = isHighRisk ? '#ef4444' : '#0f172a';
        let borderWidth = isHighRisk ? 3.5 : 1.5;

        if (isKeyPlayer) {
          borderColor = '#facc15';
          borderWidth = 4;
        }
        if (isInPath) {
          borderColor = '#22d3ee';
          borderWidth = 4.5;
        }

        return {
          id: p.id,
          label: isKeyPlayer ? `★ ${p.name}` : p.name,
          size: isKeyPlayer ? baseSize + 6 : baseSize,
          shape: 'dot',
          color: {
            background: fillColor,
            border: borderColor,
            highlight: {
              background: fillColor,
              border: '#ffffff',
            },
          },
          borderWidth,
          opacity: dimmedByPath || dimmedByKey ? 0.28 : 1,
          font: {
            color: dimmedByPath || dimmedByKey ? '#64748b' : '#e2e8f0',
            size: isKeyPlayer ? 13 : 11,
            face: 'Inter, sans-serif',
            strokeWidth: 3,
            strokeColor: '#050914',
          },
          title: `${p.name} (${p.role}) | Risk: ${p.riskScore} (${p.riskCategory})`,
        };
      })
    );

    const edgeColors = {
      'co-accused': '#ef4444',
      'transferred money': '#f59e0b',
      called: '#38bdf8',
      'member of': '#64748b',
    };

    const visEdges = new DataSet(
      visibleEdges.map((e) => {
        const isInPath = pathEdgeSet.has(e.id);
        const dimmedByPath = activePath && !isInPath;
        const isPredicted = Boolean(e.isPredicted);

        return {
          id: e.id,
          from: e.from,
          to: e.to,
          label: isPredicted ? `${Math.round(e.probability * 100)}%` : e.type,
          dashes: isPredicted,
          width: isInPath ? 4 : isPredicted ? 2 : Math.max(1.2, (e.weight || 2) * 0.6),
          color: {
            color: isInPath
              ? '#22d3ee'
              : isPredicted
              ? '#c084fc'
              : edgeColors[e.type] || '#475569',
            opacity: dimmedByPath ? 0.15 : isPredicted ? 0.85 : 0.75,
          },
          font: {
            color: isInPath ? '#22d3ee' : isPredicted ? '#d8b4fe' : '#94a3b8',
            size: 9,
            strokeWidth: 2,
            strokeColor: '#050914',
            align: 'middle',
          },
          smooth: {
            type: 'continuous',
          },
        };
      })
    );

    const options = {
      physics: {
        enabled: true,
        barnesHut: {
          gravitationalConstant: -3500,
          centralGravity: 0.25,
          springLength: 135,
          springConstant: 0.04,
          damping: 0.09,
        },
        stabilization: {
          iterations: 120,
          updateInterval: 25,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 150,
        zoomView: true,
        dragView: true,
        dragNodes: true,
      },
    };

    const network = new Network(
      containerRef.current,
      { nodes: visNodes, edges: visEdges },
      options
    );
    networkRef.current = network;

    network.on('click', (params) => {
      if (params.nodes.length > 0) {
        const clickedId = params.nodes[0];
        setSelectedPerson(personMap[clickedId] || null);
      }
    });

    return () => {
      network.destroy();
      networkRef.current = null;
    };
  }, [
    filteredPersons,
    visibleEdges,
    showCommunities,
    highlightKeyPlayers,
    activePath,
    top5Ids,
    personMap,
  ]);

  const handleZoom = (factor) => {
    if (!networkRef.current) return;
    const scale = networkRef.current.getScale();
    networkRef.current.moveTo({ scale: scale * factor, animation: { duration: 250 } });
  };

  const handleFit = () => {
    if (!networkRef.current) return;
    networkRef.current.fit({ animation: { duration: 350 } });
  };

  return (
    <div className="space-y-4">
      {/* Header & Toggles */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Criminal Network Explorer</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive force-directed graph ({filteredPersons.length} entities, {visibleEdges.length} links) • Click any node to inspect
          </p>
        </div>

        {/* Toggle Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowCommunities((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showCommunities
                ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                : 'bg-navy-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Show Communities
          </button>

          <button
            onClick={() => setHighlightKeyPlayers((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              highlightKeyPlayers
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-navy-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            Highlight Key Players (Top 5)
          </button>

          <button
            onClick={() => setShowPredictedLinks((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showPredictedLinks
                ? 'bg-purple-500/15 text-purple-300 border-purple-500/40'
                : 'bg-navy-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Show Predicted Links
          </button>
        </div>
      </div>

      {/* Filters & Find Path Bar */}
      <div className="bg-navy-900 border border-slate-800 rounded-xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="All">All Groups (4)</option>
            {CRIMINAL_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="All">All Roles</option>
            <option value="Leader">Leader</option>
            <option value="Broker">Broker</option>
            <option value="Financier">Financier</option>
            <option value="Courier">Courier</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="All">All Risk Levels</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>

        {/* Find Path Tool */}
        <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
          <span className="text-xs font-medium text-slate-400 inline-flex items-center gap-1">
            <Route className="w-3.5 h-3.5 text-cyan-400" />
            Find Path:
          </span>
          <select
            value={pathStart}
            onChange={(e) => setPathStart(e.target.value)}
            className="px-2 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 max-w-[150px]"
          >
            {persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} {p.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500">→</span>
          <select
            value={pathEnd}
            onChange={(e) => setPathEnd(e.target.value)}
            className="px-2 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200 max-w-[150px]"
          >
            {persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleFindPath}
            className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-xs transition-colors"
          >
            Highlight
          </button>
          {activePath && (
            <button
              onClick={clearPath}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Path Result Banner */}
      {pathMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-200 flex items-center justify-between">
          <span>{pathMessage}</span>
          <button onClick={clearPath} className="text-cyan-400 hover:text-white ml-2">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Graph + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className={`${
            selectedPerson ? 'lg:col-span-8' : 'lg:col-span-12'
          } bg-navy-900 border border-slate-800 rounded-xl relative overflow-hidden`}
        >
          {/* Zoom Controls */}
          <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
            <button
              onClick={() => handleZoom(1.25)}
              className="p-2 rounded-lg bg-navy-850/90 hover:bg-slate-800 border border-slate-700 text-slate-200 shadow"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleZoom(0.8)}
              className="p-2 rounded-lg bg-navy-850/90 hover:bg-slate-800 border border-slate-700 text-slate-200 shadow"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleFit}
              className="p-2 rounded-lg bg-navy-850/90 hover:bg-slate-800 border border-slate-700 text-slate-200 shadow"
              title="Fit Graph"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Legend */}
          <div className="absolute bottom-3 left-3 z-10 bg-navy-950/90 backdrop-blur border border-slate-800 rounded-lg px-3 py-2 text-[11px] text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1 max-w-[90%]">
            {CRIMINAL_GROUPS.map((g) => (
              <span key={g.id} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                {g.name}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-red-400">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-red-500" />
              High-Risk Border
            </span>
          </div>

          <div ref={containerRef} className="w-full h-[540px]" />
        </div>

        {/* Side Panel when a node is clicked */}
        {selectedPerson && (
          <div className="lg:col-span-4 bg-navy-900 border border-slate-800 rounded-xl p-5 space-y-4 max-h-[540px] overflow-y-auto">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-cyan-400">{selectedPerson.id}</span>
                  <RiskBadge category={selectedPerson.riskCategory} score={selectedPerson.riskScore} />
                </div>
                <h3 className="text-lg font-bold text-white mt-1">{selectedPerson.name}</h3>
                <p className="text-xs text-slate-400">
                  Aliases: {selectedPerson.aliases.join(', ')}
                </p>
              </div>
              <button
                onClick={() => setSelectedPerson(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-navy-850 border border-slate-800 rounded-lg p-2.5">
                <div className="text-slate-400 text-[10px] uppercase">Role</div>
                <div className="mt-1">
                  <RoleBadge role={selectedPerson.role} />
                </div>
              </div>
              <div className="bg-navy-850 border border-slate-800 rounded-lg p-2.5">
                <div className="text-slate-400 text-[10px] uppercase">Confidence</div>
                <div className="mt-1 font-mono font-bold text-cyan-400 text-sm">
                  {selectedPerson.confidence}%
                </div>
              </div>
              <div className="bg-navy-850 border border-slate-800 rounded-lg p-2.5 col-span-2 flex items-center justify-between">
                <div>
                  <div className="text-slate-400 text-[10px] uppercase">Community</div>
                  <div className="mt-0.5 font-medium text-slate-200">{selectedPerson.groupName}</div>
                </div>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedPerson.location}
                </span>
              </div>
            </div>

            {/* Centrality Scores */}
            <div className="bg-navy-850 border border-slate-800 rounded-lg p-3 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Centrality Scores
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-navy-900 rounded p-2">
                  <div className="text-[10px] text-slate-400">Degree</div>
                  <div className="font-mono text-xs font-bold text-cyan-300">
                    {selectedPerson.centrality.degree.toFixed(2)}
                  </div>
                </div>
                <div className="bg-navy-900 rounded p-2">
                  <div className="text-[10px] text-slate-400">Betweenness</div>
                  <div className="font-mono text-xs font-bold text-amber-300">
                    {selectedPerson.centrality.betweenness.toFixed(2)}
                  </div>
                </div>
                <div className="bg-navy-900 rounded p-2">
                  <div className="text-[10px] text-slate-400">PageRank</div>
                  <div className="font-mono text-xs font-bold text-purple-300">
                    {selectedPerson.centrality.pageRank.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Top 5 Risk Factors */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                Top 5 Risk Factors
              </div>
              {selectedPerson.topRiskFactors.map((rf, i) => (
                <div
                  key={i}
                  className="bg-navy-850 border border-slate-800 rounded-lg p-2.5 text-xs space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-200">
                      {i + 1}. {rf.factor}
                    </span>
                    <span className="font-mono text-[11px] text-amber-300 shrink-0">
                      +{rf.weight}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-cyan-400/90 flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {rf.sourceRecord}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
