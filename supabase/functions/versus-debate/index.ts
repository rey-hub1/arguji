// Supabase Edge Function: versus-debate
// Mengevaluasi debat dua sisi (Pro vs Cons) pada suatu topik.
// Menggunakan DeepSeek API.

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions'
const MAX_TOPIC_LEN = 300
const MAX_ARGUMENT_LEN = 2000

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 8
const rateBuckets = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const hits = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
  if (hits.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, hits)
    return true
  }
  hits.push(now)
  rateBuckets.set(ip, hits)
  if (rateBuckets.size > 10_000) rateBuckets.clear()
  return false
}

function buildSystemPrompt() {
  return `Kamu adalah juri debat yang objektif, kritis, dan analitis. Tugasmu mengevaluasi argumen dari dua belah pihak (Tim PRO dan Tim CONS) terkait sebuah topik, lalu menentukan siapa yang menang.

CARA MENILAI:
1. Nilai kualitas logika, kedalaman analisis, relevansi bukti/contoh, dan daya persuasi dari argumen PRO. Berikan skor (0-100) dan umpan balik (feedback).
2. Lakukan hal yang sama untuk argumen CONS. Berikan skor (0-100) dan umpan balik (feedback).
3. Bandingkan kedua argumen. Tentukan siapa yang menang (skor tertinggi). Jika skor sama atau nyaris sama (selisih < 3), bisa bernilai 'tie' (seri).
4. Berikan 'overallVerdict' (keputusan akhir) yang merangkum mengapa pihak yang menang lebih unggul secara logika atau bobot argumen dibandingkan lawannya.

KALIBRASI SKOR (0-100):
- 0-30: Lemah, tidak nyambung, atau penuh sesat pikir.
- 31-50: Argumen dasar, minim bukti.
- 51-70: Argumen masuk akal, beberapa poin bagus, ada lubang.
- 71-85: Argumen solid, persuasif, logis.
- 86-100: Argumen luar biasa, sangat tajam, sulit dibantah.

FORMAT OUTPUT (HARUS JSON MURNI SESUAI SCHEMA INI, TANPA MARKDOWN):
{
  "winner": "pro" | "cons" | "tie",
  "proScore": number,
  "consScore": number,
  "feedbackPro": "string (1-2 kalimat feedback spesifik untuk argumen pro)",
  "feedbackCons": "string (1-2 kalimat feedback spesifik untuk argumen cons)",
  "overallVerdict": "string (2-3 kalimat rangkuman jalannya debat dan alasan pemenang)"
}
GAYA BAHASA: WAJIB santai kayak ngobrol langsung ke kamu, bukan bahasa laporan resmi. Pakai "kamu", boleh kontraksi ("nggak", "gitu", "banget"), kalimat nggak usah panjang-panjang. DILARANG pakai frasa kaku ala laporan ("terlepas dari", "dengan demikian", "sehubungan dengan", "sebagaimana dimaksud", "hal ini menunjukkan"). Ini berlaku untuk feedbackPro, feedbackCons, dan overallVerdict. Tetap objektif dan tajam menilai, cuma jangan formal/birokratis.`
}

function buildUserMessage(topic: string, proArgument: string, consArgument: string) {
  return `TOPIK DEBAT: ${topic}

ARGUMEN TIM PRO:
${proArgument}

ARGUMEN TIM CONS:
${consArgument}`
}

function isValidResult(data: unknown): data is {
  winner: 'pro' | 'cons' | 'tie'
  proScore: number
  consScore: number
  feedbackPro: string
  feedbackCons: string
  overallVerdict: string
} {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>
  if (d.winner !== 'pro' && d.winner !== 'cons' && d.winner !== 'tie') return false
  if (typeof d.proScore !== 'number' || d.proScore < 0 || d.proScore > 100) return false
  if (typeof d.consScore !== 'number' || d.consScore < 0 || d.consScore > 100) return false
  if (typeof d.feedbackPro !== 'string') return false
  if (typeof d.feedbackCons !== 'string') return false
  if (typeof d.overallVerdict !== 'string') return false
  return true
}

async function callDeepSeek(systemPrompt: string, userMessage: string, apiKey: string) {
  const res = await fetch(DEEPSEEK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-v4-flash',
      response_format: { type: 'json_object' },
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`DeepSeek error ${res.status}: ${text}`)
  }

  const payload = await res.json()
  const content = payload.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('DeepSeek response kosong')
  return JSON.parse(content)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (isRateLimited(ip)) {
    return jsonResponse({ error: 'Terlalu banyak permintaan — coba lagi sebentar lagi' }, 429)
  }

  const apiKey = Deno.env.get('DEEPSEEK_API_KEY')
  if (!apiKey) {
    return jsonResponse({ error: 'DEEPSEEK_API_KEY belum diset di secrets' }, 500)
  }

  let body: { topic?: unknown; proArgument?: unknown; consArgument?: unknown }
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Body harus JSON valid' }, 400)
  }

  const topic = typeof body.topic === 'string' ? body.topic.trim() : ''
  const proArgument = typeof body.proArgument === 'string' ? body.proArgument.trim() : ''
  const consArgument = typeof body.consArgument === 'string' ? body.consArgument.trim() : ''

  if (!topic || topic.length > MAX_TOPIC_LEN) {
    return jsonResponse({ error: `Topik wajib diisi, maksimal ${MAX_TOPIC_LEN} karakter` }, 400)
  }
  if (!proArgument || !consArgument) {
    return jsonResponse({ error: 'Kedua argumen (Pro & Cons) harus diisi' }, 400)
  }
  if (proArgument.length > MAX_ARGUMENT_LEN || consArgument.length > MAX_ARGUMENT_LEN) {
    return jsonResponse({ error: `Argumen maksimal ${MAX_ARGUMENT_LEN} karakter` }, 400)
  }

  try {
    const systemPrompt = buildSystemPrompt()
    const userMessage = buildUserMessage(topic, proArgument, consArgument)
    
    let result = null
    try {
      result = await callDeepSeek(systemPrompt, userMessage, apiKey)
    } catch {
      result = await callDeepSeek(systemPrompt, userMessage, apiKey) // retry once
    }

    if (!isValidResult(result)) {
      return jsonResponse({ error: 'Pelatih AI balas format tidak valid' }, 502)
    }
    
    return jsonResponse(result)
  } catch (err) {
    console.error('versus-debate error:', err)
    return jsonResponse({ error: 'Terjadi kesalahan saat menghubungi pelatih AI' }, 502)
  }
})
