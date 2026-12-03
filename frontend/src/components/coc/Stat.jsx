function formatNumber(value) {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-US").format(value);
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
      </div>
      <p className="text-lg font-semibold">
        {typeof value === "number" ? formatNumber(value) : (value ?? "—")}
      </p>
    </div>
  );
}

export default Stat;
