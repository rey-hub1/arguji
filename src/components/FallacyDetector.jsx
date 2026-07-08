import { useState } from 'react'
import { detectFallacy } from '../lib/api'

const MAX_LEN = 3000

export default function FallacyDetector() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function handleReset() {
    setText('')
    setResult(null)
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim() || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await detectFallacy({ text: text.trim() })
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
        <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
          Detektor Sesat Pikir
        </p>
        <p
          className="mb-6 max-w-xl text-lg italic leading-snug text-ink/80"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Tempel teks apa saja — argumen, caption, komentar, opini teman. AI cari logical
          fallacy: nama fallacy-nya, bagian yang bermasalah, dan cara memperbaikinya.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="fallacy-text"
              className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/50"
            >
              Teks yang Diperiksa
            </label>
            <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
              <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
              <textarea
                id="fallacy-text"
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAX_LEN))}
                placeholder="Tempel teks yang mau diperiksa di sini..."
                rows={7}
                className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}
              />
            </div>
            <div className="mt-1.5 text-right font-mono text-[11px] text-ink/40">
              {text.length} / {MAX_LEN} karakter
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="group relative overflow-hidden rounded-md border-2 border-accent bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
          >
            {loading ? 'Memindai teks…' : 'Deteksi Fallacy'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          Detektor AI sedang memindai teks...
        </div>
      )}

      {error && !loading && (
        <div className="animate-rise-in rounded-xl border-2 border-accent bg-accent-soft px-5 py-4 font-mono text-sm text-accent-ink">
          <span className="font-semibold uppercase tracking-wide">Ditolak Panitera — </span>
          {error}
        </div>
      )}

      {result && !loading && (
        <div className="animate-rise-in flex flex-col gap-6">
          <div className="rounded-2xl border border-line bg-surface px-6 py-7 sm:px-8">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
              Catatan Umum
            </p>
            <blockquote
              className="max-w-md border-l-2 border-accent/40 pl-4 text-lg italic leading-snug text-ink"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.overall_note}
            </blockquote>
          </div>

          {result.clean ? (
            <div className="rounded-xl border border-line bg-surface px-5 py-4 font-mono text-sm text-ink/70">
              <span className="font-semibold uppercase tracking-wide text-accent">
                Bersih —{' '}
              </span>
              tidak ditemukan sesat pikir dalam teks ini.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
                Fallacy Ditemukan ({result.fallacies.length})
              </h3>
              {result.fallacies.map((f, i) => (
                <div
                  key={i}
                  className="animate-rise-in overflow-hidden rounded-xl border border-line bg-surface"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <div className="border-b border-line bg-accent-soft px-5 py-3">
                    <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent-ink">
                      {f.name}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 px-5 py-4">
                    <blockquote
                      className="border-l-2 border-accent/40 pl-3 text-sm italic text-ink/80"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      "{f.quote}"
                    </blockquote>
                    <p className="text-sm text-ink/75">{f.explanation}</p>
                    <div className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 font-mono text-accent">→</span>
                      <span className="text-ink/80">{f.fix}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="self-start rounded-md border-2 border-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98]"
          >
            Periksa Teks Lain
          </button>
        </div>
      )}
    </div>
  )
}
