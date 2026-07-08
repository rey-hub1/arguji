export default function ArchiveList({ cases, activeId, onSelect }) {
  if (!cases.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-5 text-center font-mono text-xs uppercase tracking-widest text-ink/40">
        Arsip masih kosong — belum ada perkara yang diuji.
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-line bg-surface px-5 py-5">
      <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
        Arsip Perkara ({cases.length})
      </h3>
      <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
        {cases.map((c) => {
          const final = c.round2 ?? c.result ?? {}
          const isActive = c.id === activeId
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c)}
                className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                  isActive ? 'border-accent bg-accent-soft' : 'border-line hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-widest text-ink/50">
                  <span>{c.caseNumber}</span>
                  <span className={final.stance === 'pro' ? 'text-accent' : 'text-ink/60'}>
                    {final.stance === 'pro' ? 'PRO' : final.stance === 'cons' ? 'CONS' : 'UNRATED'} · {final.stance_score ?? '?'}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-ink/80">{c.argument}</p>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
