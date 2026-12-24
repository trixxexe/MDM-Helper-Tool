/* Copyright (c) 2026 Jyotirmoy Ghosh (@trixxexe). All Rights Reserved. */
/* MDM Helper Tool — Guided Voice + Scan Paper Register (Form C & 5PP Form C) */
(function () {
  'use strict';

  const KEY_GEMINI = 'mdm_gemini_api_key';
  const KEY_PROXY = 'mdm_scan_proxy_url';
  const KEY_MT_EQ_CP = 'mdm_voice_mt_eq_cp';
  const DEFAULT_PROXY_URL = ''; // Paste your deployed Cloudflare Worker URL (see worker/DEPLOY.md) for zero-setup scanning
  const MAX_ROWS = typeof rowCount !== 'undefined' ? rowCount : 26;

  function getScanEndpoint() {
    const customProxy = (localStorage.getItem(KEY_PROXY) || '').trim();
    if (customProxy) return { proxyUrl: customProxy, apiKey: '', source: 'custom-proxy' };
    const builtinProxy = (DEFAULT_PROXY_URL || '').trim();
    if (builtinProxy) return { proxyUrl: builtinProxy, apiKey: '', source: 'builtin-proxy' };
    const apiKey = (localStorage.getItem(KEY_GEMINI) || '').trim();
    if (apiKey) return { proxyUrl: '', apiKey, source: 'api-key' };
    return { proxyUrl: '', apiKey: '', source: 'none' };
  }

  const CLASS_META_5 = [
    { label: 'Bal Vatika', short: 'BV', enrPrefix: 'enbv' },
    { label: 'Class I / V', short: 'I/V', enrPrefix: 'eniv' },
    { label: 'Class II / VI', short: 'II/VI', enrPrefix: 'eniivi' },
    { label: 'Class III / VII', short: 'III/VII', enrPrefix: 'eniiivii' },
    { label: 'Class IV / VIII', short: 'IV/VIII', enrPrefix: 'enivviii' }
  ];
  const CLASS_META_6 = [
    { label: 'Bal Vatika', short: 'BV', enrPrefix: 'enbv' },
    { label: 'Class I', short: 'I', enrPrefix: 'eniv' },
    { label: 'Class II', short: 'II', enrPrefix: 'eniivi' },
    { label: 'Class III', short: 'III', enrPrefix: 'eniiivii' },
    { label: 'Class IV', short: 'IV', enrPrefix: 'enivviii' },
    { label: 'Class V', short: 'V', enrPrefix: 'env' }
  ];

  function getClassCount() {
    if (typeof classCount !== 'undefined') return classCount;
    return document.getElementById('r1_g5_cp') ? 6 : 5;
  }
  function getClassMeta() {
    return getClassCount() === 6 ? CLASS_META_6 : CLASS_META_5;
  }

  function getEnrolled(colIdx) {
    const meta = getClassMeta()[colIdx];
    if (!meta) return null;
    let digits = '';
    for (let i = 1; i <= 4; i++) {
      const el = document.getElementById(`${meta.enrPrefix}_${i}`);
      if (el && el.value.trim() !== '') digits += el.value.trim();
    }
    const n = parseInt(digits, 10);
    return !isNaN(n) && n > 0 ? n : null;
  }

  function normalizeDigits(str) {
    const bn = '০১২৩৪৫৬৭৮৯';
    const hi = '०१२३४५६७८९';
    return String(str || '').replace(/[০-৯०-९]/g, (ch) => {
      const bi = bn.indexOf(ch);
      if (bi !== -1) return String(bi);
      const di = hi.indexOf(ch);
      if (di !== -1) return String(di);
      return ch;
    });
  }

  // Phonetic + number-word parser tuned for single-number attendance entry
  const WORD_NUM = {
    zero: 0, oh: 0, nil: 0, none: 0, nought: 0, blank: 0,
    one: 1, won: 1, wan: 1, first: 1,
    two: 2, to: 2, too: 2, second: 2,
    three: 3, tree: 3, free: 3, sri: 3, third: 3,
    four: 4, for: 4, fore: 4, phore: 4, fourth: 4,
    five: 5, fife: 5, fifth: 5,
    six: 6, sixth: 6, sex: 6,
    seven: 7, seventh: 7,
    eight: 8, ate: 8, eighth: 8,
    nine: 9, ninth: 9, niner: 9,
    ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
    fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19
  };
  const TENS_WORD = {
    twenty: 20, thirty: 30, forty: 40, fourty: 40,
    fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90
  };
  const TEEN_TY_PAIR = {
    13: 30, 30: 13, 14: 40, 40: 14, 15: 50, 50: 15,
    16: 60, 60: 16, 17: 70, 70: 17, 18: 80, 80: 18, 19: 90, 90: 19
  };

  function normalizeWordNumbers(text) {
    let s = String(text || '').replace(/-/g, ' ');
    // Compound tens + units: "twenty four" -> "24"
    s = s.replace(
      /\b(twenty|thirty|forty|fourty|fifty|sixty|seventy|eighty|ninety)\s+(one|won|wan|two|to|too|three|tree|free|sri|four|for|fore|phore|five|fife|six|seven|eight|ate|nine)\b/gi,
      (_, ten, unit) => String(TENS_WORD[ten.toLowerCase()] + WORD_NUM[unit.toLowerCase()])
    );
    s = s.replace(
      /\b(twenty|thirty|forty|fourty|fifty|sixty|seventy|eighty|ninety)\b/gi,
      (m) => String(TENS_WORD[m.toLowerCase()])
    );
    s = s.replace(
      /\b(zero|oh|nil|none|nought|blank|one|won|wan|two|to|too|three|tree|free|sri|four|for|fore|phore|five|fife|six|seven|eight|ate|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/gi,
      (m) => String(WORD_NUM[m.toLowerCase()])
    );
    return s;
  }

  function parseSpokenInput(raw) {
    const cleaned = normalizeDigits(raw).toLowerCase().trim();
    if (!cleaned) return { kind: 'empty' };

    if (/\b(stop|done|finish|finished|close|exit)\b/.test(cleaned)) return { kind: 'cmd', cmd: 'stop' };
    if (/\b(back|previous|prev|undo)\b/.test(cleaned)) return { kind: 'cmd', cmd: 'back' };
    if (/\b(holiday|closed|chuti|chhuti)\b/.test(cleaned)) return { kind: 'cmd', cmd: 'holiday' };
    if (/\b(skip|next|pass)\b/.test(cleaned)) return { kind: 'cmd', cmd: 'skip' };
    if (/\b(same|repeat|ditto|yesterday)\b/.test(cleaned)) return { kind: 'cmd', cmd: 'same' };

    const withDigits = normalizeWordNumbers(cleaned);

    // Pair of numbers in one breath: "22 20", "22/20", "22 slash 20", "22 and 20", "twenty two and twenty"
    const pairMatch = withDigits.match(/\b(\d{1,3})\s*(?:\/|slash|and|,|\s+)\s*(\d{1,3})\b/i);
    if (pairMatch) {
      return {
        kind: 'pair',
        cp: parseInt(pairMatch[1], 10),
        mt: parseInt(pairMatch[2], 10),
        text: raw
      };
    }

    const directNum = withDigits.match(/\b(\d{1,3})\b/);
    if (directNum) {
      return { kind: 'number', value: parseInt(directNum[1], 10), text: raw };
    }

    return { kind: 'unknown', text: raw };
  }

  // Soft audio cues via Web Audio API (no external audio files)
  let audioCtx = null;
  function getAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function playCue(type) {
    if (!voiceState.soundOn) return;
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      if (type === 'tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1240, now + 0.05);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.075);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.linearRampToValueAtTime(210, now + 0.13);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      }
    } catch (_) {}
  }

  // Snapshot / Undo support
  let lastSnapshot = null;
  function takeSnapshot(label) {
    const vals = {};
    document.querySelectorAll('#mainTable input, #c_month, #c_year').forEach((el) => {
      if (el.id) vals[el.id] = el.value;
    });
    lastSnapshot = { label: label || 'Fill', vals };
  }
  function restoreSnapshot() {
    if (!lastSnapshot) return;
    const { vals } = lastSnapshot;
    Object.keys(vals).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = vals[id];
    });
    clearAllHighlights();
    if (typeof recalculateAll === 'function') recalculateAll();
    else if (typeof saveData === 'function') saveData();
    lastSnapshot = null;
    showToast('↩️ Restored previous Form C values');
  }

  function clearAllHighlights() {
    document.querySelectorAll('input.ma-active-cell, input.ma-amber-cell').forEach((el) => {
      el.classList.remove('ma-active-cell', 'ma-amber-cell');
    });
  }

  let toastTimer = null;
  function showToast(msg, withUndo) {
    const t = document.getElementById('maToast');
    if (!t) return;
    t.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = msg;
    t.appendChild(span);
    if (withUndo && lastSnapshot) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ma-toast-undo';
      btn.textContent = '↩️ Undo';
      btn.onclick = restoreSnapshot;
      t.appendChild(btn);
    }
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), withUndo ? 7000 : 3400);
  }

  function getCellInput(row, col, type) {
    return document.getElementById(`r${row}_g${col}_${type}`);
  }

  function getDayLabel(row) {
    const disp = (document.getElementById(`date_disp_${row}`) || {}).value || '';
    let suffix = '';
    const raw = (document.getElementById(`date_raw_${row}`) || {}).value || '';
    if (raw) {
      const d = new Date(raw + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        suffix = ' · ' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
      }
    }
    return disp ? `Day ${String(row).padStart(2, '0')} (${disp}${suffix})` : `Day ${String(row).padStart(2, '0')}`;
  }

  function getSameValueInfo(row, col, type) {
    if (type === 'mt') {
      const cpEl = getCellInput(row, col, 'cp');
      const cpVal = cpEl ? cpEl.value.trim() : '';
      if (cpVal !== '') return { val: cpVal, label: `= Same CP (${cpVal})` };
    }
    for (let r = row - 1; r >= 1; r--) {
      const el = getCellInput(r, col, type);
      if (el && el.value.trim() !== '') return { val: el.value.trim(), label: `= Same (${el.value.trim()})` };
    }
    return { val: '', label: '= Same' };
  }

  function commitCellValue(row, col, type, valStr, syncMt) {
    const el = getCellInput(row, col, type);
    if (!el) return;
    el.value = valStr;
    el.classList.remove('ma-amber-cell');
    if (syncMt && type === 'cp') {
      const mtEl = getCellInput(row, col, 'mt');
      if (mtEl) {
        mtEl.value = valStr;
        mtEl.classList.remove('ma-amber-cell');
      }
    }
    if (typeof calc === 'function') calc(row, true);
  }

  // Track last focused attendance cell for smart Voice start position
  let lastFocusedCell = { row: 1, col: 0, type: 'cp' };
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (t && t.classList && t.classList.contains('val-in') && t.dataset.row) {
      lastFocusedCell = {
        row: parseInt(t.dataset.row, 10) || 1,
        col: parseInt(t.dataset.col, 10) || 0,
        type: t.dataset.type === 'mt' ? 'mt' : 'cp'
      };
    }
  });

  // =========================================================================
  // PLAN 1: GUIDED "ONE NUMBER AT A TIME" VOICE + KEYPAD
  // =========================================================================
  const voiceState = {
    open: false,
    direction: 'row', // 'row' | 'col'
    mtEqualsCp: localStorage.getItem(KEY_MT_EQ_CP) === '1',
    soundOn: true,
    lang: 'en-IN',
    queue: [],
    idx: 0,
    amberMode: false,
    listening: false,
    recognition: null,
    pendingGuardrail: null,
    keypadBuf: ''
  };

  function buildStandardQueue(startRow, startCol, startType) {
    const cc = getClassCount();
    const q = [];
    const types = voiceState.mtEqualsCp ? ['cp'] : ['cp', 'mt'];
    if (voiceState.direction === 'row') {
      for (let r = 1; r <= MAX_ROWS; r++) {
        for (let c = 0; c < cc; c++) {
          for (const tp of types) q.push({ row: r, col: c, type: tp });
        }
      }
    } else {
      for (let c = 0; c < cc; c++) {
        for (let r = 1; r <= MAX_ROWS; r++) {
          for (const tp of types) q.push({ row: r, col: c, type: tp });
        }
      }
    }
    const found = q.findIndex((it) => it.row === startRow && it.col === startCol && it.type === startType);
    return { queue: q, startIndex: found >= 0 ? found : 0 };
  }

  function openGuidedVoice(opts) {
    const o = opts || {};
    takeSnapshot('Guided Voice');
    voiceState.open = true;
    voiceState.amberMode = Array.isArray(o.amberQueue) && o.amberQueue.length > 0;
    voiceState.pendingGuardrail = null;
    voiceState.keypadBuf = '';

    if (voiceState.amberMode) {
      voiceState.queue = o.amberQueue.slice();
      voiceState.idx = 0;
    } else {
      const sRow = o.row || lastFocusedCell.row || 1;
      const sCol = o.col !== undefined ? o.col : (lastFocusedCell.col || 0);
      const sType = voiceState.mtEqualsCp ? 'cp' : (o.type || lastFocusedCell.type || 'cp');
      const built = buildStandardQueue(sRow, sCol, sType);
      voiceState.queue = built.queue;
      voiceState.idx = built.startIndex;
    }

    document.getElementById('maVoiceOverlay').classList.add('open');
    renderVoiceCard();
    startSpeechLoop();
  }

  function rebuildVoiceDirectionKeepPos() {
    if (voiceState.amberMode) return;
    const cur = voiceState.queue[voiceState.idx] || { row: 1, col: 0, type: 'cp' };
    const sType = voiceState.mtEqualsCp ? 'cp' : cur.type;
    const built = buildStandardQueue(cur.row, cur.col, sType);
    voiceState.queue = built.queue;
    voiceState.idx = built.startIndex;
    renderVoiceCard();
  }

  function closeGuidedVoice(saveNotice) {
    voiceState.open = false;
    stopSpeechLoop();
    document.getElementById('maVoiceOverlay').classList.remove('open');
    clearAllHighlights();
    if (typeof updateGrandTotals === 'function') updateGrandTotals();
    if (typeof saveData === 'function') saveData();
    if (saveNotice) showToast('✅ Voice entry saved!', true);
  }

  function renderVoiceCard() {
    const cur = voiceState.queue[voiceState.idx];
    if (!cur) {
      closeGuidedVoice(true);
      return;
    }
    const meta = getClassMeta()[cur.col] || { label: 'Class' };
    const enr = getEnrolled(cur.col);
    const el = getCellInput(cur.row, cur.col, cur.type);
    const existingVal = el ? el.value.trim() : '';
    const sameInfo = getSameValueInfo(cur.row, cur.col, cur.type);

    clearAllHighlights();
    if (el) {
      el.classList.add('ma-active-cell');
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
    }

    document.getElementById('maVcProgress').textContent =
      (voiceState.amberMode ? 'Amber ' : 'Cell ') + `${voiceState.idx + 1} / ${voiceState.queue.length}`;
    document.getElementById('maVcDay').textContent = getDayLabel(cur.row);
    const enrBadge = document.getElementById('maVcEnr');
    if (enr) {
      enrBadge.textContent = `Enrolled: ${enr}`;
      enrBadge.style.display = 'inline-block';
    } else {
      enrBadge.style.display = 'none';
    }

    const typeLabel = cur.type === 'cp'
      ? (voiceState.mtEqualsCp && !voiceState.amberMode ? 'Present (CP & MT)' : 'Present (CP)')
      : 'Meal Takers (MT)';
    document.getElementById('maVcClass').textContent = `${meta.label} — ${typeLabel}`;

    const stageInput = document.getElementById('maVcInput');
    stageInput.value = voiceState.keypadBuf !== '' ? voiceState.keypadBuf : existingVal;

    const sameBtn = document.getElementById('maVcSameBtn');
    sameBtn.textContent = sameInfo.label;
    sameBtn.disabled = sameInfo.val === '';

    document.getElementById('maDirRowBtn').classList.toggle('active', voiceState.direction === 'row');
    document.getElementById('maDirColBtn').classList.toggle('active', voiceState.direction === 'col');
    document.getElementById('maDirRowBtn').style.display = voiceState.amberMode ? 'none' : '';
    document.getElementById('maDirColBtn').style.display = voiceState.amberMode ? 'none' : '';
    const mtEqBtn = document.getElementById('maMtEqCpBtn');
    mtEqBtn.classList.toggle('active', voiceState.mtEqualsCp);
    mtEqBtn.textContent = voiceState.mtEqualsCp ? 'MT = CP: ON' : 'MT = CP: OFF';
    mtEqBtn.style.display = voiceState.amberMode ? 'none' : '';
    document.getElementById('maSoundBtn').classList.toggle('active', voiceState.soundOn);
    document.getElementById('maSoundBtn').textContent = voiceState.soundOn ? '🔔 Sound ON' : '🔕 Muted';

    const guardEl = document.getElementById('maGuardrail');
    const stageEl = document.getElementById('maValueStage');
    stageEl.classList.toggle('listening', voiceState.listening && !voiceState.pendingGuardrail);
    stageEl.classList.toggle('warning', Boolean(voiceState.pendingGuardrail));

    if (voiceState.pendingGuardrail) {
      const g = voiceState.pendingGuardrail;
      document.getElementById('maGuardMsg').textContent = g.message;
      const fixBtn = document.getElementById('maGuardFixBtn');
      if (g.suggested !== null && g.suggested !== undefined) {
        fixBtn.style.display = 'inline-block';
        fixBtn.textContent = `Did you mean ${g.suggested}?`;
      } else {
        fixBtn.style.display = 'none';
      }
      document.getElementById('maGuardKeepBtn').textContent = `Keep ${g.rawVal}`;
      guardEl.classList.add('show');
    } else if (voiceState.amberMode && cur.reason) {
      document.getElementById('maGuardMsg').textContent = `Amber check: ${cur.reason}`;
      const fixBtn = document.getElementById('maGuardFixBtn');
      if (cur.alts && cur.alts.length > 0) {
        fixBtn.style.display = 'inline-block';
        fixBtn.textContent = `Use ${cur.alts[0]}`;
      } else {
        fixBtn.style.display = 'none';
      }
      document.getElementById('maGuardKeepBtn').textContent = `Keep ${existingVal || '0'}`;
      guardEl.classList.add('show');
    } else {
      guardEl.classList.remove('show');
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micLabel = document.getElementById('maMicLabel');
    micLabel.textContent = !SpeechRec
      ? 'Use Keypad'
      : (voiceState.listening ? 'Listening…' : 'Mic Paused');
  }

  function advanceVoice(step) {
    voiceState.pendingGuardrail = null;
    voiceState.keypadBuf = '';
    const nextIdx = voiceState.idx + (step || 1);
    if (nextIdx >= voiceState.queue.length) {
      closeGuidedVoice(true);
      return;
    }
    voiceState.idx = Math.max(0, nextIdx);
    renderVoiceCard();
  }

  function handleNumericEntry(val, fromGuardrailOverride) {
    const cur = voiceState.queue[voiceState.idx];
    if (!cur) return;
    if (isNaN(val) || val < 0) return;

    if (!fromGuardrailOverride) {
      const enr = getEnrolled(cur.col);
      if (enr && val > enr) {
        const teenAlt = TEEN_TY_PAIR[val];
        const validSwap = teenAlt !== undefined && teenAlt <= enr ? teenAlt : null;
        voiceState.pendingGuardrail = {
          rawVal: val,
          suggested: validSwap,
          message: validSwap !== null
            ? `Heard ${val}, but Enrolled is ${enr}. Common speech mix-up (${val} ↔ ${validSwap}).`
            : `Heard ${val}, which exceeds Enrolled (${enr}) for ${getClassMeta()[cur.col].label}.`
        };
        document.getElementById('maVcInput').value = String(val);
        playCue('boop');
        renderVoiceCard();
        return;
      }
      if (cur.type === 'mt') {
        const cpEl = getCellInput(cur.row, cur.col, 'cp');
        const cpVal = cpEl ? parseFloat(cpEl.value) : NaN;
        if (!isNaN(cpVal) && val > cpVal) {
          voiceState.pendingGuardrail = {
            rawVal: val,
            suggested: cpVal,
            message: `Meal Takers (${val}) cannot exceed Present (${cpVal}).`
          };
          document.getElementById('maVcInput').value = String(val);
          playCue('boop');
          renderVoiceCard();
          return;
        }
      }
    }

    commitCellValue(cur.row, cur.col, cur.type, String(val), voiceState.mtEqualsCp && !voiceState.amberMode);
    playCue('tick');
    advanceVoice(1);
  }

  function processVoiceTranscript(transcript) {
    document.getElementById('maHeardLine').textContent = `Heard: "${transcript}"`;
    const parsed = parseSpokenInput(transcript);

    if (voiceState.pendingGuardrail) {
      const low = transcript.toLowerCase();
      if (/\b(yes|yeah|correct|fix|first)\b/.test(low) && voiceState.pendingGuardrail.suggested !== null) {
        handleNumericEntry(voiceState.pendingGuardrail.suggested, true);
        return;
      }
      if (/\b(keep|no|override|anyway)\b/.test(low)) {
        handleNumericEntry(voiceState.pendingGuardrail.rawVal, true);
        return;
      }
    }

    if (parsed.kind === 'cmd') {
      if (parsed.cmd === 'stop') {
        playCue('tick');
        closeGuidedVoice(true);
      } else if (parsed.cmd === 'back') {
        playCue('tick');
        advanceVoice(-1);
      } else if (parsed.cmd === 'skip') {
        playCue('tick');
        advanceVoice(1);
      } else if (parsed.cmd === 'same') {
        const cur = voiceState.queue[voiceState.idx];
        const info = cur ? getSameValueInfo(cur.row, cur.col, cur.type) : { val: '' };
        if (info.val !== '') {
          handleNumericEntry(parseInt(info.val, 10), true);
        } else {
          playCue('boop');
          document.getElementById('maHeardLine').textContent = 'No value to copy';
        }
      } else if (parsed.cmd === 'holiday') {
        const cur = voiceState.queue[voiceState.idx];
        if (cur && !voiceState.amberMode) {
          // Skip remaining entries of the current row
          let jump = voiceState.idx;
          while (jump < voiceState.queue.length && voiceState.queue[jump].row === cur.row) jump++;
          voiceState.idx = jump;
          playCue('tick');
          if (voiceState.idx >= voiceState.queue.length) closeGuidedVoice(true);
          else renderVoiceCard();
        } else {
          advanceVoice(1);
        }
      }
      return;
    }

    if (parsed.kind === 'pair') {
      const cur = voiceState.queue[voiceState.idx];
      if (cur && cur.type === 'cp' && !voiceState.mtEqualsCp && !voiceState.amberMode) {
        const enr = getEnrolled(cur.col);
        if (enr && parsed.cp > enr) {
          handleNumericEntry(parsed.cp, false);
          return;
        }
        if (parsed.mt > parsed.cp) {
          commitCellValue(cur.row, cur.col, 'cp', String(parsed.cp), false);
          advanceVoice(1);
          handleNumericEntry(parsed.mt, false);
          return;
        }
        commitCellValue(cur.row, cur.col, 'cp', String(parsed.cp), false);
        commitCellValue(cur.row, cur.col, 'mt', String(parsed.mt), false);
        playCue('tick');
        advanceVoice(2);
        return;
      }
      // Fallback: treat first number as current entry
      handleNumericEntry(parsed.cp, false);
      return;
    }

    if (parsed.kind === 'number') {
      handleNumericEntry(parsed.value, false);
      return;
    }

    playCue('boop');
  }

  function startSpeechLoop() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      voiceState.listening = false;
      renderVoiceCard();
      return;
    }
    stopSpeechLoop();
    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = voiceState.lang;
      rec.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            const text = event.results[i][0].transcript;
            processVoiceTranscript(text);
          }
        }
      };
      rec.onerror = (ev) => {
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          voiceState.listening = false;
          document.getElementById('maHeardLine').textContent = 'Mic permission blocked — use keypad below';
          renderVoiceCard();
        }
      };
      rec.onend = () => {
        if (voiceState.open && voiceState.listening && voiceState.recognition === rec) {
          setTimeout(() => {
            if (voiceState.open && voiceState.listening) startSpeechLoop();
          }, 250);
        }
      };
      voiceState.recognition = rec;
      voiceState.listening = true;
      rec.start();
      renderVoiceCard();
    } catch (_) {
      voiceState.listening = false;
      renderVoiceCard();
    }
  }

  function stopSpeechLoop() {
    voiceState.listening = false;
    if (voiceState.recognition) {
      const r = voiceState.recognition;
      voiceState.recognition = null;
      try { r.onend = null; r.stop(); } catch (_) {}
    }
  }

  // =========================================================================
  // PLAN 2: SCAN PAPER REGISTER PHOTO (GEMINI VISION + AMBER REVIEW)
  // =========================================================================
  const scanState = {
    open: false,
    photos: [], // { name, base64, mimeType, previewUrl }
    extracted: null, // { rows: [ { rowIdx, dateStr, cells: { g: { cp: CellObj, mt: CellObj } } } ] }
    selectedCell: null, // { rPos, g, type }
    busy: false
  };

  function prepareImageFile(file, enhanceContrast) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const maxSide = 1600;
          let w = img.width;
          let h = img.height;
          if (Math.max(w, h) > maxSide) {
            const scale = maxSide / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (enhanceContrast) {
            ctx.filter = 'contrast(1.18) brightness(1.04)';
          }
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
          const base64 = dataUrl.split(',')[1];
          resolve({ name: file.name || 'register.jpg', base64, mimeType: 'image/jpeg', previewUrl: dataUrl });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function addScanFiles(fileList) {
    const enhance = document.getElementById('maScanContrast').checked;
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    for (const f of files.slice(0, 6 - scanState.photos.length)) {
      const prepped = await prepareImageFile(f, enhance);
      scanState.photos.push(prepped);
    }
    renderScanPhotos();
  }

  function renderScanPhotos() {
    const strip = document.getElementById('maThumbStrip');
    strip.innerHTML = '';
    scanState.photos.forEach((p, idx) => {
      const box = document.createElement('div');
      box.className = 'ma-thumb';
      const img = document.createElement('img');
      img.src = p.previewUrl;
      img.alt = p.name;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'ma-thumb-del';
      del.textContent = '×';
      del.onclick = () => {
        scanState.photos.splice(idx, 1);
        renderScanPhotos();
      };
      box.appendChild(img);
      box.appendChild(del);
      strip.appendChild(box);
    });
    document.getElementById('maRunScanBtn').disabled = scanState.photos.length === 0 || scanState.busy;
  }

  function buildVisionPrompt(layoutMode, singleClassIdx) {
    const meta = getClassMeta();
    const classDesc = meta.map((m, i) => `index ${i}: ${m.label}`).join(', ');
    return `You are reading photo(s) of a West Bengal school Mid-Day Meal (PM POSHAN) attendance register.
Digits may be handwritten in Bengali numerals (০-৯) or English numerals (0-9). Always normalize all numbers to standard Arabic integers (0-9).
Target classes for this form: ${classDesc}.
User layout hint: "${layoutMode}"${layoutMode === 'single_class' ? `, target class index = ${singleClassIdx}` : ''}.

Rules:
1. If the photo is an MDM summary sheet (rows = dates/days 1..31, columns = classes), extract each date row with CP (Children Present) and MT (Meal Takers). IMPORTANT: CP and MT are often DIFFERENT (not every present child eats MDM) — read both columns independently whenever two numbers exist; only copy CP to MT if the register literally has one single number column per class.
2. If the photo is a single-class register (rows = student names, columns = dates of month, bottom row = daily total present), read the daily total row for each date column and place into classIndex ${singleClassIdx}.
3. If any digit is smudged, crossed-out, faint, or ambiguous (e.g. 13 vs 18, 15 vs 50), set confidence to "low" and list realistic alternative integers in "alt": [..]. Otherwise set confidence to "high" and "alt": [].
4. Skip Sundays or blank/holiday dates unless a numeric attendance is written.

Return ONLY valid JSON matching:
{
  "layout": "summary" | "single_class",
  "mtEqualCp": true | false,
  "rows": [
    {
      "day": 1,
      "date": "DD/MM/YYYY" | null,
      "cells": {
        "0": { "cp": { "value": 12, "confidence": "high", "alt": [] }, "mt": { "value": 12, "confidence": "high", "alt": [] } }
      }
    }
  ]
}`;
  }

  function parseCellNode(node) {
    if (node === null || node === undefined) return null;
    if (typeof node === 'number' || typeof node === 'string') {
      const n = parseInt(normalizeDigits(String(node)), 10);
      return isNaN(n) ? null : { value: n, confidence: 'high', alt: [], reason: '' };
    }
    const rawVal = node.value !== undefined ? parseInt(normalizeDigits(String(node.value)), 10) : NaN;
    if (isNaN(rawVal)) return null;
    const alts = Array.isArray(node.alt)
      ? node.alt.map((a) => parseInt(normalizeDigits(String(a)), 10)).filter((n) => !isNaN(n) && n !== rawVal)
      : [];
    return {
      value: rawVal,
      confidence: node.confidence === 'low' ? 'low' : 'high',
      alt: alts,
      reason: node.confidence === 'low' ? 'Unclear handwriting in photo' : ''
    };
  }

  function mapAndAuditExtracted(aiJson) {
    const cc = getClassCount();
    const rawRows = Array.isArray(aiJson.rows) ? aiJson.rows : [];
    const fillMode = document.getElementById('maScanFillMode').value;

    // Build day-of-month -> Form C row map from existing dates in Form C, or generate sequentially skipping Sundays
    const dateRowMap = {};
    let hasExistingDates = false;
    for (let r = 1; r <= MAX_ROWS; r++) {
      const dStr = ((document.getElementById(`date_disp_${r}`) || {}).value || '').trim();
      if (dStr) {
        hasExistingDates = true;
        const dm = dStr.match(/^(\d{1,2})\//);
        if (dm) dateRowMap[parseInt(dm[1], 10)] = r;
      }
    }

    const mappedRows = [];
    rawRows.forEach((rr, idx) => {
      let targetRow = idx + 1;
      const dayNum = rr.day ? parseInt(normalizeDigits(String(rr.day)), 10) : null;
      if (hasExistingDates && dayNum && dateRowMap[dayNum]) {
        targetRow = dateRowMap[dayNum];
      }
      if (targetRow < 1 || targetRow > MAX_ROWS) return;

      const rowObj = {
        rowIdx: targetRow,
        day: dayNum || targetRow,
        dateStr: rr.date ? normalizeDigits(String(rr.date)) : ((document.getElementById(`date_disp_${targetRow}`) || {}).value || `Row ${targetRow}`),
        cells: {}
      };
      const srcCells = rr.cells || {};
      for (let g = 0; g < cc; g++) {
        const entry = srcCells[String(g)];
        if (!entry) continue;
        const cpObj = parseCellNode(entry.cp !== undefined ? entry.cp : entry);
        let mtObj = entry.mt !== undefined ? parseCellNode(entry.mt) : null;
        if (!mtObj && cpObj) mtObj = { value: cpObj.value, confidence: cpObj.confidence, alt: cpObj.alt.slice(), reason: cpObj.reason };

        // Respect Fill blanks only
        if (fillMode === 'blanks') {
          const exCp = getCellInput(targetRow, g, 'cp');
          if (exCp && exCp.value.trim() !== '') continue;
        }
        rowObj.cells[g] = { cp: cpObj, mt: mtObj };
      }
      mappedRows.push(rowObj);
    });

    // Statistical median & sanity checks per class column
    for (let g = 0; g < cc; g++) {
      const enr = getEnrolled(g);
      const cpVals = [];
      mappedRows.forEach((rw) => {
        if (rw.cells[g] && rw.cells[g].cp) cpVals.push(rw.cells[g].cp.value);
      });
      cpVals.sort((a, b) => a - b);
      const median = cpVals.length >= 3 ? cpVals[Math.floor(cpVals.length / 2)] : null;

      mappedRows.forEach((rw) => {
        const cellPair = rw.cells[g];
        if (!cellPair) return;
        const cp = cellPair.cp;
        const mt = cellPair.mt;
        if (cp) {
          const reasons = [];
          if (cp.confidence === 'low') reasons.push('Low OCR confidence');
          if (enr && cp.value > enr) {
            reasons.push(`Exceeds Enrolled (${enr})`);
            const swap = TEEN_TY_PAIR[cp.value];
            if (swap !== undefined && swap <= enr && !cp.alt.includes(swap)) cp.alt.unshift(swap);
          }
          if (median !== null && median >= 4) {
            if (cp.value > median * 2.2) reasons.push(`Spike vs typical (${median})`);
            else if (cp.value > 0 && cp.value < median * 0.25) reasons.push(`Drop vs typical (${median})`);
          }
          if (reasons.length) {
            cp.amber = true;
            cp.reason = reasons.join(' • ');
          }
        }
        if (mt) {
          const mReasons = [];
          if (mt.confidence === 'low') mReasons.push('Low OCR confidence');
          if (cp && mt.value > cp.value) {
            mReasons.push(`MT (${mt.value}) > CP (${cp.value})`);
            if (!mt.alt.includes(cp.value)) mt.alt.unshift(cp.value);
          }
          if (mReasons.length) {
            mt.amber = true;
            mt.reason = mReasons.join(' • ');
          }
        }
      });
    }

    scanState.extracted = { rows: mappedRows };
    scanState.selectedCell = null;
    renderReviewSection();
  }

  async function runPhotoScan() {
    if (!navigator.onLine) {
      showToast('⚠️ Internet required for AI Photo Scan (Guided Voice still works offline!)');
      return;
    }
    const endpoint = getScanEndpoint();
    if (endpoint.source === 'none') {
      document.getElementById('maScanSetupBar').classList.add('open');
      showToast('🔑 Paste your free Gemini API key or Worker Proxy URL in AI Setup');
      return;
    }

    const layoutMode = document.getElementById('maScanLayout').value;
    const singleClassIdx = parseInt(document.getElementById('maScanSingleClass').value, 10) || 0;
    const promptText = buildVisionPrompt(layoutMode, singleClassIdx);

    scanState.busy = true;
    const runBtn = document.getElementById('maRunScanBtn');
    runBtn.disabled = true;
    runBtn.textContent = '⏳ Reading Register…';

    try {
      let jsonText = '';
      if (endpoint.proxyUrl) {
        const resp = await fetch(endpoint.proxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: promptText,
            images: scanState.photos.map((p) => ({ mimeType: p.mimeType, data: p.base64 }))
          })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(data.error || `Proxy error (${resp.status})`);
        jsonText = typeof data.text === 'string' ? data.text : JSON.stringify(data);
      } else {
        const parts = [{ text: promptText }];
        scanState.photos.forEach((p) => {
          parts.push({ inline_data: { mime_type: p.mimeType, data: p.base64 } });
        });
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(endpoint.apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
            })
          }
        );
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error((data.error && data.error.message) || `Gemini error (${resp.status})`);
        }
        jsonText = data.candidates[0].content.parts[0].text;
      }

      const cleanedJson = String(jsonText || '').replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanedJson);
      mapAndAuditExtracted(parsed);
    } catch (err) {
      const msg = String(err && err.message ? err.message : err);
      if (/API_KEY|API key|401|403|quota|429|RESOURCE_EXHAUSTED/i.test(msg)) {
        document.getElementById('maScanSetupBar').classList.add('open');
        alert('⚠️ AI Key / Quota Issue:\n' + msg + '\n\nCheck your free Google key in AI Setup above, or use 🗣️ Guided Voice (always free & unlimited offline!).');
      } else {
        alert('❌ Scan failed: ' + msg);
      }
    } finally {
      scanState.busy = false;
      runBtn.disabled = scanState.photos.length === 0;
      runBtn.textContent = '✨ Extract Attendance';
    }
  }

  function renderReviewSection() {
    const revWrap = document.getElementById('maReviewArea');
    if (!scanState.extracted || !scanState.extracted.rows.length) {
      revWrap.style.display = 'none';
      return;
    }
    revWrap.style.display = 'block';
    const meta = getClassMeta();
    const table = document.getElementById('maReviewTable');
    let highCount = 0;
    let amberCount = 0;

    let thead = '<thead><tr><th>Row</th><th>Date</th>';
    meta.forEach((m) => { thead += `<th>${m.short} CP</th><th>${m.short} MT</th>`; });
    thead += '</tr></thead>';

    let tbodyHtml = '<tbody>';
    scanState.extracted.rows.forEach((rw, rPos) => {
      tbodyHtml += `<tr><td><b>${rw.rowIdx}</b></td><td>${rw.dateStr || ''}</td>`;
      meta.forEach((_, g) => {
        const pair = rw.cells[g] || {};
        ['cp', 'mt'].forEach((tp) => {
          const cell = pair[tp];
          if (cell) {
            if (cell.amber) amberCount++;
            else highCount++;
            const cls = cell.amber ? 'ma-cell-amber' : 'ma-cell-ok';
            tbodyHtml += `<td class="${cls}"><input type="number" value="${cell.value}" data-rpos="${rPos}" data-g="${g}" data-tp="${tp}" class="ma-rev-in"></td>`;
          } else {
            tbodyHtml += '<td><span style="color:#cbd5e1;">—</span></td>';
          }
        });
      });
      tbodyHtml += '</tr>';
    });
    tbodyHtml += '</tbody>';
    table.innerHTML = thead + tbodyHtml;

    table.querySelectorAll('.ma-rev-in').forEach((inp) => {
      inp.addEventListener('focus', () => selectInspectorCell(parseInt(inp.dataset.rpos, 10), parseInt(inp.dataset.g, 10), inp.dataset.tp));
      inp.addEventListener('input', () => {
        const rPos = parseInt(inp.dataset.rpos, 10);
        const g = parseInt(inp.dataset.g, 10);
        const tp = inp.dataset.tp;
        const c = scanState.extracted.rows[rPos].cells[g][tp];
        const v = parseInt(inp.value, 10);
        c.value = isNaN(v) ? 0 : v;
        c.amber = false;
        c.reason = '';
        inp.parentElement.classList.remove('ma-cell-amber');
        inp.parentElement.classList.add('ma-cell-ok');
        updateReviewCounts();
      });
    });

    updateReviewCounts(highCount, amberCount);
  }

  function updateReviewCounts(h, a) {
    let high = h;
    let amber = a;
    if (high === undefined && scanState.extracted) {
      high = 0; amber = 0;
      scanState.extracted.rows.forEach((rw) => {
        Object.values(rw.cells).forEach((pair) => {
          ['cp', 'mt'].forEach((tp) => {
            if (pair[tp]) {
              if (pair[tp].amber) amber++;
              else high++;
            }
          });
        });
      });
    }
    document.getElementById('maRevSummaryText').innerHTML =
      `✅ Confident: <span style="color:#15803d;">${high}</span> &nbsp;|&nbsp; ⚠️ Needs check (amber): <span style="color:#b45309;">${amber}</span>`;
    document.getElementById('maFixAmberVoiceBtn').style.display = amber > 0 ? 'inline-flex' : 'none';
    document.getElementById('maFixAmberVoiceBtn').textContent = `🗣️ Fix ${amber} Amber with Voice`;
    document.getElementById('maApplyScanBtn').style.display = 'inline-flex';
  }

  function selectInspectorCell(rPos, g, tp) {
    const rw = scanState.extracted.rows[rPos];
    const cell = rw && rw.cells[g] && rw.cells[g][tp];
    const insp = document.getElementById('maInspector');
    if (!cell) { insp.classList.remove('open'); return; }
    scanState.selectedCell = { rPos, g, tp };

    const meta = getClassMeta()[g];
    document.getElementById('maInspTitle').textContent =
      `Row ${rw.rowIdx} (${rw.dateStr}) • ${meta.label} ${tp.toUpperCase()} = ${cell.value}`;
    document.getElementById('maInspReason').textContent =
      cell.reason ? `⚠️ Flagged: ${cell.reason}` : 'Looks consistent — edit value or confirm.';

    const chips = document.getElementById('maInspChips');
    chips.innerHTML = '';
    if (cell.alt && cell.alt.length) {
      cell.alt.forEach((altVal) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ma-alt-chip';
        b.textContent = `Use ${altVal}`;
        b.onclick = () => {
          cell.value = altVal;
          cell.amber = false;
          cell.reason = '';
          renderReviewSection();
        };
        chips.appendChild(b);
      });
    }
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'ma-alt-chip';
    okBtn.textContent = `Confirm ${cell.value}`;
    okBtn.onclick = () => {
      cell.amber = false;
      cell.reason = '';
      renderReviewSection();
    };
    chips.appendChild(okBtn);

    const thumbImg = document.getElementById('maInspPhoto');
    if (scanState.photos[0]) {
      thumbImg.src = scanState.photos[0].previewUrl;
      thumbImg.style.display = 'block';
    } else {
      thumbImg.style.display = 'none';
    }
    insp.classList.add('open');
  }

  function applyScannedToForm(andLaunchAmberVoice) {
    if (!scanState.extracted) return;
    takeSnapshot('Photo Scan');
    clearAllHighlights();

    const amberQueue = [];
    const affectedRows = new Set();

    scanState.extracted.rows.forEach((rw) => {
      Object.keys(rw.cells).forEach((gStr) => {
        const g = parseInt(gStr, 10);
        const pair = rw.cells[g];
        ['cp', 'mt'].forEach((tp) => {
          const c = pair[tp];
          if (!c) return;
          const el = getCellInput(rw.rowIdx, g, tp);
          if (!el) return;
          el.value = c.value;
          affectedRows.add(rw.rowIdx);
          if (c.amber) {
            el.classList.add('ma-amber-cell');
            amberQueue.push({
              row: rw.rowIdx,
              col: g,
              type: tp,
              reason: c.reason,
              alts: c.alt || []
            });
          }
        });
      });
    });

    affectedRows.forEach((r) => {
      if (typeof calc === 'function') calc(r, false);
    });
    if (typeof updateGrandTotals === 'function') updateGrandTotals();
    if (typeof saveData === 'function') saveData();

    document.getElementById('maScanOverlay').classList.remove('open');
    scanState.open = false;

    if (andLaunchAmberVoice && amberQueue.length > 0) {
      openGuidedVoice({ amberQueue });
    } else {
      showToast(
        amberQueue.length > 0
          ? `✅ Form filled! ${amberQueue.length} amber cell(s) highlighted for review`
          : '✅ Form C filled from register photo!',
        true
      );
    }
  }

  // =========================================================================
  // DOM INJECTION (OUTSIDE .page — ZERO A4 SIDE EFFECTS)
  // =========================================================================
  function injectButtonsAndUI() {
    // 1. Mobile Settings Bar buttons (before .mob-zoom-group so zoom sits on the right)
    const mobInner = document.querySelector('.settings-bar-inner');
    if (mobInner && !document.getElementById('maMobVoiceBtn')) {
      const zoomGrp = mobInner.querySelector('.mob-zoom-group');
      const vBtn = document.createElement('button');
      vBtn.type = 'button';
      vBtn.id = 'maMobVoiceBtn';
      vBtn.className = 'btn btn-voice-mob';
      vBtn.textContent = '🗣️ Voice';
      vBtn.onclick = () => openGuidedVoice();

      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.id = 'maMobScanBtn';
      sBtn.className = 'btn btn-scan-mob';
      sBtn.textContent = '📸 Scan';
      sBtn.onclick = () => openScanModal();

      if (zoomGrp) {
        mobInner.insertBefore(vBtn, zoomGrp);
        mobInner.insertBefore(sBtn, zoomGrp);
      } else {
        mobInner.appendChild(vBtn);
        mobInner.appendChild(sBtn);
      }
    }

    // 2. PC Topbar buttons (inside the productivity .pc-nav-group)
    const pcGroups = document.querySelectorAll('.pc-topbar .pc-nav-group');
    const pcProd = pcGroups[pcGroups.length - 1];
    if (pcProd && !document.getElementById('maPcVoiceBtn')) {
      const fillBtn = Array.from(pcProd.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Fill Dates')
      );
      const vBtn = document.createElement('button');
      vBtn.type = 'button';
      vBtn.id = 'maPcVoiceBtn';
      vBtn.className = 'pc-tool-btn btn-voice-pc';
      vBtn.title = 'Guided one-number-at-a-time voice & keypad fill';
      vBtn.textContent = '🗣️ Voice';
      vBtn.onclick = () => openGuidedVoice();

      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.id = 'maPcScanBtn';
      sBtn.className = 'pc-tool-btn btn-scan-pc';
      sBtn.title = 'Scan paper MDM register photo using AI Vision';
      sBtn.textContent = '📸 Scan';
      sBtn.onclick = () => openScanModal();

      if (fillBtn) {
        pcProd.insertBefore(vBtn, fillBtn);
        pcProd.insertBefore(sBtn, fillBtn);
      } else {
        pcProd.appendChild(vBtn);
        pcProd.appendChild(sBtn);
      }
    }

    // 3. Root container outside .workspace-area
    if (document.getElementById('mdmAssistRoot')) return;
    const root = document.createElement('div');
    root.id = 'mdmAssistRoot';

    const classOpts = getClassMeta()
      .map((m, i) => `<option value="${i}">${m.label}</option>`)
      .join('');

    root.innerHTML = `
      <div class="ma-toast" id="maToast"></div>

      <!-- GUIDED VOICE OVERLAY -->
      <div class="ma-overlay ma-center-desktop" id="maVoiceOverlay">
        <div class="ma-voice-card">
          <div class="ma-vc-head">
            <div class="ma-vc-title">
              <span>🗣️ Guided Voice Fill</span>
              <span class="ma-pill-progress" id="maVcProgress">Cell 1 / 130</span>
            </div>
            <button type="button" class="ma-icon-btn" id="maVcCloseBtn" title="Done & Save">&times;</button>
          </div>
          <div class="ma-vc-toggles">
            <button type="button" class="ma-toggle-chip active" id="maDirRowBtn">➡️ Row by row</button>
            <button type="button" class="ma-toggle-chip" id="maDirColBtn">⬇️ Column</button>
            <button type="button" class="ma-toggle-chip active" id="maMtEqCpBtn">MT = CP</button>
            <button type="button" class="ma-toggle-chip active" id="maSoundBtn">🔔 Sound ON</button>
            <select class="ma-lang-select" id="maVoiceLang" title="Mic Language">
              <option value="en-IN">🇮🇳 English (IN)</option>
              <option value="bn-IN">🇮🇳 বাংলা (Bengali)</option>
              <option value="hi-IN">🇮🇳 हिन्दी (Hindi)</option>
            </select>
          </div>
          <div class="ma-vc-body">
            <div class="ma-target-meta">
              <span class="ma-target-day" id="maVcDay">Day 01</span>
              <span class="ma-target-enr" id="maVcEnr">Enrolled: 24</span>
            </div>
            <div class="ma-target-class" id="maVcClass">Bal Vatika — Present (CP)</div>

            <div class="ma-value-stage" id="maValueStage">
              <input type="number" class="ma-stage-input" id="maVcInput" placeholder="—">
              <button type="button" class="ma-mic-badge" id="maMicToggleBtn">
                <span class="ma-mic-dot"></span>
                <span id="maMicLabel">Listening…</span>
              </button>
            </div>
            <div class="ma-heard-line" id="maHeardLine">Say one number (e.g. "22") or pair ("22 20"), "same", "skip", "holiday", "back", "stop"</div>

            <div class="ma-guardrail" id="maGuardrail">
              <div class="ma-guardrail-msg" id="maGuardMsg"></div>
              <div class="ma-guardrail-actions">
                <button type="button" class="ma-chip-fix" id="maGuardFixBtn"></button>
                <button type="button" class="ma-chip-keep" id="maGuardKeepBtn"></button>
              </div>
            </div>

            <div class="ma-vc-actions">
              <button type="button" class="ma-act-btn" id="maVcBackBtn">◀ Back</button>
              <button type="button" class="ma-act-btn accent" id="maVcSameBtn">= Same</button>
              <button type="button" class="ma-act-btn" id="maVcSkipBtn">⏭ Skip</button>
              <button type="button" class="ma-act-btn primary" id="maVcDoneBtn">✅ Done</button>
            </div>

            <div class="ma-keypad" id="maKeypad">
              <button type="button" class="ma-key" data-k="1">1</button>
              <button type="button" class="ma-key" data-k="2">2</button>
              <button type="button" class="ma-key" data-k="3">3</button>
              <button type="button" class="ma-key clear" data-k="bksp">⌫</button>
              <button type="button" class="ma-key" data-k="4">4</button>
              <button type="button" class="ma-key" data-k="5">5</button>
              <button type="button" class="ma-key" data-k="6">6</button>
              <button type="button" class="ma-key clear" data-k="clr">C</button>
              <button type="button" class="ma-key" data-k="7">7</button>
              <button type="button" class="ma-key" data-k="8">8</button>
              <button type="button" class="ma-key" data-k="9">9</button>
              <button type="button" class="ma-key enter" data-k="ok">OK ↵</button>
              <button type="button" class="ma-key" data-k="0" style="grid-column: span 2;">0</button>
              <button type="button" class="ma-key" data-k="holiday" style="grid-column: span 2; font-size:12.5px;">🏖️ Holiday Row</button>
            </div>
            <div class="ma-vc-foot">Voice cues never touch A4 borders • 1-Click Undo available after closing</div>
          </div>
        </div>
      </div>

      <!-- SCAN PHOTO REGISTER MODAL -->
      <div class="ma-overlay ma-center-desktop" id="maScanOverlay">
        <div class="ma-scan-modal">
          <div class="ma-scan-head">
            <h3>📸 Scan Paper Register</h3>
            <div style="display:flex; gap:8px; align-items:center;">
              <button type="button" class="ma-icon-btn" id="maScanSetupToggleBtn">⚙️ AI Setup</button>
              <button type="button" class="ma-icon-btn" id="maScanCloseBtn">&times;</button>
            </div>
          </div>
          <div class="ma-scan-body">
            <div class="ma-scan-setup-bar" id="maScanSetupBar">
              <div style="font-weight:800; color:#312e81; font-size:13px;" id="maSetupStatus">🔑 1-Time Free Setup (Uses Your Own Gmail — ₹0 Cost)</div>
              <div class="ma-setup-steps">
                <div><b>Step 1:</b> <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" class="ma-setup-link">🔑 Get Free Google Key ↗</a> <span style="color:#475569;">(Sign in with Gmail)</span></div>
                <div><b>Step 2:</b> Tap <b>Create API key</b> → <b>Copy</b>.</div>
                <div><b>Step 3:</b> Paste once below <span style="color:#475569;">(saved privately only on your device)</span>:</div>
              </div>
              <div class="ma-setup-row">
                <input type="password" id="maGeminiKeyIn" placeholder="Paste AIza... key here">
                <button type="button" class="ma-btn ma-btn-primary" id="maSaveKeyBtn" style="flex:none;">✅ Save Key</button>
              </div>
              <details class="ma-setup-adv">
                <summary>Advanced: Custom Proxy URL (optional)</summary>
                <div style="margin-top:6px;">
                  <input type="text" id="maProxyUrlIn" placeholder="https://mdm-helper-scan-proxy.yourname.workers.dev">
                </div>
              </details>
              <div class="ma-setup-alt-voice">
                <span>No key or weak internet? <b>Guided Voice</b> needs zero setup!</span>
                <button type="button" class="ma-btn ma-btn-success" id="maSwitchToVoiceBtn" style="padding:6px 11px; font-size:12px;">🗣️ Use Guided Voice</button>
              </div>
            </div>

            <div class="ma-upload-zone" id="maUploadZone">
              <div style="font-weight:700; font-size:13.5px; color:#312e81;">Take a clear photo of your MDM notebook or attendance register</div>
              <div style="font-size:12px; color:#475569; margin-top:2px;">Supports multi-page photos, English (0-9) & Bengali (০-৯) handwritten digits</div>
              <div class="ma-upload-btns">
                <label class="ma-btn ma-btn-primary" style="cursor:pointer;">
                  📷 Camera / Take Photo
                  <input type="file" id="maCameraIn" accept="image/*" capture="environment" multiple style="display:none;">
                </label>
                <label class="ma-btn ma-btn-secondary" style="cursor:pointer;">
                  🖼️ Pick Gallery / PC File
                  <input type="file" id="maFileIn" accept="image/*" multiple style="display:none;">
                </label>
              </div>
            </div>

            <div class="ma-thumb-strip" id="maThumbStrip"></div>

            <div class="ma-scan-opts">
              <div class="ma-opt-box">
                <label>Photo Layout</label>
                <select id="maScanLayout">
                  <option value="auto">Auto-detect (Summary or Single Class)</option>
                  <option value="summary">MDM Summary Sheet (Dates × All Classes)</option>
                  <option value="single_class">Single-Class Attendance Register</option>
                </select>
              </div>
              <div class="ma-opt-box" id="maSingleClassBox" style="display:none;">
                <label>Which Class?</label>
                <select id="maScanSingleClass">${classOpts}</select>
              </div>
              <div class="ma-opt-box">
                <label>Fill Mode</label>
                <select id="maScanFillMode">
                  <option value="replace">Replace existing rows</option>
                  <option value="blanks">Fill blank cells only</option>
                </select>
              </div>
              <div class="ma-opt-box" style="display:flex; align-items:center; gap:8px;">
                <input type="checkbox" id="maScanContrast" checked style="width:18px !important; height:18px !important;">
                <label for="maScanContrast" style="margin:0; font-size:12px; cursor:pointer;">Boost contrast (dim room lights)</label>
              </div>
            </div>

            <div style="display:flex; justify-content:center; margin-bottom:12px;">
              <button type="button" class="ma-btn ma-btn-primary" id="maRunScanBtn" disabled>✨ Extract Attendance</button>
            </div>

            <div id="maReviewArea" style="display:none;">
              <div class="ma-review-summary">
                <span id="maRevSummaryText"></span>
                <span style="font-size:11px; color:#64748b;">Tap any amber box to verify or override</span>
              </div>
              <div class="ma-inspector" id="maInspector">
                <div>
                  <div style="font-weight:700; color:#92400e;" id="maInspTitle"></div>
                  <div style="font-size:12px; color:#78350f; margin-top:2px;" id="maInspReason"></div>
                  <div class="ma-alt-chips" id="maInspChips"></div>
                </div>
                <img id="maInspPhoto" alt="Photo ref" style="width:74px; height:74px; object-fit:cover; border-radius:8px; border:1px solid #d97706;">
              </div>
              <div class="ma-review-table-wrap">
                <table class="ma-review-table" id="maReviewTable"></table>
              </div>
            </div>
          </div>
          <div class="ma-scan-foot">
            <button type="button" class="ma-btn ma-btn-secondary" id="maScanCancelBtn">Close</button>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="ma-btn ma-btn-amber" id="maFixAmberVoiceBtn" style="display:none;">🗣️ Fix Amber with Voice</button>
              <button type="button" class="ma-btn ma-btn-success" id="maApplyScanBtn" style="display:none;">✅ Fill Form C</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    wireEvents();
  }

  function updateSetupStatusText() {
    const ep = getScanEndpoint();
    const st = document.getElementById('maSetupStatus');
    if (!st) return;
    if (ep.source === 'builtin-proxy') {
      st.textContent = '✅ Public AI Proxy Active (Zero key needed — override below if desired)';
    } else if (ep.source === 'custom-proxy') {
      st.textContent = '✅ Custom Worker Proxy Saved (Stored privately on your device)';
    } else if (ep.source === 'api-key') {
      st.textContent = '✅ Your Free Google Key is Saved (Stored privately on your device)';
    } else {
      st.textContent = '🔑 1-Time Free Setup (Uses Your Own Gmail — ₹0 Cost)';
    }
  }

  function openScanModal() {
    scanState.open = true;
    document.getElementById('maGeminiKeyIn').value = localStorage.getItem(KEY_GEMINI) || '';
    document.getElementById('maProxyUrlIn').value = localStorage.getItem(KEY_PROXY) || '';
    updateSetupStatusText();
    // Auto-show the simple 3-step guide only when no key/proxy is configured yet
    const ep = getScanEndpoint();
    document.getElementById('maScanSetupBar').classList.toggle('open', ep.source === 'none');
    document.getElementById('maScanOverlay').classList.add('open');
  }

  function wireEvents() {
    // Voice card events
    document.getElementById('maVcCloseBtn').onclick = () => closeGuidedVoice(true);
    document.getElementById('maVcDoneBtn').onclick = () => closeGuidedVoice(true);
    document.getElementById('maVcBackBtn').onclick = () => advanceVoice(-1);
    document.getElementById('maVcSkipBtn').onclick = () => advanceVoice(1);
    document.getElementById('maVcSameBtn').onclick = () => {
      const cur = voiceState.queue[voiceState.idx];
      const info = cur ? getSameValueInfo(cur.row, cur.col, cur.type) : { val: '' };
      if (info.val !== '') handleNumericEntry(parseInt(info.val, 10), true);
    };
    document.getElementById('maDirRowBtn').onclick = () => { voiceState.direction = 'row'; rebuildVoiceDirectionKeepPos(); };
    document.getElementById('maDirColBtn').onclick = () => { voiceState.direction = 'col'; rebuildVoiceDirectionKeepPos(); };
    document.getElementById('maMtEqCpBtn').onclick = () => {
      voiceState.mtEqualsCp = !voiceState.mtEqualsCp;
      localStorage.setItem(KEY_MT_EQ_CP, voiceState.mtEqualsCp ? '1' : '0');
      rebuildVoiceDirectionKeepPos();
    };
    document.getElementById('maSoundBtn').onclick = () => { voiceState.soundOn = !voiceState.soundOn; renderVoiceCard(); };
    document.getElementById('maVoiceLang').onchange = (e) => {
      voiceState.lang = e.target.value;
      if (voiceState.listening) startSpeechLoop();
    };
    document.getElementById('maMicToggleBtn').onclick = () => {
      if (voiceState.listening) { stopSpeechLoop(); renderVoiceCard(); }
      else startSpeechLoop();
    };
    document.getElementById('maGuardFixBtn').onclick = () => {
      if (voiceState.pendingGuardrail && voiceState.pendingGuardrail.suggested !== null) {
        handleNumericEntry(voiceState.pendingGuardrail.suggested, true);
      } else if (voiceState.amberMode) {
        const cur = voiceState.queue[voiceState.idx];
        if (cur && cur.alts && cur.alts.length) handleNumericEntry(cur.alts[0], true);
      }
    };
    document.getElementById('maGuardKeepBtn').onclick = () => {
      if (voiceState.pendingGuardrail) {
        handleNumericEntry(voiceState.pendingGuardrail.rawVal, true);
      } else if (voiceState.amberMode) {
        const cur = voiceState.queue[voiceState.idx];
        const el = cur ? getCellInput(cur.row, cur.col, cur.type) : null;
        if (el) el.classList.remove('ma-amber-cell');
        advanceVoice(1);
      }
    };
    document.getElementById('maVcInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const v = parseInt(e.target.value, 10);
        if (!isNaN(v)) handleNumericEntry(v, true);
      }
    });
    document.getElementById('maKeypad').addEventListener('click', (e) => {
      const btn = e.target.closest('.ma-key');
      if (!btn) return;
      const k = btn.dataset.k;
      const inp = document.getElementById('maVcInput');
      if (k === 'bksp') {
        voiceState.keypadBuf = (voiceState.keypadBuf || inp.value || '').slice(0, -1);
        inp.value = voiceState.keypadBuf;
      } else if (k === 'clr') {
        voiceState.keypadBuf = '';
        inp.value = '';
      } else if (k === 'ok') {
        const raw = voiceState.keypadBuf !== '' ? voiceState.keypadBuf : inp.value;
        const v = parseInt(raw, 10);
        if (!isNaN(v)) handleNumericEntry(v, false);
        else advanceVoice(1);
      } else if (k === 'holiday') {
        processVoiceTranscript('holiday');
      } else {
        voiceState.keypadBuf = ((voiceState.keypadBuf || '') + k).slice(0, 3);
        inp.value = voiceState.keypadBuf;
      }
    });

    // Scan modal events
    document.getElementById('maScanCloseBtn').onclick = () => { document.getElementById('maScanOverlay').classList.remove('open'); scanState.open = false; };
    document.getElementById('maScanCancelBtn').onclick = () => { document.getElementById('maScanOverlay').classList.remove('open'); scanState.open = false; };
    document.getElementById('maScanSetupToggleBtn').onclick = () => {
      document.getElementById('maScanSetupBar').classList.toggle('open');
    };
    document.getElementById('maSaveKeyBtn').onclick = () => {
      localStorage.setItem(KEY_GEMINI, document.getElementById('maGeminiKeyIn').value.trim());
      localStorage.setItem(KEY_PROXY, document.getElementById('maProxyUrlIn').value.trim());
      updateSetupStatusText();
      document.getElementById('maScanSetupBar').classList.remove('open');
      showToast('🔑 AI Scan key saved privately on your device');
    };
    document.getElementById('maSwitchToVoiceBtn').onclick = () => {
      document.getElementById('maScanOverlay').classList.remove('open');
      scanState.open = false;
      openGuidedVoice();
    };
    document.getElementById('maCameraIn').onchange = (e) => { addScanFiles(e.target.files); e.target.value = ''; };
    document.getElementById('maFileIn').onchange = (e) => { addScanFiles(e.target.files); e.target.value = ''; };

    const uz = document.getElementById('maUploadZone');
    uz.addEventListener('dragover', (e) => { e.preventDefault(); uz.classList.add('drag'); });
    uz.addEventListener('dragleave', () => uz.classList.remove('drag'));
    uz.addEventListener('drop', (e) => { e.preventDefault(); uz.classList.remove('drag'); addScanFiles(e.dataTransfer.files); });

    document.getElementById('maScanLayout').onchange = (e) => {
      document.getElementById('maSingleClassBox').style.display = e.target.value === 'single_class' ? 'block' : 'none';
    };
    document.getElementById('maRunScanBtn').onclick = runPhotoScan;
    document.getElementById('maApplyScanBtn').onclick = () => applyScannedToForm(false);
    document.getElementById('maFixAmberVoiceBtn').onclick = () => applyScannedToForm(true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (voiceState.open) closeGuidedVoice(true);
        else if (scanState.open) {
          document.getElementById('maScanOverlay').classList.remove('open');
          scanState.open = false;
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectButtonsAndUI);
  } else {
    injectButtonsAndUI();
  }
})();
