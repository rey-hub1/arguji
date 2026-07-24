export default function ChallengeList({ challenges, title = 'Pertanyaan Buat Kamu' }) {
  if (!challenges?.length) return null

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">{title}</h3>

      {challenges.map((c, i) => (
        <div
          key={i}
          className="animate-rise-in relative overflow-hidden rounded-xl border border-line bg-surface py-4 pl-8 pr-5 sm:pl-10"
          style={{ animationDelay: `${i * 90}ms` }}
        >
          <div className="absolute inset-y-0 left-3 flex flex-col justify-evenly py-3 sm:left-4">
            <span className="h-1.5 w-1.5 rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
          </div>

          <div className="flex gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              Bukti&nbsp;{String(i + 1).padStart(2, '0')}
            </span>
          </div>
          <p className="mt-1.5 text-lg leading-snug text-ink" style={{ fontFamily: 'var(--font-display)' }}>
            {c.question}
          </p>
          {c.why && <p className="mt-1.5 text-sm text-ink/55">{c.why}</p>}
        </div>
      ))}
    </div>
  )
}
