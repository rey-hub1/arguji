const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

async function callEdgeFunction(name, body) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diset (lihat .env.example)')
  }

  const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(body),
  })

  let data = null
  try {
    data = await res.json()
  } catch {
    // body bukan JSON (mis. halaman error gateway) — jatuh ke pesan status di bawah
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request gagal (${res.status})`)
  }
  if (!data) {
    throw new Error('Respons server bukan JSON valid')
  }
  return data
}

export function challengeArgument({ argument, numChallenges }) {
  return callEdgeFunction('challenge-argument', { argument, numChallenges })
}

export function defendArgument({ argument, numChallenges, defenses, previousScore, previousChallenges }) {
  return callEdgeFunction('challenge-argument', {
    argument,
    numChallenges,
    defenses,
    previousScore,
    previousChallenges,
  })
}

export function evaluateDebate({ topic, stance, argument }) {
  return callEdgeFunction('debate-practice', { topic, stance, argument })
}

export function buildArgument({ claim }) {
  return callEdgeFunction('build-argument', { claim })
}

export function detectFallacy({ text }) {
  return callEdgeFunction('detect-fallacy', { text })
}

export function crossExamine({ argument, history }) {
  return callEdgeFunction('cross-examine', { argument, history })
}

export function evaluateVersusDebate({ topic, proArgument, consArgument }) {
  return callEdgeFunction('versus-debate', { topic, proArgument, consArgument })
}
