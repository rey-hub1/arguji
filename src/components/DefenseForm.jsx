import { useState } from 'react'

const MAX_LEN = 2000

export default function DefenseForm({ challenges, onSubmit, loading }) {
  const [answers, setAnswers] = useState(() => challenges.map(() => ''))

  function handleChange(i, value) {
    setAnswers((prev) => {
      const next = [...prev]
      next[i] = value.slice(0, MAX_LEN)
      return next
    })
  }

  const answeredCount = answers.filter((a) => a.trim().length > 0).length

  function handleSubmit(e) {
    e.preventDefault()
    if (loading || answeredCount === 0) return
    onSubmit(answers.map((a) => a.trim()))
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-accent/40 bg-surface px-6 py-6 sm:px-8">
      <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
        Ronde II — Hak Jawab
      </p>
      <p
        className="mb-5 text-lg italic leading-snug text-ink/75"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Jawab tiap gugatan majelis dengan bukti atau logika baru. Boleh dikosongkan sebagian —
        skor bisa naik atau turun.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {challenges.map((c, i) => (
          <div key={i}>
            <label
              htmlFor={`defense-${i}`}
              className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/50"
            >
              Bukti&nbsp;{String(i + 1).padStart(2, '0')} — {c.question}
            </label>
            <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
              <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
              <textarea
                id={`defense-${i}`}
                value={answers[i]}
                onChange={(e) => handleChange(i, e.target.value)}
                placeholder="Tanggapi titik ini... (boleh dikosongkan)"
                rows={3}
                className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}
              />
            </div>
            <div className="mt-1.5 text-right font-mono text-[11px] text-ink/40">
              {answers[i].length} / {MAX_LEN} karakter
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={loading || answeredCount === 0}
          className="rounded-md border-2 border-accent bg-transparent px-6 py-3 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:text-ink/30 disabled:hover:bg-transparent"
        >
          {loading
            ? 'Majelis menimbang…'
            : `Ajukan Pembelaan (${answeredCount}/${challenges.length} terjawab)`}
        </button>
      </form>
    </div>
  )
}
