import React, { useState, useCallback } from 'react';
import {
  PERSONS,
  RELATIONSHIPS,
  INITIAL_PREDICTED_LINKS,
  INITIAL_ALERTS,
  INITIAL_CASES,
  INITIAL_USERS,
  INITIAL_AUDIT_LOGS,
} from './data/mockData';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/Toast';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { NetworkExplorerPage } from './pages/NetworkExplorerPage';
import { RiskAlertsPage } from './pages/RiskAlertsPage';
import { PredictedLinksPage } from './pages/PredictedLinksPage';
import { CasesReportsPage } from './pages/CasesReportsPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');

  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [predictedLinks, setPredictedLinks] = useState(INITIAL_PREDICTED_LINKS);
  const [cases, setCases] = useState(INITIAL_CASES);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const appendAudit = useCallback(
    (action) => {
      if (!user) return;
      const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
      setAuditLogs((prev) => [
        {
          id: `AUD-${509 + prev.length}`,
          timestamp: now,
          user: `${user.name} (${user.role})`,
          action,
        },
        ...prev,
      ]);
    },
    [user]
  );

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setActivePage('dashboard');
    addToast(`Signed in as ${loggedInUser.name} (${loggedInUser.role})`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    setActivePage('dashboard');
  };

  const handleAlertAction = (alertId, newStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
    addToast(`Alert ${alertId} marked as ${newStatus}.`, 'info');
    appendAudit(`Updated alert ${alertId} status to ${newStatus}`);
  };

  const handleRunPipelineComplete = () => {
    addToast('Analysis pipeline finished: 40 entities scored, 4 communities detected.', 'success');
    appendAudit('Executed full Risk & Link Prediction pipeline');
  };

  const handlePredictedLinkStatus = (linkId, status) => {
    setPredictedLinks((prev) =>
      prev.map((l) => (l.id === linkId ? { ...l, status } : l))
    );
    addToast(`Predicted link ${linkId} ${status.toLowerCase()}.`, status === 'Confirmed' ? 'success' : 'warning');
    appendAudit(`Marked predicted link ${linkId} as ${status}`);
  };

  if (!user) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </>
    );
  }

  const activeAlertCount = alerts.filter((a) => a.status === 'Active').length;

  return (
    <>
      <Layout
        user={user}
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={handleLogout}
        activeAlertCount={activeAlertCount}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            persons={PERSONS}
            alerts={alerts}
            onNavigate={setActivePage}
            userRole={user.role}
          />
        )}

        {activePage === 'network' && (
          <NetworkExplorerPage
            persons={PERSONS}
            relationships={RELATIONSHIPS}
            predictedLinks={predictedLinks}
          />
        )}

        {activePage === 'risk' && (
          <RiskAlertsPage
            persons={PERSONS}
            alerts={alerts}
            onAlertAction={handleAlertAction}
            onRunComplete={handleRunPipelineComplete}
          />
        )}

        {activePage === 'risk-factors' && (
          <RiskAlertsPage
            persons={PERSONS}
            alerts={alerts}
            onAlertAction={handleAlertAction}
            officerMode={true}
          />
        )}

        {activePage === 'predicted' && (
          <PredictedLinksPage
            predictedLinks={predictedLinks}
            persons={PERSONS}
            onUpdateStatus={handlePredictedLinkStatus}
          />
        )}

        {activePage === 'cases' && (
          <CasesReportsPage
            cases={cases}
            setCases={setCases}
            persons={PERSONS}
            relationships={RELATIONSHIPS}
            currentUser={user}
            addToast={addToast}
          />
        )}

        {(activePage === 'admin-users' || activePage === 'admin-logs') && (
          <AdminPage
            users={users}
            setUsers={setUsers}
            auditLogs={auditLogs}
            initialTab={activePage === 'admin-logs' ? 'logs' : 'users'}
            addToast={addToast}
          />
        )}
      </Layout>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
