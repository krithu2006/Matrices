import { useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { api } from '../api/client.js';

const examples = [
  'Which area has the highest crime?',
  'Show burglary trends.',
  'What precautions should residents take?',
  'Predict possible hotspot areas based on previous data.'
];

export default function AIAssistant() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function ask(text = question) {
    if (!text.trim()) return;
    setLoading(true);
    setQuestion('');
    setMessages((current) => [...current, { role: 'user', text }]);
    try {
      const data = await api('/ai/ask', { method: 'POST', body: JSON.stringify({ question: text }) });
      setMessages((current) => [...current, { role: 'assistant', text: data.answer }]);
    } catch (err) {
      setMessages((current) => [...current, { role: 'assistant', text: err.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Bot className="text-civic" size={20} />
        <h2 className="font-semibold">AI Crime Assistant</h2>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {examples.map((example) => (
          <button key={example} onClick={() => ask(example)} className="rounded-md border border-slate-300 px-2 py-1 text-left text-xs hover:bg-slate-50">
            {example}
          </button>
        ))}
      </div>
      <div className="mb-3 h-56 overflow-y-auto rounded-md bg-slate-50 p-3">
        {messages.length === 0 && <p className="text-sm text-slate-500">Ask for trends, hotspots, or prevention guidance.</p>}
        {messages.map((message, index) => (
          <p key={`${message.role}-${index}`} className={`mb-2 rounded-md px-3 py-2 text-sm ${message.role === 'user' ? 'ml-8 bg-civic text-white' : 'mr-8 bg-white text-slate-700'}`}>
            {message.text}
          </p>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask();
        }}
        className="flex gap-2"
      >
        <input className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about the dataset..." />
        <button disabled={loading} className="grid h-10 w-10 place-items-center rounded-md bg-ink text-white disabled:bg-slate-300" title="Send question">
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
