import { useState } from 'react'
import { crossExamine } from '../lib/api'

const MAX_ARGUMENT_LEN = 2000
const MAX_ANSWER_LEN = 1500
const MAX_ROUNDS = 5

export default function CrossExamination() {
  const [argument, setArgument] = useState('')
  const [history, setHistory] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [currentPressurePoint, setCurrentPressurePoint] = useState(null)
  const [currentReaction, setCurrentReaction] = useState(null)
  const [answer, setAnswer] = useState('')
  const [verdict, setVerdict] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const started = history.length > 0 || currentQuestion !== null || verdict !== null
  const round = history.length + 1

  function handleReset() {
    setArgument('')
    setHistory([])
    setCurrentQuestion(null)
    setCurrentPressurePoint(null)
    setCurrentReaction(null)
    setAnswer('')
    setVerdict(null)
    setError(null)
  }

  async function handleStart(e) {
    e.preventDefault()
    if (!argument.trim() || loading) return
    setLoading(true)
    setError(null)
    try {
      const data = await crossExamine({ argument: argument.trim(), history: [] })
      setCurrentReaction(data.reaction || null)
      setCurrentQuestion(data.next_question)
      setCurrentPressurePoint(data.pressure_point)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAnswer(e) {
    e.preventDefault()
    if (!answer.trim() || loading) return
    const newHistory = [...history, { question: currentQuestion, answer: answer.trim() }]
    setLoading(true)
    setError(null)
    try {
      const data = await crossExamine({ argument: argument.trim(), history: newHistory })
      setHistory(newHistory)
      setAnswer('')
      if (data.final) {
        setCurrentQuestion(null)
        setCurrentPressurePoint(null)
        setCurrentReaction(data.reaction || null)
        setVerdict({ verdict: data.verdict, score: data.verdict_score })
      } else {
        setCurrentReaction(data.reaction || null)
        setCurrentQuestion(data.next_question)
        setCurrentPressurePoint(data.pressure_point)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadingLabel =
    history.length === 0
      ? 'Jaksa sedang membaca argumen dan menyiapkan pertanyaan pertama...'
      : history.length >= MAX_ROUNDS
        ? 'Jaksa sedang menyusun vonis akhir...'
        : 'Jaksa sedang menyusun pertanyaan lanjutan...'

  return (
    <div className="flex flex-col gap-6">
      {!started && (
        <div className="perforated rounded-b-2xl border border-t-0 border-line bg-surface px-6 py-7 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-9">
          <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
            Pemeriksaan Silang
          </p>
          <p
            className="mb-6 max-w-xl text-lg italic leading-snug text-ink/80"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Beda dari Uji Argumen: di sini kamu diinterogasi bertubi-tubi, {MAX_ROUNDS} ronde
            berturut-turut. Tiap jawabanmu langsung dibedah dan disusul pertanyaan yang makin
            tajam.
          </p>

          <form onSubmit={handleStart} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="crossexam-argument"
                className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/50"
              >
                Argumen yang Diinterogasi
              </label>
              <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
                <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
                <textarea
                  id="crossexam-argument"
                  value={argument}
                  onChange={(e) => setArgument(e.target.value.slice(0, MAX_ARGUMENT_LEN))}
                  placeholder="Tuliskan argumen yang siap kamu pertahankan mati-matian..."
                  rows={6}
                  className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                  style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}
                />
              </div>
              <div className="mt-1.5 text-right font-mono text-[11px] text-ink/40">
                {argument.length} / {MAX_ARGUMENT_LEN} karakter
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !argument.trim()}
              className="group relative overflow-hidden rounded-md border-2 border-accent bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
            >
              {loading ? 'Memulai sesi…' : 'Mulai Interogasi'}
            </button>
          </form>
        </div>
      )}

      {started && (
        <div className="rounded-2xl border border-line bg-surface px-6 py-7 sm:px-8">
          <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
            Argumen Awal
          </p>
          <blockquote
            className="mb-6 border-l-2 border-accent/40 pl-4 text-base italic leading-snug text-ink/80"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {argument}
          </blockquote>

          {history.length > 0 && (
            <div className="mb-6 flex flex-col gap-4">
              {history.map((h, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 font-mono text-[11px] font-bold uppercase tracking-widest text-accent">
                      R{i + 1} · Jaksa
                    </span>
                    <p className="text-sm text-ink/85">{h.question}</p>
                  </div>
                  <div className="flex items-start gap-2 pl-2">
                    <span className="mt-0.5 shrink-0 font-mono text-[11px] font-bold uppercase tracking-widest text-ink/40">
                      Kamu
                    </span>
                    <p className="text-sm text-ink/70">{h.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!verdict && currentQuestion && (
            <div className="rounded-xl border-2 border-dashed border-accent/40 bg-accent-soft/30 px-5 py-5">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
                <span>Pertanyaan {round} / {MAX_ROUNDS}</span>
              </div>
              {currentReaction && (
                <p className="mb-2 text-sm italic text-ink/60">"{currentReaction}"</p>
              )}
              <p
                className="mb-2 text-lg leading-snug text-ink"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {currentQuestion}
              </p>
              {currentPressurePoint && (
                <p className="text-xs text-ink/45">Menyasar: {currentPressurePoint}</p>
              )}

              <form onSubmit={handleAnswer} className="mt-4 flex flex-col gap-3">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value.slice(0, MAX_ANSWER_LEN))}
                  placeholder="Jawab pertanyaan interogasi ini..."
                  rows={4}
                  className="w-full resize-y rounded-md border border-line bg-surface px-4 py-3 text-ink outline-none placeholder:text-ink/35"
                  style={{ fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}
                />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-ink/40">
                    {answer.length} / {MAX_ANSWER_LEN} karakter
                  </span>
                  <button
                    type="submit"
                    disabled={loading || !answer.trim()}
                    className="rounded-md border-2 border-accent bg-accent px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
                  >
                    Jawab
                  </button>
                </div>
              </form>
            </div>
          )}

          {verdict && (
            <div className="rounded-xl border-2 border-accent bg-accent-soft/40 px-5 py-5">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
                Vonis Akhir Sesi
              </p>
              {currentReaction && (
                <p className="mb-3 text-sm italic text-ink/60">"{currentReaction}"</p>
              )}
              <div className="mb-3 flex items-end gap-2">
                <span
                  className="text-5xl font-semibold tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {verdict.score}
                </span>
                <span className="mb-1.5 font-mono text-sm text-ink/40">/100 bertahan</span>
              </div>
              <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-700"
                  style={{ width: `${Math.max(0, Math.min(100, verdict.score))}%` }}
                />
              </div>
              <p className="text-sm leading-relaxed text-ink/80">{verdict.verdict}</p>
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          {loadingLabel}
        </div>
      )}

      {error && !loading && (
        <div className="animate-rise-in rounded-xl border-2 border-accent bg-accent-soft px-5 py-4 font-mono text-sm text-accent-ink">
          <span className="font-semibold uppercase tracking-wide">Ditolak Panitera — </span>
          {error}
        </div>
      )}

      {started && (verdict || error) && (
        <button
          type="button"
          onClick={handleReset}
          className="self-start rounded-md border-2 border-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98]"
        >
          Sesi Baru
        </button>
      )}
    </div>
  )
}
