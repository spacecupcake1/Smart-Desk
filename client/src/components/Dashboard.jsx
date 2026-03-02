import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWs } from '../context/WsContext';
import DeskCard from './DeskCard';
import Legend from './Legend';

const API = '/api/desks';

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const { lastMessage } = useWs();
  const [desks, setDesks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // ── Fetch all desks on mount ─────────────────────────────────────────────
  const fetchDesks = useCallback(async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setDesks(data);
    } catch {
      setError('Could not load desks. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDesks(); }, [fetchDesks]);

  // ── Apply real-time WebSocket updates ────────────────────────────────────
  useEffect(() => {
    if (!lastMessage) return;
    if (lastMessage.type === 'DESK_UPDATED') {
      setDesks((prev) =>
        prev.map((d) => (d.id === lastMessage.desk.id ? lastMessage.desk : d))
      );
    }
  }, [lastMessage]);

  // ── Desk action helper ───────────────────────────────────────────────────
  const apiAction = useCallback(async (deskId, action) => {
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`${API}/${deskId}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');
      // Server broadcasts the update via WS; also apply locally for instant feedback
      setDesks((prev) => prev.map((d) => (d.id === data.id ? data : d)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }, [token]);

  const handleReserve = (id) => apiAction(id, 'reserve');
  const handleRelease = (id) => apiAction(id, 'release');
  const handleAbsent  = (id) => apiAction(id, 'absent');
  const handleReturn  = (id) => apiAction(id, 'return');

  const handleLogout = async () => {
    setBusy(true);
    await logout();
    setBusy(false);
  };

  // ── Desk the current user holds ──────────────────────────────────────────
  const myDesk = desks.find((d) => d.user_id === user?.id);

  if (loading) {
    return (
      <div className="loading-screen">
        <p>Loading desks…</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <header className="topbar">
        <div className="topbar-brand">
          <span className="desk-icon">🖥️</span>
          <span className="brand-name">Smart Desk</span>
        </div>
        <div className="topbar-user">
          <span className="user-greeting">
            Hello, <strong>{user?.name}</strong>
            {myDesk && (
              <span className="my-desk-badge"> · Desk {myDesk.name}</span>
            )}
          </span>
          <button className="btn-logout" onClick={handleLogout} disabled={busy}>
            Logout
          </button>
        </div>
      </header>

      {/* ── Error banner ─────────────────────────────────────────────────── */}
      {error && (
        <div className="error-banner" role="alert">
          {error}
          <button className="dismiss" onClick={() => setError('')}>✕</button>
        </div>
      )}

      <main className="dashboard-main">
        {/* ── Legend ───────────────────────────────────────────────────────── */}
        <Legend />

        {/* ── Desk grid ────────────────────────────────────────────────────── */}
        <section className="desk-section">
          <h2 className="section-title">
            Office Floor Plan
            <span className="desk-count"> ({desks.length} desks)</span>
          </h2>
          <div className="desk-grid">
            {desks.map((desk) => (
              <DeskCard
                key={desk.id}
                desk={desk}
                currentUserId={user?.id}
                onReserve={handleReserve}
                onRelease={handleRelease}
                onAbsent={handleAbsent}
                onReturn={handleReturn}
                busy={busy}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
