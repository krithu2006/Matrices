import { Download, RotateCcw, Search } from 'lucide-react';
import { fileUrl, getToken } from '../api/client.js';

export default function Filters({ filters, setFilters, query }) {
  function update(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function reset() {
    setFilters({ crimeType: '', area: '', location: '', startDate: '', endDate: '' });
  }

  async function exportPdf() {
    const response = await fetch(fileUrl('/crimes/export/pdf', Object.fromEntries(new URLSearchParams(query))), {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    const blob = await response.blob();
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'crime-report.pdf';
    link.click();
    URL.revokeObjectURL(href);
  }

  return (
    <section className="grid gap-3 border-b border-slate-200 bg-white p-4 md:grid-cols-6">
      <label className="text-xs font-semibold uppercase text-slate-500">
        Type
        <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm normal-case" value={filters.crimeType} onChange={(e) => update('crimeType', e.target.value)} placeholder="Burglary" />
      </label>
      <label className="text-xs font-semibold uppercase text-slate-500">
        Area
        <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm normal-case" value={filters.area} onChange={(e) => update('area', e.target.value)} placeholder="Downtown" />
      </label>
      <label className="text-xs font-semibold uppercase text-slate-500 md:col-span-2">
        Location
        <div className="relative mt-1">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm normal-case" value={filters.location} onChange={(e) => update('location', e.target.value)} placeholder="Address or area" />
        </div>
      </label>
      <label className="text-xs font-semibold uppercase text-slate-500">
        From
        <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" type="date" value={filters.startDate} onChange={(e) => update('startDate', e.target.value)} />
      </label>
      <label className="text-xs font-semibold uppercase text-slate-500">
        To
        <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" type="date" value={filters.endDate} onChange={(e) => update('endDate', e.target.value)} />
      </label>
      <div className="flex gap-2 md:col-span-6">
        <button title="Reset filters" onClick={reset} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
          <RotateCcw size={16} /> Reset
        </button>
        <button title="Export PDF" onClick={exportPdf} className="inline-flex items-center gap-2 rounded-md bg-ink px-3 py-2 text-sm text-white hover:bg-slate-700">
          <Download size={16} /> PDF
        </button>
      </div>
    </section>
  );
}
