import { useState } from 'react'

const MAX_LEN = 2000

export default function ArgumentForm({ onSubmit, loading }) {
  const [argument, setArgument] = useState('')
  const [numChallenges, setNumChallenges] = useState(3)

  function handleSubmit(e) {
    e.preventDefault()
    if (!argument.trim() || loading) return
    onSubmit({ argument: argument.trim(), numChallenges })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <label
          htmlFor="argument"
          className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/50"
        >
          Pernyataan yang diajukan
        </label>

        <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
          <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
          <textarea
            id="argument"
            value={argument}
            onChange={(e) => setArgument(e.target.value.slice(0, MAX_LEN))}
            placeholder="Tuliskan argumenmu di sini, selengkap dan sejujur mungkin..."
            rows={6}
            className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
            style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}
          />
        </div>
        <div className="mt-1.5 text-right font-mono text-[11px] text-ink/40">
          {argument.length} / {MAX_LEN} karakter
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
          <span>Tingkat interogasi</span>
          <span className="text-sm font-semibold tracking-normal text-accent">{numChallenges} pertanyaan</span>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => setNumChallenges(n)}
              aria-label={`${n} pertanyaan challenge`}
              className={`h-8 flex-1 rounded-sm border font-mono text-xs transition-colors ${
                n <= numChallenges
                  ? 'border-accent bg-accent text-surface'
                  : 'border-line bg-transparent text-ink/40 hover:border-accent/50'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !argument.trim()}
        className="group relative overflow-hidden rounded-md border-2 border-accent bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
      >
        {loading ? 'Memproses berkas…' : 'Ajukan untuk Diuji'}
      </button>
    </form>
  )
}
