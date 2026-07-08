export default function VerdictCard({
  verdict,
  strengths,
  assessment,
  label = 'Pertimbangan Majelis',
  stampLines = ['Verdict', 'Sah'],
  strengthsLabel = 'Poin yang Diakui',
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface px-6 py-7 sm:px-8">
      <div
        className="animate-stamp-in pointer-events-none absolute -right-2 -top-3 flex h-24 w-24 rotate-[-9deg] select-none items-center justify-center rounded-full border-[3px] border-accent/70 text-accent/70 mix-blend-multiply sm:right-4 sm:top-4 dark:mix-blend-screen"
        style={{ '--stamp-rot': '-9deg' }}
      >
        <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full border border-accent/70 text-center">
          <span className="font-mono text-[11px] font-bold uppercase leading-tight tracking-widest">
            {stampLines[0]}
            <br />
            {stampLines[1]}
          </span>
        </div>
      </div>

      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">{label}</p>

      <blockquote
        className="max-w-md border-l-2 border-accent/40 pl-4 text-xl leading-snug italic text-ink"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {verdict}
      </blockquote>

      {assessment && (
        <div className="mt-5 max-w-md">
          <h4 className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
            Penilaian atas Pembelaan
          </h4>
          <p className="text-sm leading-relaxed text-ink/75">{assessment}</p>
        </div>
      )}

      {strengths?.length > 0 && (
        <div className="mt-6 max-w-md">
          <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
            {strengthsLabel}
          </h4>
          <ul className="flex flex-col gap-1.5">
            {strengths.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-ink/80">
                <span className="mt-0.5 font-mono text-accent">✓</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
