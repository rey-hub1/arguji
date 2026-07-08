import { useRef, useState } from 'react'
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import ArgumentForm from './components/ArgumentForm'
import DefenseForm from './components/DefenseForm'
import StanceMeter from './components/StanceMeter'
import VerdictCard from './components/VerdictCard'
import ChallengeList from './components/ChallengeList'
import ArchiveList from './components/ArchiveList'
import ShareCard from './components/ShareCard'
import DebatePractice from './components/DebatePractice'
import ArgumentBuilder from './components/ArgumentBuilder'
import FallacyDetector from './components/FallacyDetector'
import CrossExamination from './components/CrossExamination'
import VersusMode from './components/VersusMode'
import LandingPage from './components/LandingPage'
import { challengeArgument, defendArgument } from './lib/api'
import { loadArchive, saveCase, nextCaseNumber } from './lib/archive'

function CaseSeal() {
  return (
    <svg viewBox="0 0 96 96" className="h-14 w-14 shrink-0 text-accent" aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="48" cy="48" r="36" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
      <path
        d="M48 26l5.5 12.2 13.3 1.5-9.9 9.1 2.6 13.2L48 55.6 36.5 62l2.6-13.2-9.9-9.1 13.3-1.5z"
        fill="currentColor"
      />
      <text
        x="48"
        y="86"
        textAnchor="middle"
        fontSize="7"
        fontFamily="var(--font-mono)"
        letterSpacing="2"
        fill="currentColor"
      >
        RESMI
      </text>
    </svg>
  )
}

function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Ganti tema"
      className="group relative flex h-9 w-16 items-center rounded-full border border-line bg-surface px-1 transition-colors"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full bg-accent text-surface shadow-sm transition-transform duration-300 ease-out ${dark ? 'translate-x-7' : 'translate-x-0'}`}
      >
        {dark ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <path d="M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.4 5.4 0 01-7.54-7.54A9 9 0 0012 3z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <circle cx="12" cy="12" r="4.5" />
            <path
              d="M12 2v2.2M12 19.8V22M22 12h-2.2M4.2 12H2M19 5l-1.6 1.6M6.6 17.4L5 19M19 19l-1.6-1.6M6.6 6.6L5 5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
    </button>
  )
}

function ModeTabs() {
  const location = useLocation()
  if (location.pathname === '/') return null

  const tabs = [
    { path: '/uji', label: 'Uji Argumen' },
    { path: '/practice', label: 'Latihan Debat' },
    { path: '/build', label: 'Bangun Argumen' },
    { path: '/fallacy', label: 'Deteksi Fallacy' },
    { path: '/crossexam', label: 'Interogasi' },
    { path: '/versus', label: 'Versus' },
  ]
  return (
    <div className="flex flex-wrap gap-1.5">
      {tabs.map((t) => (
        <NavLink
          key={t.path}
          to={t.path}
          end={false}
          className={({ isActive }) =>
            `rounded-full border px-4 py-2 font-mono text-xs font-semibold uppercase tracking-widest transition-colors ${
              isActive
                ? 'border-accent bg-accent text-surface'
                : 'border-line bg-surface text-ink/50 hover:border-accent/50 hover:text-accent'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </div>
  )
}

function App() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [dark, setDark] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [payload, setPayload] = useState(null)
  const [round2, setRound2] = useState(null)
  const [defending, setDefending] = useState(false)
  const [defenseError, setDefenseError] = useState(null)
  const [activeCase, setActiveCase] = useState(null)
  const [archive, setArchive] = useState(() => loadArchive())
  const [showArchive, setShowArchive] = useState(false)
  const [showShare, setShowShare] = useState(false)
  // Naik tiap perkara baru; respons pembelaan dari perkara lama diabaikan
  // supaya round2 basi tidak menempel ke argumen yang berbeda.
  const caseSession = useRef(0)

  async function handleSubmit(p) {
    caseSession.current += 1
    setLoading(true)
    setResult(null)
    setError(null)
    setRound2(null)
    setDefending(false)
    setDefenseError(null)
    setPayload(p)
    setActiveCase(null)
    try {
      const data = await challengeArgument(p)
      setResult(data)
      const entry = {
        id: crypto.randomUUID(),
        caseNumber: nextCaseNumber(),
        createdAt: Date.now(),
        argument: p.argument,
        numChallenges: p.numChallenges,
        result: data,
        round2: null,
      }
      setArchive(saveCase(entry))
      setActiveCase({ id: entry.id, caseNumber: entry.caseNumber })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDefense(answers) {
    if (!payload || !result || !activeCase) return
    const session = caseSession.current
    setDefending(true)
    setDefenseError(null)
    try {
      const data = await defendArgument({
        argument: payload.argument,
        numChallenges: payload.numChallenges,
        defenses: answers,
        previousScore: result.stance_score,
        previousChallenges: (result.challenges ?? []).map((c) => c.question),
      })
      if (session !== caseSession.current) return
      setRound2(data)
      const entry = {
        id: activeCase.id,
        caseNumber: activeCase.caseNumber,
        createdAt: Date.now(),
        argument: payload.argument,
        numChallenges: payload.numChallenges,
        result,
        round2: data,
      }
      setArchive(saveCase(entry))
    } catch (err) {
      if (session !== caseSession.current) return
      setDefenseError(err.message)
    } finally {
      if (session === caseSession.current) setDefending(false)
    }
  }

  function handleLoadCase(entry) {
    navigate('/uji')
    caseSession.current += 1
    setLoading(false)
    setError(null)
    setDefending(false)
    setDefenseError(null)
    setPayload({ argument: entry.argument, numChallenges: entry.numChallenges })
    setResult(entry.result)
    setRound2(entry.round2 ?? null)
    setActiveCase({ id: entry.id, caseNumber: entry.caseNumber })
    setShowArchive(false)
  }

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-svh bg-bg text-ink">
        <div className="flex h-2.5 w-full">
          <div className="flex-1 bg-accent" />
          <div className="flex-1 bg-[color-mix(in_srgb,var(--surface)_92%,var(--ink)_8%)]" />
        </div>

        <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 pb-8 pt-10 sm:px-8">
          <div className="flex items-center gap-4">
            <CaseSeal />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-ink/50">
                Berkas Perkara {activeCase?.caseNumber ?? 'Belum Terdaftar'}
              </p>
              <h1
                className="text-4xl leading-none tracking-tight sm:text-5xl"
                style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
              >
                Argu<span className="italic text-accent">ji</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowArchive((v) => !v)}
              className={`h-9 rounded-full border px-4 font-mono text-xs font-semibold uppercase tracking-widest transition-colors ${
                showArchive
                  ? 'border-accent bg-accent text-surface'
                  : 'border-line bg-surface text-ink/60 hover:border-accent/50'
              }`}
            >
              Arsip{archive.length > 0 ? ` (${archive.length})` : ''}
            </button>
            <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
            <button
              type="button"
              onClick={signOut}
              className="ml-2 h-9 rounded-full border border-line bg-surface px-4 font-mono text-xs font-semibold uppercase tracking-widest text-ink/60 transition-colors hover:border-accent/50 hover:text-accent"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="mx-auto flex max-w-5xl flex-col gap-6 px-5 pb-24 sm:px-8">
          <ModeTabs />

          {showArchive && (
            <ArchiveList cases={archive} activeId={activeCase?.id} onSelect={handleLoadCase} />
          )}

          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/practice" element={<DebatePractice />} />
            <Route path="/build" element={<ArgumentBuilder />} />
            <Route path="/fallacy" element={<FallacyDetector />} />
            <Route path="/crossexam" element={<CrossExamination />} />
            <Route path="/versus" element={<VersusMode />} />
            <Route path="/uji" element={
              <>
                <div className="perforated rounded-b-2xl border border-t-0 border-line bg-surface px-6 py-7 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-9">
            <p
              className="mb-6 max-w-xl text-lg italic leading-snug text-ink/80"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              "Setiap argumen yang diajukan akan diuji, ditimbang, dan ditantang tanpa ampun."
            </p>

            <ArgumentForm onSubmit={handleSubmit} loading={loading} />
          </div>

          {loading && (
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
              Berkas sedang diperiksa majelis AI...
            </div>
          )}

          {error && !loading && (
            <div className="animate-rise-in rounded-xl border-2 border-accent bg-accent-soft px-5 py-4 font-mono text-sm text-accent-ink">
              <span className="font-semibold uppercase tracking-wide">Ditolak Panitera — </span>
              {error}
            </div>
          )}

          {result && !loading && (
            <div className="flex flex-col gap-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowShare(true)}
                  className="rounded-md border-2 border-accent px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent transition-all hover:bg-accent hover:text-surface active:scale-[0.98]"
                >
                  Bagikan Putusan
                </button>
              </div>

              <StanceMeter stance={result.stance} score={result.stance_score} />
              <VerdictCard verdict={result.verdict} strengths={result.strengths} />
              <ChallengeList challenges={result.challenges} />

              {!round2 && (
                <DefenseForm
                  key={caseSession.current}
                  challenges={result.challenges}
                  onSubmit={handleDefense}
                  loading={defending}
                />
              )}

              {defending && (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/60 px-5 py-4 font-mono text-xs uppercase tracking-widest text-ink/60">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
                  </span>
                  Majelis menimbang pembelaan...
                </div>
              )}

              {defenseError && !defending && (
                <div className="animate-rise-in rounded-xl border-2 border-accent bg-accent-soft px-5 py-4 font-mono text-sm text-accent-ink">
                  <span className="font-semibold uppercase tracking-wide">Ditolak Panitera — </span>
                  {defenseError}
                </div>
              )}

              {round2 && !defending && (
                <>
                  <div className="mt-2 flex items-center gap-4">
                    <div className="h-px flex-1 bg-line" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink/50">
                      Putusan Ronde II
                    </span>
                    <div className="h-px flex-1 bg-line" />
                  </div>

                  <StanceMeter
                    stance={round2.stance}
                    score={round2.stance_score}
                    previousScore={result.stance_score}
                  />
                  <VerdictCard
                    verdict={round2.verdict}
                    strengths={round2.strengths}
                    assessment={round2.defense_assessment}
                    label="Putusan Majelis"
                    stampLines={['Putusan', 'Final']}
                    strengthsLabel="Pembelaan yang Diterima"
                  />
                  {round2.challenges?.length > 0 ? (
                    <ChallengeList title="Masih Digugat" challenges={round2.challenges} />
                  ) : (
                    <div className="animate-rise-in rounded-xl border border-line bg-surface px-5 py-4 font-mono text-sm text-ink/70">
                      <span className="font-semibold uppercase tracking-wide text-accent">
                        Gugatan Gugur —{' '}
                      </span>
                      seluruh titik yang digugat telah terjawab. Majelis tidak memiliki keberatan
                      tersisa.
                    </div>
                  )}
                </>
              )}
            </div>
          )}
              </>
            } />
          </Routes>
        </main>

        <footer className="mx-auto max-w-5xl px-5 pb-10 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/35 sm:px-8">
          Diproses oleh majelis AI · bukan nasihat hukum sungguhan
        </footer>

        {showShare && result && (
          <ShareCard
            caseNumber={activeCase?.caseNumber ?? ''}
            argument={payload?.argument ?? ''}
            result={result}
            round2={round2}
            onClose={() => setShowShare(false)}
          />
        )}
      </div>
    </div>
  )
}

export default App
