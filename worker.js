'use strict';
/* Women & Families — static assets + anonymous aggregate counter.
   POST /api/count {e, src, lang} increments ONE aggregate counter per
   day/source/language/event in KV (binding: COUNTS). No identifier, IP,
   user-agent, cookie, health content or per-person record is stored.
   If the COUNTS binding is not configured yet, counting is a no-op (204)
   and the site works exactly as before.
   GET /api/counts returns the aggregates, only when the COUNT_READ_KEY
   secret is set and presented as a Bearer token. Otherwise 404.
   Setup: see EVENT-MEASUREMENT.md. */
const EVENTS = ['open', 'share', 'install'];
const SOURCES = ['avenues', 'clinic', 'share', 'web'];
const LANGS = ['ar', 'en'];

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
        for (const k of page.keys) out[k.name] = parseInt((await env.COUNTS.get(k.name)) || '0', 10) || 0;
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return Response.json(out);
    }
    if (url.pathname.startsWith('/api/')) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
