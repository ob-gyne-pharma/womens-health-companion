'use strict';
/* Anonymous aggregate counting (event measurement).
   Counts ONLY three totals, grouped by day, source and language:
   app opens, share-button clicks, and installs.
   No identifier, account, cookie, health content, guide/topic, route or
   free text is read or sent. The only request is a same-origin POST to
   /api/count with {e, src, lang} from fixed allowlists below.
   Respects Do Not Track / Global Privacy Control: if either is on, nothing
   is sent. Disclosed on the privacy page (js/14-home-more.js). */
(function () {
  var SOURCES = ['avenues', 'clinic', 'share', 'web'];
  var src = 'web';
  try {
    var q = new URLSearchParams(location.search).get('src');
    if (SOURCES.indexOf(q) !== -1) src = q;
  } catch (e) { /* keep default */ }
  function lang() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  }
  function optedOut() {
    return navigator.doNotTrack === '1' || window.doNotTrack === '1' ||
      navigator.globalPrivacyControl === true;
  }
  var sent = {};
  function count(event) {
    if (optedOut() || sent[event]) return;
    sent[event] = true;
    try {
      fetch('/api/count', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ e: event, src: src, lang: lang() }),
        keepalive: true,
        credentials: 'omit'
      }).catch(function () { /* counting must never break the app */ });
    } catch (e) { /* ignore */ }
  }
  count('open');
  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('.wf-share-btn')) {
      sent.share = false; /* each deliberate share click counts */
      count('share');
    }
  });
  window.addEventListener('appinstalled', function () { count('install'); });
})();
