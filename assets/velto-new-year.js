/* Velto — Christmas & New Year decoration (snippets/velto-new-year.liquid):
   a Santa hat on the logo, a garland of twinkling lights under the header,
   gentle snow with a few golden sparkles, and fireworks over the homepage
   hero on Dec 31 and Jan 1 (Riga time). Red accents are pure CSS
   (assets/velto-new-year.css).
   Preview the fireworks on any day: add ?velto_fireworks=1 to the URL. */
(() => {
  if (window.veltoNewYear) return;
  window.veltoNewYear = true;

  let D = {};
  try {
    D = JSON.parse((document.getElementById('velto-ny-data') || {}).textContent || '{}');
  } catch (e) {}

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => !matchMedia('(min-width: 990px)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];

  const HAT =
    '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M9 44C10 26 19 10 36 8c10-1 18 5 21 15-4-4-10-5-14-1 3 6 5 13 6 22Z" fill="#d62839"/><path d="M36 8c10-1 18 5 21 15-4-4-10-5-14-1-2-6-4-10-7-14Z" fill="#a91d2c"/><circle cx="57" cy="25" r="6.5" fill="#f2f2f2"/><rect x="5" y="40" width="48" height="13" rx="6.5" fill="#f2f2f2"/><path d="M12 45h4M22 47h4M32 45h4M42 47h4" stroke="rgba(0,0,0,.12)" stroke-width="2" stroke-linecap="round"/></svg>';

  /* ---------- Santa hat on the logo ---------- */
  const hats = () =>
    document.querySelectorAll('.header__heading-logo-wrapper').forEach((w) => {
      if (w.querySelector('.velto-ny-hat')) return;
      const h = document.createElement('span');
      h.className = 'velto-ny-hat';
      h.innerHTML = HAT;
      w.appendChild(h);
    });

  /* ---------- garland of lights under the header ---------- */
  const BULBS = ['#ff4d5e', '#ffd166', '#4cd68a', '#5ab8ff', '#fff1c9'];
  const garland = () => {
    const host = document.querySelector('.header-wrapper');
    if (!host || host.querySelector(':scope > .velto-ny-garland')) return;
    const box = document.createElement('div');
    box.className = 'velto-ny-garland';
    box.setAttribute('aria-hidden', 'true');
    host.appendChild(box);

    let lastW = 0;
    const build = () => {
      const w = Math.round(host.getBoundingClientRect().width);
      if (!w || w === lastW) return;
      lastW = w;
      const phone = isPhone();
      const P = phone ? 72 : 112; // one swag of the wire
      const sag = phone ? 9 : 13;
      const n = Math.max(2, Math.round(w / P));
      const p = w / n;
      const y = (t) => 2 + 4 * t * (1 - t) * sag; // the curve of a swag, 0…1
      let wire = 'M0 2';
      let bulbs = '';
      let k = 0;
      for (let i = 0; i < n; i++) {
        const x0 = i * p;
        wire += `Q${(x0 + p / 2).toFixed(1)} ${2 + 2 * sag} ${(x0 + p).toFixed(1)} 2`;
        for (const t of [0.25, 0.5, 0.75]) {
          const bx = (x0 + t * p).toFixed(1);
          const by = y(t).toFixed(1);
          const c = BULBS[k % BULBS.length];
          const tilt = ((t - 0.5) * -40).toFixed(0);
          bulbs +=
            `<g class="velto-ny-bulb" style="--d:${(-Math.random() * 3).toFixed(2)}s;--t:${(1.6 + (k % 3) * 0.55).toFixed(2)}s" transform="translate(${bx} ${by}) rotate(${tilt})">` +
            `<circle cy="8" r="7" fill="${c}" opacity=".28"/>` +
            `<rect x="-2" y="0" width="4" height="3" rx="1" fill="#3a3a3a"/>` +
            `<ellipse cy="7.5" rx="3.1" ry="4.6" fill="${c}"/></g>`;
          k++;
        }
      }
      box.style.height = `${2 * sag + 20}px`;
      box.innerHTML = `<svg width="${w}" height="${2 * sag + 20}" viewBox="0 0 ${w} ${2 * sag + 20}"><path d="${wire}" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>${bulbs}</svg>`;
    };
    build();
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(build, 150);
    });
  };

  /* ---------- snow + golden sparkles ---------- */
  const snow = () => {
    if (reduce || D.snow === false) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'velto-ny-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, flakes = [], sparks = [];
    const make = (f, fresh) => {
      f.r = rnd(0.8, 2.8);
      f.x = rnd(0, W);
      f.y = fresh ? rnd(0, H) : rnd(-20, -5);
      f.vy = 0.3 + f.r * 0.22;
      f.fr = rnd(0.0006, 0.0014);
      f.ph = rnd(0, 6.28);
      f.a = 0.35 + (f.r / 2.8) * 0.55;
      return f;
    };
    const makeSpark = (s) => {
      s.x = rnd(0, W);
      s.y = rnd(0, H);
      s.s = rnd(2.5, 5);
      s.life = 0;
      s.dur = rnd(1800, 3400);
      s.wait = rnd(0, 4000);
      return s;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth;
      H = innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = isPhone() ? 34 : 64;
      while (flakes.length < count) flakes.push(make({}, true));
      flakes.length = count;
      const sc = isPhone() ? 4 : 8;
      while (sparks.length < sc) sparks.push(makeSpark({}));
      sparks.length = sc;
    };
    resize();
    window.addEventListener('resize', resize);

    let last = performance.now(), looping = false;
    const start = () => {
      if (looping || document.hidden) return;
      looping = true;
      last = performance.now();
      requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', start);
    function tick(now) {
      if (document.hidden) { looping = false; return; }
      const dt = Math.min(now - last, 50);
      last = now;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      for (const f of flakes) {
        f.y += f.vy * dt * 0.06;
        f.x += Math.sin(now * f.fr + f.ph) * 0.25;
        if (f.y > H + 5) make(f, false);
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgb(242,196,92)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.4;
      for (const s of sparks) {
        if (s.wait > 0) { s.wait -= dt; continue; }
        s.life += dt;
        const k = s.life / s.dur;
        if (k >= 1) { makeSpark(s); continue; }
        const a = Math.sin(k * Math.PI);
        const r = s.s * (0.6 + a * 0.6);
        ctx.globalAlpha = a * 0.85;
        ctx.beginPath();
        ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y);
        ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x, s.y + r);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }
    start();
  };

  /* ---------- fireworks over the hero: Dec 31 and Jan 1 ---------- */
  const fireworksDay = () => {
    try {
      if (new URLSearchParams(location.search).get('velto_fireworks') === '1') return true;
    } catch (e) {}
    let md = '';
    try {
      md = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Riga', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) {
      const d = new Date();
      md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    return md === '12-31' || md === '01-01';
  };

  const fireworks = () => {
    if (reduce || D.fireworks === false || !fireworksDay()) return;
    const hero = document.querySelector('.velto-hero');
    if (!hero) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'velto-ny-fw';
    canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COLORS = ['242,196,92', '255,77,94', '255,241,201', '76,214,138', '90,184,255'];
    let W = 0, H = 0, rockets = [], dots = [], next = 0, visible = true, last = performance.now();
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth;
      H = hero.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const launch = () => {
      const x = rnd(W * 0.1, W * 0.9);
      rockets.push({ x, y: H, vx: rnd(-0.3, 0.3), vy: -rnd(H * 0.0105, H * 0.0135) - 3, top: rnd(H * 0.12, H * 0.45), c: pick(COLORS) });
    };
    const burst = (r) => {
      const n = isPhone() ? 34 : 54;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(-0.08, 0.08);
        const v = rnd(2.2, 5.2) * (isPhone() ? 0.75 : 1);
        dots.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, dur: rnd(1200, 1900), c: Math.random() < 0.8 ? r.c : '255,255,255' });
      }
    };

    let looping = false;
    const start = () => {
      if (looping || !visible || document.hidden) return;
      looping = true;
      last = performance.now();
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((e) => {
        visible = e[0].isIntersecting;
        start();
      }).observe(hero);
    }

    function tick(now) {
      if (!visible || document.hidden) { looping = false; return; }
      const dt = Math.min(now - last, 50);
      last = now;
      const f = dt / 16.7;
      if (now > next) {
        launch();
        next = now + rnd(1200, 2800);
      }
      // fade the last frame instead of wiping it: sparks leave short trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(0, 0, W, H);
      if (!rockets.length && !dots.length) ctx.clearRect(0, 0, W, H); // no faint leftovers between bursts
      ctx.globalCompositeOperation = 'lighter';
      rockets = rockets.filter((r) => {
        r.x += r.vx * f;
        r.y += r.vy * f;
        r.vy += 0.06 * f;
        ctx.fillStyle = `rgba(${r.c},0.9)`;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.6, 0, 6.283);
        ctx.fill();
        if (r.y <= r.top || r.vy >= 0) { burst(r); return false; }
        return true;
      });
      dots = dots.filter((d) => {
        d.life += dt;
        const k = d.life / d.dur;
        if (k >= 1) return false;
        d.vx *= 0.975;
        d.vy = d.vy * 0.975 + 0.04 * f;
        d.x += d.vx * f;
        d.y += d.vy * f;
        ctx.fillStyle = `rgba(${d.c},${(1 - k) * 0.9})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2 * (1 - k * 0.5), 0, 6.283);
        ctx.fill();
        return true;
      });
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', start);
    start();
  };

  const decorate = () => {
    hats();
    if (D.garland !== false) garland();
    snow();
    fireworks();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate);
  else decorate();
})();
