function StatCard({
  label,
  value,
  prefix = "",
}) {
  return (
    <div className="stat-card">
      <span>{label}</span>

      <strong>
        {prefix}
        {value}
      </strong>
    </div>
  );
}

export default StatCard;