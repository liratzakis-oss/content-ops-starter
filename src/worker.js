const DESTINATION = 'info@growexpert.gr';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function handleContact(request, env) {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: 'invalid_origin' }, 403);
    } catch {
      return json({ ok: false, error: 'invalid_origin' }, 403);
    }
  }
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: 'invalid_request' }, 400);
  }
  if (data && typeof data.company === 'string' && data.company.trim()) {
    return json({ ok: true });
  }
  const name = typeof data?.name === 'string' ? data.name.trim() : '';
  const email = typeof data?.email === 'string' ? data.email.trim() : '';
  const message = typeof data?.message === 'string' ? data.message.trim() : '';
  if (!name || !email || !message) return json({ ok: false, error: 'missing_fields' }, 400);
  if (name.length > 100 || email.length > 254 || message.length > 5000) {
    return json({ ok: false, error: 'too_long' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'invalid_email' }, 400);
  try {
    await env.EMAIL.send({
      to: DESTINATION,
      from: { email: 'website@growexpert.gr', name: 'GrowExpert website' },
      replyTo: email,
      subject: 'Νέο μήνυμα από τη φόρμα GrowExpert',
      text: `Όνομα: ${name}\nEmail: ${email}\n\nΜήνυμα:\n${message}\n`,
    });
  } catch (error) {
    console.error('contact form send failed', error?.code || '', error?.message || '');
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
