const STATUS_COLORS = {
  free:      '#22c55e',
  occupied:  '#ef4444',
  absent:    '#f97316',
  permanent: '#1a1a1a',
};

const STATUS_LABELS = {
  free:      'Free',
  occupied:  'Occupied',
  absent:    'Absent',
  permanent: 'Permanent',
};

/**
 * @param {{
 *   desk: object,
 *   currentUserId: number|null,
 *   onReserve: (id:number) => void,
 *   onRelease: (id:number) => void,
 *   onAbsent:  (id:number) => void,
 *   onReturn:  (id:number) => void,
 *   busy: boolean
 * }} props
 */
export default function DeskCard({ desk, currentUserId, onReserve, onRelease, onAbsent, onReturn, busy }) {
  const isOwner      = desk.user_id === currentUserId;
  const isFree       = desk.status === 'free';
  const isOccupied   = desk.status === 'occupied';
  const isAbsent     = desk.status === 'absent';
  const isPermanent  = desk.status === 'permanent';
  const isBlocked    = !isFree && !isOwner;

  const cardStyle = {
    borderTopColor: STATUS_COLORS[desk.status] || '#ccc',
    opacity: isBlocked ? 0.75 : 1,
    cursor: isBlocked ? 'not-allowed' : 'default',
  };

  return (
    <div
      className={`desk-card ${desk.status} ${isOwner ? 'mine' : ''}`}
      style={cardStyle}
      aria-label={`Desk ${desk.name} – ${STATUS_LABELS[desk.status]}`}
    >
      <div className="desk-header">
        <span className="desk-name">{desk.name}</span>
        <span
          className="desk-badge"
          style={{ background: STATUS_COLORS[desk.status] }}
        >
          {STATUS_LABELS[desk.status]}
        </span>
      </div>

      {desk.user_name && (
        <p className="desk-occupant">{desk.user_name}</p>
      )}

      <div className="desk-actions">
        {/* Free desk: reserve button */}
        {isFree && (
          <button
            className="btn-action btn-reserve"
            onClick={() => onReserve(desk.id)}
            disabled={busy}
          >
            Reservieren
          </button>
        )}

        {/* Owner actions */}
        {isOwner && isOccupied && (
          <>
            <button
              className="btn-action btn-absent"
              onClick={() => onAbsent(desk.id)}
              disabled={busy}
            >
              Abwesend
            </button>
            <button
              className="btn-action btn-release"
              onClick={() => onRelease(desk.id)}
              disabled={busy}
            >
              Freigeben
            </button>
          </>
        )}

        {isOwner && isAbsent && (
          <>
            <button
              className="btn-action btn-return"
              onClick={() => onReturn(desk.id)}
              disabled={busy}
            >
              Zurück
            </button>
            <button
              className="btn-action btn-release"
              onClick={() => onRelease(desk.id)}
              disabled={busy}
            >
              Freigeben
            </button>
          </>
        )}

        {isPermanent && (
          <span className="desk-note">Dauerhaft belegt</span>
        )}

        {/* Non-owner occupied/absent desks: no actions */}
        {!isFree && !isOwner && !isPermanent && (
          <span className="desk-note">Nicht verfügbar</span>
        )}
      </div>
    </div>
  );
}
