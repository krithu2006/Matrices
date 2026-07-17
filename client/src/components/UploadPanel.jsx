import { useState } from 'react';
import { Upload } from 'lucide-react';
import { api } from '../api/client.js';

export default function UploadPanel({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  async function upload() {
    if (!file) return;
    setStatus('Uploading...');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const data = await api('/crimes/upload', { method: 'POST', body: formData });
      setStatus(`${data.inserted} records imported`);
      onUploaded();
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">CSV Import</h2>
        <Upload size={18} className="text-civic" />
      </div>
      <input className="mb-3 w-full rounded-md border border-dashed border-slate-300 p-3 text-sm" type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button onClick={upload} disabled={!file} className="w-full rounded-md bg-civic px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
        Upload dataset
      </button>
      {status && <p className="mt-2 text-sm text-slate-600">{status}</p>}
    </section>
  );
}
