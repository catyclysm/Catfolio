// Catfolio — hero word behaviours, cursor interactions and the lanyard physics.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ───────── creativity: hard cuts between the five cut-outs ───────── */
(() => {
  const el = $('#creativity'); if (!el) return; const imgs = $$('img', el);
  let i = 0, timer, fast = false;
  const step = () => {
    imgs[i].classList.remove('on');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('on');
    timer = setTimeout(step, fast ? 110 : 520);
  };
  if (!reduceMotion) timer = setTimeout(step, 900);
  el.addEventListener('pointerenter', () => { fast = true; clearTimeout(timer); step(); });
  el.addEventListener('pointerleave', () => { fast = false; });
  if (reduceMotion) el.addEventListener('click', () => { clearTimeout(timer); step(); clearTimeout(timer); });
})();

/* ───────── curiosity: the cursor becomes a magnifying glass ───────── */
(() => {
  const word = $('#curiosity'); if (!word) return; const mag = $('#mag'), glass = $('#magGlass');
  if (!finePointer) { $('img', word).style.filter = 'none'; return; }   // no magnifier on touch: show it sharp
  const ZOOM = 1;                                         // 1 = same size, just in focus
  const LENS = { x: 146, y: 148, r: 118 };            // lens centre/radius inside magnifier.png (px at 1×)
  const move = (e) => {
    const s = clamp(innerWidth / 3000, .28, .48);
    mag.style.setProperty('--s', s);
    mag.style.transform = `translate(${e.clientX - LENS.x * s}px, ${e.clientY - LENS.y * s}px)`;
    const r = word.getBoundingClientRect(), R = LENS.r * s;
    glass.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
    glass.style.backgroundPosition = `${R - (e.clientX - r.left) * ZOOM}px ${R - (e.clientY - r.top) * ZOOM}px`;
  };
  word.addEventListener('pointerenter', (e) => { move(e); mag.classList.add('on'); document.body.classList.add('magnifying'); });
  word.addEventListener('pointermove', move);
  word.addEventListener('pointerleave', () => { mag.classList.remove('on'); document.body.classList.remove('magnifying'); });
})();

/* ───────── research: an occasional blink ───────── */
(() => {
  const el = $('#research'); if (!el) return; const FRAMES = 9, sprite = $('.research__sprite', el);
  let busy = false;
  const show = (f) => { sprite.style.backgroundPositionX = `${(f / (FRAMES - 1)) * 100}%`; };
  const blink = (times = 1) => {
    if (busy) return; busy = true;
    let f = 0, left = times;
    const tick = () => {
      f++;
      if (f >= FRAMES) { show(0); if (--left > 0) { f = 0; return setTimeout(tick, 120); } busy = false; return; }
      show(f); setTimeout(tick, 55);
    };
    tick();
  };
  const loop = () => setTimeout(() => { blink(Math.random() < .25 ? 2 : 1); loop(); }, 2600 + Math.random() * 4200);
  if (!reduceMotion) loop();
  el.addEventListener('pointerenter', () => blink());
  el.addEventListener('click', () => blink(2));
})();

/* ───────── design: construction guides + measuring crosshair ───────── */
(() => {
  const svg = $('#design svg'); if (!svg) return; const text = $('#designText'), guides = $('#specGuides');
  const NS = 'http://www.w3.org/2000/svg';
  const line = (x1, y1, x2, y2, delay) => {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
    l.style.animationDelay = `${delay}s`; guides.appendChild(l);
  };
  const build = () => {
    guides.textContent = '';
    const fs = parseFloat(getComputedStyle(text).fontSize), base = +text.getAttribute('y');
    // horizontal: ascender, x-height, baseline, descender (Inter Tight metrics) + centre line
    // centre the word in the type area, whatever font ended up rendering it
    text.setAttribute('x', 0); const bb = text.getBBox(); text.setAttribute('x', 380 - (bb.x + (bb.width + parseFloat(getComputedStyle(text).letterSpacing || 0)) / 2));
    [-.775, -.546, 0, .216].forEach((m, i) => line(60, base + m * fs, 700, base + m * fs, .5 + i * .07));
    line(60, 165, 700, 165, .8);
    // vertical: both edges of every letter
    const xs = new Set();
    for (let i = 0; i < text.getNumberOfChars(); i++) { const b = text.getExtentOfChar(i); xs.add(Math.round(b.x)); xs.add(Math.round(b.x + b.width)); }
    [...xs].sort((a, b) => a - b).forEach((x, i) => line(x, 60, x, 270, .9 + i * .05));
  };
  (document.fonts?.ready ?? Promise.resolve()).then(build);

  const v = $('#crossV'), h = $('#crossH'), tag = $('#crossTag'), bg = $('#crossTagBg');
  const X = 210;                                          // "X" = height of the type area, in viewBox units
  svg.addEventListener('pointermove', (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const x = clamp(p.x, 10, 750), y = clamp(p.y, 10, 320);
    v.setAttribute('x1', x); v.setAttribute('x2', x); h.setAttribute('y1', y); h.setAttribute('y2', y);
    const tx = x > 640 ? x - 100 : x + 8, ty = y < 40 ? y + 8 : y - 28;
    bg.setAttribute('x', tx); bg.setAttribute('y', ty);
    tag.setAttribute('x', tx + 7); tag.setAttribute('y', ty + 14);
    tag.textContent = `${((x - 60) / X).toFixed(2)}X · ${((y - 60) / X).toFixed(2)}X`;
  });
})();

/* ───────── box: opens into the word, holds, folds back, repeats ───────── */
(() => {
  const el = $('#box'); if (!el) return;
  const FRAMES = 12, show = (f) => { el.style.backgroundPositionX = `${(f / (FRAMES - 1)) * 100}%`; };
  if (reduceMotion) { show(FRAMES - 1); return; }
  let f = 0, dir = 1, visible = false, timer;
  const tick = () => {
    if (!visible) { timer = null; return; }
    f += dir; show(f);
    let wait = 95;
    if (f === FRAMES - 1) { dir = -1; wait = 2400; }       // the word "box": stay a couple of seconds
    else if (f === 0) { dir = 1; wait = 1100; }            // the cardboard box: a short beat
    timer = setTimeout(tick, wait);
  };
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !timer) timer = setTimeout(tick, 700);
  }, { threshold: .6 }).observe(el);
})();

/* ───────── work ribbons: repeat the label enough to loop seamlessly ───────── */
$$('.ribbon__track').forEach((t) => {
  const label = t.dataset.ribbon; t.innerHTML = Array.from({ length: 40 }, () => `<span>${label}</span>`).join('');
  const setSpeed = () => { t.style.animationDuration = `${(t.scrollWidth / 2) / 28}s`; };   // 28 px per second
  setSpeed(); document.fonts?.ready.then(setSpeed);
});

/* ───────── lanyard: verlet strap + hanging badge ───────── */
(() => {
  const stage = $('#lanyard'); if (!stage) return;
  const badge = $('#badge'), inner = $('.badge__inner', badge), canvas = $('#strap');
  const ctx = canvas.getContext('2d');
  const SEG = 14, GRAVITY = 2600, DAMP = .992, ITER = 14, STEP = 1 / 120;
  const M = 320, STRAP = 44;                              // canvas bleed around the stage; strap width
  const EXTRA = 420;                                      // strap that continues, unseen, above the divider line
  let W = 0, H = 0, dpr = 1, anchor = { x: 0, y: 0 }, lineY = 0, segLen = 20, cardLen = 200;
  let pts = [], bob = null;                               // strap particles; bob = badge centre of mass
  let drag = null, flipped = false, flip = 0, flipV = 0, tilt = 0, running = false, last = 0, acc = 0;

  const layout = (reset) => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = stage.offsetWidth; H = stage.offsetHeight;
    canvas.style.left = canvas.style.top = `${-M}px`;
    canvas.style.width = `${W + 2 * M}px`; canvas.style.height = `${H + 2 * M}px`;
    canvas.width = (W + 2 * M) * dpr; canvas.height = (H + 2 * M) * dpr;
    // the strap is pinned well above the divider line and passes behind it, so however the badge
    // swings or is pulled, the visible strap always runs off the top instead of ending at the line
    const drop = stage.getBoundingClientRect().top - stage.closest('section').getBoundingClientRect().top;
    lineY = -drop; anchor = { x: W / 2, y: lineY - EXTRA };
    cardLen = badge.offsetHeight * .55;
    // visible strap between the line and the clasp is kept short so the badge sits high in the section
    segLen = (36 + drop + EXTRA) / SEG;
    if (reset || !pts.length) {
      // start pulled up and off to one side, with the badge just above the line, so it drops in and swings
      pts = Array.from({ length: SEG + 1 }, (_, i) => { const k = i / SEG, x = anchor.x + k * 150, y = anchor.y + k * (EXTRA - 30); return { x, y, px: x, py: y }; });
      const t = pts[SEG]; bob = { x: t.x + cardLen * .8, y: t.y + 20, px: t.x + cardLen * .8, py: t.y + 20 };
    }
  };

  const link = (a, b, len, wa = .5) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, k = (d - len) / d;
    a.x += dx * k * wa; a.y += dy * k * wa; b.x -= dx * k * (1 - wa); b.y -= dy * k * (1 - wa);
  };
  const step = (dt) => {
    for (const p of [...pts, bob]) {
      let vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
      const sp = Math.hypot(vx, vy); if (sp > 13) { vx *= 13 / sp; vy *= 13 / sp; }   // no slingshots on release
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GRAVITY * dt * dt;
    }
    const top = pts[SEG];
    for (let n = 0; n < ITER; n++) {
      pts[0].x = anchor.x; pts[0].y = anchor.y;
      for (let i = 0; i < SEG; i++) link(pts[i], pts[i + 1], segLen, i === 0 ? 0 : .5);
      link(top, bob, cardLen, .35);                       // the badge is heavier than the strap
      if (drag) {
        // keep the grabbed spot of the badge under the pointer
        const ax = bob.x - top.x, ay = bob.y - top.y, l = Math.hypot(ax, ay) || 1, ux = ax / l, uy = ay / l;
        const gx = top.x + ux * drag.u - uy * drag.v, gy = top.y + uy * drag.u + ux * drag.v;
        const dx = drag.x - gx, dy = drag.y - gy;
        top.x += dx; top.y += dy; bob.x += dx; bob.y += dy;
        // the strap only gives a little: past that the badge stops following the pointer
        const rx = top.x - anchor.x, ry = top.y - anchor.y, reach = Math.hypot(rx, ry), max = SEG * segLen * 1.1;
        if (reach > max) { const k = (reach - max) / reach; top.x -= rx * k; top.y -= ry * k; bob.x -= rx * k; bob.y -= ry * k; }
      }
    }
  };

  // woven white strap: layered strokes along the same path (edge, body, ribs, sheen)
  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, M * dpr, M * dpr); ctx.clearRect(-M, -M, W + 2 * M, H + 2 * M);
    const top = pts[SEG];
    ctx.save(); ctx.beginPath(); ctx.rect(-M, lineY, W + 2 * M, H + 2 * M); ctx.clip();
    const path = () => {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < SEG; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      ctx.lineTo(top.x, top.y);
    };
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    ctx.save(); ctx.shadowColor = 'rgba(20,10,60,.38)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 8;
    ctx.strokeStyle = '#cfccc6'; ctx.lineWidth = STRAP; path(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#f7f6f2'; ctx.lineWidth = STRAP - 2.5; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = STRAP * .5; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,66,60,.085)'; ctx.lineWidth = STRAP - 2.5; ctx.setLineDash([1.3, 2.3]); path(); ctx.stroke();   // weft ribs
    ctx.strokeStyle = 'rgba(70,66,60,.05)'; ctx.setLineDash([.8, 6.4]); ctx.lineDashOffset = 2; path(); ctx.stroke(); ctx.lineDashOffset = 0;
    ctx.setLineDash([]);

    // sewn fold where the strap wraps the D-ring
    const prev = pts[SEG - 1]; let dx = top.x - prev.x, dy = top.y - prev.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    ctx.save(); ctx.translate(top.x, top.y); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    const hw = STRAP / 2, fold = 34;
    ctx.shadowColor = 'rgba(40,36,30,.3)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = -1;
    ctx.fillStyle = '#f1f0eb'; ctx.beginPath(); ctx.roundRect(-hw, -fold, STRAP, fold + 3, [1, 1, 5, 5]); ctx.fill();
    ctx.shadowColor = 'transparent';
    const g = ctx.createLinearGradient(0, -8, 0, 3); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,56,50,.2)');
    ctx.fillStyle = g; ctx.fillRect(-hw, -8, STRAP, 11);
    ctx.strokeStyle = 'rgba(70,66,60,.09)'; ctx.lineWidth = 1;
    for (let y = -fold + 2; y < 2; y += 3.6) { ctx.beginPath(); ctx.moveTo(-hw + 1.5, y); ctx.lineTo(hw - 1.5, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(150,146,138,.95)'; ctx.lineWidth = 1.3; ctx.setLineDash([3.2, 2.2]);
    for (const y of [-fold + 4, -fold + 8.5]) { ctx.beginPath(); ctx.moveTo(-hw + 3, y); ctx.lineTo(hw - 3, y); ctx.stroke(); }
    ctx.restore();

    ctx.restore();

    const ang = Math.atan2(bob.y - top.y, bob.x - top.x) - Math.PI / 2;
    badge.style.transform = `translate(${top.x}px, ${top.y - 4}px) rotate(${ang}rad)`;
    inner.style.transform = `rotateY(${flip + tilt}deg)`;
    badge.style.setProperty('--sheen', `${-80 + clamp(Math.abs(tilt) * 6 + Math.abs(ang) * 160, 0, 160)}%`);
  };

  const frame = (t) => {
    if (!running) return;
    acc += Math.min((t - last) / 1000, .05); last = t;
    while (acc >= STEP) { step(STEP); acc -= STEP; }
    // flip is a spring so it overshoots a little; tilt follows sideways speed
    const target = flipped ? 180 : 0;
    flipV += (target - flip) * .09; flipV *= .78; flip += flipV;
    const vx = pts[SEG].x - pts[SEG].px;
    tilt += (clamp(vx * 5, -32, 32) - tilt) * .12;
    draw();
    requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; last = performance.now(); acc = 0; requestAnimationFrame(frame); } };

  // pointer: drag to swing, short press to flip
  const local = (e) => { const s = stage.getBoundingClientRect(); return { x: e.clientX - s.left, y: e.clientY - s.top }; };
  badge.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    badge.setPointerCapture(e.pointerId);
    const m = local(e), top = pts[SEG], ax = bob.x - top.x, ay = bob.y - top.y, l = Math.hypot(ax, ay) || 1, ux = ax / l, uy = ay / l;
    const rx = m.x - top.x, ry = m.y - top.y;
    drag = { x: m.x, y: m.y, u: rx * ux + ry * uy, v: -rx * uy + ry * ux, sx: e.clientX, sy: e.clientY, moved: false };
  });
  badge.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const m = local(e); drag.x = m.x; drag.y = m.y;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  });
  let suppressClick = false;
  const release = () => { if (drag) { suppressClick = drag.moved; drag = null; } };
  badge.addEventListener('pointerup', release);
  badge.addEventListener('pointercancel', release);
  badge.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    flipped = !flipped; badge.setAttribute('aria-pressed', flipped);
    pts[SEG].px -= (flipped ? 5 : -5);                    // a small nudge so the flip has some weight
    if (reduceMotion) { flip = flipped ? 180 : 0; flipV = 0; draw(); }
  });

  // The strap is on screen from the first paint (its top peeks in under the hero), so the lanyard starts
  // already hanging at rest; when the section scrolls into view the badge gets a push and swings.
  layout(true);
  for (let i = 0; i < 1200; i++) step(STEP);
  for (const p of [...pts, bob]) { p.px = p.x; p.py = p.y; }
  draw();
  addEventListener('resize', () => { layout(false); if (!running) draw(); });
  new IntersectionObserver(([en]) => {
    if (reduceMotion) return;
    if (en.isIntersecting) start(); else running = false;
  }, { rootMargin: '100px' }).observe(stage);
  let pushed = false;
  new IntersectionObserver(([en]) => {
    if (!en.isIntersecting || pushed || reduceMotion) return;
    pushed = true;
    pts.forEach((p, i) => { p.px += 2.2 * (i / SEG); }); bob.px += 3;   // a gentle shove to the left
  }, { threshold: .35 }).observe(stage);
})();

/* ───────── about: pile of polaroids — drag to move, click to zoom, the mouse tilts ───────── */
(() => {
  const scatter = $('#scatter'); if (!scatter) return;
  const backdrop = $('#scatterBackdrop'), cards = $$('.polaroid', scatter);
  let zoomed = null, base = '', zTop = cards.length, drag = null, suppressClick = false;
  cards.forEach((el, i) => { el.style.zIndex = i + 1; });

  // put a card back where it lies in the pile, at its own angle
  const rest = (el) => { el.classList.remove('tilt'); el.style.transform = ''; };
  const close = () => {
    if (!zoomed) return;
    const el = zoomed; zoomed = null;
    el.classList.remove('zoomed'); el.classList.add('settling'); rest(el);
    el.setAttribute('aria-pressed', 'false'); backdrop.hidden = true;
    setTimeout(() => el.classList.remove('settling'), 420);
  };
  const open = (el) => {
    close();
    // where the card sits before any transform, and how far that is from the middle of the window
    const s = scatter.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    const cx = s.left + el.offsetLeft + w / 2, cy = s.top + el.offsetTop + h / 2;
    // zoom within the pile's own column (the right side on desktop), not the middle of the whole window
    const k = Math.min((innerHeight * .8) / h, (s.width * .96) / w);
    base = `translate(${s.left + s.width / 2 - cx}px, ${innerHeight / 2 - cy}px) scale(${k.toFixed(3)})`;
    zoomed = el; el.classList.remove('tilt'); el.classList.add('zoomed'); el.style.transform = base;
    el.setAttribute('aria-pressed', 'true'); backdrop.hidden = false;
  };

  cards.forEach((el) => {
    // drag: move the card around the pile; a press without movement is a click (zoom)
    el.addEventListener('pointerdown', (e) => {
      if (e.button || zoomed) return;
      el.setPointerCapture(e.pointerId);
      drag = { el, sx: e.clientX, sy: e.clientY, left: el.offsetLeft, top: el.offsetTop, moved: false };
    });
    el.addEventListener('pointermove', (e) => {
      if (drag && drag.el === el) {
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; rest(el); el.classList.add('dragging'); el.style.zIndex = ++zTop; }
        if (drag.moved) { el.style.left = `${drag.left + dx}px`; el.style.top = `${drag.top + dy}px`; }
        return;
      }
      if (zoomed || reduceMotion || !finePointer) return;
      // resting: lean toward the pointer while it is over the card
      const r = el.getBoundingClientRect(), max = 12;
      const rx = ((e.clientY - r.top) / r.height - .5) * -2 * max, ry = ((e.clientX - r.left) / r.width - .5) * 2 * max;
      el.classList.add('tilt');
      el.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotate(var(--r)) scale(1.04)`;
    });
    const drop = () => {
      if (!drag || drag.el !== el) return;
      suppressClick = drag.moved; el.classList.remove('dragging'); drag = null;
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('pointerleave', () => { if (zoomed !== el && !(drag && drag.el === el)) rest(el); });
    el.addEventListener('click', () => {
      if (suppressClick) { suppressClick = false; return; }
      zoomed === el ? close() : open(el);
    });
  });

  // zoomed: tilt with the pointer anywhere in the window
  addEventListener('pointermove', (e) => {
    if (!zoomed || reduceMotion || !finePointer) return;
    const rx = clamp((e.clientY - innerHeight / 2) / (innerHeight / 2), -1, 1) * -16, ry = clamp((e.clientX - innerWidth / 2) / (innerWidth / 2), -1, 1) * 16;
    zoomed.classList.add('tilt');
    zoomed.style.transform = `${base} perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  });
  // a click anywhere other than the zoomed card puts it back at its original angle
  addEventListener('pointerdown', (e) => { if (zoomed && !zoomed.contains(e.target)) close(); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  addEventListener('scroll', close, { passive: true });
  addEventListener('resize', () => { close(); cards.forEach((el) => { el.style.left = el.style.top = ''; }); });
})();

/* ───────── case study: recordings play while on screen; bottom nav tracks the section ───────── */
(() => {
  const vids = $$('.cs video'); if (!vids.length && !$('.cs-nav')) return;
  if (reduceMotion) vids.forEach((v) => { v.controls = true; v.preload = 'metadata'; });
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .35 });
    vids.forEach((v) => io.observe(v));
  }
  const links = $$('.cs-nav a[href^="#"]'), targets = links.map((l) => $(l.getAttribute('href')));
  const mark = () => {
    let cur = -1; targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((l, i) => l.classList.toggle('on', i === cur));
  };
  addEventListener('scroll', mark, { passive: true }); mark();
})();

/* ───────── reveals ───────── */
(() => {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 60}ms`; io.observe(el); });
})();
