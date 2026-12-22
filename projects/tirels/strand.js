// One hair, rooted in the headline's full stop. It grows as you scroll: down the wall,
// sideways behind the products on the long shelf, then down again into the Tirels mark.
(() => {
  const root = document.documentElement, $ = q => document.querySelector(q), all = q => [...document.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, to) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); to && to.append(e); return e; };
  const pan = $('.pan'), stage = $('.stage'), track = $('.track'), gobo = $('.gobo'), diary = $('.diary'), logo = $('.foot .mark'), hero = $('.hero');
  const page = el('svg', { class: 'strand', 'aria-hidden': 'true' }, document.body), shelf = el('svg', { class: 'strand', 'aria-hidden': 'true' }, track);
  const kin = el('g', {}, page), marks = all('.diary li'), figs = all('.feel figure');
  if (!still) root.classList.add('grow');                 // with motion turned off everything is simply there, and the shelf scrolls by hand
  // the browser can move the shelf in step with the scroll by itself; older ones get the same move from tick()
  const auto = !still && !root.dataset.plain && CSS.supports('animation-timeline: view()'); if (auto) root.classList.add('sda');

  // a hair is three strokes: its shadow on the wall, the hair, and the light along it
  const N = 600, strand = svg => {
    const ps = ['shade', 'hair', 'shine'].map(c => el('path', { class: c }, svg)); let len = 0, tab = [];
    return {
      path: ps[1], get len() { return len; },
      set(d, axis) { for (const p of ps) p.setAttribute('d', d); len = ps[1].getTotalLength(); tab = []; let m = -1e9; for (let i = 0; i <= N; i++) { m = Math.max(m, ps[1].getPointAtLength(len * i / N)[axis]); tab.push(m); } for (const p of ps) p.style.strokeDasharray = `${len} ${len + 9}`; },
      at(v) { let a = 0, b = N; while (a < b) { const m = (a + b) >> 1; tab[m] < v ? a = m + 1 : b = m; } return len * a / N; },
      show(l) { for (const p of ps) { p.style.visibility = l > 0 ? '' : 'hidden'; p.style.strokeDashoffset = len - l; } },
    };
  };
  const down = strand(page), side = strand(shelf), last = strand(page);
  // smooth curve with slack, so it hangs like hair and not like wire
  const curve = (pts, before, after, drop, k = 5.2) => {
    let d = `M${pts[0]}`; const lim = (v, m) => drop ? Math.min(v, m) : v;
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || before, p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || after, m = (p2[1] - p1[1]) * .62; d += `C${p1[0] + (p2[0] - p0[0]) / k},${p1[1] + lim((p2[1] - p0[1]) / k, m)} ${p2[0] - (p3[0] - p1[0]) / k},${p2[1] - lim((p3[1] - p1[1]) / k, m)} ${p2}`; }
    return d;
  };

  for (const q of all('.diary blockquote')) q.innerHTML = q.innerHTML.split(' ').map(w => `<span>${w}</span>`).join(' ');
  const words = marks.map(m => [...m.querySelectorAll('blockquote span')]);
  const day = document.createElement('div'); day.className = 'day'; day.setAttribute('aria-hidden', 'true'); day.innerHTML = '<span>Day<b>1</b></span>'; document.body.append(day); const num = day.querySelector('b');
  const DAYS = [7, 49, 60, 90, 120, 150, 195];             // what each customer said in their review

  let vw, small, SH, P, top, bot, tip = 0, y0 = 0, tipY, lead, lines = [], hairs = [], heroH, dTop, dH, figY = [];
  function build() {
    const sy = scrollY; vw = root.clientWidth; small = vw <= 900; SH = stage.offsetHeight; const TW = track.offsetWidth, h = track.querySelector('.wall img').offsetHeight;
    P = Math.max(0, TW - vw); root.style.setProperty('--P', P + 'px'); const want = still ? '' : SH + P + 'px'; if (pan.style.height !== want) pan.style.height = want;
    const Y = e => e.getBoundingClientRect().top + sy, spot = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + sy + r.height / 2]; };
    top = Y(pan); bot = top + (still ? SH : SH + P); heroH = hero.offsetHeight; dTop = Y(diary); dH = diary.offsetHeight;
    const H = Math.ceil($('.foot').getBoundingClientRect().bottom + sy); page.setAttribute('viewBox', `0 0 ${vw} ${H}`); page.style.height = H + 'px';
    shelf.setAttribute('viewBox', `0 0 ${TW} ${SH}`); shelf.style.width = TW + 'px';
    const pts = all('[data-a]').filter(e => getComputedStyle(e).display !== 'none'), pre = pts.filter(e => !(pan.compareDocumentPosition(e) & 4)).map(spot), post = pts.filter(e => pan.compareDocumentPosition(e) & 4).map(spot);
    const inX = vw * (small ? .84 : .465), outX = vw - (small ? 11 : vw * .04); y0 = pre[0][1]; tipY = post.at(-1)[1];
    down.set(curve([...pre, [inX, top]], [pre[0][0] - 30, y0 - 40], [inX, top + 160], true), 'y');
    last.set(curve([[outX, bot], ...post], [outX, bot - 160], [post.at(-1)[0] - 4, tipY + 60], true), 'y');

    // along the shelf: behind every product, with one curl on the way
    const u = h / 1260, c = i => (small ? 920 + 620 * i : 1700 + 1400 * i) * u, m = i => (c(i) + c(i + 1)) / 2 + (small ? 12 : 40) * u, r = h * (small ? .06 : .1);
    const low = small ? .56 : .63, X = m(2), cy = h * (small ? .3 : .36);
    side.set(curve([[inX, 0], [inX + h * .01, h * .2], [c(0), h * .47], [m(0), h * low], [c(1), h * .42], [m(1), h * (small ? .2 : .25)], [c(2), h * .44],
      [X - r * 1.5, cy + r * 1.35], [X + r * .7, cy + r * .75], [X + r * .9, cy - r * .5], [X, cy - r], [X - r * .85, cy - r * .2], [X - r * .1, cy + r * 1.15], [X + r * 1.9, cy + r * 1.7],
      [c(3), h * .43], [m(3), h * (small ? .22 : .27)], [c(4), h * .56], [outX + P, h * .84], [outX + P, SH]], [inX, -120], [outX + P, SH + 160], false, 5.6), 'x');
    lead = Math.max(vw * (small ? .93 : .74), inX + 30);

    // the six months: word positions, day marks, and the hairs that join in
    lines = marks.map((li, i) => { const q = li.querySelector('blockquote'), y = Y(q); return { y: y - 24, h: q.offsetHeight, w: words[i] }; });
    figY = figs.map(f => { f.style.translate = ''; return Y(f) + f.offsetHeight / 2; });
    sprout(); if (still) tip = H; pose(); paint();
  }

  // new hairs root in the wall beside the first one, a few at first and more every month
  function sprout() {
    kin.textContent = ''; hairs = []; const a = lines[0].y, seg = [], L = down.len, from = down.at(a), to = down.at(top - 30), n = Math.max(20, Math.round((to - from) / 30)); if (!L) return;
    for (let i = 0; i <= n; i++) seg.push(down.path.getPointAtLength(from + (to - from) * i / n));
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const count = small ? 13 : 24, wide = small ? 12 : 74, tight = small ? 7 : 24, amp = small ? 1.6 : 6;
    for (let k = 0; k < count; k++) {
      const t = k / (count - 1), b = Math.round(n * (.13 + .7 * t ** .72)), e = Math.round(n * (1 - .1 * rnd() * (1 - t * .5))) - (k % 4) * 1, sd = k % 2 ? 1 : -1, r0 = sd * wide * (.35 + .65 * rnd()), r1 = sd * tight * (.12 + .88 * rnd()), ph = rnd() * 6;
      const q = []; for (let i = b; i <= e; i++) { const p = seg[i], f = seg[Math.max(0, i - 1)], g = seg[Math.min(n, i + 1)], dx = g.x - f.x, dy = g.y - f.y, l = Math.hypot(dx, dy) || 1, v = (i - b) / (e - b), z = Math.min(1, v * 2.4), o = r0 + (r1 - r0) * z * z * (3 - 2 * z) + Math.sin(v * 7 + ph) * amp * Math.min(1, v * 5); q.push([p.x + dy / l * o, p.y - dx / l * o]); }
      if (q.length < 4) continue;
      let d = `M${q[0].map(v => v.toFixed(1))}`, len = [0]; for (let i = 1; i < q.length; i++) { const o = q[i - 1], c = q[i], x = q[i + 1]; d += x ? `Q${o === q[0] ? o.map((v, j) => ((v + c[j]) / 2).toFixed(1)) : o.map(v => v.toFixed(1))} ${o.map((v, j) => ((v + c[j]) / 2).toFixed(1))}` : `L${c.map(v => v.toFixed(1))}`; len.push(len[i - 1] + Math.hypot(c[0] - o[0], c[1] - o[1])); }
      let my = -1e9; const ys = q.map(p => my = Math.max(my, p[1])), path = el('path', { d, class: 'kin', pathLength: 1, stroke: ['#1a140e', '#2b2016', '#3a2b1e'][k % 3], 'stroke-width': (small ? .8 : .9) + rnd() * .8, 'stroke-dasharray': '1 1.2' }, kin);
      hairs.push({ path, pore: el('circle', { class: 'pore', cx: q[0][0], cy: q[0][1], r: small ? 1.4 : 2.2 }, kin), ys, len: len.map(v => v / len.at(-1)), lag: rnd() * (small ? 40 : 130), was: -1 });
    }
  }

  // everything that follows the scroll position directly
  let wasY = -1;
  function pose() {
    const y = scrollY; if (y === wasY || still) return; wasY = y;
    if (y < heroH) root.style.setProperty('--sun', (y / heroH).toFixed(4));
    if (y > dTop - innerHeight && y < dTop + dH) diary.style.setProperty('--noon', ((y - dTop + innerHeight) / (dH + innerHeight)).toFixed(4));
    if (!auto) { const p = Math.min(P, Math.max(0, y - top)); track.style.transform = `translateX(${-p}px)`; gobo.style.transform = `translateX(${-p * 1.32}px)`; }
    figs.forEach((f, i) => { const v = (figY[i] - y) / innerHeight - .5; if (Math.abs(v) < 1) f.style.translate = `${Math.max(0, Math.abs(v) - .12) * [.5, 1, .7][i % 3] * vw * (small ? .3 : .42)}px`; });
  }
  // everything that follows the tip of the hair
  function paint() {
    const q = innerHeight * .74; down.show(tip >= top ? down.len : down.at(tip));
    const s = tip - top, a = side.at(lead), b = side.at(lead + P);
    side.show(s <= 0 ? 0 : s < q ? a * s / q : s < q + P ? side.at(lead + s - q) : Math.min(side.len, b + (side.len - b) * (s - q - P) / Math.max(1, SH - q)));
    last.show(tip <= bot ? 0 : last.at(tip));
    lines.forEach((l, i) => { const f = still ? 2 : (tip - l.y) / (l.h + 50), n = Math.floor(f * l.w.length); marks[i].classList.toggle('on', f > 0); marks[i].classList.toggle('done', f >= 1); if (l.n !== n) { l.n = n; l.w.forEach((w, j) => w.classList.toggle('on', j < n)); } });
    for (const h of hairs) { const y = tip - h.lag, ys = h.ys; let i = 0, f; if (y <= ys[0]) f = 0; else if (y >= ys.at(-1)) f = 1; else { while (ys[i + 1] < y) i++; f = h.len[i] + (h.len[i + 1] - h.len[i]) * (y - ys[i]) / ((ys[i + 1] - ys[i]) || 1); } if (f !== h.was) { h.was = f; h.path.style.visibility = h.pore.style.visibility = f ? '' : 'hidden'; h.path.style.strokeDashoffset = 1 - f; } }
    const e = lines.at(-1), on = !still && tip > lines[0].y - 120 && tip < e.y + e.h + 60; day.classList.toggle('on', on);
    if (on) { const p = down.path.getPointAtLength(down.at(tip)); day.style.transform = `translate(${Math.min(vw - (small ? 20 : 60), p.x)}px,${p.y}px)`; let i = lines.findIndex(l => l.y > tip); if (i < 0) i = lines.length; const y1 = i ? lines[i - 1].y : lines[0].y - 420, d1 = i ? DAYS[i - 1] : 1, y2 = i < lines.length ? lines[i].y : tip + 1, d2 = i < lines.length ? DAYS[i] : d1; num.textContent = Math.max(1, Math.round(d1 + (d2 - d1) * (tip - y1) / (y2 - y1))); }
    logo.classList.toggle('ink', tip >= tipY - 2);
  }
  let then = 0;
  function tick(now) {
    const dt = Math.min(160, now - then); then = now; pose();
    const end = scrollY + innerHeight >= root.scrollHeight - 4 ? tipY + 1 : scrollY + innerHeight * .74, goal = Math.max(tip, Math.min(end, tipY + 1));   // hair does not shrink when you scroll back up
    if (goal - tip > .5) { tip += Math.max((goal - tip) * (1 - Math.exp(-dt / 200)), Math.min(goal - tip, dt * .12)); paint(); } else if (goal > tip) { tip = goal; paint(); }
    requestAnimationFrame(tick);
  }

  // a sideways swipe on the shelf moves it too, and keyboard focus brings its product into view
  if (!still) {
    let x = null, yy, v = 0, lock;
    stage.addEventListener('touchstart', e => { x = e.touches.length === 1 ? e.touches[0].clientX : null; yy = e.touches[0].clientY; v = 0; lock = false; }, { passive: true });
    stage.addEventListener('touchmove', e => { if (x === null) return; const t = e.touches[0], d = x - t.clientX; if (!lock && Math.abs(d) < 8) return; if (!lock && Math.abs(yy - t.clientY) > Math.abs(d)) { x = null; return; } lock = true; x = t.clientX; v = d; scrollBy({ top: d, behavior: 'instant' }); }, { passive: true });
    stage.addEventListener('touchend', () => { if (lock && Math.abs(v) > 2) scrollBy({ top: Math.max(-420, Math.min(420, v * 16)), behavior: 'smooth' }); x = null; }, { passive: true });
    stage.addEventListener('focusin', e => { const li = e.target.closest('li'); if (!li || !e.target.matches(':focus-visible')) return; const r = li.getBoundingClientRect(); if (r.left < 0 || r.right > vw) scrollTo({ top: top + Math.min(P, Math.max(0, li.offsetLeft - vw / 2)), behavior: 'instant' }); });
  }
  document.fonts.ready.then(() => {
    build(); const u = track.querySelector('.wall img').offsetHeight / 1260; pan.style.setProperty('--aim', still ? 0 : Math.max(0, (small ? 920 : 1700) * u - vw * (small ? .5 : .36)) + 'px');
    tip = still ? tip : y0; paint(); new ResizeObserver(() => { wasY = -1; build(); }).observe($('main')); if (!still) requestAnimationFrame(t => { then = t; tick(t); });
  });
})();
