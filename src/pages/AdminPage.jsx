import React, { useState } from 'react';
import { Users, ScrollText, UserPlus, CheckCircle2, XCircle } from 'lucide-react';

export function AdminPage({ users, setUsers, auditLogs, initialTab = 'users', addToast }) {
  const [tab, setTab] = useState(initialTab);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Analyst');

  // Sync if sidebar switches between Manage Users & Audit Logs
  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const toggleStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      )
    );
    addToast('User access status updated (demo state).', 'info');
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const created = {
      id: `USR-0${users.length + 1}`,
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      department: newRole === 'Analyst' ? 'Graph Intelligence' : newRole === 'Admin' ? 'Command' : 'Field Ops',
      status: 'Active',
      lastLogin: 'Just added (Demo)',
    };
    setUsers((prev) => [created, ...prev]);
    setNewName('');
    setNewEmail('');
    addToast(`Added mock user ${created.name} (${created.role}).`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">System Administration & Governance</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Role-Based Access Control (RBAC) user directory and immutable audit logs
          </p>
        </div>

        <div className="inline-flex bg-navy-900 border border-slate-800 rounded-lg p-1 self-start">
          <button
            onClick={() => setTab('users')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === 'users'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Manage Users ({users.length})
          </button>
          <button
            onClick={() => setTab('logs')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === 'logs'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" />
            Audit Logs ({auditLogs.length})
          </button>
        </div>
      </div>

      {tab === 'users' ? (
        <div className="space-y-5">
          {/* Quick Add User */}
          <form
            onSubmit={handleAddUser}
            className="bg-navy-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-end"
          >
            <div className="flex-1 w-full">
              <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Insp. Vikram Singh"
                className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-800 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Agency Email
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="vikram.s@agency-demo.gov.in"
                className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-800 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="w-full md:w-48">
              <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                Assigned Role
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-800 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                <option value="Analyst">Analyst</option>
                <option value="Investigating Officer">Investigating Officer</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full md:w-auto px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Add User
            </button>
          </form>

          {/* Users Table */}
          <div className="bg-navy-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-850 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Name & Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Last Login</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-navy-850/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-cyan-400">{u.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-100">{u.name}</div>
                        <div className="text-xs text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">{u.department}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-400">{u.lastLogin}</td>
                      <td className="py-3 px-4">
                        {u.status === 'Active' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <XCircle className="w-3.5 h-3.5" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => toggleStatus(u.id)}
                          className="px-2.5 py-1 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                        >
                          {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Audit Logs Table */
        <div className="bg-navy-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy-850 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Log ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-navy-850/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-slate-400">{log.id}</td>
                    <td className="py-3 px-4 font-mono text-xs text-cyan-400/90 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-200 whitespace-nowrap">
                      {log.user}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300">{log.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
