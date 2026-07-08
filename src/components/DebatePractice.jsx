import { useState } from 'react'
import { DEBATE_CATEGORIES, randomTopic, randomStance } from '../lib/debateTopics'
import { evaluateDebate } from '../lib/api'

const MAX_LEN = 2000

function pickRound(categoryId) {
  const picked = randomTopic(categoryId)
  return { topic: picked.topic, category: picked.category, stance: randomStance() }
}

function categoryLabel(categoryId) {
  return DEBATE_CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId
}

export default function DebatePractice() {
  const [category, setCategory] = useState('all')
  const [round, setRound] = useState(() => pickRound('all'))
  const [argument, setArgument] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function handleShuffle() {
    setRound(pickRound(category))
    setArgument('')
    setResult(null)
    setError(null)
  }

  function handleCategoryChange(id) {
    setCategory(id)
    setRound(pickRound(id))
    setArgument('')
    setResult(null)
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!argument.trim() || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await evaluateDebate({
        topic: round.topic,
        stance: round.stance,
        argument: argument.trim(),
      })
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const stanceLabel = round.stance === 'pro' ? 'PRO — Mendukung' : 'CONS — Menolak'

  return (
    <div className="flex flex-col gap-6">
      <div className="perforated rounded-b-2xl border border-t-0 border-line bg-surface px-6 py-7 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-9">
        <div className="mb-5 flex items-start justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
            Penugasan Debat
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
          className="mb-4 max-w-xl text-xl italic leading-snug text-ink"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          "{round.topic}"
        </blockquote>

        <div className="mb-6 inline-flex items-center gap-2 rounded-full border-2 border-accent bg-accent-soft px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent-ink">
          Posisi kamu: {stanceLabel}
        </div>

        <p className="mb-6 max-w-xl text-sm leading-relaxed text-ink/60">
          Posisi ini dipaksa secara acak — belum tentu sesuai keyakinan pribadimu. Bela
          sekuat mungkin, seolah kamu benar-benar meyakininya. Ini latihan berpikir dari
          sudut pandang yang tidak kamu setujui.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="debate-argument"
              className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/50"
            >
              Argumen Pembelaan
            </label>
            <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
              <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
              <textarea
                id="debate-argument"
                value={argument}
                onChange={(e) => setArgument(e.target.value.slice(0, MAX_LEN))}
                placeholder={`Tuliskan argumen terbaikmu untuk membela posisi ${round.stance === 'pro' ? 'PRO' : 'CONS'}...`}
                rows={6}
                className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}
              />
            </div>
            <div className="mt-1.5 text-right font-mono text-[11px] text-ink/40">
              {argument.length} / {MAX_LEN} karakter
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !argument.trim()}
            className="group relative overflow-hidden rounded-md border-2 border-accent bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
          >
            {loading ? 'Pelatih menilai…' : 'Ajukan Pembelaan'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          Pelatih AI sedang menilai pembelaanmu...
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
          {!result.stance_match ? (
            <div className="rounded-xl border-2 border-accent bg-accent-soft px-5 py-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent-ink">
                Meleset dari Penugasan
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{result.feedback}</p>
              <p className="mt-2 text-xs text-ink/50">
                Argumenmu tidak membela posisi {stanceLabel} yang ditugaskan — coba lagi,
                fokus bela posisi itu sekuat mungkin.
              </p>
            </div>
          ) : (
            <>
              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
                  <span>Skor Persuasi</span>
                  <span>{result.on_topic ? 'On-topic' : 'Kurang Fokus ke Topik'}</span>
                </div>
                <div className="flex items-end gap-2">
                  <span
                    className="text-5xl font-semibold tracking-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {result.persuasion_score}
                  </span>
                  <span className="mb-1.5 font-mono text-sm text-ink/40">/100</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-accent-soft">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-700"
                    style={{ width: `${Math.max(0, Math.min(100, result.persuasion_score))}%` }}
                  />
                </div>
              </div>

              <blockquote
                className="max-w-md border-l-2 border-accent/40 pl-4 text-lg italic leading-snug text-ink"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {result.feedback}
              </blockquote>

              {result.strengths?.length > 0 && (
                <div>
                  <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
                    Poin yang Kuat
                  </h4>
                  <ul className="flex flex-col gap-1.5">
                    {result.strengths.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-ink/80">
                        <span className="mt-0.5 font-mono text-accent">✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.improvements?.length > 0 && (
                <div>
                  <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
                    Bisa Diperkuat
                  </h4>
                  <ul className="flex flex-col gap-1.5">
                    {result.improvements.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-ink/80">
                        <span className="mt-0.5 font-mono text-ink/40">→</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {result.sample_argument && (
            <div className="rounded-xl border border-dashed border-accent/40 bg-accent-soft/40 px-5 py-4">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
                Rekomendasi Argumen Pelatih
              </p>
              <blockquote
                className="text-sm italic leading-relaxed text-ink/80"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {result.sample_argument}
              </blockquote>
            </div>
          )}

          <button
            type="button"
            onClick={handleShuffle}
            className="self-start rounded-md border-2 border-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98]"
          >
            Latihan Topik Lain
          </button>
        </div>
      )}
    </div>
  )
}
