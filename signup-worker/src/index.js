// Sopavo lesson-update sign-ups. Stores consent records in KV; no email is sent from here.
// Keys: sub:<email> = sign-up record, unsub:<email> = unsubscribe request (kept so we never email again).
const ORIGINS = ['https://sopavo.com', 'https://www.sopavo.com', 'https://yonatanstay1.github.io', 'http://localhost:8080', 'http://127.0.0.1:8080'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clip = (v, n = 300) => String(v ?? '').slice(0, n);

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    Vary: 'Origin'
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { ...cors(origin), 'Content-Type': 'application/json' };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const path = new URL(request.url).pathname;
    if (request.method !== 'POST' || !['/signup', '/unsubscribe'].includes(path)) return reply(404, { success: false, message: 'not found' });
    if (!ORIGINS.includes(origin)) return reply(403, { success: false, message: 'origin not allowed' });
    if (Number(request.headers.get('Content-Length') || 0) > 4000) return reply(413, { success: false, message: 'too large' });

    let data;
    try { data = await request.json(); } catch { return reply(400, { success: false, message: 'bad json' }); }
    const email = clip(data.email, 254).trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return reply(400, { success: false, message: 'invalid email' });
    const at = new Date().toISOString();
    const country = request.cf?.country || '';

    if (path === '/signup') {
      if (data.confirmed_18_plus !== 'yes' || data.email_consent !== 'yes') return reply(400, { success: false, message: 'consent required' });
      await env.SIGNUPS.put(`sub:${email}`, JSON.stringify({
        list: 'lesson-updates', email, confirmed_18_plus: 'yes', email_consent: 'yes',
        consent_text: clip(data.consent_text, 600), source: clip(data.source, 40), page: clip(data.page, 200),
        signed_up_at: at, country
      }));
      return reply(200, { success: true });
    }
    await env.SIGNUPS.delete(`sub:${email}`);
    await env.SIGNUPS.put(`unsub:${email}`, JSON.stringify({ email, requested_at: at }));
    return reply(200, { success: true });
  }
};
