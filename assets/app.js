/* ==========================================================================
   Jeff Xu Studio — Zero-Dependency Client Interactions
   1. Two-state Color Scheme Toggle (Modern Web Guidance compliant)
   2. Native <dialog> QR Modal + Safari closedby fallback
   3. VeilMark Interactive Before/After Redaction Slider
   4. HushDome 12-Band Adaptive Acoustic Dome Simulator
   5. Michi Dual-Vault Isolation Switcher
   6. Azure Scene Switcher & Mosslight Focus Timer Preview
   7. Press Kit One-Click Copy Buttons
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Two-State Color Scheme Toggle (synced via <meta name="color-scheme">)
     ------------------------------------------------------------------------ */
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const mqlDark = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredScheme() {
    try {
      const v = localStorage.getItem('color-scheme');
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }

  function applyScheme(stored) {
    const val = stored || 'light dark';
    if (metaScheme) metaScheme.setAttribute('content', val);
    if (stored) {
      document.documentElement.setAttribute('data-theme', stored);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  applyScheme(getStoredScheme());

  for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
    btn.addEventListener('click', () => {
      const systemDark = mqlDark.matches;
      const stored = getStoredScheme();
      const currentlyDark = stored ? stored === 'dark' : systemDark;
      const target = currentlyDark ? 'light' : 'dark';
      const systemScheme = systemDark ? 'dark' : 'light';

      try {
        if (target === systemScheme) {
          localStorage.removeItem('color-scheme');
          applyScheme(null);
        } else {
          localStorage.setItem('color-scheme', target);
          applyScheme(target);
        }
      } catch {
        applyScheme(target === systemScheme ? null : target);
      }
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      applyScheme(getStoredScheme());
    }
  });

  /* ------------------------------------------------------------------------
     2. Native <dialog> QR Modal + light-dismiss fallback for Safari
     ------------------------------------------------------------------------ */
  const qrDialog = document.getElementById('qr-dialog');
  if (qrDialog instanceof HTMLDialogElement) {
    const qrTitle = qrDialog.querySelector('#qr-dialog-title');
    const qrImg = qrDialog.querySelector('[data-qr-img]');
    const qrIcon = qrDialog.querySelector('[data-qr-icon]');
    const qrLink = qrDialog.querySelector('[data-qr-link]');
    const qrSubtitle = qrDialog.querySelector('[data-qr-subtitle]');

    for (const trigger of document.querySelectorAll('[data-qr-open]')) {
      trigger.addEventListener('click', () => {
        const name = trigger.getAttribute('data-app-name') || 'App Store';
        const qrSrc = trigger.getAttribute('data-qr-src') || '';
        const iconSrc = trigger.getAttribute('data-icon-src') || '';
        const storeUrl = trigger.getAttribute('data-store-url') || '';
        const subtitle = trigger.getAttribute('data-qr-desc') || 'Point your iPhone or iPad camera to open the US App Store.';

        if (qrTitle) qrTitle.textContent = `Get ${name}`;
        if (qrSubtitle) qrSubtitle.textContent = subtitle;
        if (qrImg && qrSrc) {
          qrImg.setAttribute('src', qrSrc);
          qrImg.setAttribute('alt', `QR code linking to ${name} on the US App Store`);
        }
        if (qrIcon) {
          if (iconSrc) {
            qrIcon.setAttribute('src', iconSrc);
            qrIcon.setAttribute('alt', `${name} app icon`);
            qrIcon.hidden = false;
          } else {
            qrIcon.hidden = true;
          }
        }
        if (qrLink && storeUrl) {
          qrLink.setAttribute('href', storeUrl);
        }
        qrDialog.showModal();
      });
    }

    qrDialog.addEventListener('close', () => {
      qrDialog.returnValue = '';
    });

    // Mandatory Modern Web Guidance fallback when <dialog closedby="any"> is unsupported
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      qrDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, qrDialog);
      });
      qrDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, qrDialog)) {
          qrDialog.close();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. VeilMark Before/After Redaction & Audio Scrub Slider
     ------------------------------------------------------------------------ */
  const vmCompare = document.querySelector('[data-vm-compare]');
  if (vmCompare) {
    const range = document.querySelector('[data-vm-range]');
    const readout = document.querySelector('[data-vm-pct]');
    const presetBtns = document.querySelectorAll('[data-vm-preset]');

    function setSplit(val) {
      const clamped = Math.max(5, Math.min(95, Math.round(Number(val) || 50)));
      vmCompare.style.setProperty('--split', `${clamped}%`);
      if (range) range.value = String(clamped);
      if (readout) readout.textContent = `${100 - clamped}% shielded`;
      for (const b of presetBtns) {
        const target = Number(b.getAttribute('data-vm-preset'));
        b.setAttribute('aria-pressed', String(Math.abs(target - clamped) <= 3));
      }
    }

    if (range) {
      range.addEventListener('input', () => setSplit(range.value));
    }

    for (const b of presetBtns) {
      b.addEventListener('click', () => setSplit(b.getAttribute('data-vm-preset')));
    }

    let dragging = false;
    function updateFromPointer(e) {
      const rect = vmCompare.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    }

    vmCompare.addEventListener('pointerdown', (e) => {
      dragging = true;
      vmCompare.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    vmCompare.addEventListener('pointermove', (e) => {
      if (dragging) updateFromPointer(e);
    });
    vmCompare.addEventListener('pointerup', () => { dragging = false; });
    vmCompare.addEventListener('pointercancel', () => { dragging = false; });

    setSplit(48);
  }

  /* ------------------------------------------------------------------------
     4. HushDome 12-Band Adaptive Acoustic Dome Simulator
     ------------------------------------------------------------------------ */
  const hdRoot = document.querySelector('[data-hd-demo]');
  if (hdRoot) {
    const scenarios = {
      quiet: {
        label: 'Quiet Room · Idle Floor (-8 dB)',
        state: 'normal',
        shieldText: '-8.0 dB Quiet Floor',
        latencyText: '10.7 ms STFT Hop',
        alertText: 'Monitoring (RAM-Only)',
        // Noise levels (0..100 normalized height) across 12 bands: 63..10k Hz
        noise: [18, 22, 16, 14, 12, 11, 10, 10, 9, 8, 8, 7],
        dome:  [20, 22, 18, 16, 15, 14, 13, 12, 11, 10, 10, 9]
      },
      office: {
        label: 'Office Chatter · Targeted Speech Masking',
        state: 'normal',
        shieldText: '+6.4 dB Speech · -8 dB Quiet',
        latencyText: '2048-pt A-Weighted',
        alertText: 'Speech Band Locked',
        noise: [24, 46, 52, 74, 82, 86, 78, 66, 50, 32, 20, 14],
        dome:  [26, 50, 58, 80, 88, 91, 84, 72, 54, 34, 21, 15]
      },
      alarm: {
        label: 'Smoke Alarm Detected · Shield Ducked -20 dB + 3× Haptic',
        state: 'alarm',
        shieldText: '-20.0 dB Pass-Through',
        latencyText: 'Sound Analysis Alert',
        alertText: '3.1 kHz T3 Smoke Alarm',
        noise: [22, 34, 38, 44, 40, 42, 46, 54, 96, 84, 36, 20],
        dome:  [10, 12, 12, 12, 11, 11, 10, 10, 10, 10, 9, 9]
      }
    };

    const bars = Array.from(hdRoot.querySelectorAll('[data-hd-bar]'));
    const domeLine = hdRoot.querySelector('[data-hd-dome-line]');
    const domeFill = hdRoot.querySelector('[data-hd-dome-fill]');
    const badge = hdRoot.querySelector('[data-hd-badge]');
    const outShield = hdRoot.querySelector('[data-hd-shield]');
    const outLatency = hdRoot.querySelector('[data-hd-latency]');
    const outAlert = hdRoot.querySelector('[data-hd-alert]');
    const btns = hdRoot.querySelectorAll('[data-hd-mode]');

    const baseY = 216;
    const maxH = 172;
    const xs = [46, 102, 158, 214, 270, 326, 382, 438, 494, 550, 606, 662];

    function buildSmoothPath(points) {
      let d = `M ${points[0][0]} ${points[0][1]}`;
      for (let i = 0; i < points.length - 1; i++) {
        const [x0, y0] = points[i];
        const [x1, y1] = points[i + 1];
        const mx = (x0 + x1) / 2;
        d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
      }
      return d;
    }

    function renderScenario(key) {
      const cfg = scenarios[key] || scenarios.office;
      const isAlarm = cfg.state === 'alarm';

      bars.forEach((bar, i) => {
        const h = Math.round((cfg.noise[i] / 100) * maxH);
        const y = baseY - h;
        bar.setAttribute('y', String(y));
        bar.setAttribute('height', String(h));
        if (isAlarm && (i === 8 || i === 9)) {
          bar.setAttribute('fill', '#f87171');
        } else {
          bar.setAttribute('fill', 'rgba(148, 163, 184, 0.42)');
        }
      });

      const domePts = cfg.dome.map((v, i) => [xs[i], Math.round(baseY - (v / 100) * maxH)]);
      const lineD = buildSmoothPath(domePts);
      const fillD = `${lineD} L ${xs[xs.length - 1]} ${baseY} L ${xs[0]} ${baseY} Z`;

      if (domeLine) {
        domeLine.setAttribute('d', lineD);
        domeLine.setAttribute('stroke', isAlarm ? '#fbbf24' : '#818cf8');
      }
      if (domeFill) {
        domeFill.setAttribute('d', fillD);
        domeFill.setAttribute('fill', isAlarm ? 'rgba(251, 191, 36, 0.14)' : 'rgba(129, 140, 248, 0.24)');
      }

      if (badge) {
        badge.textContent = cfg.label;
        badge.setAttribute('data-state', cfg.state);
      }
      if (outShield) outShield.textContent = cfg.shieldText;
      if (outLatency) outLatency.textContent = cfg.latencyText;
      if (outAlert) outAlert.textContent = cfg.alertText;

      for (const b of btns) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-hd-mode') === key));
      }
    }

    for (const b of btns) {
      b.addEventListener('click', () => renderScenario(b.getAttribute('data-hd-mode')));
    }
    renderScenario('office');
  }

  /* ------------------------------------------------------------------------
     5. Michi Dual-Vault Isolation Switcher
     ------------------------------------------------------------------------ */
  const michiDemo = document.querySelector('[data-michi-demo]');
  if (michiDemo) {
    const btns = michiDemo.querySelectorAll('[data-vault-select]');
    const paneA = michiDemo.querySelector('[data-vault-pane="a"]');
    const paneB = michiDemo.querySelector('[data-vault-pane="b"]');
    const status = michiDemo.querySelector('[data-vault-status]');

    function selectVault(mode) {
      const openA = mode === 'a';
      const openB = mode === 'b';
      if (paneA) {
        paneA.setAttribute('data-open', String(openA));
        const stateEl = paneA.querySelector('[data-pane-state]');
        if (stateEl) stateEl.textContent = openA ? 'Unlocked · Key A Active' : 'Sealed · Zero Footprint';
      }
      if (paneB) {
        paneB.setAttribute('data-open', String(openB));
        const stateEl = paneB.querySelector('[data-pane-state]');
        if (stateEl) stateEl.textContent = openB ? 'Unlocked · Key B Active' : 'Sealed · Zero Footprint';
      }
      if (status) {
        if (openA) {
          status.textContent = 'Passcode A verified: Vault A decrypted in memory. Vault B stays locked and completely invisible.';
        } else if (openB) {
          status.textContent = 'Passcode B verified: Vault B decrypted with its own independent key. Vault A remains sealed.';
        } else {
          status.textContent = 'Both vaults locked. Face ID / Touch ID + Vault Passcode required to derive either key.';
        }
      }
      for (const b of btns) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-vault-select') === mode));
      }
    }

    for (const b of btns) {
      b.addEventListener('click', () => selectVault(b.getAttribute('data-vault-select')));
    }
    selectVault('a');
  }

  /* ------------------------------------------------------------------------
     6. Azure Lighting Scene Switcher & Mosslight Focus Timer Preview
     ------------------------------------------------------------------------ */
  const azureDemo = document.querySelector('[data-azure-demo]');
  if (azureDemo) {
    const stage = azureDemo.querySelector('[data-aqua-stage]');
    const caption = azureDemo.querySelector('[data-aqua-caption]');
    const clock = azureDemo.querySelector('[data-aqua-clock]');
    const btns = azureDemo.querySelectorAll('[data-azure-scene]');

    const scenes = {
      day: {
        clock: '09:41',
        text: 'Daylight Reef · 10 Free Species — Whale Shark, Orca, Manta Ray, Sea Turtle & Clownfish drifting across sunlit coral.'
      },
      midnight: {
        clock: '23:18',
        text: 'Midnight Bioluminescence · Full Unlock (21 Species) — 6 glowing deep-sea species including Firefly Squid & Sea Pen, paired with 15–120m Sleep Fade.'
      }
    };

    for (const b of btns) {
      b.addEventListener('click', () => {
        const key = b.getAttribute('data-azure-scene') || 'day';
        if (stage) stage.setAttribute('data-scene', key);
        if (clock && scenes[key]) clock.textContent = scenes[key].clock;
        if (caption && scenes[key]) caption.textContent = scenes[key].text;
        for (const other of btns) {
          other.setAttribute('aria-pressed', String(other === b));
        }
      });
    }
  }

  const mossDemo = document.querySelector('[data-moss-demo]');
  if (mossDemo) {
    const readout = mossDemo.querySelector('[data-focus-time]');
    const label = mossDemo.querySelector('[data-focus-label]');
    const startBtn = mossDemo.querySelector('[data-focus-toggle]');
    const presetBtns = mossDemo.querySelectorAll('[data-focus-min]');
    let totalSec = 25 * 60;
    let remaining = totalSec;
    let timerId = null;

    function fmt(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      if (startBtn) startBtn.textContent = 'Preview Timer';
    }

    function setMinutes(mins) {
      stopTimer();
      totalSec = Number(mins) * 60;
      remaining = totalSec;
      if (readout) readout.textContent = fmt(remaining);
      if (label) label.textContent = `${mins}-Minute Pomodoro Focus · Soft Stream Sound or Silent Mode`;
      for (const b of presetBtns) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-focus-min')) === Number(mins)));
      }
    }

    for (const b of presetBtns) {
      b.addEventListener('click', () => setMinutes(b.getAttribute('data-focus-min')));
    }

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (timerId) {
          stopTimer();
          return;
        }
        startBtn.textContent = 'Pause Preview';
        timerId = setInterval(() => {
          remaining = remaining > 0 ? remaining - 1 : totalSec;
          if (readout) readout.textContent = fmt(remaining);
        }, 1000);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Press Kit One-Click Copy Helpers
     ------------------------------------------------------------------------ */
  for (const btn of document.querySelectorAll('[data-copy-target]')) {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      const text = el.textContent.trim();
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        btn.textContent = 'Selected';
      }
      setTimeout(() => { btn.textContent = orig; }, 1800);
    });
  }
})();
