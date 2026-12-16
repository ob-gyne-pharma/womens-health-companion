'use strict';
/* Share-the-app QR. Shares ONLY the public link https://public.ob-gyn-pharma.com
   No personal or health data is read, attached or sent. The QR image is embedded
   locally (generated offline from the link alone); no external service is used. */
(function () {
  var SHARE_URL = 'https://public.ob-gyn-pharma.com';
  var QR_IMG = 'data:image/png;base64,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';
  var STR = {
    ar: {
      open: 'شاركي التطبيق مع ست تانية',
      openShort: 'شاركي التطبيق',
      title: 'خليها تستفيد زيك',
      body: 'وريها الكود ده وهي تمسحه بكاميرا موبايلها، أو ابعتي لها اللينك.',
      privacy: 'اللي بيتبعت اللينك بس — من غير أي بيانات عنك أو عن صحتك.',
      copy: 'انسخي اللينك',
      copied: 'اتنسخ ✓',
      share: 'ابعت اللينك',
      close: 'اقفلي',
      alt: 'كود QR يفتح موقع Women & Families'
    },
    en: {
      open: 'Share the app with another woman',
      openShort: 'Share the app',
      title: 'Pass it on',
      body: 'Show her this code to scan with her phone camera, or send her the link.',
      privacy: 'Only the link is shared — no data about you or your health.',
      copy: 'Copy link',
      copied: 'Copied ✓',
      share: 'Send link',
      close: 'Close',
      alt: 'QR code opening the Women & Families website'
    }
  };
  function lang() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  var style = el('style');
  style.textContent =
    '.wf-share-btn{font:inherit;font-weight:700;color:#0f766e;background:#e6f4f1;border:1px solid #bfe3db;border-radius:999px;padding:10px 18px;cursor:pointer;min-height:44px}' +
    '.wf-share-card{display:flex;gap:14px;align-items:center;background:linear-gradient(135deg,#e6f4f1,#fff1ec);border:1px solid #bfe3db;border-radius:20px;padding:16px;margin:18px 0}' +
    '.wf-share-card img{width:76px;height:76px;border-radius:12px;background:#fff;padding:6px;box-sizing:border-box}' +
    '.wf-share-card b{display:block;font-size:17px;margin-bottom:4px}' +
    '.wf-share-card p{margin:0 0 10px;color:#475569;font-size:14px;line-height:1.6}' +
    '.wf-share-overlay{position:fixed;inset:0;background:rgba(15,40,36,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px}' +
    '.wf-share-dialog{background:#fff;border-radius:24px;max-width:360px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.25)}' +
    '.wf-share-dialog h2{margin:0 0 8px;font-size:22px;color:#0f3d36}' +
    '.wf-share-dialog p{margin:0 0 14px;color:#475569;line-height:1.7}' +
    '.wf-share-dialog img.qr{width:min(240px,70vw);height:auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:10px;box-sizing:border-box}' +
    '.wf-share-url{font-weight:700;color:#0f766e;word-break:break-all;margin:12px 0 4px}' +
    '.wf-share-privacy{font-size:13px;background:#e6f4f1;border-radius:12px;padding:10px 12px}' +
    '.wf-share-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}' +
    '.wf-share-primary{font:inherit;font-weight:800;color:#fff;background:#f26d5b;border:0;border-radius:999px;padding:12px 22px;cursor:pointer;min-height:48px}' +
    '.wf-share-ghost{font:inherit;font-weight:700;color:#0f766e;background:#fff;border:1px solid #bfe3db;border-radius:999px;padding:12px 20px;cursor:pointer;min-height:48px}';
  document.head.appendChild(style);

  function openDialog() {
    var s = STR[lang()];
    var overlay = el('div', 'wf-share-overlay');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', s.title);
    var box = el('div', 'wf-share-dialog');
    box.appendChild(el('h2', '', s.title));
    box.appendChild(el('p', '', s.body));
    var img = el('img', 'qr');
    img.src = QR_IMG;
    img.alt = s.alt;
    box.appendChild(img);
    box.appendChild(el('div', 'wf-share-url', SHARE_URL.replace('https://', '')));
    box.appendChild(el('p', 'wf-share-privacy', '🔒 ' + s.privacy));
    var actions = el('div', 'wf-share-actions');
    if (navigator.share) {
      var shareBtn = el('button', 'wf-share-primary', s.share);
      shareBtn.type = 'button';
      shareBtn.addEventListener('click', function () {
        navigator.share({ title: 'Women & Families', text: s.body, url: SHARE_URL }).catch(function () {});
      });
      actions.appendChild(shareBtn);
    }
    var copyBtn = el('button', navigator.share ? 'wf-share-ghost' : 'wf-share-primary', s.copy);
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', function () {
      function done() { copyBtn.textContent = s.copied; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(SHARE_URL).then(done).catch(function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = el('textarea');
        ta.value = SHARE_URL;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        ta.remove();
      }
    });
    actions.appendChild(copyBtn);
    var closeBtn = el('button', 'wf-share-ghost', s.close);
    closeBtn.type = 'button';
    function close() { overlay.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);
    actions.appendChild(closeBtn);
    box.appendChild(actions);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    closeBtn.focus();
  }

  function addFooterButton() {
    var footer = document.querySelector('footer');
    if (!footer || footer.querySelector('.wf-share-btn')) return;
    var s = STR[lang()];
    var btn = el('button', 'wf-share-btn', '♡ ' + s.openShort);
    btn.type = 'button';
    btn.addEventListener('click', openDialog);
    footer.appendChild(btn);
  }

  function addHomeCard() {
    var app = document.getElementById('app');
    if (!app || app.querySelector('.wf-share-card')) return;
    /* Home only: the today/week card or the stage cards are present there. */
    var anchor = app.querySelector('.today-card, [class*="today"], .cards');
    if (!anchor) return;
    var s = STR[lang()];
    var card = el('section', 'wf-share-card');
    var img = el('img');
    img.src = QR_IMG;
    img.alt = s.alt;
    var text = el('div');
    text.appendChild(el('b', '', s.open));
    text.appendChild(el('p', '', s.privacy));
    var btn = el('button', 'wf-share-btn', s.openShort);
    btn.type = 'button';
    btn.addEventListener('click', openDialog);
    text.appendChild(btn);
    card.appendChild(img);
    card.appendChild(text);
    anchor.insertAdjacentElement('afterend', card);
  }

  function refresh() { addFooterButton(); addHomeCard(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  new MutationObserver(refresh).observe(document.documentElement, { childList: true, subtree: true });
})();
