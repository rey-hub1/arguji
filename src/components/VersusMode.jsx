import { useState } from 'react'
import { DEBATE_CATEGORIES, randomTopic } from '../lib/debateTopics'
import { evaluateVersusDebate } from '../lib/api'

const MAX_LEN = 2000

function pickRound(categoryId) {
  const picked = randomTopic(categoryId)
  return { topic: picked.topic, category: picked.category }
}

function categoryLabel(categoryId) {
  return DEBATE_CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId
}

export default function VersusMode() {
  const [category, setCategory] = useState('all')
  const [round, setRound] = useState(() => pickRound('all'))
  const [proArgument, setProArgument] = useState('')
  const [consArgument, setConsArgument] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function handleShuffle() {
    setRound(pickRound(category))
    setProArgument('')
    setConsArgument('')
    setResult(null)
    setError(null)
  }

  function handleCategoryChange(id) {
    setCategory(id)
    setRound(pickRound(id))
    setProArgument('')
    setConsArgument('')
    setResult(null)
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!proArgument.trim() || !consArgument.trim() || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await evaluateVersusDebate({
        topic: round.topic,
        proArgument: proArgument.trim(),
        consArgument: consArgument.trim(),
      })
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="perforated rounded-b-2xl border border-t-0 border-line bg-surface px-6 py-7 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-9">
        <div className="mb-5 flex items-start justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
            Arena Versus
          </p>
          <button
            type="button"
            onClick={handleShuffle}
            className="shrink-0 rounded-full border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-ink/60 transition-colors hover:border-accent hover:text-accent"
          >
            Ganti Topik
          </button>
        </div>

        <div className="mb-5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-widest transition-colors ${
              category === 'all'
                ? 'border-accent bg-accent text-surface'
                : 'border-line text-ink/50 hover:border-accent/50 hover:text-accent'
            }`}
          >
            Semua
          </button>
          {DEBATE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCategoryChange(c.id)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-widest transition-colors ${
                category === c.id
                  ? 'border-accent bg-accent text-surface'
                  : 'border-line text-ink/50 hover:border-accent/50 hover:text-accent'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
          {categoryLabel(round.category)}
        </p>
        <blockquote
          className="mb-8 max-w-xl text-xl italic leading-snug text-ink"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          "{round.topic}"
        </blockquote>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* PRO Section */}
            <div className="flex flex-col gap-2">
              <label className="font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-accent">
                Player 1: PRO
              </label>
              <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
                <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
                <textarea
                  value={proArgument}
                  onChange={(e) => setProArgument(e.target.value.slice(0, MAX_LEN))}
                  placeholder="Tuliskan argumen MENDUKUNG topik ini..."
                  rows={8}
                  className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                  style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}
                />
              </div>
              <div className="text-right font-mono text-[11px] text-ink/40">
                {proArgument.length} / {MAX_LEN} char
              </div>
            </div>

            {/* CONS Section */}
            <div className="flex flex-col gap-2">
              <label className="font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/60">
                Player 2: CONS
              </label>
              <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
                <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-ink/20" />
                <textarea
                  value={consArgument}
                  onChange={(e) => setConsArgument(e.target.value.slice(0, MAX_LEN))}
                  placeholder="Tuliskan argumen MENOLAK topik ini..."
                  rows={8}
                  className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                  style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}
                />
              </div>
              <div className="text-right font-mono text-[11px] text-ink/40">
                {consArgument.length} / {MAX_LEN} char
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !proArgument.trim() || !consArgument.trim()}
            className="group relative mt-2 overflow-hidden rounded-md border-2 border-accent bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
          >
            {loading ? 'Juri AI sedang menilai...' : 'Adu Argumen'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          Majelis sedang menimbang kedua argumen...
        </div>
      )}

      {error && !loading && (
        <div className="animate-rise-in rounded-xl border-2 border-accent bg-accent-soft px-5 py-4 font-mono text-sm text-accent-ink">
          <span className="font-semibold uppercase tracking-wide">Ditolak Panitera — </span>
          {error}
        </div>
      )}

      {result && !loading && (
        <div className="animate-rise-in flex flex-col gap-6 rounded-2xl border border-line bg-surface px-6 py-7 sm:px-8">
          <div className="text-center">
            <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
              Pemenang
            </p>
            <h2
              className="text-4xl font-bold tracking-tight text-accent"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.winner === 'tie' ? 'SERI' : result.winner === 'pro' ? 'TIM PRO' : 'TIM CONS'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Pro Result */}
            <div className={`rounded-xl border-2 p-5 ${result.winner === 'pro' ? 'border-accent bg-accent-soft' : 'border-line bg-surface'}`}>
              <div className="flex items-end justify-between border-b border-line pb-3">
                <span className="font-mono text-sm font-bold uppercase tracking-widest text-accent">Skor Pro</span>
                <span className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{result.proScore}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink/80">{result.feedbackPro}</p>
            </div>

            {/* Cons Result */}
            <div className={`rounded-xl border-2 p-5 ${result.winner === 'cons' ? 'border-accent bg-accent-soft' : 'border-line bg-surface'}`}>
              <div className="flex items-end justify-between border-b border-line pb-3">
                <span className="font-mono text-sm font-bold uppercase tracking-widest text-ink/70">Skor Cons</span>
                <span className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{result.consScore}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink/80">{result.feedbackCons}</p>
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-dashed border-accent/40 bg-accent-soft/40 px-5 py-4">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
              Catatan Hakim
            </p>
            <blockquote
              className="text-sm italic leading-relaxed text-ink/80"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.overallVerdict}
            </blockquote>
          </div>

          <button
            type="button"
            onClick={handleShuffle}
            className="self-start mt-4 rounded-md border-2 border-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98]"
          >
            Tanding Ulang (Topik Baru)
          </button>
        </div>
      )}
    </div>
  )
}
