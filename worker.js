'use strict';
/* Women & Families — static assets + anonymous aggregate counter.
   POST /api/count {e, src, lang} increments ONE aggregate counter per
   day/source/language/event in KV (binding: COUNTS). No identifier, IP,
   user-agent, cookie, health content or per-person record is stored.
   If the COUNTS binding is not configured yet, counting is a no-op (204)
   and the site works exactly as before.
   GET /api/counts returns the aggregates, only when the COUNT_READ_KEY
   secret is set and presented as a Bearer token. Otherwise 404.
   Setup: see EVENT-MEASUREMENT.md.
   POST /api/feedback stores anonymous feedback (category/message/lang/
   optional page) under feedback| keys in the same KV; GET /api/feedback
   returns it only with COUNT_READ_KEY. No account/email/identifier. */
const EVENTS = ['open', 'share', 'install'];
const SOURCES = ['avenues', 'clinic', 'share', 'web'];
const LANGS = ['ar', 'en'];
const FEEDBACK_CATS = ['improvement', 'content', 'technical', 'missing'];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/count' && request.method === 'POST') {
      let body = null;
      try { body = await request.json(); } catch (e) { /* invalid */ }
      if (!body || !EVENTS.includes(body.e) || !SOURCES.includes(body.src) || !LANGS.includes(body.lang)) {
        return new Response(null, { status: 400 });
      }
      if (env.COUNTS) {
        const day = new Date().toISOString().slice(0, 10);
        const key = `${day}|${body.src}|${body.lang}|${body.e}`;
        const current = parseInt((await env.COUNTS.get(key)) || '0', 10) || 0;
        await env.COUNTS.put(key, String(current + 1));
      }
      return new Response(null, { status: 204 });
    }
    if (url.pathname === '/api/counts' && request.method === 'GET') {
      const key = env.COUNT_READ_KEY;
      if (!key || request.headers.get('authorization') !== `Bearer ${key}` || !env.COUNTS) {
        return new Response(null, { status: 404 });
      }
      const out = {};
      let cursor;
      do {
        const page = await env.COUNTS.list({ cursor });
        for (const k of page.keys) { if (!/^\d{4}-\d{2}-\d{2}\|/.test(k.name)) continue; out[k.name] = parseInt((await env.COUNTS.get(k.name)) || '0', 10) || 0; }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return Response.json(out);
    }

    if (url.pathname === '/api/feedback' && request.method === 'POST') {
      const len = parseInt(request.headers.get('content-length') || '0', 10) || 0;
      if (len > 4096) return new Response(null, { status: 413 });
      let body = null;
      try { body = await request.json(); } catch (e) { /* invalid */ }
      const message = body && typeof body.message === 'string' ? body.message.trim() : '';
      const page = body && typeof body.page === 'string' && /^\/[A-Za-z0-9._/-]{0,80}$/.test(body.page) ? body.page : '';
      if (!body || body.website || !FEEDBACK_CATS.includes(body.category) || !LANGS.includes(body.lang)
          || message.length < 3 || message.length > 1000
          || typeof body.elapsed !== 'number' || body.elapsed < 2500) {
        return new Response(null, { status: 400 });
      }
      if (!env.COUNTS) return new Response(null, { status: 503 });
      // Global rate caps (no per-person identifier is stored): 10/minute, 200/day.
      const now = new Date();
      const minuteKey = `feedback-rate|${now.toISOString().slice(0, 16)}`;
      const dayKey = `feedback-rate|${now.toISOString().slice(0, 10)}`;
      const minuteCount = parseInt((await env.COUNTS.get(minuteKey)) || '0', 10) || 0;
      const dayCount = parseInt((await env.COUNTS.get(dayKey)) || '0', 10) || 0;
      if (minuteCount >= 10 || dayCount >= 200) return new Response(null, { status: 429 });
      await env.COUNTS.put(minuteKey, String(minuteCount + 1), { expirationTtl: 120 });
      await env.COUNTS.put(dayKey, String(dayCount + 1), { expirationTtl: 172800 });
      const id = crypto.randomUUID();
      const record = { at: now.toISOString(), category: body.category, lang: body.lang, page, message };
      await env.COUNTS.put(`feedback|${record.at}|${id}`, JSON.stringify(record), { expirationTtl: 15552000 });
      return new Response(null, { status: 204 });
    }
    if (url.pathname === '/api/feedback' && request.method === 'GET') {
      const key = env.COUNT_READ_KEY;
      if (!key || request.headers.get('authorization') !== `Bearer ${key}` || !env.COUNTS) {
        return new Response(null, { status: 404 });
      }
      const items = [];
      let cursor;
      do {
        const page = await env.COUNTS.list({ prefix: 'feedback|', cursor });
        for (const k of page.keys) {
          if (k.name.startsWith('feedback-rate|')) continue;
          try { items.push(JSON.parse(await env.COUNTS.get(k.name))); } catch (e) { /* skip */ }
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor && items.length < 500);
      items.sort((a, b) => String(b.at).localeCompare(String(a.at)));
      return Response.json(items.slice(0, 100));
    }
    if (url.pathname.startsWith('/api/')) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
