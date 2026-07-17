import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api, setToken } from '../api/client.js';

export default function AuthPanel({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = mode === 'register' ? form : { email: form.email, password: form.password };
      const data = await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(payload) });
      setToken(data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[url('https://tile.openstreetmap.org/6/31/24.png')] bg-cover p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg bg-white p-6 shadow-soft">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-civic text-white">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">CrimeScope AI</h1>
            <p className="text-sm text-slate-500">Secure crime analysis workspace</p>
          </div>
        </div>

        {mode === 'register' && (
          <label className="mb-3 block text-sm font-medium">
            Name
            <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
        )}
        <label className="mb-3 block text-sm font-medium">
          Email
          <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="mb-4 block text-sm font-medium">
          Password
          <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>

        {error && <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button className="w-full rounded-md bg-civic px-4 py-2 font-semibold text-white hover:bg-teal-800" disabled={loading}>
          {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
        <button type="button" className="mt-3 w-full text-sm text-civic" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Need an account? Register' : 'Already registered? Log in'}
        </button>
      </form>
    </main>
  );
}
