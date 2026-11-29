'use strict';
/* ============================================================================
   AEGISTRAVEL v9.1 · CINEMATIC ARRIVAL EXPERIENCE
   ----------------------------------------------------------------------------
   A two-phase immersive intro that sits BEFORE the existing #landing screen:

   1. THE DARK THRESHOLD (Valente-inspired)
      • Full-screen obsidian canvas with oversized condensed serif "AEGIS" title
      • Interactive dot-matrix particle portrait of India Gate that physically
        disperses away from the cursor in real-time (Canvas 2D, locked 60fps)
      • Corner HUD metadata: live coordinates, MLRisk status, telemetry, clock
      • Magnetic "ENTER EXPERIENCE" spring-physics trigger button

   2. THE SUNLIT REVEAL (Lysning-inspired)
      • GSAP timeline dissolves particles → warm gradient landscape atmosphere
      • Editorial serif headlines with staggered reveal
      • Ambient drifting mist, parallax layers, light rays
      • Smooth transition into the existing #landing content

   Performance: Adaptive particle density by viewport + DPR, batched Canvas
   rendering (no per-particle string allocations), respects prefers-reduced-motion
   and Lite Mode.
   ========================================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const Aegis = (window.Aegis = window.Aegis || {});

  /* ---------------------------------------------------------------- config */
  const CFG = {
    particleCount: 4200,
    mobileParticles: 1600,
    disperseRadius: 140,
    disperseForce: 8,
    returnSpeed: 0.045,
    friction: 0.88,
    dotSize: 1.6,
    mobileDotSize: 1.25,
    magnetRadius: 180,
    magnetStrength: 0.12
  };

  const reduceMotion = () =>
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const isMobile = () => window.innerWidth <= 768;

  /* ============================================================ INDIA GATE
     Procedural dot-matrix silhouette of India Gate. */
  function generateMonumentPoints(cx, cy, scale, count) {
    const pts = [];
    const shapes = [
      { type: 'rect', x: -0.22, y: -0.5, w: 0.44, h: 0.85, weight: 35 },
      { type: 'rect', x: -0.22, y: -0.5, w: 0.08, h: 0.85, weight: 12 },
      { type: 'rect', x: 0.14, y: -0.5, w: 0.08, h: 0.85, weight: 12 },
      { type: 'rect', x: -0.28, y: -0.55, w: 0.56, h: 0.08, weight: 10 },
      { type: 'rect', x: -0.08, y: -0.65, w: 0.16, h: 0.12, weight: 6 },
      { type: 'rect', x: -0.15, y: -0.58, w: 0.30, h: 0.05, weight: 5 },
      { type: 'rect', x: -0.30, y: 0.35, w: 0.60, h: 0.08, weight: 8 },
      { type: 'rect', x: -0.35, y: 0.40, w: 0.70, h: 0.04, weight: 5 },
      { type: 'rect', x: -0.42, y: -0.15, w: 0.12, h: 0.52, weight: 4 },
      { type: 'rect', x: 0.30, y: -0.15, w: 0.12, h: 0.52, weight: 4 },
      { type: 'scatter', x: -0.60, y: -0.75, w: 1.20, h: 1.25, weight: 8 }
    ];

    const totalWeight = shapes.reduce((s, sh) => s + sh.weight, 0);
    let attempts = 0;
    const maxAttempts = count * 4;

    while (pts.length < count && attempts < maxAttempts) {
      attempts++;
      let r = Math.random() * totalWeight;
      let shape = shapes[0];
      for (let s = 0; s < shapes.length; s++) {
        r -= shapes[s].weight;
        if (r <= 0) { shape = shapes[s]; break; }
      }

      const px = shape.x + Math.random() * shape.w;
      const py = shape.y + Math.random() * shape.h;
      if (shape.type === 'scatter' && Math.random() > 0.4) continue;

      // Cut out the semicircular arch opening
      const archBottom = 0.35;
      const archW = 0.12;
      const archH = 0.42;
      const relX = px / archW;
      const relY = (py - (archBottom - archH)) / archH;
      if (relY >= 0 && relY <= 1 && Math.abs(relX) < 1) {
        const archTop = 1 - Math.sqrt(1 - relX * relX);
        if (relY > archTop) continue;
      }

      const sizeMult = isMobile() ? CFG.mobileDotSize : CFG.dotSize;
      pts.push({
        homeX: cx + px * scale,
        homeY: cy + py * scale,
        x: cx + px * scale,
        y: cy + py * scale,
        vx: 0,
        vy: 0,
        brightness: 0.3 + Math.random() * 0.7,
        size: (0.65 + Math.random() * 1.1) * sizeMult
      });
    }
    return pts;
  }

  /* ============================================================ PARTICLE SYSTEM */
  let particles = [];
  let canvas, ctx, dpr, W, H;
  let mouseX = -9999, mouseY = -9999;
  let arrivalActive = false;
  let tickerUnsub = null;
  let hudInterval = null;
  let revealTimers = [];
  let revealTl = null;

  function clearRevealTimers() {
    revealTimers.forEach((id) => clearTimeout(id));
    revealTimers = [];
    if (revealTl && typeof revealTl.kill === 'function') {
      revealTl.kill();
      revealTl = null;
    }
  }

  function initCanvas() {
    canvas = $('arrivalCanvas');
    if (!canvas) return false;
    ctx = canvas.getContext('2d');
    if (!ctx) return false;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    resizeCanvas();
    return true;
  }

  function resizeCanvas() {
    if (!canvas) return;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticles() {
    const count = isMobile() ? CFG.mobileParticles : CFG.particleCount;
    const cx = W * 0.5;
    const cy = H * 0.48;
    const scale = Math.min(W, H) * (isMobile() ? 0.65 : 0.55);
    particles = generateMonumentPoints(cx, cy, scale, count);
  }

  function drawParticles() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    const dispR = CFG.disperseRadius;
    const dispR2 = dispR * dispR;

    // Two-pass fillStyle batching eliminates 4,200 string allocations/frame
    ctx.fillStyle = '#E8F6FB';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const d2 = dx * dx + dy * dy;

      if (d2 < dispR2 && d2 > 0) {
        const dist = Math.sqrt(d2);
        const force = (1 - dist / dispR) * CFG.disperseForce;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      p.vx = (p.vx + (p.homeX - p.x) * CFG.returnSpeed) * CFG.friction;
      p.vy = (p.vy + (p.homeY - p.y) * CFG.returnSpeed) * CFG.friction;
      p.x += p.vx;
      p.y += p.vy;

      const dispX = p.x - p.homeX;
      const dispY = p.y - p.homeY;
      const disp2 = dispX * dispX + dispY * dispY;
      p._displaced = disp2 > 400;
      if (p._displaced) continue;

      ctx.globalAlpha = Math.max(0.12, p.brightness * 0.55);
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size * 1.35, p.size * 1.35);
    }

    ctx.fillStyle = '#00F0FF';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p._displaced) continue;
      ctx.globalAlpha = Math.min(1, p.brightness * 0.95);
      ctx.fillRect(p.x - p.size * 0.65, p.y - p.size * 0.65, p.size * 1.65, p.size * 1.65);
    }
    ctx.globalAlpha = 1;
  }

  /* ============================================================ CORNER HUD */
  function updateHUD() {
    const coordEl = $('arrHudCoord');
    const statusEl = $('arrHudStatus');
    const telEl = $('arrHudTel');
    const timeEl = $('arrHudTime');

    if (coordEl) {
      const lat = (19.076 + (Math.random() - 0.5) * 0.001).toFixed(4);
      const lng = (72.8777 + (Math.random() - 0.5) * 0.001).toFixed(4);
      coordEl.textContent = lat + '°N  ' + lng + '°E';
    }
    if (statusEl) {
      if (typeof MLRisk !== 'undefined' && typeof MLRisk.classifyAt === 'function') {
        try {
          const c = MLRisk.classifyAt(19.076, 72.8777);
          statusEl.textContent = 'GRID ONLINE · ' + c.label + ' (' + c.score + '/100)';
        } catch (e) {
          statusEl.textContent = 'GRID ONLINE · ALL ZONES NOMINAL';
        }
      } else {
        statusEl.textContent = 'GRID ONLINE · ALL ZONES NOMINAL';
      }
    }
    if (telEl) {
      const regions = (typeof MLRisk !== 'undefined' && MLRisk.regions) ? MLRisk.regions.length : 36;
      const pings = 1180 + Math.floor(Math.random() * 60);
      telEl.textContent = regions + ' REGIONS · ' + pings + ' PINGS/MIN';
    }
    if (timeEl) {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      timeEl.textContent = h + ':' + m + ':' + s + ' IST';
    }
  }

  /* ============================================================ MAGNETIC BUTTON */
  function initMagneticButton() {
    const btn = $('arrivalEnter');
    if (!btn) return;

    btn.addEventListener('pointermove', (ev) => {
      if (Aegis.lite || reduceMotion()) return;
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = ev.clientX - cx;
      const dy = ev.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CFG.magnetRadius) {
        const pull = (1 - dist / CFG.magnetRadius) * CFG.magnetStrength;
        btn.style.transform = 'translate(' + (dx * pull) + 'px, ' + (dy * pull) + 'px) scale(1.04)';
      }
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });

    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      triggerSunlitReveal();
    });
  }

  /* ============================================================ FRAME LOOP */
  function arrivalFrame() {
    if (!arrivalActive) return;
    drawParticles();
  }

  function startArrival() {
    const arrivalEl = $('arrival');
    if (!arrivalEl) return;

    if (sessionStorage.getItem('aegis_arrival_seen') === '1') {
      arrivalEl.classList.add('hidden');
      return;
    }

    if (!initCanvas()) {
      arrivalEl.classList.add('hidden');
      return;
    }

    arrivalActive = true;

    if (reduceMotion()) {
      spawnParticles();
      drawParticles();
      updateHUD();
      initMagneticButton();
      arrivalEl.classList.add('arr-visible');
      return;
    }

    spawnParticles();
    updateHUD();
    hudInterval = setInterval(updateHUD, 1000);

    if (Aegis.ticker) {
      tickerUnsub = Aegis.ticker.add(arrivalFrame);
    } else {
      function fallbackLoop() {
        if (!arrivalActive) return;
        drawParticles();
        requestAnimationFrame(fallbackLoop);
      }
      requestAnimationFrame(fallbackLoop);
    }

    initMagneticButton();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    requestAnimationFrame(() => {
      const el = $('arrival');
      if (!el) return;
      el.classList.add('arr-visible');
      if (window.gsap) {
        window.gsap.fromTo('.arr-title', { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out' });
        window.gsap.fromTo('.arr-hud', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power2.out', delay: 0.15 });
        window.gsap.fromTo('#arrivalEnter', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.35 });
      }
    });
  }

  function onPointerMove(ev) {
    if (!arrivalActive) return;
    mouseX = ev.clientX;
    mouseY = ev.clientY;
  }

  function onResize() {
    if (!arrivalActive) return;
    resizeCanvas();
    spawnParticles();
  }

  /* ============================================================ SUNLIT REVEAL */
  function finishRevealCleanup() {
    const sunlitEl = $('sunlitReveal');
    const landingEl = $('landing');
    if (sunlitEl) {
      sunlitEl.classList.add('hidden');
      sunlitEl.classList.remove('sunlit-active', 'sunlit-fading');
      sunlitEl.style.opacity = '';
    }
    if (landingEl) {
      landingEl.classList.add('landing-revealed');
      if (window.gsap && !reduceMotion()) {
        window.gsap.fromTo(landingEl, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
    }
    if (canvas) { canvas.width = 1; canvas.height = 1; }
    particles = [];
  }

  function triggerSunlitReveal() {
    if (!arrivalActive) return;
    arrivalActive = false;
    sessionStorage.setItem('aegis_arrival_seen', '1');
    clearRevealTimers();

    if (tickerUnsub) { tickerUnsub(); tickerUnsub = null; }
    if (hudInterval) { clearInterval(hudInterval); hudInterval = null; }
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);

    const arrivalEl = $('arrival');
    const sunlitEl = $('sunlitReveal');

    if (!arrivalEl || !sunlitEl) {
      if (arrivalEl) arrivalEl.classList.add('hidden');
      return;
    }

    dissolveParticles();

    if (window.gsap && !reduceMotion()) {
      revealTl = window.gsap.timeline();
      revealTl
        .to(arrivalEl, {
          opacity: 0,
          duration: 0.95,
          ease: 'power2.inOut',
          onComplete: () => {
            arrivalEl.classList.add('hidden');
            arrivalEl.classList.remove('arr-visible');
            arrivalEl.style.opacity = '';
            sunlitEl.classList.remove('hidden');
            sunlitEl.classList.add('sunlit-active');
          }
        })
        .fromTo(sunlitEl, { opacity: 0 }, { opacity: 1, duration: 0.75, ease: 'power2.out' })
        .fromTo(
          sunlitEl.querySelectorAll('.sunlit-headline, .sunlit-sub, .sunlit-cta'),
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.16, ease: 'power3.out',
            onStart: function () {
              sunlitEl.querySelectorAll('.sunlit-headline, .sunlit-sub, .sunlit-cta').forEach(el => el.classList.add('sunlit-in'));
            }
          },
          '-=0.35'
        )
        .to(sunlitEl, {
          opacity: 0,
          duration: 1.0,
          delay: 2.6,
          ease: 'power2.inOut',
          onComplete: finishRevealCleanup
        });
      return;
    }

    // CSS fallback when GSAP is unavailable
    arrivalEl.classList.add('arr-dissolving');
    revealTimers.push(setTimeout(() => {
      arrivalEl.classList.add('hidden');
      arrivalEl.classList.remove('arr-dissolving', 'arr-visible');
      sunlitEl.classList.remove('hidden');
      sunlitEl.classList.add('sunlit-active');

      const headlines = sunlitEl.querySelectorAll('.sunlit-headline, .sunlit-sub, .sunlit-cta');
      headlines.forEach((el, i) => {
        el.style.transitionDelay = (0.2 + i * 0.18) + 's';
        el.classList.add('sunlit-in');
      });

      revealTimers.push(setTimeout(() => {
        sunlitEl.classList.add('sunlit-fading');
        revealTimers.push(setTimeout(finishRevealCleanup, 1200));
      }, 3600));
    }, 1000));
  }

  function dissolveParticles() {
    const cx = W / 2;
    const cy = H / 2;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      p.vx = (dx / dist) * (8 + Math.random() * 12);
      p.vy = (dy / dist) * (8 + Math.random() * 12);
      p.homeX = p.x + p.vx * 60;
      p.homeY = p.y + p.vy * 60;
    }

    let frames = 0;
    function dissolveFrame() {
      if (frames > 30 || !ctx) return;
      frames++;
      ctx.clearRect(0, 0, W, H);
      const alpha = 1 - frames / 30;
      ctx.fillStyle = '#00F0FF';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        ctx.globalAlpha = Math.max(0, alpha * p.brightness * 0.55);
        const s = p.size * (1 + frames * 0.04);
        ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s * 1.4, s * 1.4);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(dissolveFrame);
    }
    requestAnimationFrame(dissolveFrame);
  }

  /* ============================================================ SKIP ARRIVAL */
  window.aegisSkipArrival = function () {
    clearRevealTimers();
    const arrivalEl = $('arrival');
    if (arrivalEl && !arrivalEl.classList.contains('hidden')) {
      arrivalActive = false;
      sessionStorage.setItem('aegis_arrival_seen', '1');
      if (tickerUnsub) { tickerUnsub(); tickerUnsub = null; }
      if (hudInterval) { clearInterval(hudInterval); hudInterval = null; }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      arrivalEl.classList.add('hidden');
      arrivalEl.classList.remove('arr-dissolving', 'arr-visible');
    }
    finishRevealCleanup();
  };

  /* ============================================================ BOOT */
  function boot() {
    const landingEl = $('landing');
    const appEl = $('app');
    if (!landingEl || (appEl && !appEl.classList.contains('hidden'))) return;
    startArrival();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
