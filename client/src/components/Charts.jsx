import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, ArcElement, Tooltip } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend);

const palette = ['#0f766e', '#b91c1c', '#d97706', '#2563eb', '#7c3aed', '#475569'];

function dataFrom(rows, label) {
  return {
    labels: rows.map((row) => row.label),
    datasets: [
      {
        label,
        data: rows.map((row) => row.count),
        backgroundColor: palette,
        borderColor: '#0f766e',
        tension: 0.35
      }
    ]
  };
}

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } }
};

export default function Charts({ stats }) {
  return (
    <section className="grid gap-4 xl:grid-cols-3">
      <div className="h-72 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Crimes By Type</h2>
        <Doughnut data={dataFrom(stats.byType, 'Crimes')} options={{ ...options, plugins: { legend: { position: 'bottom' } } }} />
      </div>
      <div className="h-72 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Crimes By Area</h2>
        <Bar data={dataFrom(stats.byArea, 'Crimes')} options={options} />
      </div>
      <div className="h-72 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Crimes By Month</h2>
        <Line data={dataFrom(stats.byMonth, 'Crimes')} options={options} />
      </div>
    </section>
  );
}
