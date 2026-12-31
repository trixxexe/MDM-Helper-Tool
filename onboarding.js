/* Copyright (c) 2026 Jyotirmoy Ghosh (@trixxexe). All Rights Reserved. */
/* MDM Helper Tool — Interactive Onboarding Setup & Tutorial Slides */
(function () {
  'use strict';

  const KEY_ONBOARD_DONE = 'mdm_onboarding_done';
  const TOTAL_SLIDES = 5;
  let currentSlide = 0;
  let navDirection = 'next';
  let touchStartX = 0;

  function injectTutorialButtons() {
    // 1. Mobile Header Pill (next to #mobDarkBtn)
    const mobDarkBtn = document.getElementById('mobDarkBtn');
    if (mobDarkBtn && !document.getElementById('mobTutorialBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'mobTutorialBtn';
      btn.className = 'dark-pill-btn';
      btn.textContent = '📖 Tutorial';
      btn.onclick = () => openOnboarding(0);
      mobDarkBtn.parentNode.insertBefore(btn, mobDarkBtn.nextSibling);
    }

    // 2. PC Header Button (inside .pc-actions next to #pcDarkBtn)
    const pcActions = document.querySelector('.pc-actions');
    const pcDarkBtn = document.getElementById('pcDarkBtn');
    if (pcActions && !document.getElementById('pcTutorialBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pcTutorialBtn';
      btn.className = 'pc-btn';
      btn.title = 'Open Interactive Setup & Tutorial';
      btn.textContent = '📖 Tutorial';
      btn.onclick = () => openOnboarding(0);
      if (pcDarkBtn) pcActions.insertBefore(btn, pcDarkBtn);
      else pcActions.appendChild(btn);
    }
  }

  function buildOverlay() {
    if (document.getElementById('mdmOnboardOverlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'mdmOnboardOverlay';
    overlay.className = 'ob-overlay';

    overlay.innerHTML = `
      <div class="ob-modal" role="dialog" aria-modal="true" aria-label="MDM Helper Setup and Tutorial">
        <div class="ob-top">
          <div class="ob-brand">
            <div class="ob-badge-icon">🍱</div>
            <div>
              <div class="ob-step-label" id="obStepLabel">Step 1 of 5</div>
              <div class="ob-top-title">MDM Helper Quick Guide</div>
            </div>
          </div>
          <button type="button" class="ob-skip-btn" id="obSkipBtn">Skip ✕</button>
        </div>
        <div class="ob-progress-track">
          <div class="ob-progress-fill" id="obProgressFill"></div>
        </div>

        <div class="ob-body" id="obBody">
          <!-- SLIDE 1: WELCOME -->
          <div class="ob-slide" data-slide="0">
            <div class="ob-hero">
              <div class="ob-hero-emoji">🇮🇳</div>
              <h2>Welcome to MDM Helper Tool</h2>
              <p>Complete West Bengal PM POSHAN monthly paperwork (Form C, Form M &amp; School Data) in minutes — built for phones &amp; PCs.</p>
            </div>
            <div class="ob-feat-grid">
              <div class="ob-feat-card">
                <div class="ob-feat-title">🖨️ Strict 1-Page A4 Print</div>
                <div class="ob-feat-desc">Matches exact WB Govt form box sizes &amp; 210mm × 297mm print borders with zero overflow.</div>
              </div>
              <div class="ob-feat-card">
                <div class="ob-feat-title">🧮 Auto Rice &amp; Cost Math</div>
                <div class="ob-feat-desc">Daily &amp; monthly totals, per-class rates, and Form M closing balances calculate automatically.</div>
              </div>
              <div class="ob-feat-card">
                <div class="ob-feat-title">📲 Works Offline (PWA)</div>
                <div class="ob-feat-desc">Install on your phone or PC and use anywhere in school even with zero internet.</div>
              </div>
              <div class="ob-feat-card">
                <div class="ob-feat-title">🔒 100% Private Storage</div>
                <div class="ob-feat-desc">Your school data &amp; numbers stay strictly inside your own device's browser.</div>
              </div>
            </div>
          </div>

          <!-- SLIDE 2: QUICK SCHOOL & MONTH SETUP -->
          <div class="ob-slide" data-slide="1">
            <div class="ob-hero" style="margin-bottom:12px;">
              <div class="ob-hero-emoji">🏫</div>
              <h2>Step 1: Quick School Setup</h2>
              <p>Fill once below (optional — you can also edit anytime in Common Data). We'll auto-fill Form C, Form M &amp; School Data.</p>
            </div>
            <div class="ob-form-grid">
              <div class="ob-row-month">
                <div>
                  <div class="ob-field-lbl">Month</div>
                  <input id="ob_month" class="ob-input" placeholder="DECEMBER" style="text-transform:uppercase;">
                </div>
                <div>
                  <div class="ob-field-lbl">Year</div>
                  <input id="ob_year" class="ob-input" placeholder="2026">
                </div>
              </div>
              <div>
                <div class="ob-field-lbl">School Name</div>
                <input id="ob_school" class="ob-input" placeholder="E.g. LABPUR PRIMARY SCHOOL" style="text-transform:uppercase;">
              </div>
              <div class="ob-row-2">
                <div>
                  <div class="ob-field-lbl">District</div>
                  <input id="ob_dist" class="ob-input" placeholder="BIRBHUM" style="text-transform:uppercase;">
                </div>
                <div>
                  <div class="ob-field-lbl">Sub-Division</div>
                  <input id="ob_subdiv" class="ob-input" placeholder="BOLPUR" style="text-transform:uppercase;">
                </div>
              </div>
              <div class="ob-row-2">
                <div>
                  <div class="ob-field-lbl">Block / Municipality</div>
                  <input id="ob_block" class="ob-input" placeholder="LABPUR" style="text-transform:uppercase;">
                </div>
                <div>
                  <div class="ob-field-lbl">GP / Ward</div>
                  <input id="ob_gp" class="ob-input" placeholder="GRAM PANCHAYAT" style="text-transform:uppercase;">
                </div>
              </div>
              <div>
                <div class="ob-field-lbl">DISE Code (11 Digits)</div>
                <input id="ob_dise" class="ob-input" placeholder="11 Digits DISE Code" maxlength="11">
              </div>
            </div>
          </div>

          <!-- SLIDE 3: SCHOOL MODE & SCREEN SETUP -->
          <div class="ob-slide" data-slide="2">
            <div class="ob-hero">
              <div class="ob-hero-emoji">⚙️</div>
              <h2>Step 2: Choose Your Mode</h2>
              <p>Pick your school type and display comfort. Changes apply live right away.</p>
            </div>
            <div class="ob-mode-list">
              <div class="ob-mode-card" id="ob5ppCard">
                <div>
                  <div style="font-weight:800; font-size:14px;">🏫 5+PP Primary Mode (Class V)</div>
                  <div style="font-size:12px; opacity:0.78; margin-top:2px;">Turn ON if your primary school has <b>Class V</b> alongside Bal Vatika &amp; Classes I–IV.</div>
                </div>
                <label class="switch-5pp" title="Toggle 5+PP Mode">
                  <input type="checkbox" id="ob5ppToggle">
                  <span class="slider-5pp"></span>
                </label>
              </div>
              <div class="ob-mode-card" id="obCurvedCard">
                <div>
                  <div style="font-weight:800; font-size:14px;">📱 Curved Screen Safe Mode</div>
                  <div style="font-size:12px; opacity:0.78; margin-top:2px;">Turn ON if your phone has curved/rounded edges so table borders never get clipped.</div>
                </div>
                <label class="switch-5pp" title="Toggle Curved Screen Mode">
                  <input type="checkbox" id="obCurvedToggle">
                  <span class="slider-5pp slider-curved"></span>
                </label>
              </div>
              <div class="ob-mode-card">
                <div>
                  <div style="font-weight:800; font-size:14px;">🌙 Dark Mode</div>
                  <div style="font-size:12px; opacity:0.78; margin-top:2px;">Switch dashboard theme anytime from the top bar. Printed A4 forms always stay pure white!</div>
                </div>
                <label class="switch-5pp" title="Toggle Dark Mode">
                  <input type="checkbox" id="obDarkToggle">
                  <span class="slider-5pp"></span>
                </label>
              </div>
            </div>
          </div>

          <!-- SLIDE 4: FAST FORM C ENTRY -->
          <div class="ob-slide" data-slide="3">
            <div class="ob-hero">
              <div class="ob-hero-emoji">🗣️</div>
              <h2>Step 3: Fill Form C in 60 Seconds</h2>
              <p>Inside Form C, skip typing 300+ tiny boxes using these built-in helpers:</p>
            </div>
            <div class="ob-list">
              <div class="ob-list-item">
                <div class="ob-list-ico">📅</div>
                <div>
                  <div style="font-weight:800; font-size:13px;">Auto-Fill Dates (Skips Sundays)</div>
                  <div style="font-size:12px; opacity:0.8; margin-top:2px;">Tap <b>📅 Fill Dates</b> in PC Mode to populate all school working days of the month automatically.</div>
                </div>
              </div>
              <div class="ob-list-item">
                <div class="ob-list-ico">🗣️</div>
                <div>
                  <div style="font-weight:800; font-size:13px;">Guided Voice + Keypad (100% Free &amp; Offline)</div>
                  <div style="font-size:12px; opacity:0.8; margin-top:2px;">Tap <b>🗣️ Voice</b> to speak one number at a time or pairs like <b>"22 20"</b> (CP &amp; MT), or use <b>"Same"</b> / <b>"Holiday"</b>. Catches 15 vs 50 mistakes automatically!</div>
                </div>
              </div>
              <div class="ob-list-item">
                <div class="ob-list-ico">📸</div>
                <div>
                  <div style="font-weight:800; font-size:13px;">Scan Paper Register Photo (AI Vision)</div>
                  <div style="font-size:12px; opacity:0.8; margin-top:2px;">Tap <b>📸 Scan</b> to snap your register (Bengali or English digits), review amber cells, and fill Form C with 1-click Undo.</div>
                </div>
              </div>
            </div>
          </div>

          <!-- SLIDE 5: SYNC, PRINT & BACKUP -->
          <div class="ob-slide" data-slide="4">
            <div class="ob-hero">
              <div class="ob-hero-emoji">🚀</div>
              <h2>Step 4: Sync, Print A4 &amp; Backup</h2>
              <p>Once Form C is filled, finish your entire month in 3 clicks:</p>
            </div>
            <div class="ob-list">
              <div class="ob-list-item">
                <div class="ob-list-ico">🔄</div>
                <div>
                  <div style="font-weight:800; font-size:13px;">1-Click Sync Form C → All Forms</div>
                  <div style="font-size:12px; opacity:0.8; margin-top:2px;">Transfers Cooking Days, Meal Takers, Rice &amp; Cooking Cost directly into <b>Form M</b> and <b>School Monthly Data</b>.</div>
                </div>
              </div>
              <div class="ob-list-item">
                <div class="ob-list-ico">🖨️</div>
                <div>
                  <div style="font-weight:800; font-size:13px;">Strict 1-Page A4 Printing</div>
                  <div style="font-size:12px; opacity:0.8; margin-top:2px;">Use <b>Paper: A4</b>, <b>Margins: None/Default</b>, <b>Scale: 100%</b>, and enable <b>Background Graphics</b> for official watermarks &amp; borders.</div>
                </div>
              </div>
              <div class="ob-list-item">
                <div class="ob-list-ico">💾</div>
                <div>
                  <div style="font-weight:800; font-size:13px;">Backup JSON Anytime</div>
                  <div style="font-size:12px; opacity:0.8; margin-top:2px;">Export a backup file before clearing browser cache or switching to a new phone.</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="ob-foot">
          <div class="ob-dots" id="obDots"></div>
          <div class="ob-nav-btns">
            <button type="button" class="ob-btn ob-btn-back" id="obPrevBtn">← Back</button>
            <button type="button" class="ob-btn ob-btn-next" id="obNextBtn">Next →</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    wireOnboardingEvents();
  }

  function loadQuickSetupIntoSlide() {
    let cfg = {};
    try { cfg = JSON.parse(localStorage.getItem('mdm_global_config')) || {}; } catch (_) {}
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = v || '';
    };
    setVal('ob_month', cfg.month);
    setVal('ob_year', cfg.year);
    setVal('ob_school', cfg.school);
    setVal('ob_dist', cfg.dist);
    setVal('ob_subdiv', cfg.subdiv);
    setVal('ob_block', cfg.block);
    setVal('ob_gp', cfg.gp);
    setVal('ob_dise', cfg.dise);
  }

  function saveQuickSetupFromSlide() {
    const getVal = (id, upper) => {
      const el = document.getElementById(id);
      const v = el ? el.value.trim() : '';
      return upper ? v.toUpperCase() : v;
    };
    const cfg = {
      month: getVal('ob_month', true),
      year: getVal('ob_year', false),
      school: getVal('ob_school', true),
      dist: getVal('ob_dist', true),
      subdiv: getVal('ob_subdiv', true),
      block: getVal('ob_block', true),
      gp: getVal('ob_gp', true),
      dise: getVal('ob_dise', false)
    };
    const hasAny = Object.values(cfg).some((v) => v !== '');
    if (!hasAny) return;
    if (typeof commitGlobalConfig === 'function') {
      commitGlobalConfig(cfg);
    } else {
      localStorage.setItem('mdm_global_config', JSON.stringify(cfg));
    }
  }

  function syncModeTogglesInSlide() {
    const is5pp = typeof is5ppMode === 'function' ? is5ppMode() : localStorage.getItem('mdm_5pp_mode') === '1';
    const isCurved = typeof isCurvedMode === 'function' ? isCurvedMode() : localStorage.getItem('mdm_curved_mode') === '1';
    const isDark = typeof isDarkMode === 'function' ? isDarkMode() : localStorage.getItem('mdm_dark_mode') === '1';

    const t5 = document.getElementById('ob5ppToggle');
    const tc = document.getElementById('obCurvedToggle');
    const td = document.getElementById('obDarkToggle');
    if (t5) t5.checked = is5pp;
    if (tc) tc.checked = isCurved;
    if (td) td.checked = isDark;

    const c5 = document.getElementById('ob5ppCard');
    const cc = document.getElementById('obCurvedCard');
    if (c5) c5.classList.toggle('active', is5pp);
    if (cc) cc.classList.toggle('active-blue', isCurved);
  }

  function renderSlide() {
    document.getElementById('obStepLabel').textContent = `Step ${currentSlide + 1} of ${TOTAL_SLIDES}`;
    document.getElementById('obProgressFill').style.width = `${((currentSlide + 1) / TOTAL_SLIDES) * 100}%`;

    document.querySelectorAll('#obBody .ob-slide').forEach((sl, idx) => {
      sl.classList.remove('active', 'anim-next', 'anim-prev');
      if (idx === currentSlide) {
        sl.classList.add('active', navDirection === 'prev' ? 'anim-prev' : 'anim-next');
      }
    });

    const dotsWrap = document.getElementById('obDots');
    dotsWrap.innerHTML = '';
    for (let i = 0; i < TOTAL_SLIDES; i++) {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'ob-dot' + (i === currentSlide ? ' active' : '');
      d.setAttribute('aria-label', `Go to slide ${i + 1}`);
      d.onclick = () => {
        if (currentSlide === 1 && i !== 1) saveQuickSetupFromSlide();
        navDirection = i >= currentSlide ? 'next' : 'prev';
        currentSlide = i;
        renderSlide();
      };
      dotsWrap.appendChild(d);
    }

    const prevBtn = document.getElementById('obPrevBtn');
    const nextBtn = document.getElementById('obNextBtn');
    prevBtn.style.visibility = currentSlide === 0 ? 'hidden' : 'visible';

    if (currentSlide === TOTAL_SLIDES - 1) {
      nextBtn.textContent = '🚀 Start Using MDM Helper';
      nextBtn.className = 'ob-btn ob-btn-finish';
    } else {
      nextBtn.textContent = currentSlide === 1 ? 'Save & Next →' : 'Next →';
      nextBtn.className = 'ob-btn ob-btn-next';
    }

    if (currentSlide === 1) loadQuickSetupIntoSlide();
    if (currentSlide === 2) syncModeTogglesInSlide();
  }

  function openOnboarding(startIdx) {
    buildOverlay();
    currentSlide = typeof startIdx === 'number' ? startIdx : 0;
    navDirection = 'next';
    renderSlide();
    document.getElementById('mdmOnboardOverlay').classList.add('open');
  }

  function closeOnboarding(markDone) {
    if (currentSlide === 1) saveQuickSetupFromSlide();
    if (markDone) localStorage.setItem(KEY_ONBOARD_DONE, '1');
    const overlay = document.getElementById('mdmOnboardOverlay');
    if (overlay) overlay.classList.remove('open');
  }

  function wireOnboardingEvents() {
    document.getElementById('obSkipBtn').onclick = () => closeOnboarding(true);
    document.getElementById('obPrevBtn').onclick = () => {
      if (currentSlide > 0) {
        if (currentSlide === 1) saveQuickSetupFromSlide();
        navDirection = 'prev';
        currentSlide--;
        renderSlide();
      }
    };
    document.getElementById('obNextBtn').onclick = () => {
      if (currentSlide === 1) saveQuickSetupFromSlide();
      if (currentSlide < TOTAL_SLIDES - 1) {
        navDirection = 'next';
        currentSlide++;
        renderSlide();
      } else {
        closeOnboarding(true);
      }
    };

    document.getElementById('ob5ppToggle').onchange = (e) => {
      if (typeof toggle5ppMode === 'function') toggle5ppMode(e.target.checked);
      syncModeTogglesInSlide();
    };
    document.getElementById('obCurvedToggle').onchange = (e) => {
      if (typeof toggleCurvedMode === 'function') toggleCurvedMode(e.target.checked);
      syncModeTogglesInSlide();
    };
    document.getElementById('obDarkToggle').onchange = (e) => {
      if (typeof toggleDarkMode === 'function') {
        localStorage.setItem('mdm_dark_mode', e.target.checked ? '1' : '0');
        applyDarkMode(e.target.checked);
      }
    };

    const body = document.getElementById('obBody');
    body.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    body.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 55) {
        if (dx < 0 && currentSlide < TOTAL_SLIDES - 1) {
          document.getElementById('obNextBtn').click();
        } else if (dx > 0 && currentSlide > 0) {
          document.getElementById('obPrevBtn').click();
        }
      }
    }, { passive: true });

    document.getElementById('mdmOnboardOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'mdmOnboardOverlay') closeOnboarding(true);
    });

    document.addEventListener('keydown', (e) => {
      const overlay = document.getElementById('mdmOnboardOverlay');
      if (!overlay || !overlay.classList.contains('open')) return;
      if (e.key === 'Escape') closeOnboarding(true);
      else if (e.key === 'ArrowRight' && document.activeElement.tagName !== 'INPUT') {
        document.getElementById('obNextBtn').click();
      } else if (e.key === 'ArrowLeft' && document.activeElement.tagName !== 'INPUT') {
        document.getElementById('obPrevBtn').click();
      }
    });
  }

  function init() {
    injectTutorialButtons();
    if (localStorage.getItem(KEY_ONBOARD_DONE) !== '1') {
      setTimeout(() => openOnboarding(0), 350);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.openMdmTutorial = () => openOnboarding(0);
})();
