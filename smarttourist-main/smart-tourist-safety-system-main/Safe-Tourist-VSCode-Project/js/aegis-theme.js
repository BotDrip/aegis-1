'use strict';
/* ============================================================================
   AEGISTRAVEL · MULTI-THEME + DARK/LIGHT MODE & PARTICLE ENGINE
   ----------------------------------------------------------------------------
   Additive, zero-regression theme engine supporting 5 themes × 2 modes:
     1. nebula      (Default Cyber / Editorial)
     2. uttarakhand (Himalayan Alpine)
     3. beaches     (Coastal Azure)
     4. sakura      (Pink Japan)
     5. aegis       (Classic Command)

   Persists `data-theme` and `data-mode` ("dark" | "light") in localStorage,
   syncs `body.light` + `#themeToggle` for full backward compatibility, injects
   the Theme & Appearance Switcher into both Landing and App topbars, and
   renders theme-specific cursor/ambient particles on `#fxThemeParticles`.
   ========================================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const THEME_KEY = 'aegis_theme_v1';
  const MODE_KEY = 'sts_theme';

  const THEMES = [
    { id: 'nebula',      label: 'Nebula · Editorial' },
    { id: 'uttarakhand', label: 'Uttarakhand · Alpine' },
    { id: 'beaches',     label: 'Beaches · Coastal' },
    { id: 'sakura',      label: 'Sakura · Pink Japan' },
    { id: 'aegis',       label: 'Aegis · Tactical' }
  ];

  const state = {
    theme: 'nebula',
    mode: 'dark',
    particles: [],
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    mx: -9999,
    my: -9999,
    unsub: null
  };

  const reduceMotion = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function loadPrefs() {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme && THEMES.some(t => t.id === savedTheme)) state.theme = savedTheme;
      const savedMode = localStorage.getItem(MODE_KEY);
      if (savedMode === 'light' || savedMode === 'dark') state.mode = savedMode;
    } catch (e) {}
  }

  function applyTheme(themeId, mode, silent) {
    if (themeId && THEMES.some(t => t.id === themeId)) state.theme = themeId;
    if (mode === 'light' || mode === 'dark') state.mode = mode;

    const isLight = state.mode === 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-mode', state.mode);
    if (document.body) {
      document.body.setAttribute('data-theme', state.theme);
      document.body.setAttribute('data-mode', state.mode);
      document.body.classList.toggle('light', isLight);
    }

    try {
      localStorage.setItem(THEME_KEY, state.theme);
      localStorage.setItem(MODE_KEY, state.mode);
    } catch (e) {}

    // Sync existing controls & newly injected switchers
    const legacyBtn = $('themeToggle');
    if (legacyBtn) legacyBtn.textContent = isLight ? '☀' : '☾';

    document.querySelectorAll('.theme-select').forEach(sel => {
      if (sel.value !== state.theme) sel.value = state.theme;
    });
    document.querySelectorAll('.mode-pill-btn').forEach(btn => {
      btn.innerHTML = isLight ? '☀ <span>LIGHT</span>' : '☾ <span>DARK</span>';
      btn.setAttribute('aria-label', 'Switch to ' + (isLight ? 'dark' : 'light') + ' mode');
    });

    const badge = $('heroMetaTheme');
    if (badge) {
      const meta = THEMES.find(t => t.id === state.theme) || THEMES[0];
      badge.textContent = meta.label.toUpperCase() + ' · ' + state.mode.toUpperCase();
    }

    seedThemeParticles();
    if (!silent && typeof toast === 'function') {
      const meta = THEMES.find(t => t.id === state.theme);
      toast((meta ? meta.label : state.theme) + ' (' + state.mode + ')', 'info');
    }
  }

  window.aegisSetTheme = function (themeId) { applyTheme(themeId, state.mode, false); };
  window.aegisSetMode = function (mode) { applyTheme(state.theme, mode, false); };
  window.aegisGetTheme = function () { return { theme: state.theme, mode: state.mode }; };

  // Enhance existing toggleTheme() so it stays synced with data-mode
  window.toggleTheme = function () {
    applyTheme(state.theme, state.mode === 'light' ? 'dark' : 'light', true);
  };

  /* ------------------------------------------------ Theme Switcher UI Mount */
  function switcherHTML(idSuffix) {
    const opts = THEMES.map(t =>
      '<option value="' + t.id + '"' + (t.id === state.theme ? ' selected' : '') + '>' + t.label + '</option>'
    ).join('');
    const isLight = state.mode === 'light';
    return '<div class="theme-switcher" id="themeSwitcher_' + idSuffix + '">' +
      '<select class="theme-select" aria-label="Select visual theme" onchange="aegisSetTheme(this.value)">' + opts + '</select>' +
      '<button type="button" class="mode-pill-btn" onclick="toggleTheme()">' +
        (isLight ? '☀ <span>LIGHT</span>' : '☾ <span>DARK</span>') +
      '</button>' +
    '</div>';
  }

  function mountSwitchers() {
    const landingNav = document.querySelector('#landing .nav-right');
    if (landingNav && !$('themeSwitcher_landing')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = switcherHTML('landing');
      landingNav.insertBefore(wrap.firstChild, landingNav.firstChild);
    }
    const appTopbar = document.querySelector('#app .topbar-right');
    if (appTopbar && !$('themeSwitcher_app')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = switcherHTML('app');
      const themeBtn = $('themeToggle');
      if (themeBtn && themeBtn.parentNode === appTopbar) {
        appTopbar.insertBefore(wrap.firstChild, themeBtn);
      } else {
        appTopbar.insertBefore(wrap.firstChild, appTopbar.firstChild);
      }
    }
  }

  /* -------------------------------------------- Theme Particle Canvas Layer */
  function ensureParticleCanvas() {
    if (!state.canvas) {
      let c = $('fxThemeParticles');
      if (!c) {
        c = document.createElement('canvas');
        c.id = 'fxThemeParticles';
        c.setAttribute('aria-hidden', 'true');
        c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:0;';
        document.body.insertBefore(c, document.body.firstChild);
      }
      state.canvas = c;
      state.ctx = c.getContext('2d');
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
      window.addEventListener('pointermove', (ev) => {
        state.mx = ev.clientX;
        state.my = ev.clientY;
        const scenic = document.querySelector('.scenic-layer');
        if (scenic && !reduceMotion() && !(window.Aegis && window.Aegis.lite)) {
          const px = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * -18;
          const py = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * -14;
          scenic.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
        }
      }, { passive: true });
    }
  }

  function resizeCanvas() {
    if (!state.canvas || !state.ctx) return;
    state.dpr = Math.min(1.6, window.devicePixelRatio || 1);
    state.w = window.innerWidth;
    state.h = window.innerHeight;
    state.canvas.width = Math.floor(state.w * state.dpr);
    state.canvas.height = Math.floor(state.h * state.dpr);
    state.canvas.style.width = state.w + 'px';
    state.canvas.style.height = state.h + 'px';
    state.ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function seedThemeParticles() {
    if (!state.canvas) return;
    const mobile = window.innerWidth <= 768;
    const count = state.theme === 'aegis' ? 0 : (mobile ? 38 : 78);
    state.particles = [];
    for (let i = 0; i < count; i++) {
      const x = Math.random() * state.w;
      const y = Math.random() * state.h;
      state.particles.push({
        x, y, hx: x, hy: y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: state.theme === 'sakura' ? (0.45 + Math.random() * 0.75)
          : state.theme === 'uttarakhand' ? (0.25 + Math.random() * 0.5)
          : (Math.random() - 0.5) * 0.3,
        r: state.theme === 'sakura' ? (2.6 + Math.random() * 2.8) : (1.1 + Math.random() * 1.9),
        ang: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        a: 0.22 + Math.random() * 0.5
      });
    }
  }

  function drawThemeParticles() {
    const ctx = state.ctx;
    if (!ctx) return;
    if (window.Aegis && window.Aegis.lite) {
      ctx.clearRect(0, 0, state.w, state.h);
      return;
    }
    ctx.clearRect(0, 0, state.w, state.h);
    if (!state.particles.length) return;

    const isLight = state.mode === 'light';
    const th = state.theme;
    const color = th === 'sakura'
      ? (isLight ? '#db2777' : '#ff6b9d')
      : th === 'uttarakhand'
        ? (isLight ? '#0f766e' : '#a7f3d0')
        : th === 'beaches'
          ? (isLight ? '#0891b2' : '#22d3ee')
          : (isLight ? '#6366f1' : '#a78bfa');

    ctx.fillStyle = color;
    const r2 = 120 * 120;

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const dx = p.x - state.mx;
      const dy = p.y - state.my;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2 && d2 > 0) {
        const d = Math.sqrt(d2);
        const f = (1 - d / 120) * 2.2;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }

      if (th === 'nebula') {
        p.vx = (p.vx + (p.hx - p.x) * 0.02) * 0.9;
        p.vy = (p.vy + (p.hy - p.y) * 0.02) * 0.9;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        p.x += p.vx + Math.sin(p.ang) * 0.25;
        p.y += p.vy;
        p.vx *= 0.96;
        p.ang += p.spin;
        if (p.y > state.h + 12) { p.y = -12; p.x = Math.random() * state.w; }
        if (p.y < -14) { p.y = state.h + 12; }
        if (p.x > state.w + 12) p.x = -12;
        if (p.x < -12) p.x = state.w + 12;
      }

      ctx.globalAlpha = p.a;
      if (th === 'sakura') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillRect(p.x, p.y, p.r, p.r);
      }
    }
    ctx.globalAlpha = 1;
  }

  function boot() {
    loadPrefs();
    ensureParticleCanvas();
    mountSwitchers();
    applyTheme(state.theme, state.mode, true);

    if (!reduceMotion()) {
      if (window.Aegis && window.Aegis.ticker) {
        state.unsub = window.Aegis.ticker.add(drawThemeParticles);
      } else {
        function loop() {
          drawThemeParticles();
          requestAnimationFrame(loop);
        }
        requestAnimationFrame(loop);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
