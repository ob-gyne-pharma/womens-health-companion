/* Women & Families 2026.12.17-r30 | js/22-reminders.js
   Reminders and milestones: appointment alerts, antenatal and postpartum milestones, supplement reminders.
   Classic script (not a module): shares one global scope with every other js/ file,
   so LOAD ORDER IS PART OF THE CODE. Order is defined in index.html and sw.js. */
'use strict';

/* Privacy rules for this file (the privacy page promises them):
   - Nothing is sent anywhere. Reminders are worked out on the device from data the woman already entered.
   - Her "dismissed" choices are kept in memory. They are written to localStorage ONLY while device saving is on,
     and they are removed when device saving is off or "Delete my plan" is used. The ids name her stage
     (for example the week-20 scan), so they must never be stored without her consent.
   - Reminder text is built with esc(): appointment titles come from the user (or from a restored backup). */

const REM_KEY = 'wf-reminders-v1';
const REM = { ANTENATAL: 'antenatal', POSTPARTUM: 'postpartum', APPOINTMENT: 'appointment', SUPPLEMENT: 'supplement' };

/* UK schedule (NICE NG201, NHS). Other countries follow different schedules: the page says so. */
const ANTENATAL_SCHEDULE = [
  {week:8,  en:'Booking appointment — blood tests, dating scan referral',
            ar:'موعد التسجيل — فحوصات الدم وإحالة لمسح التاريخ'},
  {week:10, en:'Down syndrome and other screening: the combined test is usually offered at about 11–14 weeks',
            ar:'فحص متلازمة داون وغيره: يُعرض الفحص المدمج عادةً بين الأسبوعين 11 و14 تقريباً'},
  {week:12, en:'Dating scan (nuchal translucency ultrasound)',
            ar:'مسح الأسبوع 12 (قياس الشفافية القفوية)'},
  {week:16, en:'Midwife appointment — results review, iron check. The whooping cough vaccine can be given from about now.',
            ar:'موعد المولّدة — مراجعة النتائج وفحص الحديد. يمكن إعطاء تطعيم السعال الديكي من هذا الوقت تقريباً.'},
  {week:20, en:'Anomaly scan (20-week structural ultrasound)',
            ar:'مسح الأسبوع 20 (فحص التشوهات الهيكلية)'},
  {week:24, en:'Midwife appointment — fundal height, blood pressure',
            ar:'موعد المولّدة — قياس الرحم وضغط الدم'},
  {week:25, en:'Glucose tolerance test if at risk of gestational diabetes',
            ar:'اختبار تحمل الغلوكوز إذا كنتِ في خطر سكري الحمل'},
  {week:28, en:'Anti-D if Rh negative · fetal movement awareness',
            ar:'حقنة Anti-D إذا كانت فصيلة دمكِ سالبة · انتبهي لحركة الجنين'},
  {week:31, en:'Midwife appointment — blood pressure, urinalysis',
            ar:'موعد المولّدة — ضغط الدم وتحليل البول'},
  {week:34, en:'Midwife appointment — whooping cough vaccine if you have not had it yet (best between 16 and 32 weeks, still possible until labour)',
            ar:'موعد المولّدة — تطعيم السعال الديكي إن لم تأخذيه بعد (الأفضل بين الأسبوعين 16 و32، ويمكن حتى الولادة)'},
  {week:36, en:'Midwife appointment — baby position check, birth plan discussion',
            ar:'موعد المولّدة — وضع الجنين ومناقشة خطة الولادة'},
  {week:38, en:'Midwife appointment — signs of labour discussion',
            ar:'موعد المولّدة — مناقشة علامات الولادة'},
  {week:40, en:'Midwife appointment — sweep offered if not in labour',
            ar:'موعد المولّدة — عرض الكنس إذا لم تبدأ الولادة'},
  {week:41, en:'Consultant review — induction of labour discussion',
            ar:'مراجعة الاستشاري — مناقشة تحريض الولادة'}
];

const POSTPARTUM_SCHEDULE = [
  {days:1,   en:'First midwife home visit — feeding, wound check',
             ar:'أول زيارة منزلية للمولّدة — الرضاعة وفحص الجرح'},
  {days:3,   en:'Newborn blood spot (heel prick) test',
             ar:'فحص نقطة الدم للمولود (وخز الكعب)'},
  {days:5,   en:'Midwife visit — jaundice check, weight, feeding',
             ar:'زيارة المولّدة — فحص اليرقان والوزن والرضاعة'},
  {days:10,  en:'Midwife care may pass to a health visitor (UK)',
             ar:'قد تنتقل الرعاية من المولّدة إلى المرشدة الصحية (المملكة المتحدة)'},
  {days:14,  en:'Health visitor first visit (UK) — postnatal mood check',
             ar:'أول زيارة للمرشدة الصحية (المملكة المتحدة) — فحص المزاج بعد الولادة'},
  {days:28,  en:'Booking reminder: baby\'s first routine vaccines (UK: 8 weeks — your country\'s schedule may differ)',
             ar:'تذكير بحجز أول تطعيمات روتينية للطفل (المملكة المتحدة: الأسبوع 8 — قد يختلف جدول بلدكِ)'},
  {days:42,  en:'6-week postnatal check — your check and your baby\'s check with a doctor',
             ar:'الفحص السداسي بعد الولادة — فحصكِ وفحص طفلكِ عند الطبيب'},
  {days:56,  en:'Baby\'s first routine vaccines (UK: 8 weeks — your country\'s schedule may differ)',
             ar:'أول تطعيمات روتينية للطفل (المملكة المتحدة: الأسبوع 8 — قد يختلف جدول بلدكِ)'},
  {days:84,  en:'Baby\'s second round of vaccines (UK: 12 weeks — your country\'s schedule may differ)',
             ar:'الجولة الثانية من تطعيمات الطفل (المملكة المتحدة: الأسبوع 12 — قد يختلف جدول بلدكِ)'},
  {days:112, en:'Baby\'s third round of vaccines (UK: 16 weeks — your country\'s schedule may differ)',
             ar:'الجولة الثالثة من تطعيمات الطفل (المملكة المتحدة: الأسبوع 16 — قد يختلف جدول بلدكِ)'}
];

const SUPPLEMENT_REMINDERS = {
  prep: [
    {id:'folic', en:'Take 400 mcg folic acid daily — start 3 months before conception. Your doctor may advise a different dose.',
                 ar:'تناولي 400 ميكروغرام حمض الفوليك يومياً — ابدئي قبل 3 أشهر من الحمل. قد تنصحكِ طبيبتكِ بجرعة مختلفة.'},
    {id:'vitd',  en:'Consider vitamin D 10 mcg daily, especially autumn/winter',
                 ar:'فكّري في تناول فيتامين د 10 ميكروغرام يومياً، خاصة في الخريف والشتاء'}
  ],
  pregnancy: [
    {id:'folic-preg', en:'Continue folic acid 400 mcg daily until week 12. Your doctor may advise a different dose.',
                      ar:'استمري في تناول حمض الفوليك 400 ميكروغرام حتى الأسبوع 12. قد تنصحكِ طبيبتكِ بجرعة مختلفة.'},
    {id:'vitd-preg',  en:'Take vitamin D 10 mcg daily throughout pregnancy',
                      ar:'تناولي فيتامين د 10 ميكروغرام يومياً طوال الحمل'}
  ],
  breastfeeding: [
    {id:'vitd-bf', en:'Continue vitamin D 10 mcg daily while breastfeeding',
                   ar:'استمري في تناول فيتامين د 10 ميكروغرام أثناء الرضاعة'}
  ]
};

/* ── Dismissed reminders: memory first, disk only with consent ───── */
let remDismissed = null;

function remLoad() {
  if (remDismissed) return remDismissed;
  remDismissed = {};
  if (state.save === true) {
    try {
      const o = JSON.parse(localStorage.getItem(REM_KEY) || '{}');
      if (o && typeof o === 'object' && !Array.isArray(o)) {
        Object.keys(o).forEach(function(k) {
          if (/^[a-z0-9-]{1,80}$/i.test(k) && typeof o[k] === 'number') remDismissed[k] = o[k];
        });
      }
    } catch (e) { /* unreadable: start empty */ }
  }
  return remDismissed;
}

function remPersist() {
  try {
    if (state.save === true) localStorage.setItem(REM_KEY, JSON.stringify(remDismissed || {}));
    else localStorage.removeItem(REM_KEY);
  } catch (e) { /* storage unavailable: the choice still holds for this visit */ }
}

function remDismiss(id) {
  const d = remLoad();
  d[id] = Date.now();
  remPersist();
  remMount(true);
  if (page === 'reminders' && typeof render === 'function') render();
}

function remClearDismissed() {
  remDismissed = {};
  remPersist();
  remMount(true);
  if (typeof render === 'function') render();
}

const remSafeId = s => String(s).replace(/[^a-z0-9-]/gi, '').slice(0, 80);

/* ── Work out what is due (same data and logic as before, with safe dates) ── */
function remGestWeek() {
  /* same rule as the rest of the app: round((280 - days to due date) / 7) */
  if (!state.edd) return null;
  const edd = parse(state.edd);
  if (!Number.isFinite(edd)) return null;
  return Math.round((280 - Math.round((edd - today()) / DAY)) / 7);
}

function calcReminders() {
  const dismissed = remLoad();
  const stage = state.stage || 'pregnancy';
  const t0 = today();
  const out = [];

  /* 1. Booked appointments in the next 7 days */
  (Array.isArray(state.appointments) ? state.appointments : []).forEach(function(appt) {
    const d = parse(appt && appt.date);
    if (!Number.isFinite(d)) return;
    const daysUntil = Math.round((d - t0) / DAY);
    if (daysUntil < 0 || daysUntil > 7) return;
    const id = remSafeId('appt-' + (appt.id || appt.date) + '-' + daysUntil);
    if (dismissed[id]) return;
    const title = String(appt.title || '').slice(0, 120);
    out.push({
      id: id, type: REM.APPOINTMENT, priority: daysUntil === 0 ? 1 : 2, today: daysUntil === 0,
      when: [daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : 'In ' + daysUntil + ' days',
             daysUntil === 0 ? 'اليوم' : daysUntil === 1 ? 'غداً' : 'بعد ' + daysUntil + ' أيام'],
      detail: [title, title],
      private: ['You have an appointment coming up.', 'لديكِ موعد قريب.'],
      action: ['Open my plan', 'افتحي خطتي'], hash: 'plan'
    });
  });

  /* 2. Antenatal milestones: only when she has entered a due date */
  const wk = (stage === 'pregnancy') ? remGestWeek() : null;
  if (wk !== null) {
    ANTENATAL_SCHEDULE.forEach(function(m) {
      const ahead = m.week - wk;
      if (ahead < 0 || ahead > 2) return;
      const id = 'antenatal-wk' + m.week;
      if (dismissed[id]) return;
      out.push({
        id: id, type: REM.ANTENATAL, priority: ahead === 0 ? 1 : 3,
        when: [ahead === 0 ? 'This week (week ' + m.week + ')' : 'Next week (week ' + m.week + ')',
               ahead === 0 ? 'هذا الأسبوع (الأسبوع ' + m.week + ')' : 'الأسبوع القادم (الأسبوع ' + m.week + ')'],
        detail: [m.en, m.ar],
        private: ['You have a health milestone coming up.', 'لديكِ معلم صحي قادم.'],
        action: ['My pregnancy', 'رحلة حملي'], hash: 'pregnancy'
      });
    });
  }

  /* 3. Postpartum milestones: only when she has entered a birth date */
  const birth = (state.forms && (state.forms.birthdate||state.forms.birthDate)) ? parse((state.forms.birthdate||state.forms.birthDate)) : NaN;
  if ((stage === 'postpartum' || stage === 'breastfeeding') && Number.isFinite(birth)) {
    const daysPP = Math.round((t0 - birth) / DAY);
    POSTPARTUM_SCHEDULE.forEach(function(m) {
      const ahead = m.days - daysPP;
      if (ahead < 0 || ahead > 14) return;
      const id = 'postpartum-d' + m.days;
      if (dismissed[id]) return;
      out.push({
        id: id, type: REM.POSTPARTUM, priority: ahead === 0 ? 1 : 3,
        when: [ahead === 0 ? 'Today' : ahead === 1 ? 'Tomorrow' : 'In ' + ahead + ' days',
               ahead === 0 ? 'اليوم' : ahead === 1 ? 'غداً' : 'بعد ' + ahead + ' أيام'],
        detail: [m.en, m.ar],
        private: ['You have a health milestone coming up.', 'لديكِ معلم صحي قادم.'],
        action: ['After birth guides', 'أدلة ما بعد الولادة'], hash: 'postpartum'
      });
    });
  }

  /* 4. Supplements: never assumed. Only when her own entries show the stage
        (a due date, a birth date, or "preparing for pregnancy" chosen). */
  let suppKey = null;
  if (stage === 'prep') suppKey = 'prep';
  else if (stage === 'pregnancy' && wk !== null) suppKey = 'pregnancy';
  else if (stage === 'breastfeeding' && Number.isFinite(birth)) suppKey = 'breastfeeding';
  (SUPPLEMENT_REMINDERS[suppKey] || []).forEach(function(s) {
    const id = 'supp-' + s.id;
    if (dismissed[id]) return;
    out.push({
      id: id, type: REM.SUPPLEMENT, priority: 4,
      when: ['', ''], detail: [s.en, s.ar],
      private: ['You have a health reminder.', 'لديكِ تذكير صحي.'],
      action: ['Medicine information demo', 'نموذج معلومات الدواء'], hash: 'checker'
    });
  });

  /* 5. Her own reminders: only ones she created herself. */
  customReminders().forEach(function(r) {
    const next = remNextOccurrence(r);
    if (next === null) return;
    const daysUntil = Math.round((next - t0) / DAY);
    if (daysUntil < 0 || daysUntil > 7) return;
    const id = remSafeId('custom-' + r.id + '-' + iso(next));
    if (dismissed[id]) return;
    out.push({
      id: id, type: 'custom', priority: daysUntil === 0 ? 1 : 2, today: daysUntil === 0,
      when: [daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : 'In ' + daysUntil + ' days',
             daysUntil === 0 ? 'النهاردة' : daysUntil === 1 ? 'بكرة' : 'بعد ' + daysUntil + ' أيام'],
      detail: [r.title, r.title],
      private: ['You have a reminder you set.', 'عندك تذكير إنتِ عملتيه.'],
      action: ['My reminders', 'تذكيراتي'], hash: 'reminders'
    });
  });

  out.sort(function(a, b) { return a.priority - b.priority; });
  return out;
}

/* CR-2 stage 1 (Agent 2, approved by founder 5 Nov 2026): the antenatal, postpartum and
   supplement schedules are UK practice (NICE NG201 / NHS); banner text built only from
   "when: detail" had no label saying so, unlike the schedule panel on the Reminders page,
   which already says "(UK, NICE NG201)". A country setting (CR-2 stage 2) is the real fix
   and needs the A2-6 country files; this is the interim label. */
const UK_SCHEDULE_TYPES = [REM.ANTENATAL, REM.POSTPARTUM, REM.SUPPLEMENT];
const remText = r => {
  const l = state.lang === 'ar' ? 1 : 0;
  const ukTag = UK_SCHEDULE_TYPES.indexOf(r.type) >= 0 ? T('UK schedule: ', 'جدول المملكة المتحدة: ') : '';
  if (state.homePrivate) return ukTag + r.private[l];   /* respects "Hide personal details on Home" */
  return ukTag + (r.when[l] ? r.when[l] + ': ' : '') + r.detail[l];
};

/* ── Banner at the top of the app (not sticky, so it never covers the header) ── */
function remBannerHtml(r) {
  const l = state.lang === 'ar' ? 1 : 0;
  return '<div class="rem-banner" role="status" data-type="' + (r.today ? 'today' : r.type) + '">' +
    '<span class="rem-text">' + esc(remText(r)) + '</span>' +
    '<a class="rem-action" href="#' + r.hash + '">' + esc(r.action[l]) + '</a>' +
    '<button type="button" class="rem-dismiss" data-rem-dismiss="' + esc(r.id) + '" aria-label="' + esc(T('Dismiss', 'رفض')) + '">×</button>' +
    '</div>';
}

let remSig = '';
function remMount(force) {
  /* with device saving off, nothing about reminders may remain on disk (also cleans up older leftovers) */
  if (state.save !== true) { try { localStorage.removeItem(REM_KEY); } catch (e) {} }
  const main = document.querySelector('main');
  if (!main || !main.parentNode) return;
  const list = (page === 'reminders') ? [] : calcReminders().slice(0, 2);   /* the Reminders page lists everything itself */
  const html = list.map(remBannerHtml).join('');
  const sig = state.lang + '|' + (state.homePrivate ? 'p' : 'o') + '|' + html;
  let box = document.getElementById('rem-container');
  if (!force && box && sig === remSig) return;
  remSig = sig;
  if (!html) { if (box) box.parentNode.removeChild(box); return; }
  if (!box) {
    box = document.createElement('div');
    box.id = 'rem-container';
    box.className = 'rem-container';
    main.parentNode.insertBefore(box, main);
  }
  box.innerHTML = html;
}

/* ── The Reminders page (#reminders) ─────────────────────────────── */
function remindersPage() {
  const l = state.lang === 'ar' ? 1 : 0;
  const stage = state.stage || 'pregnancy';
  const list = calcReminders();
  const wk = (stage === 'pregnancy') ? remGestWeek() : null;
  const birth = (state.forms && (state.forms.birthdate||state.forms.birthDate)) ? parse((state.forms.birthdate||state.forms.birthDate)) : NaN;
  const dismissedCount = Object.keys(remLoad()).length;

  let html = head(T('Reminders & milestones', 'التذكيرات والمعالم'),
                  T('Upcoming health milestones and appointment reminders based on your stage.', 'المعالم الصحية القادمة وتذكيرات المواعيد بناءً على مرحلتكِ.'));

  html += '<section class="panel spaced"><h2>' + esc(T('Due now or coming soon', 'مستحقة الآن أو قريباً')) + '</h2>';
  if (list.length) {
    html += list.map(function(r) {
      const ukTag = UK_SCHEDULE_TYPES.indexOf(r.type) >= 0 ? T('UK schedule: ', 'جدول المملكة المتحدة: ') : '';   /* CR-2 stage 1 */
      return '<div class="rem-row"><span class="rem-dot" data-type="' + (r.today ? 'today' : r.type) + '" aria-hidden="true"></span>' +
        '<span class="rem-row-text">' + esc(ukTag + (r.when[l] ? r.when[l] + ': ' : '') + r.detail[l]) + '</span>' +
        '<a class="rem-row-link" href="#' + r.hash + '">' + esc(r.action[l]) + '</a>' +
        '<button type="button" class="rem-row-btn" data-rem-dismiss="' + esc(r.id) + '">' + esc(T('Dismiss', 'رفض')) + '</button></div>';
    }).join('');
  } else {
    html += '<p class="empty">' + esc(T('No reminders due right now.', 'لا توجد تذكيرات مستحقة الآن.')) + '</p>';
    if (stage === 'pregnancy' && wk === null) {
      html += '<p class="small">' + esc(T('Add your due date in the pregnancy calculator to see antenatal milestones.', 'أضيفي تاريخ الولادة المتوقع في حاسبة الحمل لرؤية معالم الرعاية قبل الولادة.')) + '</p>';
    }
  }
  html += '</section>';

  if (stage === 'pregnancy') {
    html += '<details class="panel spaced rem-sched"><summary>' + esc(T('Antenatal care schedule (UK, NICE NG201)', 'جدول الرعاية قبل الولادة (المملكة المتحدة، NICE NG201)')) + '</summary>' +
      ANTENATAL_SCHEDULE.map(function(m) {
        const done = wk !== null && m.week < wk;
        return '<div class="rem-sched-row' + (done ? ' is-done' : '') + '"><span class="rem-sched-when">' + esc(done ? '✓' : T('Wk', 'أسبوع') + ' ' + m.week) + '</span><span>' + esc(m[l ? 'ar' : 'en']) + '</span></div>';
      }).join('') + '</details>';
  }
  if (stage === 'postpartum' || stage === 'breastfeeding') {
    html += '<details class="panel spaced rem-sched"><summary>' + esc(T('Postpartum care schedule (UK)', 'جدول رعاية ما بعد الولادة (المملكة المتحدة)')) + '</summary>' +
      POSTPARTUM_SCHEDULE.map(function(m) {
        return '<div class="rem-sched-row"><span class="rem-sched-when">' + esc(T('Day', 'يوم') + ' ' + m.days) + '</span><span>' + esc(m[l ? 'ar' : 'en']) + '</span></div>';
      }).join('') + '</details>';
  }

  html += customRemindersPanel();

  if (dismissedCount > 0) {
    html += '<p class="small">' + esc(dismissedCount + ' ' + T('reminder(s) dismissed.', 'تذكير(ات) تم رفضها.')) +
      ' <button type="button" class="textbutton" data-rem-reset>' + esc(T('Reset dismissed reminders', 'إعادة تعيين التذكيرات المرفوضة')) + '</button></p>';
  }

  html += '<div class="notice small">' + esc(T(
    'Schedules follow UK guidance (NICE, NHS). Other countries follow different schedules, so always follow your own midwife or doctor. Timings are approximate. Reminders are worked out on your device and never sent anywhere.',
    'الجداول مبنية على إرشادات المملكة المتحدة (NICE وNHS). تختلف الجداول من بلد إلى آخر، فاتبعي دائماً مولّدتكِ أو طبيبتكِ. المواعيد تقريبية. تُحسب التذكيرات على جهازكِ ولا تُرسل إلى أي جهة.')) + '</div>';
  return html;
}


/* ── Batch 2: today / this week + her own reminders ───────────────
   Return value without pressure: no streaks, no targets, no guilt.
   Everything is worked out on the device from data she already entered.
   Honest limit: a web app cannot reliably wake her phone like a native
   app, so reminders show inside the app and can be exported to her
   calendar (.ics), where her phone's own alarms do the waking. */

function customReminders() {
  return Array.isArray(state.customReminders) ? state.customReminders : [];
}
function remNextOccurrence(r) {
  const start = parse(r && r.date);
  if (!Number.isFinite(start)) return null;
  const t0 = today();
  if (r.repeat === 'daily') return Math.max(start, t0);
  if (r.repeat === 'weekly') {
    if (start >= t0) return start;
    const weeks = Math.ceil((t0 - start) / (7 * DAY));
    return start + weeks * 7 * DAY;
  }
  return start >= t0 ? start : null;
}
function remBirth() {
  const v = state.forms && (state.forms.birthdate || state.forms.birthDate);
  return v ? parse(v) : NaN;
}
function remStageKey() {
  const j = state.journeyStage || '';
  if (j) { if (j==='fertility') return 'prep'; if (j==='menopause') return 'menopause'; return j; }
  if (state.stage === 'pregnancy') return 'pregnancy';
  if (j === 'postpartum' || state.stage === 'postpartum') return 'postpartum';
  if (j === 'breastfeeding' || state.stage === 'breastfeeding') return 'breastfeeding';
  if (j === 'fertility' || state.stage === 'prep' || state.stage === 'fertility') return 'prep';
  // Wizard/app stage is 'perimenopause', journey stage is 'menopause':
  // both must reach the menopause weekly focus, not the general one.
  if (j === 'menopause' || j === 'perimenopause' || state.stage === 'perimenopause' || state.stage === 'menopause') return 'menopause';
  return j || state.stage || 'general';
}

/* Gentle weekly focus, rotating by calendar week. Education, not assessment. */
const WEEKLY_FOCUS = {
  prep: [
    ['Folic acid, sleep and a medicine review are small steps that matter before pregnancy.',
     'حمض الفوليك والنوم ومراجعة أدويتك خطوات صغيرة بتفرق قبل الحمل.'],
    ['Knowing your cycle pattern helps you and your doctor. Note the first day of each period.',
     'معرفة نمط دورتك بتساعدك وبتساعد طبيبتك. دوّني أول يوم من كل دورة.'],
    ['Prepare one question for your next visit. No question is too small.',
     'جهّزي سؤال واحد لزيارتك الجاية. مفيش سؤال صغير.']
  ],
  general: [
    ['Notice one thing about your body this week and write it down in your words.',
     'لاحظي حاجة واحدة عن جسمك الأسبوع ده واكتبيها بكلماتك.'],
    ['When was your last screening or check-up? Preparing the date is a good first step.',
     'إمتى كان آخر فحص أو كشف ليكي؟ تجهيز المعاد خطوة أولى كويسة.'],
    ['Rest counts. A short walk, water and sleep are health care too.',
     'الراحة بتتحسب. مشي قصير ومية ونوم دي رعاية صحية برضه.']
  ],
  periods: [
    ['Tracking pain, flow and mood for a few cycles shows your own pattern.',
     'تسجيل الألم وكمية النزف والمزاج لدورات قليلة بيورّيكي نمطك إنتِ.'],
    ['Pain that stops your day is worth discussing with a doctor. It is not something you must just bear.',
     'الألم اللي بيوقف يومك يستاهل كلام مع طبيبة. مش لازم تتحمليه وخلاص.']
  ],
  menopause: [
    ['Hot flushes and night sweats are common, and treatment can help if they affect your life. Note what triggers yours — your notes help your doctor help you.',
     'الهبّات السخنة والتعرق بالليل شائعين، وفي علاج ممكن يساعد لو بيأثروا على حياتك. دوّني إيه بيحرّكهم — ملاحظاتك بتساعد طبيبتك تساعدك.'],
    ['Broken sleep and low mood often travel with menopause. A cooler room and a regular sleep routine can help; persistent low mood or anxiety deserves care in its own right, not just “hormones”.',
     'النوم المتقطع والمزاج الواطي بييجوا كتير مع انقطاع الطمث. أوضة أبرد وروتين نوم ثابت ممكن يساعدوا؛ والمزاج الواطي أو القلق لو استمر يستاهل رعاية لوحده، مش بس «هرمونات».'],
    ['Bone health matters now: bones weaken faster after menopause. Movement with weight-bearing and resistance exercise, vitamin D and calcium are worth a conversation.',
     'صحة العظام مهمة دلوقتي: العظام بتضعف أسرع بعد انقطاع الطمث. الحركة وتمارين تحميل الوزن والمقاومة وفيتامين د والكالسيوم يستاهلوا كلام.'],
    ['Heart health matters after menopause too: know your blood pressure and cholesterol, keep moving, and do not smoke. Ask which checks you need.',
     'صحة القلب مهمة بعد انقطاع الطمث برضه: اعرفي ضغطك والكوليسترول، واتحركي، وبلاش تدخين. اسألي عن الفحوص اللي تحتاجيها.'],
    ['Vaginal dryness, soreness and urinary urgency are common and treatable — moisturisers, lubricant and local vaginal oestrogen are options to discuss. You do not have to just bear it.',
     'جفاف المهبل والوجع وإلحاح البول شائعين وليهم علاج — المرطبات والمزلقات والإستروجين المهبلي الموضعي خيارات تناقشيها. مش لازم تتحمليهم وخلاص.'],
    ['Any bleeding after menopause — even once, or only spotting — needs urgent assessment. Do not wait to see whether it happens again.',
     'أي نزف بعد انقطاع الطمث — ولو مرة واحدة أو مجرد نقاط — يحتاج تقييم عاجل. ما تستنيش تشوفي هيتكرر ولا لأ.']
  ]
};
function weeklyFocus(key) {
  const list = WEEKLY_FOCUS[key] || WEEKLY_FOCUS.general;
  const wk = Math.floor(today() / (7 * DAY));
  return list[((wk % list.length) + list.length) % list.length];
}
function pregnancyNormal(wk) {
  if (wk === null) return null;
  if (wk < 14) return ['Tiredness, nausea and breast tenderness are common in the first weeks. Small frequent meals can help.',
    'التعب والغثيان وحساسية الثدي شائعة في الأسابيع الأولى. وجبات صغيرة ومتكررة ممكن تساعد.'];
  if (wk < 28) return ['Many women feel more energy now, and first movements are often felt around weeks 18–20.',
    'ستات كتير بيحسوا بطاقة أكتر دلوقتي، وأول حركة للجنين غالباً بتتحس حوالين الأسبوع 18–20.'];
  if (wk < 37) return ['Heartburn, backache and broken sleep are common now. Knowing your baby\u2019s usual movements matters most.',
    'الحموضة ووجع الضهر والنوم المتقطع شائعين دلوقتي. الأهم تعرفي حركة جنينك المعتادة.'];
  return ['Your baby could come any time now. Keep your hospital bag and numbers ready, and rest when you can.',
    'جنينك ممكن ييجي في أي وقت دلوقتي. خلي شنطتك وأرقامك جاهزة، وارتاحي وقت ما تقدري.'];
}
function postpartumNormal(days) {
  if (days < 7) return ['Bleeding, afterpains and tearfulness are common in the first days. Rest and feeding support matter most.',
    'النزف ومغص ما بعد الولادة والبكاء السريع شائعين في الأيام الأولى. الراحة ودعم الرضاعة هم الأهم.'];
  if (days < 42) return ['Recovery is gradual. Bleeding should lighten over time, and mood deserves the same care as your body.',
    'التعافي بييجي بالتدريج. النزف المفروض يخف مع الوقت، ومزاجك يستاهل نفس رعاية جسمك.'];
  return ['The 6-week check is for you as well as your baby. Contraception and pelvic floor recovery are worth discussing.',
    'فحص الست أسابيع ليكي إنتِ كمان مش للبيبي بس. منع الحمل وتعافي قاع الحوض يستاهلوا كلام.'];
}

const CHECKIN_OPTIONS = [
  ['good', 'other', 'none', 'I feel okay today', 'حاسة إني كويسة النهاردة'],
  ['tired', 'mood', 'some', 'Tired / low energy', 'تعبانة / طاقتي قليلة'],
  ['pain', 'pain', 'some', 'I have pain', 'عندي ألم'],
  ['mood', 'mood', 'some', 'My mood is low', 'مزاجي مش حلو']
];
function todayCheckinDone() {
  const t = iso(today());
  return diaryEntries().some(function(x) { return x.date === t && /^Check-in:/.test(x.note || ''); });
}

function todayCard() {
  const l = state.lang === 'ar' ? 1 : 0;
  const key = remStageKey();
  const wk = remGestWeek();
  const birth = remBirth();
  const daysPP = Number.isFinite(birth) ? Math.round((today() - birth) / DAY) : null;
  let title = T('Today & this week', 'النهاردة والأسبوع ده');
  let body = '';
  let nextLine = '';

  if (!state.homePrivate) {
    if (key === 'pregnancy' && wk !== null) {
      title = T('Week ' + wk + ' of your pregnancy', 'الأسبوع ' + wk + ' من حملك');
      const n = pregnancyNormal(wk);
      if (n) body = n[l];
      const m = ANTENATAL_SCHEDULE.find(function(x) { return x.week >= wk; });
      if (m) nextLine = T('Coming up (UK schedule): ', 'اللي جاي (جدول بريطانيا): ') + m[l ? 'ar' : 'en'];
    } else if ((key === 'postpartum' || key === 'breastfeeding') && daysPP !== null && daysPP >= 0) {
      title = T('Day ' + (daysPP + 1) + ' after birth', 'اليوم ' + (daysPP + 1) + ' بعد الولادة');
      body = postpartumNormal(daysPP)[l];
      const m = POSTPARTUM_SCHEDULE.find(function(x) { return x.days >= daysPP; });
      if (m) nextLine = T('Coming up (UK schedule): ', 'اللي جاي (جدول بريطانيا): ') + m[l ? 'ar' : 'en'];
    } else if (key === 'menopause') {
      title = T('Menopause & beyond — this week', 'انقطاع الطمث وما بعده — الأسبوع ده');
      body = weeklyFocus(key)[l];
      nextLine = '<a href="#topic-menopause-care">' + esc(T('Menopause guide: flushes, sleep, bones & heart', 'دليل انقطاع الطمث: هبّات ونوم وعظام وقلب')) + '</a>' +
        '<br><strong>' + esc(T('Any bleeding after menopause needs urgent assessment — even once, or only spotting.', 'أي نزف بعد انقطاع الطمث يحتاج تقييم عاجل — ولو مرة واحدة أو مجرد نقاط.')) + '</strong>';
    } else if (key === 'pregnancy') {
      body = T('Add your due date and this space will show your week, what is normal, and what is coming next.',
        'ضيفي تاريخ ولادتك المتوقع، والمكان ده هيورّيكي أسبوعك وإيه الطبيعي وإيه اللي جاي.');
      nextLine = '<a href="#pregnancy">' + esc(T('Add my due date', 'أضيف تاريخ ولادتي')) + '</a>';
    } else {
      body = weeklyFocus(key)[l];
    }
    const appt = (typeof upcomingAppointments === 'function') ? upcomingAppointments()[0] : null;
    if (appt && !nextLine) {
      nextLine = T('Next appointment: ', 'موعدك الجاي: ') + esc(appt.title) + ' · ' + esc(date(parse(appt.date)));
    } else if (appt) {
      nextLine += '<br>' + T('Next appointment: ', 'موعدك الجاي: ') + esc(appt.title) + ' · ' + esc(date(parse(appt.date)));
    }
  } else {
    body = T('Your personal details are hidden on Home. Your week and reminders are inside.',
      'تفاصيلك مخفية في الرئيسية. أسبوعك وتذكيراتك موجودة جوّه.');
  }

  const done = !state.homePrivate && todayCheckinDone();
  const checkin = state.homePrivate ? '' :
    '<div class="today-checkin"><p>' + esc(done
      ? T('Noted for today. Thank you — rest easy, no targets here.', 'اتسجلت ملاحظة النهاردة. شكراً — ارتاحي، مفيش أهداف هنا.')
      : T('How are you feeling today? One tap is enough.', 'حاسة بإيه النهاردة؟ لمسة واحدة كفاية.')) + '</p>' +
    (done ? '' : '<div class="today-chips">' + CHECKIN_OPTIONS.map(function(o) {
      return '<button type="button" class="today-chip" data-today-checkin="' + o[0] + '">' + esc(o[3 + l]) + '</button>';
    }).join('') + '</div>') + '</div>';

  return '<section class="today-card" aria-label="' + esc(T('Today and this week', 'النهاردة والأسبوع ده')) + '">' +
    '<p class="today-kicker">' + esc(T('A little space for you', 'مساحة صغيرة ليكي')) + '</p>' +
    '<h2>' + esc(title) + '</h2>' +
    (body ? '<p class="today-body">' + esc(body) + '</p>' : '') +
    (nextLine ? '<p class="today-next">' + nextLine + '</p>' : '') +
    checkin +
    '<p class="today-links"><a href="#reminders">' + esc(T('My reminders', 'تذكيراتي')) + '</a> · ' +
    '<a href="#diary">' + esc(T('My diary', 'سجلي')) + '</a></p></section>';
}

function todayCheckin(kind) {
  const o = CHECKIN_OPTIONS.find(function(x) { return x[0] === kind; });
  if (!o || todayCheckinDone()) return;
  state.diary = diaryEntries().concat([{
    id: 'c-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
    date: iso(today()), type: o[1], impact: o[2], note: 'Check-in: ' + o[3]
  }]).sort(function(a, b) { return b.date.localeCompare(a.date); });
  save();
  if (typeof render === 'function') render();
  toast(T('Noted for today. It stays on your device.', 'اتسجلت لنهاردة. وبتفضل على جهازك.'));
}

/* Her own reminders: create, list, delete, export to calendar. */
function addCustomReminder() {
  const titleEl = document.getElementById('rem-new-title');
  const dateEl = document.getElementById('rem-new-date');
  const repeatEl = document.getElementById('rem-new-repeat');
  const title = String(titleEl && titleEl.value || '').trim().slice(0, 120);
  const day = dateEl && dateEl.value;
  const repeat = repeatEl && ['once', 'daily', 'weekly'].includes(repeatEl.value) ? repeatEl.value : 'once';
  if (!title || !Number.isFinite(parse(day))) {
    toast(T('Give your reminder a name and a date.', 'اكتبي اسم للتذكير واختاري تاريخ.'));
    return;
  }
  state.customReminders = customReminders().concat([{
    id: 'r-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
    title: title, date: day, repeat: repeat
  }]).slice(-50);
  save();
  if (typeof render === 'function') render();
  toast(T('Reminder saved on your device.', 'اتحفظ التذكير على جهازك.'));
}
function deleteCustomReminder(id) {
  state.customReminders = customReminders().filter(function(r) { return r.id !== id; });
  save();
  if (typeof render === 'function') render();
}
function exportRemindersCalendar() {
  const list = customReminders();
  if (!list.length) { toast(T('Add a reminder first.', 'ضيفي تذكير الأول.')); return; }
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Women and Families//Reminders//EN', 'CALSCALE:GREGORIAN'];
  list.forEach(function(r) {
    const next = remNextOccurrence(r);
    if (next === null) return;
    lines.push('BEGIN:VEVENT', 'UID:' + icsEscape(r.id) + '@women-families.local', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + iso(next).replace(/-/g, ''),
      'DTEND;VALUE=DATE:' + iso(next + DAY).replace(/-/g, ''),
      'SUMMARY:' + icsEscape(r.title));
    if (r.repeat === 'daily') lines.push('RRULE:FREQ=DAILY');
    if (r.repeat === 'weekly') lines.push('RRULE:FREQ=WEEKLY');
    lines.push('BEGIN:VALARM', 'TRIGGER:-PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(r.title), 'END:VALARM', 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  const u = URL.createObjectURL(new Blob([lines.map(foldIcs).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = u; a.download = 'my-reminders.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function() { URL.revokeObjectURL(u); }, 10000);
  toast(T('Calendar file ready. Your phone calendar will do the reminding.',
    'ملف التقويم جاهز. تقويم موبايلك هو اللي هيفكّرك.'));
}
function customRemindersPanel() {
  const l = state.lang === 'ar' ? 1 : 0;
  const list = customReminders().slice().sort(function(a, b) {
    return (remNextOccurrence(a) || Infinity) - (remNextOccurrence(b) || Infinity);
  });
  let html = '<section class="panel spaced"><h2>' + esc(T('Reminders you set', 'تذكيرات إنتِ عملتيها')) + '</h2>' +
    '<p class="small">' + esc(T(
      'For supplements, medicine you already take, or a weekly moment for yourself. They live on this device only. This web app cannot reliably wake your phone like a native app, so export them to your calendar and your phone will remind you.',
      'للمكملات أو دوا بتاخديه أصلاً أو لحظة أسبوعية لنفسك. بتفضل على الجهاز ده بس. التطبيق ده على الويب ما يقدرش يصحّي موبايلك زي التطبيقات الأصلية، فصدّريها لتقويمك وموبايلك هيفكّرك.')) + '</p>';
  if (list.length) {
    html += list.map(function(r) {
      const next = remNextOccurrence(r);
      const rep = r.repeat === 'daily' ? T('every day', 'كل يوم') : r.repeat === 'weekly' ? T('every week', 'كل أسبوع') : T('once', 'مرة واحدة');
      return '<div class="rem-row"><span class="rem-dot" data-type="custom" aria-hidden="true"></span>' +
        '<span class="rem-row-text"><strong>' + esc(r.title) + '</strong> · ' + esc(rep) +
        (next !== null ? ' · ' + esc(T('next: ', 'اللي جاي: ')) + esc(date(next)) : '') + '</span>' +
        '<button type="button" class="rem-row-btn" data-rem-delete="' + esc(r.id) + '">' + esc(T('Delete', 'حذف')) + '</button></div>';
    }).join('');
    html += '<div class="actions"><button type="button" class="secondary" data-rem-export>' +
      esc(T('Export to my calendar (.ics)', 'تصدير لتقويمي (.ics)')) + '</button></div>';
  } else {
    html += '<p class="empty">' + esc(T('No reminders of your own yet. Add your first one below — one tap, no account.',
      'لسه مفيش تذكيرات منك. ضيفي أول واحد تحت — لمسة واحدة، من غير حساب.')) + '</p>';
  }
  html += '<div class="formgrid spaced">' +
    '<label class="field" for="rem-new-title">' + esc(T('Reminder name', 'اسم التذكير')) +
    '<input id="rem-new-title" type="text" maxlength="120" placeholder="' + esc(T('e.g. Folic acid', 'مثال: حمض الفوليك')) + '"></label>' +
    '<label class="field" for="rem-new-date">' + esc(T('Starting date', 'تاريخ البداية')) +
    '<input id="rem-new-date" type="date" value="' + iso(today()) + '"></label>' +
    '<label class="field" for="rem-new-repeat">' + esc(T('Repeat', 'التكرار')) +
    '<select id="rem-new-repeat"><option value="daily">' + esc(T('Every day', 'كل يوم')) + '</option>' +
    '<option value="weekly">' + esc(T('Every week', 'كل أسبوع')) + '</option>' +
    '<option value="once">' + esc(T('Once', 'مرة واحدة')) + '</option></select></label></div>' +
    '<div class="actions"><button type="button" class="primary" data-rem-add>' +
    esc(T('Add my reminder', 'أضيف تذكيري')) + '</button></div></section>';
  return html;
}


/* ── Wiring ──────────────────────────────────────────────────────── */
document.addEventListener('click', function(e) {
  const t = e.target && e.target.closest ? e.target : null;
  if (!t) return;
  const d = t.closest('[data-rem-dismiss]');
  if (d) { remDismiss(d.getAttribute('data-rem-dismiss')); return; }
  if (t.closest('[data-rem-reset]')) remClearDismissed();
  const ci = t.closest('[data-today-checkin]');
  if (ci) { todayCheckin(ci.getAttribute('data-today-checkin')); return; }
  if (t.closest('[data-rem-add]')) { addCustomReminder(); return; }
  const del = t.closest('[data-rem-delete]');
  if (del) { deleteCustomReminder(del.getAttribute('data-rem-delete')); return; }
  if (t.closest('[data-rem-export]')) exportRemindersCalendar();
});

/* Keep the banner right when the page, language or stage changes (the app redraws #app each time). */
(function() {
  const app = document.getElementById('app');
  if (!app) return;
  let queued = false;
  new MutationObserver(function() {
    if (queued) return;
    queued = true;
    queueMicrotask(function() { queued = false; remMount(false); });
  }).observe(app, { childList: true });
  remMount(false);
})();
