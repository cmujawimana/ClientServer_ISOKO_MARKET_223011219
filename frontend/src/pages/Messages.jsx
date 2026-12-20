import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { EmptyState, ErrorState, Notice } from '../components/States';

export default function Messages() {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api
      .get('/messages/')
      .then((res) => setMessages(res.data.results))
      .catch((e) => setError(e.response?.data?.error || e.message));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!messages) return <div className="wrap section"><p className="muted">Loading messages…</p></div>;

  return (
    <div className="wrap section">
      <h1 className="page-title">Messages</h1>
      {messages.length === 0 && <EmptyState title="No messages yet" text="Start a conversation by contacting a seller from a listing page." />}
      {messages.length > 0 && (
        <ul className="rows">
          {messages.map((m) => (
            <li key={m.id} className="rowitem">
              <div className="grow">
                <strong>{m.sender_name}</strong>
                <p className="muted">{m.body} <span className={`muted`}>({m.direction === 'sent' ? 'sent' : 'received'})</span></p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
