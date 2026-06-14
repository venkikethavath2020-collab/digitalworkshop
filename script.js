/* ============================================================
   THE DIGITAL WORKSHOP — interactions (vanilla, no deps)
   ============================================================ */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEEN_KEY = 'workshop_booted';
  const seen = (() => { try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; } })();

  $('#year').textContent = new Date().getFullYear();

  /* ---------- HERO TITLE: split into animated letters ---------- */
  const heroTitle = $('#heroTitle');
  const words = ['WELCOME', 'TO THE', 'DIGITAL', 'WORKSHOP'];
  heroTitle.innerHTML = words.map(w =>
    `<span class="word">${[...w].map(ch => ch === ' ' ? ' ' : `<span class="l">${ch}</span>`).join('')}</span>`
  ).join('<br>');
  const letters = $$('.l', heroTitle);

  const playHeroIn = () => {
    const hero = $('#top');
    hero.classList.add('in');
    if (reduce) { letters.forEach(l => { l.style.opacity = 1; l.style.transform = 'none'; }); }
    else {
      letters.forEach((l, i) => {
        l.style.transition = 'opacity .5s ease, transform .6s cubic-bezier(.2,1.2,.3,1)';
        l.style.transitionDelay = (i * 0.028) + 's';
        requestAnimationFrame(() => { l.style.opacity = 1; l.style.transform = 'none'; });
      });
    }
    // open the door shortly after the headline lands
    setTimeout(() => hero.classList.add('open'), reduce ? 0 : 700 + letters.length * 28);
  };

  /* ---------- BOOT SEQUENCE ---------- */
  const boot = $('#boot');
  const term = $('#bootTerm');
  const bar = $('#bootBar');
  const skip = $('#bootSkip');

  const finishBoot = () => {
    boot.classList.add('done');
    document.body.classList.remove('booting');
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch {}
    playHeroIn();
    setTimeout(() => boot.remove(), 700);
  };

  skip.addEventListener('click', finishBoot);

  if (seen || reduce) {
    // Already entered this session (or reduced motion) — skip straight in
    boot.style.display = 'none';
    document.body.classList.remove('booting');
    playHeroIn();
  } else {
    const steps = [
      ['> initializing workshop', 'OK'],
      ['> loading tools', 'OK'],
      ['> loading projects', 'OK'],
      ['> calibrating machines', 'OK'],
      ['> loading systems', 'OK'],
      ['> workshop ready', '✦'],
    ];
    let i = 0;
    const typeLine = (text, ok, done) => {
      const line = document.createElement('div');
      line.className = 'boot-line show';
      const span = document.createElement('span'); line.appendChild(span);
      term.appendChild(line);
      let c = 0;
      const tick = () => {
        span.textContent = text.slice(0, ++c);
        if (c < text.length) { setTimeout(tick, 22); }
        else {
          const okEl = document.createElement('span'); okEl.className = 'ok'; okEl.textContent = '[ ' + ok + ' ]';
          line.appendChild(okEl);
          done();
        }
      };
      tick();
    };
    const run = () => {
      if (i >= steps.length) { setTimeout(finishBoot, 500); return; }
      bar.style.width = Math.round(((i + 1) / steps.length) * 100) + '%';
      typeLine(steps[i][0], steps[i][1], () => { i++; setTimeout(run, 230); });
    };
    setTimeout(run, 350);
    // safety: never trap the user
    setTimeout(() => { if (!boot.classList.contains('done')) finishBoot(); }, 9000);
  }

  /* ---------- STICKY HEADER ---------- */
  const header = $('#header');
  addEventListener('scroll', () => {
    header.classList.toggle('show', scrollY > innerHeight * 0.7);
  }, { passive: true });

  /* mobile menu (simple toggle of nav visibility) */
  const hdMenu = $('#hdMenu');
  const hdNav = $('#hdNav');
  hdMenu.addEventListener('click', () => {
    const open = hdNav.style.display === 'flex';
    hdNav.style.cssText = open ? '' : 'display:flex; position:absolute; top:100%; right:0; left:0; flex-direction:column; gap:0; background:var(--char-850); border-bottom:1px solid var(--steel); padding:10px 28px 18px;';
  });
  $$('#hdNav a').forEach(a => a.addEventListener('click', () => { if (innerWidth <= 920) hdNav.style.cssText = ''; }));

  /* ---------- REVEAL + SVG DRAW ON SCROLL ---------- */
  // measure path lengths for draw-in
  $$('[data-draw]').forEach(svg => {
    $$('path,line,circle,rect,polyline', svg).forEach(p => {
      try { const len = Math.ceil(p.getTotalLength?.() || 0); if (len) { p.style.setProperty('--len', len); } } catch {}
    });
  });
  if (reduce) {
    $$('[data-reveal],[data-draw]').forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal],[data-draw]').forEach(el => io.observe(el));
  }

  /* ---------- LOGBOOK FOLDERS ---------- */
  $$('.folder').forEach(folder => {
    const tab = $('.folder-tab', folder);
    const body = $('.folder-body', folder);
    tab.addEventListener('click', (e) => {
      if (e.target.closest('.folder-live')) return; // let the live-site link work normally
      const open = folder.classList.toggle('open');
      body.style.maxHeight = open ? body.scrollHeight + 'px' : null;
    });
  });

  /* ---------- ORDER FORM ---------- */
  const form = $('#orderForm');
  const msg = $('#formMsg');
  $('#startBtn')?.addEventListener('click', (e) => { e.preventDefault(); $('#o-name')?.focus(); });
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#o-name'), phone = $('#o-phone'), idea = $('#o-idea');
      let ok = true;
      [name, phone, idea].forEach(f => { const bad = !f.value.trim(); f.classList.toggle('bad', bad); if (bad) ok = false; });
      if (!ok) { msg.textContent = '⚠ Fill in name, phone, and your project idea.'; msg.className = 'form-msg err'; return; }
      const subject = encodeURIComponent('New Work Order — ' + name.value);
      const body = encodeURIComponent(
        `WORK ORDER\n----------\nName: ${name.value}\nBusiness: ${$('#o-biz').value || '—'}\nPhone: ${phone.value}\nBudget: ${$('#o-budget').value || '—'}\nTimeline: ${$('#o-time').value || '—'}\n\nProject Idea:\n${idea.value}`
      );
      msg.textContent = '✦ Work order logged. Opening your email to send…';
      msg.className = 'form-msg ok';
      location.href = `mailto:venkikethavath2020@gmail.com?subject=${subject}&body=${body}`;
      form.reset();
    });
  }

  /* ---------- DUST PARTICLES ---------- */
  const canvas = $('#dust');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w, h, parts, raf;
    const N = Math.min(70, Math.floor(innerWidth / 22));
    const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
    const make = () => parts = Array.from({ length: N }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.18, vy: -(Math.random() * 0.22 + 0.04),
      a: Math.random() * 0.4 + 0.08,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        if (p.x < -5) p.x = w + 5; if (p.x > w + 5) p.x = -5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(245,200,120,${p.a})`; ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    resize(); make(); draw();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); make(); }, 200); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else draw(); });
  }

  /* ---------- MACHINE ILLUSTRATIONS (animated SVG) ---------- */
  // Shared style: charcoal stage, amber/blue line-work, a moving part + output items rising.
  const ST = 'fill:none;stroke:#7fd4f0;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round';
  const AM = '#f5a623';

  const machineSVG = {
    // 001 — camera machine: lens iris spins, photos drop into a tray
    camera: () => `
      <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g style="${ST}">
          <rect x="60" y="40" width="200" height="120" rx="6"/>
          <rect x="92" y="22" width="50" height="20" rx="3"/>
          <path d="M40 160h240M50 160v40h220v-40"/>
          <line x1="80" y1="200" x2="80" y2="220"/><line x1="240" y1="200" x2="240" y2="220"/>
        </g>
        <!-- spinning lens -->
        <g transform="translate(160,100)">
          <circle r="42" style="${ST}"/>
          <g class="ws-spin" style="transform-origin:0 0">
            <circle r="30" style="${ST};stroke:${AM}"/>
            <g stroke="${AM}" stroke-width="1.2">
              <line x1="0" y1="-30" x2="0" y2="-12"/><line x1="26" y1="-15" x2="10" y2="-6"/>
              <line x1="26" y1="15" x2="10" y2="6"/><line x1="0" y1="30" x2="0" y2="12"/>
              <line x1="-26" y1="15" x2="-10" y2="6"/><line x1="-26" y1="-15" x2="-10" y2="-6"/>
            </g>
            <circle r="11" fill="${AM}" opacity=".25"/>
          </g>
          <circle r="4" fill="${AM}"/>
        </g>
        <!-- flash -->
        <circle cx="245" cy="58" r="5" fill="${AM}"><animate attributeName="opacity" values="1;.15;1" dur="1.3s" repeatCount="indefinite"/></circle>
        <!-- photos rising into tray -->
        <g>
          <g class="ws-rise" style="--d:0s"><rect x="120" y="230" width="34" height="26" rx="2" fill="#16191e" stroke="${AM}" stroke-width="1.4"/><line x1="124" y1="250" x2="150" y2="250" stroke="#7fd4f0"/></g>
          <g class="ws-rise" style="--d:1s"><rect x="166" y="230" width="34" height="26" rx="2" fill="#16191e" stroke="#7fd4f0" stroke-width="1.4"/><circle cx="174" cy="240" r="3" fill="${AM}"/></g>
          <g class="ws-rise" style="--d:2s"><rect x="143" y="230" width="34" height="26" rx="2" fill="#16191e" stroke="${AM}" stroke-width="1.4"/></g>
        </g>
      </svg>`,

    // 002 — document machine: gears turn, printed pages slide out
    doc: () => `
      <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g style="${ST}">
          <rect x="50" y="60" width="220" height="100" rx="6"/>
          <path d="M50 130h220"/>
          <rect x="70" y="180" width="180" height="14" rx="3"/>
        </g>
        <!-- two gears -->
        <g transform="translate(110,100)" class="ws-spin" style="transform-origin:0 0">
          <circle r="26" style="${ST};stroke:${AM}"/><circle r="8" style="${ST};stroke:${AM}"/>
          <g stroke="${AM}" stroke-width="3"><line x1="0" y1="-30" x2="0" y2="-22"/><line x1="0" y1="30" x2="0" y2="22"/><line x1="-30" y1="0" x2="-22" y2="0"/><line x1="30" y1="0" x2="22" y2="0"/><line x1="-21" y1="-21" x2="-15" y2="-15"/><line x1="21" y1="21" x2="15" y2="15"/><line x1="21" y1="-21" x2="15" y2="-15"/><line x1="-21" y1="21" x2="-15" y2="15"/></g>
        </g>
        <g transform="translate(165,118)" class="ws-spin-rev" style="transform-origin:0 0">
          <circle r="18" style="${ST}"/><circle r="6" style="${ST}"/>
          <g stroke="#7fd4f0" stroke-width="3"><line x1="0" y1="-21" x2="0" y2="-15"/><line x1="0" y1="21" x2="0" y2="15"/><line x1="-21" y1="0" x2="-15" y2="0"/><line x1="21" y1="0" x2="15" y2="0"/></g>
        </g>
        <!-- pages sliding out from slot -->
        <g>
          <g class="ws-slide" style="--d:0s"><rect x="60" y="200" width="40" height="52" rx="2" fill="#16191e" stroke="${AM}" stroke-width="1.4"/><line x1="66" y1="214" x2="94" y2="214" stroke="#7fd4f0"/><line x1="66" y1="224" x2="94" y2="224" stroke="#7fd4f0"/><line x1="66" y1="234" x2="86" y2="234" stroke="#7fd4f0"/></g>
          <g class="ws-slide" style="--d:1.6s"><rect x="60" y="200" width="40" height="52" rx="2" fill="#16191e" stroke="#7fd4f0" stroke-width="1.4"/><line x1="66" y1="214" x2="94" y2="214" stroke="${AM}"/><line x1="66" y1="224" x2="90" y2="224" stroke="#7fd4f0"/></g>
        </g>
      </svg>`,

    // 003 — lead machine: radar sweeps, customer pings rise as enquiries
    leads: () => `
      <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g style="${ST}">
          <rect x="55" y="50" width="210" height="120" rx="6"/>
          <path d="M55 170l-12 40h234l-12-40"/>
        </g>
        <!-- radar dish -->
        <g transform="translate(160,110)">
          <circle r="48" style="${ST}"/><circle r="32" style="${ST}"/><circle r="16" style="${ST}"/>
          <line x1="-48" y1="0" x2="48" y2="0" style="${ST};opacity:.5"/><line x1="0" y1="-48" x2="0" y2="48" style="${ST};opacity:.5"/>
          <g class="ws-spin" style="transform-origin:0 0">
            <path d="M0 0 L40 -16 A44 44 0 0 1 40 16 Z" fill="${AM}" opacity=".22"/>
            <line x1="0" y1="0" x2="46" y2="0" stroke="${AM}" stroke-width="2"/>
          </g>
          <circle r="3.5" fill="${AM}"/>
        </g>
        <!-- enquiry pings rising -->
        <g>
          <g class="ws-rise" style="--d:0s"><circle cx="100" cy="235" r="9" fill="none" stroke="${AM}" stroke-width="1.6"/><path d="M96 235l3 3 5-6" stroke="${AM}" stroke-width="1.6" fill="none"/></g>
          <g class="ws-rise" style="--d:1.1s"><circle cx="160" cy="235" r="9" fill="none" stroke="#7fd4f0" stroke-width="1.6"/><path d="M156 235l3 3 5-6" stroke="#7fd4f0" stroke-width="1.6" fill="none"/></g>
          <g class="ws-rise" style="--d:2.2s"><circle cx="220" cy="235" r="9" fill="none" stroke="${AM}" stroke-width="1.6"/><path d="M216 235l3 3 5-6" stroke="${AM}" stroke-width="1.6" fill="none"/></g>
        </g>
      </svg>`,

    // 004 — magnet press: a stamping arm presses keepsakes; finished magnets rise
    magnet: () => `
      <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g style="${ST}">
          <rect x="50" y="40" width="220" height="118" rx="6"/>
          <path d="M50 158l-10 42h240l-10-42"/>
          <line x1="90" y1="40" x2="90" y2="20"/><line x1="230" y1="40" x2="230" y2="20"/><line x1="70" y1="20" x2="250" y2="20"/>
        </g>
        <!-- stamping press arm -->
        <g class="ws-press" style="transform-origin:160px 60px">
          <rect x="138" y="48" width="44" height="40" rx="3" style="${ST};stroke:${AM}"/>
          <line x1="160" y1="20" x2="160" y2="48" style="${ST};stroke:${AM};stroke-width:3"/>
        </g>
        <!-- horseshoe magnet emblem -->
        <g transform="translate(160,120)">
          <path d="M-22 18 A22 22 0 1 1 22 18" style="${ST};stroke:${AM};stroke-width:3" fill="none"/>
          <line x1="-22" y1="18" x2="-22" y2="30" style="stroke:${AM};stroke-width:3"/>
          <line x1="22" y1="18" x2="22" y2="30" style="stroke:#7fd4f0;stroke-width:3"/>
          <rect x="-26" y="28" width="9" height="7" fill="${AM}"/><rect x="17" y="28" width="9" height="7" fill="#7fd4f0"/>
        </g>
        <!-- finished keepsakes rising -->
        <g>
          <g class="ws-rise" style="--d:0s"><rect x="92" y="230" width="30" height="30" rx="4" fill="#16191e" stroke="${AM}" stroke-width="1.6"/><path d="M100 245h14M107 238v14" stroke="#7fd4f0" stroke-width="1.4"/></g>
          <g class="ws-rise" style="--d:1.3s"><circle cx="160" cy="245" r="15" fill="#16191e" stroke="#7fd4f0" stroke-width="1.6"/><circle cx="160" cy="234" r="4" fill="none" stroke="${AM}" stroke-width="1.4"/></g>
          <g class="ws-rise" style="--d:2.4s"><rect x="190" y="230" width="30" height="30" rx="4" fill="#16191e" stroke="${AM}" stroke-width="1.6"/><path d="M198 245l5-6 5 6 4-4" stroke="${AM}" stroke-width="1.4" fill="none"/></g>
        </g>
      </svg>`,

    // 005 — plumbing rig: valve wheel turns, water droplets flow through pipes
    plumb: () => `
      <svg viewBox="0 0 320 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g style="${ST}">
          <rect x="50" y="46" width="220" height="116" rx="6"/>
          <path d="M50 162l-8 40h236l-8-40"/>
        </g>
        <!-- pipe run with elbows -->
        <g style="${ST};stroke-width:6;stroke:#7fd4f0">
          <path d="M70 80h70v40h70v40h40"/>
        </g>
        <g style="${ST};stroke-width:6;stroke:#7fd4f0">
          <circle cx="70" cy="80" r="3" fill="#7fd4f0"/>
        </g>
        <!-- valve wheel -->
        <g transform="translate(140,80)" class="ws-spin" style="transform-origin:0 0">
          <circle r="18" style="${ST};stroke:${AM};stroke-width:2"/>
          <line x1="-18" y1="0" x2="18" y2="0" style="stroke:${AM};stroke-width:2"/>
          <line x1="0" y1="-18" x2="0" y2="18" style="stroke:${AM};stroke-width:2"/>
          <line x1="-13" y1="-13" x2="13" y2="13" style="stroke:${AM};stroke-width:2"/>
          <line x1="13" y1="-13" x2="-13" y2="13" style="stroke:${AM};stroke-width:2"/>
        </g>
        <circle cx="140" cy="80" r="4" fill="${AM}"/>
        <!-- pressure gauge -->
        <g transform="translate(210,120)">
          <circle r="14" style="${ST};stroke:${AM}"/>
          <line x1="0" y1="0" x2="7" y2="-7" style="stroke:${AM};stroke-width:2"><animateTransform attributeName="transform" type="rotate" values="-40;40;-40" dur="2.4s" repeatCount="indefinite"/></line>
        </g>
        <!-- water droplets flowing along the pipe -->
        <g fill="#7fd4f0">
          <path class="ws-flow" style="--d:0s" d="M0 0 q-4 -6 0 -10 q4 4 0 10z" transform="translate(70,80)"/>
          <path class="ws-flow" style="--d:1s" d="M0 0 q-4 -6 0 -10 q4 4 0 10z" transform="translate(70,80)"/>
          <path class="ws-flow" style="--d:2s" d="M0 0 q-4 -6 0 -10 q4 4 0 10z" transform="translate(70,80)"/>
        </g>
        <!-- output: working tap droplets -->
        <g>
          <g class="ws-rise" style="--d:.4s"><path d="M150 250 q-6 -9 0 -15 q6 6 0 15z" fill="${AM}"/></g>
          <g class="ws-rise" style="--d:1.6s"><path d="M170 250 q-6 -9 0 -15 q6 6 0 15z" fill="#7fd4f0"/></g>
        </g>
      </svg>`,
  };

  // inject CSS keyframes used by the machines
  const mStyle = document.createElement('style');
  mStyle.textContent = `
    .ws-spin { animation: wsSpin 7s linear infinite; }
    .ws-spin-rev { animation: wsSpin 5s linear infinite reverse; }
    @keyframes wsSpin { to { transform: rotate(360deg); } }
    .ws-rise { animation: wsRise 3s var(--d,0s) ease-in infinite; opacity: 0; }
    @keyframes wsRise { 0%{ transform: translateY(0); opacity:0 } 15%{opacity:1} 70%{opacity:1} 100%{ transform: translateY(-86px); opacity:0 } }
    .ws-slide { animation: wsSlide 3.2s var(--d,0s) ease-in-out infinite; opacity: 0; }
    @keyframes wsSlide { 0%{ transform: translateX(0); opacity:0 } 12%{opacity:1} 75%{opacity:1} 100%{ transform: translateX(150px); opacity:0 } }
    .ws-press { animation: wsPress 1.8s ease-in-out infinite; }
    @keyframes wsPress { 0%,100%{ transform: translateY(0) } 45%{ transform: translateY(34px) } 60%{ transform: translateY(34px) } }
    .ws-flow { animation: wsFlow 3s var(--d,0s) linear infinite; opacity: 0; offset-path: path('M0 0 h70 v40 h70 v40 h40'); }
    @keyframes wsFlow { 0%{ offset-distance: 0%; opacity:0 } 8%{opacity:1} 92%{opacity:1} 100%{ offset-distance: 100%; opacity:0 } }
    @media (prefers-reduced-motion: reduce){ .ws-spin,.ws-spin-rev,.ws-rise,.ws-slide,.ws-press,.ws-flow{ animation:none } .ws-rise,.ws-slide,.ws-flow{ opacity:1 } }`;
  document.head.appendChild(mStyle);

  $$('[data-machine]').forEach(stage => {
    const kind = stage.dataset.machine;
    if (machineSVG[kind]) stage.innerHTML = machineSVG[kind]();
  });

  /* ---------- smooth-scroll with header offset ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      scrollTo({ top: t.getBoundingClientRect().top + scrollY - 64, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
