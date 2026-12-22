// One hair, rooted in the headline's full stop, growing down the page as you scroll.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'strand'); svg.setAttribute('aria-hidden', 'true');
  const [shade, hair, shine] = ['shade', 'hair', 'shine'].map(c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); svg.append(p); return p; });
  document.body.append(svg); document.documentElement.classList.add('grow');
  const marks = [...document.querySelectorAll('.diary li')];
  let len = 0, table = [], tip = 0, tops = [], y0 = 0;

  function build() {
    const foot = document.querySelector('.foot').getBoundingClientRect(), sy = scrollY, w = document.documentElement.clientWidth, h = Math.ceil(foot.bottom + sy);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px';
    const pts = [...document.querySelectorAll('[data-a]')].filter(e => getComputedStyle(e).display !== 'none').map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + sy + r.height / 2]; });
    // smooth curve through the points, with slack so it hangs like hair and not like wire
    let d = `M${pts[0]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || [pts[0][0] - 30, pts[0][1] - 40], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = 5.2, most = (p2[1] - p1[1]) * .62;   // never let it sag past the next point
      d += `C${p1[0] + (p2[0] - p0[0]) / k},${p1[1] + Math.min((p2[1] - p0[1]) / k, most)} ${p2[0] - (p3[0] - p1[0]) / k},${p2[1] - Math.min((p3[1] - p1[1]) / k, most)} ${p2}`;
    }
    for (const p of [shade, hair, shine]) p.setAttribute('d', d);
    len = hair.getTotalLength(); table = []; let top = 0;
    for (let i = 0; i <= 700; i++) { top = Math.max(top, hair.getPointAtLength(len * i / 700).y); table.push(top); }
    y0 = pts[0][1]; tops = marks.map(m => m.getBoundingClientRect().top + sy + 40);
    for (const p of [shade, hair, shine]) p.style.strokeDasharray = `${len} ${len}`;
    if (still) tip = h; paint();
  }
  const at = y => { let a = 0, b = 700; while (a < b) { const m = (a + b) >> 1; table[m] < y ? a = m + 1 : b = m; } return len * a / 700; };
  function paint() {
    const off = len - at(tip); for (const p of [shade, hair, shine]) p.style.strokeDashoffset = off;
    marks.forEach((m, i) => m.classList.toggle('on', still || Math.max(tip, scrollY + innerHeight * .74) > tops[i]));
  }
  let last = 0;
  function tick(now) {
    const dt = Math.min(50, now - last); last = now;
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4 ? table[700] + 1 : scrollY + innerHeight * .74;
    const goal = Math.max(tip, end);                       // hair does not shrink when you scroll back up
    if (goal - tip > .5) { tip += Math.max((goal - tip) * (1 - Math.exp(-dt / 260)), Math.min(goal - tip, dt * .12)); paint(); }
    requestAnimationFrame(tick);
  }
  addEventListener('scroll', () => marks.forEach((m, i) => scrollY + innerHeight * .74 > tops[i] && m.classList.add('on')), { passive: true });
  const start = () => { build(); tip = tip || y0; new ResizeObserver(build).observe(document.querySelector('main')); if (!still) requestAnimationFrame(t => { last = t; tick(t); }); };
  document.fonts.ready.then(start);
})();
