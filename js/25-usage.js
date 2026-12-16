/* Women & Families | js/30-usage.js
   Opt-in, on-device usage counter. Classic script (not a module): shares one global
   scope with every other js/ file, so LOAD ORDER IS PART OF THE CODE. Order is
   defined in index.html and sw.js (coordinator wires this file in).

   PRIVACY, in plain terms (keep this true):
   - Off by default. Nothing is counted or stored until the woman explicitly turns
     it on with the toggle below; turning it off deletes the stored note entirely.
   - When on, it counts only how many times each GENERAL section was opened
     (home, guides, tools, reminders, urgent help, and similar broad sections).
     It never records which guide or topic, any health content, any date or time,
     or any identifier.
   - The counts live only in localStorage on this device, under "wf-usage-v1".
     Nothing is sent anywhere: this file makes no network request of any kind.
   - She can reset the counts (keeping the counter on) or clear everything
     (counts and the opt-in itself) at any time from the same toggle block.

   Coordinator wiring: render usageToggleHtml() where the setting belongs (for
   example on the More / privacy page). The toggle, reset and clear controls are
   wired here by event delegation, so no extra wiring is needed. Section opens
   are counted automatically on hash changes while opted in; usageRecord(section)
   is available for any non-route open the coordinator wants counted, and
   usageCounts() returns a copy of the current counts for display. */
'use strict';

const USAGE_KEY = 'wf-usage-v1';

/* Broad sections only. A specific route (for example a named guide) is folded
   into its general section, so no health topic is ever recorded. */
const USAGE_SECTIONS = ['home', 'guides', 'tools', 'reminders', 'urgent', 'passport', 'plan', 'more', 'other'];

function usageSectionFor(route) {
  const r = String(route || '').replace(/^#/, '');
  if (!r || r === 'home') return 'home';
  if (/^(topic-|chapter-|learn|guides|guide)/.test(r)) return 'guides';
  if (/^(tools|calculators|contraception|pregnancy|prep|symptoms)/.test(r)) return 'tools';
  if (r === 'reminders') return 'reminders';
  if (r === 'urgent') return 'urgent';
  if (/^(passport|emergency-card)/.test(r)) return 'passport';
  if (/^(plan|diary|journey)/.test(r)) return 'plan';
  if (/^(more|settings|privacy|feedback|about)/.test(r)) return 'more';
  return 'other';
}

function usageRead() {
  try {
    const o = JSON.parse(localStorage.getItem(USAGE_KEY) || 'null');
    if (!o || typeof o !== 'object' || Array.isArray(o) || o.optIn !== true) return null;
    const counts = {};
    USAGE_SECTIONS.forEach(s => {
      const n = o.counts && o.counts[s];
      if (Number.isInteger(n) && n > 0) counts[s] = n;
    });
    return { optIn: true, counts };
  } catch (e) { return null; }
}
function usageWrite(data) {
  try { localStorage.setItem(USAGE_KEY, JSON.stringify(data)); } catch (e) { /* storage blocked: counting simply does not persist */ }
}

function usageOptedIn() { return !!usageRead(); }
function usageCounts() { const d = usageRead(); return d ? Object.assign({}, d.counts) : {}; }

/* Turning on starts from zero. Turning off deletes the stored note entirely,
   counts included — there is no "paused but kept" state. */
function usageSetOptIn(on) {
  if (on) usageWrite({ optIn: true, counts: {} });
  else usageClear();
}
function usageReset() {           /* counts back to zero, counter stays on */
  if (usageOptedIn()) usageWrite({ optIn: true, counts: {} });
}
function usageClear() {           /* counts and the opt-in itself are removed */
  try { localStorage.removeItem(USAGE_KEY); } catch (e) {}
}

/* Count one open of a general section. A no-op unless she has opted in.
   Accepts either a section name from USAGE_SECTIONS or a route, which is
   folded into its general section first. */
function usageRecord(sectionOrRoute) {
  const d = usageRead();
  if (!d) return;
  const section = USAGE_SECTIONS.indexOf(sectionOrRoute) >= 0 ? sectionOrRoute : usageSectionFor(sectionOrRoute);
  d.counts[section] = (d.counts[section] || 0) + 1;
  usageWrite(d);
}

/* ---------- Toggle UI hook (coordinator renders this where the setting belongs) ---------- */

function usageT(en, ar) {
  if (typeof T === 'function') return T(en, ar);
  return (typeof state !== 'undefined' && state.lang === 'ar') ? ar : en;
}
function usageEsc(s) { return typeof esc === 'function' ? esc(s) : String(s); }

function usageToggleHtml() {
  const on = usageOptedIn();
  const total = Object.values(usageCounts()).reduce((a, b) => a + b, 0);
  let html = '<section class="panel spaced usage-setting"><h2>' +
    usageEsc(usageT('Count my visits on this device', 'عدّ زياراتي على هذا الجهاز')) + '</h2>' +
    '<p class="small">' + usageEsc(usageT(
      'Optional. If you turn this on, the app counts only how many times each general section (such as guides or tools) was opened. It never records which guide you read, anything about your health, any date, or who you are — and the counts stay on this device and are never sent anywhere.',
      'اختياري. إذا فعّلتِ هذا، يعدّ التطبيق فقط كم مرة فُتح كل قسم عام (مثل الأدلة أو الأدوات). لا يسجّل أبداً أي دليل قرأتِه، ولا أي شيء عن صحتكِ، ولا أي تاريخ، ولا هويتكِ — وتبقى الأعداد على هذا الجهاز ولا تُرسل إلى أي جهة.')) + '</p>' +
    '<label class="pp-check"><input type="checkbox" data-usage-toggle' + (on ? ' checked' : '') + '> ' +
    usageEsc(usageT('Count section visits on this device', 'عدّ زيارات الأقسام على هذا الجهاز')) + '</label>';
  if (on) {
    html += '<p class="small">' + usageEsc(usageT('Section visits counted so far: ', 'زيارات الأقسام المعدودة حتى الآن: ') + total) + '</p>' +
      '<button type="button" class="install-later" data-usage-reset>' + usageEsc(usageT('Reset counts', 'تصفير الأعداد')) + '</button> ' +
      '<button type="button" class="install-later" data-usage-clear>' + usageEsc(usageT('Clear counts and turn off', 'مسح الأعداد وإيقاف العدّ')) + '</button>';
  }
  return html + '</section>';
}

document.addEventListener('change', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-usage-toggle]') : null;
  if (!t) return;
  usageSetOptIn(!!t.checked);
  if (typeof render === 'function') render();
});
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target : null;
  if (!t) return;
  if (t.closest('[data-usage-reset]')) { usageReset(); if (typeof render === 'function') render(); }
  else if (t.closest('[data-usage-clear]')) { usageClear(); if (typeof render === 'function') render(); }
});

/* Count section opens automatically while opted in: the section showing when
   this file loads, then each hash change to a different general section.
   Moving within one section (guide to guide) is not a new section open. */
let usageLastSection = null;
function usageCountCurrent() {
  const route = (typeof page !== 'undefined' && page) ? page : (window.location.hash || '');
  const section = usageSectionFor(route);
  if (section === usageLastSection) return;
  usageLastSection = section;
  usageRecord(section);
}
window.addEventListener('hashchange', usageCountCurrent);
usageCountCurrent();
