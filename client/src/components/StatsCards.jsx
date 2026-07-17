import { AlertTriangle, Flame, MapPin, ShieldAlert } from 'lucide-react';

export default function StatsCards({ stats, hotspots }) {
  const cards = [
    { label: 'Total crimes', value: stats.total, icon: ShieldAlert, tone: 'text-signal bg-red-50' },
    { label: 'Top type', value: stats.byType[0]?.label || 'None', icon: AlertTriangle, tone: 'text-amberline bg-amber-50' },
    { label: 'Top area', value: stats.byArea[0]?.label || 'None', icon: MapPin, tone: 'text-civic bg-teal-50' },
    { label: 'Hotspots', value: hotspots.length, icon: Flame, tone: 'text-rose-700 bg-rose-50' }
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <article key={label} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-slate-500">{label}</span>
            <span className={`grid h-9 w-9 place-items-center rounded-md ${tone}`}>
              <Icon size={18} />
            </span>
          </div>
          <div className="truncate text-2xl font-semibold">{value}</div>
        </article>
      ))}
    </section>
  );
}
