const LEGEND = [
  { status: 'free',      color: '#22c55e', label: 'Free',                description: 'Available – click to reserve' },
  { status: 'occupied',  color: '#ef4444', label: 'Occupied',            description: 'Currently in use'             },
  { status: 'absent',    color: '#f97316', label: 'Temporarily Absent',  description: 'Reserved but user is away'    },
  { status: 'permanent', color: '#1a1a1a', label: 'Permanently Assigned',description: 'Always blocked'               },
];

export default function Legend() {
  return (
    <div className="legend">
      <h2 className="legend-title">Legend</h2>
      <ul className="legend-list">
        {LEGEND.map(({ status, color, label, description }) => (
          <li key={status} className="legend-item">
            <span className="legend-dot" style={{ background: color }} />
            <span>
              <strong>{label}</strong>
              <span className="legend-desc"> — {description}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
