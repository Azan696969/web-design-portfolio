// Store settings. Going live: set live to true and orders open a chat with this WhatsApp number.
const STORE = { live: false, whatsapp: '923719359561', delivery: 250, freeFrom: 3999 };

// packs = price for 1, 2 and 3 pieces, as listed by Tirels
const PRODUCTS = {
  restore: { name: 'Hairoin Restore', kind: 'Hair growth spray', for: 'For men starting treatment', img: 'img/restore.webp', packs: [2249, 4318, 6477], was: 3156, rx: true, rating: '4.77',
    about: 'The starting formula in the Hairoin range. Minoxidil supports hair growth, and finasteride helps block DHT, the hormone behind male pattern hair loss.',
    inside: [['Minoxidil', '5%'], ['Caffeine', '1%'], ['Panthenol', '1%'], ['Biotin', '0.5%'], ['Finasteride', '0.25%'], ['Tretinoin', '0.01%']],
    safety: 'For men only. This is a prescription formula, so speak to a doctor before you use it.' },
  advanced: { name: 'Hairoin Advanced', kind: 'Hair growth spray', for: 'For men used to 5% minoxidil', img: 'img/advanced.webp', packs: [3249, 6238, 9357], was: 4287, rx: true, rating: '4.89',
    about: 'A stronger formula with 8% minoxidil. It is the next step for men who have already used 5% without problems. If you are new to minoxidil, start with Restore.',
    inside: [['Minoxidil', '8%'], ['Zinc', '3%'], ['Caffeine', '1%'], ['Cetirizine', '1%'], ['Biotin', '0.5%'], ['Finasteride', '0.25%'], ['Tretinoin', '0.01%']],
    safety: 'For men only. Not for first-time minoxidil users. This is a prescription formula, so speak to a doctor before you use it.' },
  grace: { name: 'Hairoin Grace', kind: 'Hair growth spray', for: 'For women, without finasteride', img: 'img/grace.webp', packs: [1999, 3798, 5697], was: 2984, rx: true, rating: '5.00',
    about: 'Made for female pattern hair loss. It combines 5% minoxidil with saw palmetto and melatonin, and contains no finasteride.',
    inside: [['Minoxidil', '5%'], ['Saw palmetto', '1%'], ['Caffeine', '1%'], ['Panthenol', '1%'], ['Glycerine', '1%'], ['Melatonin', '0.1%'], ['Tretinoin', '0.01%']],
    use: 'Part your hair and spray 3 to 6 pumps on the thinning areas of a dry scalp, morning and night. Massage for 10 to 15 seconds, let it dry, then wash your hands.',
    safety: 'Do not use during pregnancy, while breastfeeding or when trying to conceive. This is a prescription formula, so speak to a doctor before you use it.' },
  silk: { name: 'Silk Veil', kind: 'Leave-in hair serum', for: 'For dry, frizzy hair', img: 'img/silk.webp', packs: [1999], was: 2895,
    about: 'A leave-in serum that smooths frizz and adds shine. It is a finishing product, not a hair growth treatment.',
    inside: [['Argan oil'], ['Ceramides'], ['Hyaluronic acid'], ['Panthenol'], ['Amodimethicone']],
    use: 'Work one or two pumps through damp hair, from the middle to the ends. Leave it in.',
    safety: 'For hair lengths only. Keep it away from your scalp and eyes.' },
  stamp: { name: 'Adjustable Derma Stamp', kind: 'Scalp tool', for: '140 needles, 0.25 to 3 mm', img: 'img/stamp.webp', packs: [1999], was: 2863,
    about: 'A handheld stamp with 140 fine needles. Turn the dial to set the depth, from 0.25 to 3 mm. Comes with a protective cap.',
    use: 'Clean the needles with 70% alcohol before and after every use. Press straight down on a clean, dry scalp, and do not drag it across the skin.',
    safety: 'For one person only, never share it. Wait 12 hours before you apply any spray. Do not use it on broken or infected skin.' },
};
const SPRAY_USE = 'Spray directly on the thinning areas of your scalp, not on your hair. Massage gently for one minute. Use it twice daily, or as your doctor advises, and wash your hands afterwards.';

const AIRLESS = 'The bottle is airless. A plate inside moves up with every pump and pushes the liquid out, so there is no tube, and the level can look low when it is new.';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rs = n => 'Rs ' + n.toLocaleString('en-US');
const chat = text => `https://wa.me/${STORE.live ? STORE.whatsapp : ''}?text=${encodeURIComponent(text)}`;

/* cart, kept between pages */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('tirels-cart')) || {}; } catch {}
const who = { name: '', phone: '', city: '', address: '', rx: '' };
const lines = () => Object.keys(PRODUCTS).filter(k => cart[k] > 0);
// two or more pieces get the listed pack price; larger quantities keep the best rate per piece
function cost(k, n) {
  const p = PRODUCTS[k].packs;
  return n <= p.length ? p[n - 1] : Math.round(p[p.length - 1] / p.length * n);
}
function totals() {
  const goods = lines().reduce((s, k) => s + cost(k, cart[k]), 0);
  const delivery = !goods || goods >= STORE.freeFrom ? 0 : STORE.delivery;
  return { goods, delivery, total: goods + delivery };
}
function setQty(k, n) {
  cart[k] = Math.max(0, Math.min(20, n)); if (!cart[k]) delete cart[k];
  try { localStorage.setItem('tirels-cart', JSON.stringify(cart)); } catch {}
  badge();
}
const badge = () => $$('[data-count]').forEach(e => { e.textContent = lines().reduce((s, k) => s + cart[k], 0); });

/* drawer */
document.body.insertAdjacentHTML('beforeend', `<dialog id="cart" aria-labelledby="cartH"><div class="dr"><header><h2 id="cartH" tabindex="-1"></h2><button type="button" data-close>Close</button></header><div class="body" id="cartB"></div><footer id="cartF"></footer></div></dialog>`);
const dlg = $('#cart');
let view = 'cart';
function openCart(v = 'cart') { view = v; $$('dialog[open]').forEach(x => x !== dlg && x.close()); draw(); if (!dlg.open) dlg.showModal(); $('#cartH').focus({ preventScroll: true }); }
const sumRows = () => { const t = totals(); return `<p class="sum-r"><span>Delivery</span><span class="num">${t.delivery ? rs(t.delivery) : 'Free'}</span></p><p class="sum-r t"><span>Total</span><span class="num">${rs(t.total)}</span></p>`; };

function draw() {
  if (!lines().length) {
    $('#cartH').textContent = 'Cart'; $('#cartF').hidden = true;
    $('#cartB').innerHTML = '<div class="empty"><p>Your cart is empty.</p><a class="btn" href="index.html#sprays" data-close>Choose your spray</a></div>'; return;
  }
  $('#cartF').hidden = false;
  view === 'cart' ? drawCart() : drawCheckout();
}
function drawCart() {
  $('#cartH').textContent = 'Cart';
  $('#cartB').innerHTML = lines().map(k => { const p = PRODUCTS[k], n = cart[k]; return `<div class="it"><img src="${p.img}" alt="" width="88" height="106"><div><h3>${p.name}</h3><p class="grey">${p.kind}</p>
    <div class="q"><button type="button" data-q="${k}" data-d="-1" aria-label="Remove one ${p.name}">−</button><output class="num">${n}</output><button type="button" data-q="${k}" data-d="1" aria-label="Add one ${p.name}">+</button></div></div><p class="p num">${rs(cost(k, n))}</p></div>`; }).join('');
  const left = STORE.freeFrom - totals().goods;
  $('#cartF').innerHTML = sumRows() + `<button type="button" class="btn full" data-view="checkout">Checkout</button><p class="small">Cash on delivery.${left > 0 ? ` Add ${rs(left)} more for free delivery.` : ''}</p>`;
}
const field = (k, label, attrs, msg, area) => `<label class="fld" data-f="${k}"><span>${label}</span>${area ? `<textarea name="${k}" ${attrs}>${esc(who[k])}</textarea>` : `<input name="${k}" value="${esc(who[k])}" ${attrs}>`}<i class="e" role="alert" style="font-style:normal">${msg}</i></label>`;
const needsRx = () => lines().some(k => PRODUCTS[k].rx);
function drawCheckout() {
  $('#cartH').textContent = 'Checkout';
  $('#cartB').innerHTML = field('name', 'Full name', 'autocomplete="name"', 'Enter your name') +
    `<div class="pair">${field('phone', 'Mobile number', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="0300 1234567"', 'Enter an 11-digit mobile number')}${field('city', 'City', 'autocomplete="address-level2"', 'Enter your city')}</div>` +
    field('address', 'Address', 'autocomplete="street-address" placeholder="House, street, area, nearest landmark"', 'Enter your full address', true) +
    (needsRx() ? `<fieldset class="rx" data-f="rx"><legend>Do you have a prescription?</legend><label><input type="radio" name="rx" value="Yes"${who.rx === 'Yes' ? ' checked' : ''}>Yes, I have one</label><label><input type="radio" name="rx" value="Not yet"${who.rx === 'Not yet' ? ' checked' : ''}>Not yet</label><p class="e" role="alert">Choose one</p></fieldset>` : '');
  $('#cartB').scrollTop = 0;
  $('#cartF').innerHTML = sumRows() + `<button type="button" class="btn full" data-place>Send order on WhatsApp</button><p class="small">WhatsApp opens with your order written out. Press send to confirm it, then pay in cash on delivery.${STORE.live ? '' : ' This is a design concept, so nothing is sent to Tirels.'} <button type="button" class="u" data-view="cart">Back to cart</button></p>`;
}
const phone = v => { let d = v.replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); return d.length === 10 && d[0] === '3' ? '0' + d : d; };
const good = { name: v => v.trim().length > 1, phone: v => /^03\d{9}$/.test(phone(v)), city: v => v.trim().length > 1, address: v => v.trim().length > 7, rx: v => !needsRx() || !!v };
const orderText = () => { const t = totals(); return ['Order from tirels.com', '', ...lines().map(k => `${cart[k]} x ${PRODUCTS[k].name}: ${rs(cost(k, cart[k]))}`), `Delivery: ${t.delivery ? rs(t.delivery) : 'Free'}`, `Total, cash on delivery: ${rs(t.total)}`, '',
  `Name: ${who.name.trim()}`, `Mobile: ${phone(who.phone)}`, `Address: ${who.address.trim()}, ${who.city.trim()}`, ...(needsRx() ? [`Prescription: ${who.rx}`] : [])].join('\n'); };
function place() {
  const bad = Object.keys(good).filter(k => { const no = !good[k](who[k]); $(`[data-f=${k}]`)?.classList.toggle('bad', no); return no; });
  if (bad.length) { const f = $(`[data-f=${bad[0]}] :is(input,textarea)`); f.focus(); f.scrollIntoView({ block: 'center' }); return; }
  window.open(chat(orderText()), '_blank', 'noopener');
}

document.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.add) { setQty(d.add, (cart[d.add] || 0) + +(d.n || 1)); openCart(); }
  else if ('cart' in d) openCart();
  else if ('close' in d) b.closest('dialog')?.close();
  else if (d.view) openCart(d.view);
  else if (d.q) { setQty(d.q, (cart[d.q] || 0) + +d.d); draw(); $(`[data-q=${d.q}][data-d="${d.d}"]`)?.focus(); }
  else if ('place' in d) place();
});
dlg.addEventListener('input', e => { const n = e.target.name; if (n in who) { who[n] = e.target.value; const f = e.target.closest('.bad'); if (f && good[n](who[n])) f.classList.remove('bad'); } });
badge();

/* header: leaves as you scroll down, returns when you scroll up */
{ const top = $('.top'), wa = $('#product') ? null : $('.wa'); let was = 0; addEventListener('scroll', () => { const y = scrollY; wa?.classList.toggle('on', y > innerHeight * .6); top.classList.toggle('away', y > 300 && y > was); top.classList.toggle('back', y > 300 && y < was - 2 || y > 300 && top.classList.contains('back') && y <= was); was = y; }, { passive: true }); }

/* product page */
const slot = $('#product');
if (slot) {
  const id = new URLSearchParams(location.search).get('p'), key = PRODUCTS[id] ? id : 'restore', p = PRODUCTS[key], list = REVIEWS[key];
  document.title = `${p.name} | Tirels`;
  const packs = p.packs.map((v, i) => { const save = p.packs[0] * (i + 1) - v; return `<label><input type="radio" name="pack" value="${i + 1}"${i ? '' : ' checked'}><span>${i + 1} ${i ? 'bottles' : 'bottle'}${save ? `<small>Save ${rs(save)}${v >= STORE.freeFrom ? ', free delivery' : ''}</small>` : ''}</span><b>${rs(v)}</b></label>`; }).join('');
  const fold = (t, a, open) => `<details${open ? ' open' : ''}><summary>${t}</summary><div class="a">${a}</div></details>`;
  slot.innerHTML = `<div class="ph"><img src="${p.img}" alt="${p.name} on a stone ledge in sunlight" width="1200" height="1400"><div class="leaf a"></div></div>
    <div class="tx"><h1>${p.name.replace('Hairoin ', 'Hairoin<br>')}</h1><p class="for">${p.kind}. ${p.for}</p><p class="pr">${rs(p.packs[0])} <s>${rs(p.was)}</s></p>${list ? `<p class="ra"><a href="#reviews">${p.rating} out of 5, ${list.length} reviews</a></p>` : ''}
    <p class="sum">${p.about}</p>${p.packs.length > 1 ? `<fieldset class="opts"><legend class="sr">Choose a pack</legend>${packs}</fieldset>` : ''}
    <button type="button" class="btn full" id="buy">Add to cart</button><p class="ship">Cash on delivery across Pakistan. Free delivery above ${rs(STORE.freeFrom)}. <a href="#" data-chat>Ask on WhatsApp</a></p>
    ${p.inside ? fold('What is inside', `<ul class="ing">${p.inside.map(([n, v]) => `<li><span>${n}</span>${v ? `<span>${v}</span>` : ''}</li>`).join('')}</ul>`, true) : ''}
    ${fold('How to use', p.use || SPRAY_USE, !p.inside)}${fold('Before you use it', p.safety)}${p.rx ? fold('Why the bottle may not look full', AIRLESS) : ''}${fold('Delivery', `${rs(STORE.delivery)} across Pakistan, free above ${rs(STORE.freeFrom)}. Orders leave Okara within 24 hours on working days. Major cities take 2 to 4 working days, other areas 3 to 6.`)}</div>`;
  if (list) {
    const row = ([n, s, d, x]) => `<li><p class="by"><b>${esc(n)}</b> ${s} out of 5, <time datetime="${d}">${new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p><p>${esc(x)}</p></li>`;
    const box = $('#reviews'); box.hidden = false;
    box.innerHTML = `<h2>${list.length} reviews</h2><p class="avg">${p.rating} out of 5. Copied from tirels.com exactly as customers wrote them. Results vary.</p><ul class="revs">${list.slice(0, 6).map(row).join('')}</ul>${list.length > 6 ? `<button type="button" class="btn" id="all">Show all ${list.length}</button>` : ''}`;
    $('#all')?.addEventListener('click', e => { $('.revs').innerHTML = list.map(row).join(''); e.target.remove(); });
  }
  $('#buy').addEventListener('click', () => { setQty(key, (cart[key] || 0) + +($('[name=pack]:checked')?.value || 1)); openCart(); });
  $('#more').innerHTML = Object.keys(PRODUCTS).filter(k => k !== key).slice(0, 3).map(k => { const q = PRODUCTS[k]; return `<li><a class="pic" href="product.html?p=${k}" tabindex="-1" aria-hidden="true"><img src="${q.img}" alt="" width="1200" height="1400" loading="lazy"></a><h3><a href="product.html?p=${k}">${q.name.replace('Hairoin ', '').replace('Adjustable ', '')}</a></h3><p>${q.for}</p><p class="cost">${rs(q.packs[0])}</p></li>`; }).join('');
}
$$('[data-chat]').forEach(a => { a.href = chat('Hello, I have a question about Tirels.'); a.target = '_blank'; a.rel = 'noopener'; });
