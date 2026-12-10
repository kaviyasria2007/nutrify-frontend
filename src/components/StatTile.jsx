export default function StatTile({
  label,
  value,
  unit,
  note,
  icon: Icon,
  tone = "sage",
  progress = null
}) {
  const clamped = progress !== null ? Math.min(100, Math.max(0, progress)) : null;

  return (
    <div className={`stat-tile tone-${tone}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
      </div>
      <div className="stat-value">
        {value}
        <small>{unit}</small>
      </div>
      {clamped !== null && (
        <div className="stat-bar" aria-hidden="true">
          <span style={{ width: `${clamped}%` }} />
        </div>
      )}
      <div className="stat-note">{note}</div>
    </div>
  );
}
