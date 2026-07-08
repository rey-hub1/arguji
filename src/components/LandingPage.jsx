import { Link } from 'react-router-dom'

const MODES = [
  {
    id: 'uji',
    path: '/uji',
    label: 'Uji Argumen',
    desc: 'Lempar argumenmu ke majelis AI dan biarkan mereka mencari celahnya sebelum kamu maju ke debat sungguhan.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'crossexam',
    path: '/crossexam',
    label: 'Interogasi',
    desc: 'Uji ketahananmu! Hadapi interogasi bertubi-tubi di mana setiap jawabanmu akan dibedah lebih dalam.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 'versus',
    path: '/versus',
    label: 'Versus Mode',
    desc: 'Adu argumen secara langsung 1v1. Kamu vs AI. Tunjukkan siapa yang punya logika paling tajam.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    id: 'practice',
    path: '/practice',
    label: 'Latihan Debat',
    desc: 'Latih kemampuan berdebatmu dengan AI sebagai lawan. Berlatih argumen pro atau kontra dalam berbagai topik.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
  },
  {
    id: 'build',
    path: '/build',
    label: 'Bangun Argumen',
    desc: 'Dibantu menyusun argumen yang solid dari nol dengan struktur logika yang kokoh dan tahan banting.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
  },
  {
    id: 'fallacy',
    path: '/fallacy',
    label: 'Deteksi Fallacy',
    desc: 'Punya teks opini atau artikel? Scan di sini untuk mendeteksi berbagai kesesatan logika (logical fallacy).',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
]

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-10 py-8">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <h2 
          className="text-4xl tracking-tight text-ink sm:text-5xl"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
        >
          Pilih Meja Perkaramu
        </h2>
        <p className="text-lg text-ink/70">
          Asah logika dan ketajaman argumenmu di berbagai ruang persidangan digital Arguji.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MODES.map((mode) => (
          <Link
            key={mode.id}
            to={mode.path}
            className="group flex flex-col gap-5 rounded-2xl border border-line bg-surface p-7 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.15)]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-line/50 text-ink/70 transition-colors group-hover:bg-accent group-hover:text-surface">
              {mode.icon}
            </div>
            <div>
              <h3 className="font-mono text-sm font-semibold uppercase tracking-widest text-ink transition-colors group-hover:text-accent">
                {mode.label}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
                {mode.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
