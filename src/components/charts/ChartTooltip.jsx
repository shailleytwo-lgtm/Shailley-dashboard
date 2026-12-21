export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-xl text-xs">
      {label && <p className="font-semibold text-[var(--text-primary)] mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color || '#FACC15' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {formatter ? formatter(entry.value, entry.name) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
