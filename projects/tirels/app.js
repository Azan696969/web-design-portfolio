// Shop settings. To go live: set live to true and orders open a chat with this number.
const SHOP = { live: false, whatsapp: '923719359561', delivery: 250, freeFrom: 3999 };

// price = one box. multi = price per box when someone takes two or more.
const P = {
  restore:  { name:'Hairoin Restore',  img:'img/restore.webp',  price:2249, multi:2159, was:3156, rx:true,
    list:[['Minoxidil','5%'],['Caffeine','1%'],['Panthenol','1%'],['Biotin','0.5%'],['Finasteride','0.25%'],['Tretinoin','0.01%']] },
  advanced: { name:'Hairoin Advanced', img:'img/advanced.webp', price:3249, multi:3119, was:4287, rx:true,
    list:[['Minoxidil','8%'],['Zinc','3%'],['Caffeine','1%'],['Biotin','0.5%'],['Finasteride','0.25%'],['Tretinoin','0.01%']] },
  grace:    { name:'Hairoin Grace',    img:'img/grace.webp',    price:1999, multi:1899, was:2984, rx:true,
    list:[['Minoxidil','5%'],['Saw Palmetto','1%'],['Caffeine','1%'],['Panthenol','1%'],['Melatonin','0.1%'],['Tretinoin','0.01%']] },
  silk:     { name:'Silk Veil',        img:'img/silk.webp',     price:1999, multi:1999, was:2895,
    list:[['Argan Oil'],['Ceramides'],['Hyaluronic Acid'],['Panthenol'],['Amodimethicone']] },
  stamp:    { name:'Derma Stamp',      img:'img/stamp.webp',    price:1999, multi:1999, was:2863, tool:true, list:[] },
};

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const rs = n => 'Rs ' + n.toLocaleString('en-US');
const money = n => `<bdi dir="ltr" class="m">${rs(n)}</bdi>`;
const icon = (id, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#${id}"/></svg>`;

let lang = 'en', step = 1;
const cart = {}, who = { name:'', phone:'', city:'', address:'', rx:'' };
const t = k => T[lang][k];

/* language */
function setLang(l) {
  lang = l;
  const h = document.documentElement; h.lang = l; h.dir = l === 'ur' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(e => { e.innerHTML = t(e.dataset.t); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $$('[data-close]').forEach(b => b.setAttribute('aria-label', t('close')));
  $('#qa').innerHTML = t('qa').map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
  $$('[data-ask]').forEach(a => { a.href = waLink(t('msgAsk')); a.target = '_blank'; a.rel = 'noopener'; });
  try { localStorage.setItem('tirels-lang', l); } catch {}
  if ($('#order').open) drawOrder();
}
const waLink = m => `https://wa.me/${SHOP.live ? SHOP.whatsapp : ''}?text=${encodeURIComponent(m)}`;

/* sums */
const items = () => Object.keys(P).filter(k => cart[k] > 0);
const each = k => cart[k] > 1 ? P[k].multi : P[k].price;
function sums() {
  const sub = items().reduce((s, k) => s + each(k) * cart[k], 0);
  const saved = items().reduce((s, k) => s + (P[k].price - each(k)) * cart[k], 0);
  const del = sub >= SHOP.freeFrom ? 0 : SHOP.delivery;
  return { sub, saved, del, total: sub + del };
}

/* order sheet */
const thumb = k => `<span class="thumb c-${k}"><img src="${P[k].img}" alt=""></span>`;
function openOrder(k) {
  if (k) { cart[k] = Math.max(1, cart[k] || 0); }
  step = 1; drawOrder();
  const d = $('#order'); if (!d.open) d.showModal();
  if (k) $(`[data-row=${k}]`)?.scrollIntoView({ block:'nearest' });
}
function drawOrder() {
  const n = items().reduce((s, k) => s + cart[k], 0);
  $$('[data-open]').forEach(b => b.toggleAttribute('data-n', n > 0) && b.setAttribute('data-n', n));
  $('#orderH').textContent = t('yourOrder');
  $('#prog').innerHTML = [1, 2, 3].map(n => `<li class="${n <= step ? 'on' : ''}"${n === step ? ' aria-current="step"' : ''}>${t('p' + n)}</li>`).join('');
  [drawBoxes, drawAddress, drawSend][step - 1]();
}
function totals() {
  const s = sums(); if (!s.sub) return '';
  return (s.saved ? `<p class="tot"><span>${t('saved')}</span>${money(s.saved)}</p>` : '') +
    `<p class="tot"><span>${t('delivery')}</span><span>${s.del ? money(s.del) : t('free')}</span></p><p class="tot big"><span>${t('total')}</span>${money(s.total)}</p>`;
}
function drawBoxes() {
  const has = items().length, keep = $('#orderBody').scrollTop;
  $('#orderBody').innerHTML = Object.keys(P).map(k => `<div class="row" data-row="${k}">${thumb(k)}<div><b>${t(k + 'C')}</b><small>${t(k + 'W')}</small><small>${money(each(k))}</small></div>
    ${cart[k] ? `<div class="qty"><button type="button" data-q="${k}" data-n="-1" aria-label="${t('less1')}">${icon('minus')}</button><output>${cart[k]}</output><button type="button" data-q="${k}" data-n="1" aria-label="${t('more1')}">${icon('plus')}</button></div>`
      : `<button type="button" class="add" data-q="${k}" data-n="1">${t('add')}</button>`}</div>`).join('') +
    `<p class="help">${has ? t('freeHint').replace('{n}', money(SHOP.freeFrom)) : t('emptyO')}</p>`;
  $('#orderBody').scrollTop = keep;
  $('#orderFoot').innerHTML = totals() + `<div class="nav2"><button type="button" class="btn" data-step="2"${has ? '' : ' disabled style="opacity:.45"'}>${t('next')}${icon('go', 'flip')}</button></div>`;
}
const field = (k, attrs, area) => `<label class="f" data-f="${k}"><span>${t(k)}</span>${area
  ? `<textarea name="${k}" ${attrs}>${esc(who[k])}</textarea>` : `<input name="${k}" value="${esc(who[k])}" ${attrs}>`}<span class="err" role="alert">${t('e' + k[0].toUpperCase() + k.slice(1))}</span></label>`;
function drawAddress() {
  $('#orderBody').innerHTML = field('name', 'autocomplete="name"') + field('phone', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="0300 1234567"') +
    field('city', 'autocomplete="address-level2"') + field('address', `autocomplete="street-address" rows="3" placeholder="${esc(t('addressP'))}"`, true) +
    (items().some(k => P[k].rx) ? `<fieldset><legend>${t('rx')}</legend><div class="two">${['Y', 'N'].map(v => `<label><input type="radio" name="rx" value="${v}"${who.rx === v ? ' checked' : ''}>${t('rx' + v)}</label>`).join('')}</div></fieldset>` : '');
  $('#orderBody').scrollTop = 0;
  $('#orderFoot').innerHTML = `<div class="nav2"><button type="button" class="btn line" data-step="1">${t('back')}</button><button type="button" class="btn" data-step="3">${t('next')}${icon('go', 'flip')}</button></div>`;
}
const cleanPhone = v => { let d = v.replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); return d.length === 10 && d[0] === '3' ? '0' + d : d; };
const valid = { name: v => v.trim().length > 1, phone: v => /^03\d{9}$/.test(cleanPhone(v)), city: v => v.trim().length > 1, address: v => v.trim().length > 7 };
function checkAddress() {
  const bad = Object.keys(valid).filter(k => { const no = !valid[k](who[k]); $(`[data-f=${k}]`).classList.toggle('bad', no); return no; });
  if (bad.length) $(`[data-f=${bad[0]}] :is(input,textarea)`).focus();
  return !bad.length;
}
function message() {
  const s = sums();
  return [t('msgHi'), ...items().map(k => `${cart[k]} x ${t(k + 'C')} (${P[k].name}) ${rs(each(k) * cart[k])}`),
    `${t('delivery')}: ${s.del ? rs(s.del) : t('free')}`, `${t('total')}: ${rs(s.total)}`, '',
    `${t('msgName')}: ${who.name.trim()}`, `${t('msgPhone')}: ${cleanPhone(who.phone)}`, `${t('msgAddress')}: ${who.address.trim()}, ${who.city.trim()}`,
    ...(who.rx && items().some(k => P[k].rx) ? [`${t('msgRx')}: ${t('rx' + who.rx)}`] : [])].join('\n');
}
function drawSend() {
  $('#orderBody').innerHTML = `<p>${t('checkH')}</p><div class="preview"><p class="bubble" dir="auto">${esc(message())}</p></div><p class="help">${t('after')}</p>${SHOP.live ? '' : `<p class="demo">${t('demo')}</p>`}`;
  $('#orderBody').scrollTop = 0;
  $('#orderFoot').innerHTML = `<div class="nav2"><button type="button" class="btn line" data-step="2">${t('back')}</button><a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(message()))}">${icon('wa', 'fill')}${t('send')}</a></div>`;
}

/* what is inside */
function openInfo(k) {
  const p = P[k];
  $('#infoH').textContent = t(k + 'C');
  $('#infoBody').innerHTML = `<div class="hero-pic c-${k}"><div class="pic${p.tool ? ' tool' : ''}"><img src="${p.img}" alt=""></div></div>
    <p class="who" style="margin:0 0 6px"><bdi>${p.name}</bdi></p><p>${t('d_' + k)}</p>
    ${p.list.length ? `<ul class="list">${p.list.map(([n, v]) => `<li><bdi>${n}</bdi>${v ? `<b><bdi dir="ltr">${v}</bdi></b>` : ''}</li>`).join('')}</ul>` : '<br>'}
    <p class="warn"><b>${t('warn')}:</b> ${t('w_' + k)}</p>`;
  $('#infoFoot').innerHTML = `<div class="nav2 c-${k}"><button type="button" class="btn" data-add="${k}">${t('orderThis')} <span>${money(p.price)}</span></button></div>`;
  $('#infoBody').scrollTop = 0; $('#info').showModal();
}

/* one listener for the whole page */
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); 
  if (e.target.nodeName === 'DIALOG') return e.target.close();
  if (!b) return;
  const d = b.dataset;
  if (d.lang) setLang(d.lang);
  else if (d.add) { if ($('#info').open) $('#info').close(); openOrder(d.add); }
  else if ('open' in d) openOrder();
  else if (d.info) openInfo(d.info);
  else if ('close' in d) b.closest('dialog').close();
  else if (d.q) { cart[d.q] = Math.max(0, Math.min(20, (cart[d.q] || 0) + +d.n)); drawOrder(); $(`[data-row=${d.q}] button:last-child`)?.focus({ preventScroll:true }); }
  else if (d.step) { if (step === 2 && d.step === '3' && !checkAddress()) return; step = +d.step; drawOrder(); $('#orderH').focus({ preventScroll:true }); }
});
$('#order').addEventListener('input', e => { if (e.target.name in who) { who[e.target.name] = e.target.value; const f = e.target.closest('.bad'); if (f && valid[e.target.name](e.target.value)) f.classList.remove('bad'); } });

let first = 'en';
try { first = localStorage.getItem('tirels-lang') || ((navigator.language || '').startsWith('ur') ? 'ur' : 'en'); } catch {}
if (location.hash === '#ur') first = 'ur';
setLang(first);
