import { useEffect, useState } from 'react'

const CX = 110
const CY = 108
const R = 84
const START_ANGLE = -90 // arah CONS (kiri)
const END_ANGLE = 90 // arah PRO (kanan)

function angleFor(score) {
  return START_ANGLE + (Math.max(0, Math.min(100, score)) / 100) * (END_ANGLE - START_ANGLE)
}

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export default function StanceMeter({ stance, score, previousScore }) {
  const clamped = Math.max(0, Math.min(100, score))
  const hasDelta = typeof previousScore === 'number'
  const delta = hasDelta ? clamped - Math.max(0, Math.min(100, previousScore)) : 0
  const target = angleFor(clamped)
  const [angle, setAngle] = useState(START_ANGLE)

  useEffect(() => {
    const id = requestAnimationFrame(() => setAngle(target))
    return () => cancelAnimationFrame(id)
  }, [target])

  const arcStart = polar(CX, CY, R, START_ANGLE)
  const arcEnd = polar(CX, CY, R, END_ANGLE)
  const needleTip = polar(CX, CY, R - 16, angle)

  const ticks = [0, 25, 50, 75, 100].map((t) => {
    const a = angleFor(t)
    const outer = polar(CX, CY, R + 10, a)
    const inner = polar(CX, CY, R - 6, a)
    return { t, outer, inner, a }
  })

  return (
    <div className="animate-rise-in rounded-2xl border border-line bg-surface px-6 py-6 sm:px-8">
      <div className="mb-1 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-ink/50">
        <span>Kecenderungan Majelis</span>
        <span>Skala Keberpihakan</span>
      </div>

      <svg viewBox="0 0 220 130" className="mx-auto w-full max-w-sm">
        <defs>
          <linearGradient id="gaugeArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="color-mix(in srgb, var(--surface) 25%, white 75%)" />
          </linearGradient>
        </defs>

        <path
          d={`M ${arcStart.x} ${arcStart.y} A ${R} ${R} 0 0 1 ${arcEnd.x} ${arcEnd.y}`}
          fill="none"
          stroke="url(#gaugeArc)"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {ticks.map(({ t, outer, inner }) => (
          <line
            key={t}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke="var(--ink)"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
        ))}

        <line
          x1={CX}
          y1={CY}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transition: 'all 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <circle cx={CX} cy={CY} r="7" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />

        <text x={arcStart.x - 4} y={CY + 22} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600" fill="var(--accent)" letterSpacing="1">
          CONS
        </text>
        <text x={arcEnd.x + 4} y={CY + 22} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fontWeight="600" fill="var(--ink)" letterSpacing="1">
          PRO
        </text>
      </svg>

      <div className="-mt-2 flex items-end justify-center gap-2">
        <span className="text-5xl font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
          {clamped}
        </span>
        <span className="mb-1.5 font-mono text-sm text-ink/40">/100</span>
      </div>

      <div className="mt-1 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent-soft px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent-ink">
          Majelis condong {stance === 'pro' ? 'Pro' : 'Cons'}
        </span>
      </div>

      {hasDelta && (
        <p className="mt-3 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">
          Ronde I: {Math.max(0, Math.min(100, previousScore))} → Ronde II: {clamped}{' '}
          <span className={delta >= 0 ? 'font-semibold text-ink' : 'font-semibold text-accent'}>
            ({delta >= 0 ? `▲ +${delta}` : `▼ ${delta}`})
          </span>
        </p>
      )}
    </div>
  )
}
