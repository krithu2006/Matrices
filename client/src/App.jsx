import { useMemo, useState } from 'react';
import { LogOut, RefreshCw, Shield } from 'lucide-react';
import AuthPanel from './components/AuthPanel.jsx';
import Filters from './components/Filters.jsx';
import StatsCards from './components/StatsCards.jsx';
import CrimeMap from './components/CrimeMap.jsx';
import Charts from './components/Charts.jsx';
import UploadPanel from './components/UploadPanel.jsx';
import AIAssistant from './components/AIAssistant.jsx';
import CrimeTable from './components/CrimeTable.jsx';
import { getToken, setToken } from './api/client.js';
import { useCrimeData } from './hooks/useCrimeData.js';

export default function App() {
  const [user, setUser] = useState(() => (getToken() ? { name: 'Analyst' } : null));
  const [filters, setFilters] = useState({ crimeType: '', area: '', location: '', startDate: '', endDate: '' });
  const { crimes, stats, hotspots, loading, error, refresh, query } = useCrimeData(filters, Boolean(user));

  const mapTitle = useMemo(() => `${crimes.length} mapped incidents`, [crimes.length]);

  if (!user) {
    return <AuthPanel onAuth={setUser} />;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-[1000] border-b border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-civic text-white">
              <Shield size={22} />
            </div>
            <div>
              <h1 className="text-xl font-semibold">CrimeScope AI</h1>
              <p className="text-sm text-slate-500">Analysis, hotspot detection, and operational reporting</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
              <RefreshCw size={16} /> Refresh
            </button>
            <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-md bg-ink text-white" title="Log out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
        <Filters filters={filters} setFilters={setFilters} query={query} />
      </header>

      <main className="grid gap-4 p-4 lg:p-6">
        {error && <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <StatsCards stats={stats} hotspots={hotspots} />

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{mapTitle}</h2>
              {loading && <span className="text-sm text-slate-500">Loading...</span>}
            </div>
            <CrimeMap crimes={crimes} hotspots={hotspots} />
          </div>
          <div className="grid gap-4">
            <UploadPanel onUploaded={refresh} />
            <AIAssistant />
          </div>
        </section>

        <Charts stats={stats} />
        <CrimeTable crimes={crimes} />
      </main>
    </div>
  );
}
