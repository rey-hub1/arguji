import { useState } from 'react'

function buildShareText({ caseNumber, argument, final }) {
  const lines = [
    `PUTUSAN SIDANG ARGUMEN — ${caseNumber}`,
    '',
    `Argumen: "${argument}"`,
    '',
    `Kecenderungan Majelis: ${final.stance === 'pro' ? 'PRO' : 'CONS'} (${final.stance_score}/100)`,
    `Verdict: ${final.verdict}`,
  ]
  if (final.strengths?.length) {
    lines.push('', 'Poin yang diakui:', ...final.strengths.map((s) => `- ${s}`))
  }
  lines.push('', '— Diproses oleh majelis AI Arguji, bukan nasihat hukum sungguhan')
  return lines.join('\n')
}

export default function ShareCard({ caseNumber, argument, result, round2, onClose }) {
  const [copied, setCopied] = useState(false)
  const final = round2 ?? result

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildShareText({ caseNumber, argument, final }))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8"
      onClick={onClose}
    >
      <div
        className="perforated relative w-full max-w-md rounded-2xl border-2 border-accent bg-surface p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink/50">
              Salinan Putusan
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
              {caseNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full border border-line px-2.5 py-1 font-mono text-xs text-ink/50 hover:border-accent hover:text-accent"
          >
            ✕
          </button>
        </div>

        <blockquote
          className="mb-4 text-base italic leading-snug text-ink/80"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          "{argument.length > 180 ? `${argument.slice(0, 180)}…` : argument}"
        </blockquote>

        <div className="mb-4 flex items-center justify-between rounded-xl border border-line bg-accent-soft px-4 py-3">
          <span className="font-mono text-xs uppercase tracking-widest text-ink/60">
            Majelis Condong
          </span>
          <span className="font-mono text-lg font-bold text-accent">
            {final.stance === 'pro' ? 'PRO' : 'CONS'} · {final.stance_score}/100
          </span>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-ink/80">{final.verdict}</p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 rounded-md border-2 border-accent bg-accent px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98]"
          >
            {copied ? 'Tersalin ✓' : 'Salin Teks Putusan'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border-2 border-line px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ink/60 transition-all hover:border-accent/50 active:scale-[0.98]"
          >
            Tutup
          </button>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink/35">
          Diproses oleh majelis AI · bukan nasihat hukum sungguhan
        </p>
      </div>
    </div>
  )
}
