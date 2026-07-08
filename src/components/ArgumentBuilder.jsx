import { useState } from 'react'
import { buildArgument } from '../lib/api'

const MAX_LEN = 1000

export default function ArgumentBuilder() {
  const [claim, setClaim] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  function handleReset() {
    setClaim('')
    setResult(null)
    setError(null)
    setCopied(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!claim.trim() || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    setCopied(false)
    try {
      const data = await buildArgument({ claim: claim.trim() })
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    if (!result?.polished_argument) return
    try {
      await navigator.clipboard.writeText(result.polished_argument)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="perforated rounded-b-2xl border border-t-0 border-line bg-surface px-6 py-7 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-9">
        <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
          Nota Pembelaan Awal
        </p>
        <p
          className="mb-6 max-w-xl text-lg italic leading-snug text-ink/80"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Dari jaksa jadi pengacara. Kasih klaim mentahmu — belum perlu rapi — biar dibantu
          susun jadi argumen terkuat: premis, bukti yang perlu dicari, dan antisipasi
          serangan.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="claim"
              className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-ink/50"
            >
              Klaim Mentah
            </label>
            <div className="relative rounded-md border border-line bg-[repeating-linear-gradient(var(--surface),var(--surface)_31px,color-mix(in_srgb,var(--line)_60%,transparent)_32px)]">
              <div className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-accent/25" />
              <textarea
                id="claim"
                value={claim}
                onChange={(e) => setClaim(e.target.value.slice(0, MAX_LEN))}
                placeholder="Tulis opini atau klaim mentahmu... belum perlu argumen lengkap"
                rows={4}
                className="w-full resize-y bg-transparent py-2 pl-12 pr-4 leading-[32px] text-ink outline-none placeholder:text-ink/35"
                style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}
              />
            </div>
            <div className="mt-1.5 text-right font-mono text-[11px] text-ink/40">
              {claim.length} / {MAX_LEN} karakter
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !claim.trim()}
            className="group relative overflow-hidden rounded-md border-2 border-accent bg-accent px-6 py-3.5 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink/30"
          >
            {loading ? 'Pengacara sedang menyusun…' : 'Bangun Argumen'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          Pengacara AI sedang menyusun pembelaan...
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
              Klaim yang Dipahami
            </p>
            <blockquote
              className="max-w-md border-l-2 border-accent/40 pl-4 text-lg italic leading-snug text-ink"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.claim_summary}
            </blockquote>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
              Premis Pendukung
            </h3>
            {result.premises.map((p, i) => (
              <div
                key={i}
                className="animate-rise-in relative overflow-hidden rounded-xl border border-line bg-surface py-4 pl-8 pr-5 sm:pl-10"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <div className="absolute inset-y-0 left-3 flex flex-col justify-evenly py-3 sm:left-4">
                  <span className="h-1.5 w-1.5 rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                </div>
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                  Premis&nbsp;{String(i + 1).padStart(2, '0')}
                </span>
                <p
                  className="mt-1.5 text-lg leading-snug text-ink"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {p.point}
                </p>
                <p className="mt-1.5 text-sm text-ink/55">{p.why}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
              Bukti yang Perlu Dicari
            </h3>
            <div className="rounded-xl border border-line bg-surface px-5 py-4">
              <ul className="flex flex-col gap-3">
                {result.evidence_needed.map((ev, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 font-mono text-accent">□</span>
                    <span>
                      <span className="text-ink/50">Untuk "{ev.premise}" — </span>
                      <span className="text-ink/85">{ev.what_to_find}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
              Antisipasi Serangan
            </h3>
            {result.anticipated_attacks.map((a, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="border-b border-line bg-accent-soft px-5 py-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent-ink">
                    Kemungkinan Serangan
                  </p>
                  <p className="mt-1 text-sm text-ink/80">{a.attack}</p>
                </div>
                <div className="px-5 py-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-ink/50">
                    Bantahan
                  </p>
                  <p className="mt-1 text-sm text-ink/80">{a.rebuttal}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border-2 border-accent bg-accent-soft/40 px-6 py-7 sm:px-8">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
              Argumen Siap Pakai
            </p>
            <blockquote
              className="mb-5 text-lg italic leading-snug text-ink"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.polished_argument}
            </blockquote>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md border-2 border-accent bg-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-surface transition-all active:scale-[0.98]"
            >
              {copied ? 'Tersalin ✓' : 'Salin Argumen'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start rounded-md border-2 border-accent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98]"
          >
            Klaim Baru
          </button>
        </div>
      )}
    </div>
  )
}
