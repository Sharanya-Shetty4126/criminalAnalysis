# AI-Powered Criminal Network Analysis System (SIH26189)

Frontend-only academic demonstration prototype built with **React + Vite + Tailwind CSS**, **vis-network** for interactive force-directed graph exploration, and **Recharts** for analytics visualizations.

> **Disclaimer:** All data in `src/data/mockData.js` is **100% synthetic mock data** created solely for demonstration purposes. Decision-support only — risk scores are investigative leads, not evidence of guilt.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Demo Roles (No Real Auth)

On the Login screen, select a role to preview role-based sidebar navigation:
- **Analyst:** Dashboard, Network Explorer, Risk & Alerts (with simulated 7-stage pipeline), Predicted Links.
- **Investigating Officer:** Dashboard, Cases & Reports (with source-cited Intelligence Report & Print/PDF export), Risk Factors.
- **Admin:** Dashboard, Manage Users, Audit Logs.

## Project Structure

- `src/data/mockData.js` — 40 fictional Indian persons, 4 criminal groups, 51 relationships, 7 predicted links, alerts, cases, users, and audit logs.
- `src/components/` — `Layout.jsx`, `RiskBadge.jsx`, `ExplainModal.jsx`, `Toast.jsx`.
- `src/pages/` — `LoginPage.jsx`, `DashboardPage.jsx`, `NetworkExplorerPage.jsx`, `RiskAlertsPage.jsx`, `PredictedLinksPage.jsx`, `CasesReportsPage.jsx`, `AdminPage.jsx`.
