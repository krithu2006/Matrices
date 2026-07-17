export default function CrimeTable({ crimes }) {
  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-4">
        <h2 className="font-semibold">Recent Incidents</h2>
      </div>
      <div className="max-h-96 overflow-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Severity</th>
            </tr>
          </thead>
          <tbody>
            {crimes.map((crime) => (
              <tr key={crime.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{new Date(crime.occurred_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 font-medium">{crime.crime_type}</td>
                <td className="px-4 py-3">{crime.area}</td>
                <td className="px-4 py-3">{crime.address || 'N/A'}</td>
                <td className="px-4 py-3">{crime.severity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
