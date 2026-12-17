/* Women & Families 2026.12.17-r30 | js/18-wizard.js
   Welcome wizard (own closure).
   Classic script (not a module): shares one global scope with every other js/ file,
   so LOAD ORDER IS PART OF THE CODE. Order is defined in index.html and sw.js. */
'use strict';

// ── End Search bar ───────────────────────────────────────────────────


// ══════════════════════════════════════════════════════════════════
// Phase 1a — Welcome Wizard + Life-Stage Bar  (r16)
// ══════════════════════════════════════════════════════════════════
(function(){

  // ── Wizard strings (bilingual, self-contained) ──────────────────
  const WIZ = {
    en: {
      headline: 'Your health, every stage', headlineEm: 'clear answers, calmly', subtitle: 'Choose your stage and we will show only what matters to you.',
      promise:   ['🔒 Private — no account needed'],
      value:     'Clear guides · warning signs · questions ready for your doctor',
      question:  'What is your stage?',
      labels:    {periods:'Periods', cycle:'Planning a pregnancy', pregnancy:'Pregnant', postpartum:'After birth', contraception:'Contraception', perimenopause:'Menopause'},
      subs:      {periods:'Pain and cycle regularity', cycle:'Preparing and tracking', pregnancy:'Week-by-week follow-up', postpartum:'Recovery and feeding', contraception:'Choose the right method', perimenopause:'Flushes, sleep and bones'},
      choosePrompt: 'Choose your stage',
      startBtn:  'Continue →',
      skip:      'Just browsing',
      emergency: ['⚠ Emergency or warning signs?','Get help now — numbers & warning signs']
    },
    ar: {
      headline: 'صحتك في كل مرحلة', headlineEm: 'إجابات واضحة وبهدوء', subtitle: 'اختاري مرحلتك وهنوريكي اللي يهمك بس.',
      promise:   ['🔒 خصوصية — من غير حساب'],
      value:     'أدلة واضحة · علامات خطر · أسئلتك جاهزة لطبيبتك',
      question:  'إيه مرحلتك؟',
      labels:    {periods:'الدورة الشهرية', cycle:'بخطط لحمل', pregnancy:'حامل', postpartum:'بعد الولادة', contraception:'منع الحمل', perimenopause:'انقطاع الطمث'},
      subs:      {periods:'ألم وانتظام الدورة', cycle:'استعداد ومتابعة', pregnancy:'متابعة أسبوع بأسبوع', postpartum:'تعافي ورضاعة', contraception:'اختاري الوسيلة المناسبة', perimenopause:'هبّات ونوم وعظام'},
      choosePrompt: 'اختاري مرحلتك',
      startBtn:  'كمّلي ←',
      skip:      'بتفرج بس',
      emergency: ['⚠ طوارئ أو علامات خطر؟','اطلبي المساعدة الآن — الأرقام وعلامات الخطر']
    }
  };

  // Stage → app stage mapping
  const WIZ_STAGE_MAP = {
    periods: 'general',
    cycle: 'fertility',
    pregnancy: 'pregnancy',
    postpartum: 'postpartum',
    contraception: 'contraception',
    perimenopause: 'perimenopause'
  };
  const WIZ_JOURNEY_MAP = {
    periods: 'periods', cycle: 'fertility', pregnancy: 'pregnancy',
    postpartum: 'postpartum', contraception: 'general', perimenopause: 'menopause'
  };

  let wizLang = state.lang || 'en';
  let wizSelected = null;

  function wizT(key, subkey) {
    const dict = WIZ[wizLang] || WIZ.en;
    return subkey ? (dict[key]?.[subkey] || WIZ.en[key]?.[subkey] || '') : (dict[key] || WIZ.en[key] || '');
  }

  function updateWizLang(lang) {
    wizLang = lang;
    const overlay = document.getElementById('wf-wizard-overlay');
    if (!overlay) return;
    const d = WIZ[lang] || WIZ.en;
    const el = id => document.getElementById(id);

    // Update lang buttons
    overlay.querySelectorAll('[data-wiz-lang]').forEach(b => {
      b.classList.toggle('active', b.dataset.wizLang === lang);
    });
    // Update text content
    if (el('wiz-headline'))   el('wiz-headline').innerHTML     = d.headline + '<em>' + d.headlineEm + '</em>';
    if (el('wiz-subtitle'))   el('wiz-subtitle').textContent   = d.subtitle;
    if (el('wiz-promise') && d.promise) el('wiz-promise').innerHTML = d.promise.map(t=>'<span>'+t+'</span>').join('');
    if (el('wiz-value'))      el('wiz-value').textContent      = d.value || '';
    if (el('wiz-question'))   el('wiz-question').textContent   = d.question;
    ['periods','cycle','pregnancy','postpartum','contraception','perimenopause'].forEach(s => {
      if (el('wsl-'+s)) el('wsl-'+s).textContent = d.labels[s]   || '';
      if (el('wss-'+s)) el('wss-'+s).textContent = d.subs[s]     || '';
    });
    const startBtn = el('wiz-start-btn');
    const startText = el('wiz-start-text');
    if (startText) startText.textContent = wizSelected ? d.startBtn : d.choosePrompt;
    const skip = el('wiz-skip');
    if (skip) skip.textContent = d.skip;
    const em = el('wiz-emergency');
    if (em && d.emergency) em.innerHTML = '<strong>' + d.emergency[0] + '</strong><span>' + d.emergency[1] + '</span>';
    // Update dir
    const wizard = el('wf-wizard');
    if (wizard) wizard.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }

  function showWizard() {
    const overlay = document.getElementById('wf-wizard-overlay');
    if (!overlay) return;
    overlay.hidden = false;
    updateWizLang(state.lang || 'en');
    // Focus the question, not a stage: no choice should look pre-selected.
    setTimeout(() => { const q=document.getElementById('wiz-question'); if(q){q.tabIndex=-1;q.focus({preventScroll:true});} }, 350);
  }

  function hideWizard() {
    const overlay = document.getElementById('wf-wizard-overlay');
    if (overlay) {
      overlay.style.animation = 'fadeOut .2s ease forwards';
      setTimeout(() => { overlay.hidden = true; overlay.style.animation = ''; }, 200);
    }
  }

  function selectWizStage(stageId) {
    wizSelected = stageId;
    document.querySelectorAll('[data-wiz-stage]').forEach(b => {
      const selected = b.dataset.wizStage === stageId;
      b.setAttribute('aria-pressed', String(selected));
      b.classList.toggle('selected', selected);
    });
    const startBtn = document.getElementById('wiz-start-btn');
    const startText = document.getElementById('wiz-start-text');
    if (startBtn) { startBtn.disabled = false; startBtn.classList.add('ready'); }
    if (startText) startText.textContent = wizT('startBtn');
  }

  function completeWizard(stageId) {
    // Map wizard stage to app stage
    const appStage = WIZ_STAGE_MAP[stageId] || stageId;
    state.stage = appStage;
    state.journeyStage = WIZ_JOURNEY_MAP[stageId] || 'general';
    state.journeyPaused = false;
    state.wizardComplete = true;
    // Also update app lang to wizard lang if different
    if (wizLang !== state.lang) {
      state.lang = wizLang;
    }
    save();
    hideWizard();
    render();
  }

  function skipWizard() {
    if (!state.journeyStage) state.stage = 'general';
    state.wizardComplete = true;
    save();
    hideWizard();
  }

  // Check if wizard should show (first visit, wizard not yet completed)
  function maybeShowWizard() {
    // Someone who arrives on a guide, the symptom checker or urgent help (a search result, a shared link) must see that page at once.
    // The welcome question is only for visitors who start on the home page.
    if (typeof page !== 'undefined' && page !== 'home') return;
    // Don't show if returning user who completed it
    if (state.wizardComplete) return;
    // Don't show if they already have data (stage was explicitly set, have meds/diary/plan)
    const hasData = state.meds.length || state.appointments.length ||
                    state.cycles.length || state.questions.length ||
                    state.books.length;
    if (hasData) { state.wizardComplete = true; return; }
    // Show after a small delay so app feels loaded
    setTimeout(showWizard, 600);
  }

  // ── Wizard event listeners ───────────────────────────────────────
  document.addEventListener('click', function(e) {
    if (e.target.closest('#wiz-emergency')) { state.wizardComplete = true; hideWizard(); return; }
    // Stage selection buttons
    const stageBtn = e.target.closest('[data-wiz-stage]');
    if (stageBtn) { selectWizStage(stageBtn.dataset.wizStage); completeWizard(stageBtn.dataset.wizStage); return; }

    // Language switcher inside wizard
    const langBtn = e.target.closest('[data-wiz-lang]');
    if (langBtn) { updateWizLang(langBtn.dataset.wizLang); return; }

    // Start button
    if (e.target.closest('#wiz-start-btn') && wizSelected) {
      completeWizard(wizSelected); return;
    }

    // Skip button
    if (e.target.closest('#wiz-skip')) { skipWizard(); return; }

    // Click outside wizard to dismiss
    const overlay = document.getElementById('wf-wizard-overlay');
    if (overlay && !overlay.hidden && e.target === overlay) { skipWizard(); return; }

    // Life-stage bar chip click
    const lsChip = e.target.closest('[data-ls]');
    if (lsChip) {
      const stages = lsChip.dataset.stages ? lsChip.dataset.stages.split(',') : [lsChip.dataset.ls];
      state.stage = stages[0];
      save();
      render();
      return;
    }
  });

  // Escape key closes wizard
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      const overlay = document.getElementById('wf-wizard-overlay');
      if (overlay && !overlay.hidden) { skipWizard(); }
    }
  });

  // Add fadeOut keyframe to document
  const fadeOutStyle = document.createElement('style');
  fadeOutStyle.textContent = '@keyframes fadeOut{from{opacity:1}to{opacity:0}}';
  document.head.appendChild(fadeOutStyle);

  // Run after a brief delay to let restoreState settle
  setTimeout(maybeShowWizard, 100);

})();
// ── End Phase 1a ─────────────────────────────────────────────────────
