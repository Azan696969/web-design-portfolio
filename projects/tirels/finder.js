/* the spray finder, the phone menu, the ingredient list and the buy bar */
document.body.insertAdjacentHTML('beforeend', `<dialog id="finder" class="sheet" aria-labelledby="fH"><div class="dr"><header><h2 id="fH" tabindex="-1">Find your spray</h2><button type="button" data-close>Close</button></header><div class="body" id="fB"></div></div></dialog>
<dialog id="menu" aria-label="Menu"><div class="dr"><header><button type="button" data-close>Close</button></header><div class="body"><button type="button" class="first" data-find>Find your spray</button><ul>${Object.keys(PRODUCTS).map(k => { const p = PRODUCTS[k]; return `<li><a href="product.html?p=${k}"><img src="${p.img}" alt="" width="64" height="75" loading="lazy"><span><b>${p.name.replace('Adjustable ', '')}</b>${rs(p.packs[0])}</span></a></li>`; }).join('')}</ul><p><a href="index.html#delivery" data-close>Delivery and questions</a><a href="#" data-chat>Ask on WhatsApp</a></p><p class="small">Design concept, not the official store. <a href="https://tirels.com">Visit tirels.com</a></p></div></div></dialog>`);
const finder = $('#finder'), menu = $('#menu');

// the rules come from Tirels' own product pages: Restore to start, Advanced after 5% minoxidil, Grace for women
const ASK = {
  who: { q: 'Who is it for?', a: [['A man', 'men'], ['A woman', 'women']] },
  men: { q: 'Has he used 5% minoxidil before?', you: 'Have you used 5% minoxidil before?', a: [['No, this is the first time', 'restore'], ['Yes, and it went well', 'advanced'], ['Yes, but my scalp reacted', 'react']], back: 'who' },
  women: { q: 'Are you pregnant, breastfeeding or trying to conceive?', a: [['No', 'grace'], ['Yes', 'wait']], back: 'who' },
};
const WHY = {
  restore: 'Most men start here. It has 5% minoxidil with finasteride, and your scalp can get used to it.',
  advanced: 'You have already used 5% without problems, so 8% minoxidil is the next step.',
  grace: 'It is made for female pattern hair loss, with 5% minoxidil and saw palmetto. It has no finasteride.',
};
const STOP = {
  react: ['Speak to a doctor first', 'Your scalp reacted to minoxidil before, and all three Hairoin sprays contain it. A doctor can tell you what is safe for you.'],
  wait: ['Please wait for now', 'Do not use a Hairoin spray during pregnancy, while breastfeeding or when trying to conceive. Speak to your doctor about what is safe.'],
};
function ask(step) {
  const s = ASK[step], b = $('#fB'), title = t => { $('#fH').textContent = t; };
  if (s) { title(s.you || s.q); b.innerHTML = `<div class="pick">${s.a.map(([t, to]) => `<button type="button" data-to="${to}">${t}</button>`).join('')}</div>${s.back ? `<button type="button" class="u" data-to="${s.back}">Back</button>` : ''}`; }
  else if (STOP[step]) { title(STOP[step][0]); b.innerHTML = `<p>${STOP[step][1]}</p><a class="btn full" href="#" data-chat>Ask us on WhatsApp</a><button type="button" class="u" data-to="${step === 'wait' ? 'women' : 'men'}">Back</button>`; wire(b); }
  else { const p = PRODUCTS[step]; title(p.name); b.innerHTML = `<div class="hit-p"><img src="${p.img}" alt="${p.name}" width="1200" height="1400"><div><p>${WHY[step]}</p><p class="pr">${rs(p.packs[0])} <s>${rs(p.was)}</s></p><p class="grey">${p.rating} out of 5, ${REVIEWS[step].length} reviews</p></div></div><button type="button" class="btn full" data-add="${step}">Add to cart</button><a class="btn full line" href="product.html?p=${step}">See the details</a><p class="small">This is a prescription formula, so speak to a doctor before you use it. <button type="button" class="u" data-to="${step === 'grace' ? 'women' : 'men'}">Back</button></p>`; }
  b.scrollTop = 0; $('#fH').focus({ preventScroll: true });
}
const wire = r => $$('[data-chat]', r).forEach(a => { a.href = chat('Hello, I have a question about Tirels.'); a.target = '_blank'; a.rel = 'noopener'; });
wire(menu);
document.addEventListener('click', e => {
  if (e.target === finder || e.target === menu) return e.target.close();
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if ('find' in d) { menu.open && menu.close(); if (!finder.open) finder.showModal(); ask(d.find || 'who'); }
  else if ('menu' in d) menu.showModal();
  else if (d.to) ask(d.to);
});

/* ingredients: the amounts are read from the products themselves */
const MIX = [['Minoxidil', 'Improves blood flow to the scalp and activates hair follicles.'], ['Finasteride', 'Blocks DHT, the hormone that thins hair and shrinks follicles. It is only in the two sprays for men.'], ['Saw palmetto', 'A plant extract that supports the scalp against DHT thinning. Grace has it in place of finasteride.'], ['Caffeine', 'Energises the follicles and helps each hair stay longer in its growth phase.'],
  ['Tretinoin', 'Helps the scalp absorb minoxidil, so the formula works better.'], ['Biotin', 'Helps hair build keratin, so it is less brittle.'], ['Melatonin', 'Supports the natural hair growth cycle.'], ['Zinc', 'Regulates oil on the scalp and supports the follicles.']];
if ($('#names')) {
  const names = $('#names'), fact = $('#fact');
  names.innerHTML = MIX.map(([n], i) => `<button type="button" data-i="${i}" aria-pressed="false">${n}</button>`).join('');
  const pick = i => { $$('button', names).forEach((b, j) => b.setAttribute('aria-pressed', i === j)); const [n, t] = MIX[i];
    fact.innerHTML = `<p>${t}</p><ul>${['restore', 'advanced', 'grace'].map(k => { const v = PRODUCTS[k].inside.find(x => x[0] === n); return `<li${v ? '' : ' class="no"'}><a href="product.html?p=${k}">${PRODUCTS[k].name.replace('Hairoin ', '')}</a><b>${v ? v[1] : 'None'}</b></li>`; }).join('')}</ul>`; };
  names.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); }); pick(0);
}

/* phones: the price and the button stay in reach on a product page */
if ($('#buy')) {
  const bar = document.createElement('div'); bar.className = 'bar'; bar.innerHTML = '<p><b></b><span></span></p><button type="button" class="btn">Add to cart</button>'; document.body.append(bar);
  const key = PRODUCTS[new URLSearchParams(location.search).get('p')] ? new URLSearchParams(location.search).get('p') : 'restore', p = PRODUCTS[key];
  const show = () => { const n = +($('[name=pack]:checked')?.value || 1); $('b', bar).textContent = rs(p.packs[n - 1]); $('span', bar).textContent = n > 1 ? `${n} bottles` : p.name.replace('Hairoin ', '').replace('Adjustable ', ''); };
  show(); $('#product').addEventListener('change', show); $('button', bar).addEventListener('click', () => $('#buy').click());
  new IntersectionObserver(([x]) => { const on = !x.isIntersecting; bar.classList.toggle('on', on); document.body.classList.toggle('has-bar', on); }).observe($('#buy'));
}
