import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  if (user) {
    return <Navigate to="/" replace />
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
    }
    
    setLoading(false)
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-bg text-ink px-5">
      <div className="w-full max-w-md perforated rounded-2xl border border-line bg-surface px-6 py-8 shadow-xl sm:px-10 sm:py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>
            Argu<span className="italic text-accent">ji</span>
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
            Masuk untuk Melanjutkan
          </p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {error && (
            <div className="animate-rise-in rounded-xl border border-accent bg-accent-soft px-4 py-3 font-mono text-xs text-accent-ink">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink/60">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none transition-colors focus:border-accent"
              placeholder="reyno  @arguji.com"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink/60">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none transition-colors focus:border-accent"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-xl bg-accent px-5 py-3 font-mono text-xs font-semibold uppercase tracking-widest text-surface transition-all hover:bg-accent-hover disabled:opacity-50"
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}
