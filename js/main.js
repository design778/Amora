{
/* ------------------------------------------------------------------
   Set this to the address that should receive gift requests. While it
   is empty, the gift form copies the note instead of opening an email.
------------------------------------------------------------------- */
const CONTACT_EMAIL = '';
const LAUNCH = new Date(2027, 0, 1);

const PURPLE = '#7a35b4', CRIMSON = '#b3142c', EMERALD = '#0c8f5a';
// name, meaning, scent, best for (B both, P person, C car), glass colour
const C = {
  italiana: {
    name: 'Italiana', feels: 'Elegant, sunny', liq: '#c9781f', bg: '#d3c3a6', tint: '#e8962e',
    title: 'Ten Italian names, one bottle',
    blurb: 'Italiana: ten Italian names in clear glass, with amber juice, an ivory label and a gold cap.',
    alt: 'The Italiana set: a noir carton with gold foil, a clear glass bottle of Cielo and its small car bottle',
    scents: [['Cielo','Sky','Bergamot, sea air, musk','B'],['Scia','The trail a scent leaves','Iris, amber, musk','P'],['Soave','Sweet, gentle','Vanilla, almond, soft musk','P'],['Zefiro','Gentle breeze','Lemon, mint, green tea','C'],['Gelsomino','Jasmine','Jasmine','B'],['Frangipane Bianco','White frangipani','Frangipani','B'],['Corallo','Coral','Peach, hibiscus, coconut','P'],['Terra Bagnata','Wet earth','Rain notes, vetiver, moss','C'],['Chiaro di Luna','Moonlight','Night jasmine, sandalwood','P'],['Dorato','Golden','Saffron, honey, amber','P']],
    parts: [['Bottle','Clear glass with soft, rounded corners and amber juice.',1556,770],['Cap','A brushed gold cylinder.',1391,345],['Car','The same bottle in miniature, with the black monogram.',1762,770],['Carton','Noir board with gold foil.',985,440],['Label','Ivory paper with the logo in black.',1389,650]]
  },
  letters: {
    name: 'Love Letters', feels: 'Personal, warm', liq: '#a81526', bg: '#d3b3aa', tint: '#b01a2e',
    title: 'Ten first lines of a note',
    blurb: 'Love Letters: names like the first line of a note to someone. Rounded crimson glass in an envelope carton.',
    alt: 'The Love Letters set: a crimson envelope carton with a gold seal, a round crimson bottle of Kept Letter and its small car bottle',
    scents: [['First Hello','The start','Pear, freesia, lemon','B'],['Kept Letter','A treasured note','Rose, musk, vanilla','P'],['Warm Hands','Comfort','Cinnamon, vanilla, amber','P'],['Second Cup','Time together','Coffee, cardamom, cream','B'],['Sunday Linen','A slow morning','White cotton musk','C'],['Window Seat','A journey','Sea salt, orange, cedar','C'],['Rose for Later','A small surprise','Rose','P'],['Last Song','A long evening','Rose, oud, patchouli','P'],['Old Promise','Loyalty','Sandalwood','P'],['Always Yours','The sign-off','Jasmine, amber, musk','P']],
    parts: [['Bottle','Pebble-shaped glass in deep crimson.',1270,590],['Cap','A polished gold sphere.',1391,335],['Car','A tiny crimson pebble on a red cord.',1771,770],['Carton','A crimson envelope with a gold monogram seal.',952,625],['Label','Gold print on the glass, with a handwritten card inside.',1398,690]]
  },
  jewel: {
    name: 'The Jewel Box', feels: 'Festive, rich', liq: '#8a3fc4', bg: '#24143a', tint: PURPLE,
    title: 'Ten names after gems',
    blurb: 'The Jewel Box: ten gems in purple, crimson and emerald. Eight-sided glass with a cut-stone cap.',
    alt: 'The Jewel Box set: a purple carton with a gold octagon frame, and eight-sided bottles in emerald, purple and crimson',
    scents: [['Ametista','Amethyst','Lavender, violet, musk','P',PURPLE],['Rubina','Ruby','Rose, raspberry, amber','P',CRIMSON],['Smeralda','Emerald','Fig leaf, basil, vetiver','B',EMERALD],['Zaffira','Sapphire','Marine notes, cedar','C',PURPLE],['Topazio','Topaz','Orange blossom, honey','P',CRIMSON],['Madreperla','Mother-of-pearl','White musk','P',PURPLE],['Ambra','Amber','Amber','B',CRIMSON],['Giada','Jade','Green tea','C',EMERALD],['Turchese','Turquoise','Mint, lime, marine notes','C',EMERALD],['Opale','Opal','Iris, pear, vanilla','P',PURPLE]],
    parts: [['Bottle','Eight-sided glass in purple, crimson or emerald.',1385,650],['Cap','Faceted gold, cut like a stone.',1388,425],['Car','A miniature jewel on a gold cord.',1810,770],['Carton','Purple board with a double gold octagon frame.',850,500],['Set','Three small bottles, one in each Amora colour.',1130,640]]
  }
};
// Each note is a colour of light behind the bottle
const NOTE = { bergamot:'#c9d15a','sea air':'#8cc7d8',musk:'#f0dfd2',iris:'#a59ad6',amber:'#e08a2c',vanilla:'#f4dc9c',almond:'#d8b088','soft musk':'#f3e2d8',lemon:'#f2dc4a',mint:'#86d3ae','green tea':'#a9c265',jasmine:'#fbf3cf',frangipani:'#ffe08a',peach:'#f9ab84',hibiscus:'#e4486b',coconut:'#fff4e2','rain notes':'#8fb0bf',vetiver:'#8f9a55',moss:'#647a45','night jasmine':'#a9b2e2',sandalwood:'#cf9a68',saffron:'#ea7a1c',honey:'#f0b030',pear:'#c8d66a',freesia:'#f2b6d2',rose:'#e85f80',cinnamon:'#b9582a',coffee:'#7b4a2c',cardamom:'#a8b56c',cream:'#fbeccb','white cotton musk':'#ffffff','sea salt':'#b9dbe2',orange:'#f58a2a',cedar:'#b3744a',oud:'#6d3b2c',patchouli:'#7d5a3e',lavender:'#a98be0',violet:'#7a4fd0',raspberry:'#d92b62','fig leaf':'#6f9a52',basil:'#4d9a4a','marine notes':'#3f9ec4','orange blossom':'#ffcf8a','white musk':'#f6eef4',lime:'#a4d83e' };

const $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
const still = matchMedia('(prefers-reduced-motion: reduce)');
let c = C[q.get('c')] ? q.get('c') : 'italiana', s = Math.min(9, Math.max(0, (parseInt(q.get('s')) || 1) - 1)), car = false, part = 0;
const press = (els, i) => [...els].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
const keys = Object.keys(C);

/* ---------- Hero: the next scene pours in from below ---------- */
const scenes = $('scenes'); let pour = 0;
scenes.innerHTML = keys.map(k => `<picture class="scene" data-k="${k}"><source media="(max-width:760px)" srcset="assets/img/${k}-hero-m.webp"><img src="assets/img/${k}-hero.webp" alt=""></picture>`).join('');
function showScene(k, animate) {
  const all = [...scenes.children], next = all.find(e => e.dataset.k === k), old = all.find(e => e.classList.contains('on'));
  cancelAnimationFrame(pour);
  all.forEach(e => { e.style.clipPath = ''; e.style.zIndex = e === next ? 2 : e === old ? 1 : 0; e.style.visibility = e === next || e === old ? '' : 'hidden'; e.classList.toggle('on', e === next); });
  if (!animate || !old || old === next || still.matches) return;
  const t0 = performance.now(), step = t => {
    const p = Math.max(0, Math.min(1, (t - t0) / 1300)), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2, level = 108 - e * 116, amp = 5 * Math.sin(p * Math.PI);
    const pts = ['100% 100%', '0% 100%'];
    for (let i = 0; i <= 32; i++) pts.push(`${i / .32}% ${level + amp * Math.sin(i * .28 + p * 9) + amp * .4 * Math.sin(i * .6 - p * 12)}%`);
    next.style.clipPath = p < 1 ? `polygon(${pts.join(',')})` : '';
    if (p < 1) pour = requestAnimationFrame(step);
  };
  next.style.clipPath = 'inset(100% 0 0 0)'; pour = requestAnimationFrame(step);
}
$('tabs').innerHTML = keys.map(k => `<button type="button" class="tab glass" style="--liq:${C[k].liq}"><b>${C[k].name}</b><span>${C[k].feels}</span><i></i></button>`).join('');
$('footNav').innerHTML = keys.map(k => `<button type="button">${C[k].name}</button>`).join('');
[...$('tabs').children].forEach((b, i) => b.onclick = () => { pick(keys[i], 0); setTimeout(spray, still.matches ? 0 : 900); });
[...$('footNav').children].forEach((b, i) => b.onclick = () => { pick(keys[i], 0); $('top').scrollIntoView(); });
$('launch').hidden = new Date() >= LAUNCH;

/* ---------- Mist: a fine jet from the side of the spray head that slows into haze ---------- */
const mist = $('mist'), mx = mist.getContext('2d'); let drops = [], misting = 0, seen = 0, air = 0;
// Uneven wisps, so the haze never reads as round blobs
const wisps = [0, 1, 2, 3].map(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 160; const g = cv.getContext('2d');
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * 6.28, d = Math.random() ** .7 * 46, x = 80 + Math.cos(a) * d, y = 80 + Math.sin(a) * d * .7, r = 10 + Math.random() * 22;
    const h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, 'rgba(255,251,245,.13)'); h.addColorStop(1, 'rgba(255,251,245,0)');
    g.fillStyle = h; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return cv;
});
function nozzle() { // right side of the main bottle's gold head, once the picture is cropped to fit
  const w = mist.clientWidth, h = mist.clientHeight, m = innerWidth <= 760, W = m ? 740 : 2480, H = m ? 1600 : 1440, k = Math.max(w / W, h / H);
  const [x, y] = { italiana: [1484, 305], letters: [1472, 312], jewel: [1466, 408] }[c];
  return [m ? (w - W * k) / 2 + (x - 1160) * k : w - W * k + (x + 560) * k, (h - H * k) * (m ? 1 : .6) + (y + (m ? 520 : 260)) * k, k];
}
function spray() {
  if (still.matches || drops.length > 700) return; // quick repeat clicks don't pile up
  const [x, y, k] = nozzle(), bell = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
  const add = (n, haze) => { for (let i = 0; i < n; i++) {
    const a = -.16 + bell() * (haze ? .3 : .3), v = (haze ? 5 + Math.random() * 33 : 16 + Math.random() * 40) * k;
    drops.push({ x, y, x0: x, vx: Math.cos(a) * v, vy: Math.sin(a) * v, haze, wait: Math.random() * 24, t: 0, life: haze ? 80 + Math.random() * 90 : 28 + Math.random() * 60,
      r: haze ? 5 * k : .25 + Math.random() * .4, grow: (1.5 + Math.random() * 1.7) * k, a: haze ? .17 : .2 + Math.random() * .4, w: wisps[i % 4], turn: Math.random() * 6.28, roll: (Math.random() - .5) * .012, seed: Math.random() * 6.28 });
  } };
  add(80, true); add(380, false);
  if (!misting) { seen = performance.now(); misting = requestAnimationFrame(blow); }
}
function blow(now) {
  const w = mist.clientWidth, h = mist.clientHeight, q = Math.min(1.5, devicePixelRatio), dt = Math.max(.2, Math.min(3, (now - seen) / 16.7)); seen = now; air += dt;
  if (mist.width !== Math.round(w * q) || mist.height !== Math.round(h * q)) { mist.width = Math.round(w * q); mist.height = Math.round(h * q); }
  mx.setTransform(q, 0, 0, q, 0, 0); mx.clearRect(0, 0, w, h); mx.lineCap = 'round'; mx.strokeStyle = '#fffcf6';
  for (const d of drops) {
    if (d.wait > 0) { d.wait -= dt; continue; }
    d.t += dt; const left = 1 - d.t / d.life; if (left <= 0) continue;
    const f = (d.haze ? .925 : .915) ** dt; d.vx *= f; d.vy *= f;
    // slow air currents take over once the jet has lost its force
    const calm = Math.min(1, d.t / 40) * .05 * dt; d.vx += (Math.sin(d.y * .012 + air * .013 + d.seed) + .35) * calm; d.vy += (Math.cos(d.x * .011 + air * .011 + d.seed) - (d.haze ? .3 : -.5)) * calm;
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.haze) {
      d.r += d.grow * dt * (.35 + left * .65); d.turn += d.roll * dt; mx.globalAlpha = d.a * Math.min(1, d.t / 5) * left ** 1.6;
      mx.save(); mx.translate(d.x, d.y); mx.rotate(d.turn); mx.drawImage(d.w, -d.r, -d.r, d.r * 2, d.r * 2); mx.restore();
    } else {
      mx.globalAlpha = d.a * left; mx.lineWidth = d.r * 2; mx.beginPath(); mx.moveTo(d.x, d.y); mx.lineTo(Math.max(d.x0, d.x - d.vx * .16 - .01), d.y - d.vy * .16); mx.stroke();
    }
  }
  drops = drops.filter(d => d.t < d.life);
  mx.globalAlpha = 1; misting = drops.length ? requestAnimationFrame(blow) : 0;
}
$('spray').onclick = spray; $('spray').hidden = still.matches;

/* ---------- Scents and the live bottle ---------- */
let bottle = null, flat = false;
function renderStill() { // the same bottles, rendered ahead of time
  const box = $('stills'), src = `assets/scents/${c}-${s + 1}${car ? '-car' : ''}.webp`, old = box.querySelector('img:not(.out)');
  if (old?.getAttribute('src') === src) return;
  const im = new Image(); im.alt = ''; im.src = src;
  im.decode().catch(() => {}).then(() => {
    if (!src.includes(`/${c}-${s + 1}${car ? '-car' : ''}.`)) return; // a newer choice was made while loading
    for (const o of box.children) { o.classList.add('out'); setTimeout(() => o.remove(), still.matches ? 0 : 600); }
    box.append(im);
  });
}
function renderBottle() {
  const [name, mean, notes, best, tint] = C[c].scents[s];
  if (flat) renderStill();
  bottle?.set({ kind: c, name, mini: car, tint: tint || C[c].tint, bg: C[c].bg, lights: notes.toLowerCase().split(', ').map(n => NOTE[n]) });
  $('bottle').setAttribute('aria-label', `${car ? 'Small car bottle' : 'Glass bottle'} of ${name}, ${C[c].name}. Drag to turn.`);
  press([$('fPerson'), $('fCar')], car ? 1 : 0);
}
function renderScent() {
  const [name, mean, notes, best] = C[c].scents[s], list = notes.split(', ');
  car = best === 'C';
  $('sName').textContent = name; $('sMean').textContent = mean;
  $('sNotes').innerHTML = list.map((n, i) => `<li style="--n:${NOTE[n.toLowerCase()]};--i:${i}">${n[0].toUpperCase() + n.slice(1)}</li>`).join('');
  $('sType').textContent = (list.length > 1 ? 'A blend' : 'A single note') + ({ B: ', for the person and the car.', P: ', made for the person.', C: ', made for the car.' })[best];
  $('fPerson').disabled = best === 'C'; $('fCar').disabled = best === 'P';
  press($('list').children, s);
  const on = $('list').children[s], L = $('list'); if (L.scrollWidth > L.clientWidth) L.scrollTo({ left: on.offsetLeft - L.clientWidth / 2 + on.offsetWidth / 2, behavior: still.matches ? 'auto' : 'smooth' });
  $('gScent').value = c + s; renderNote(); renderBottle();
}
$('fPerson').onclick = () => { car = false; renderBottle(); };
$('fCar').onclick = () => { car = true; renderBottle(); };
$('prev').onclick = () => { s = (s + 9) % 10; renderScent(); };
$('next').onclick = () => { s = (s + 1) % 10; renderScent(); };

/* ---------- Packaging: a glass lens over the photograph ---------- */
const look = $('look'), lens = $('lens'), setImg = $('setImg'), Z = 1.75, at = { x: 0, y: 0 }, to = { x: 0, y: 0 }; let moving = 0;
function fitImg() { // the picture is cropped square on phones
  const w = look.clientWidth, h = look.clientHeight, k = Math.max(w / 1320, h / 780); return { w, h, k, ox: (w - 1320 * k) / 2, oy: (h - 780 * k) / 2 };
}
function placeLens() {
  const f = fitImg(), r = lens.offsetWidth / 2;
  lens.style.transform = `translate(${at.x}px,${at.y}px)`;
  lens.style.backgroundSize = `${1320 * f.k * Z}px ${780 * f.k * Z}px`;
  lens.style.backgroundPosition = `${r - (at.x - f.ox) * Z}px ${r - (at.y - f.oy) * Z}px`;
}
function glide() {
  at.x += (to.x - at.x) * .14; at.y += (to.y - at.y) * .14; placeLens();
  moving = Math.hypot(to.x - at.x, to.y - at.y) > .3 ? requestAnimationFrame(glide) : 0;
}
function aim(x, y, jump) { to.x = x; to.y = y; if (jump || still.matches) { at.x = x; at.y = y; placeLens(); } else if (!moving) moving = requestAnimationFrame(glide); }
function aimPart(i, jump) {
  part = i; press($('parts').children, i); const f = fitImg(), p = C[c].parts[i];
  aim(Math.max(40, Math.min(f.w - 40, f.ox + (p[2] - 600) * f.k)), f.oy + (p[3] - 130) * f.k, jump);
}
look.addEventListener('pointermove', e => { const r = look.getBoundingClientRect(); aim(e.clientX - r.left, e.clientY - r.top); });
look.addEventListener('pointerleave', () => aimPart(part));
new ResizeObserver(() => aimPart(part, true)).observe(look);

/* ---------- Gift note ---------- */
const OCC = { 'Birthday': 'Happy birthday. I hope this year smells of good things.', 'Thank you': 'You made this easier than it had any right to be. Thank you.', 'Diwali': 'Wishing you and your family light, sweetness and a full house.', 'Wedding': 'To the two of you, and every ordinary day that comes next.', 'Women’s Day': 'For all you carry, and how lightly you make it look.' };
let occ = 'Birthday';
$('occasions').insertAdjacentHTML('beforeend', Object.keys(OCC).map(o => `<button type="button">${o}</button>`).join(''));
const chips = [...$('occasions').querySelectorAll('button')];
$('gScent').innerHTML = keys.map(k => `<optgroup label="${C[k].name}">${C[k].scents.map((x, i) => `<option value="${k + i}">${x[0]}</option>`).join('')}</optgroup>`).join('');
function renderNote() {
  $('nTo').textContent = `Dear ${$('gTo').value.trim() || 'friend'},`;
  $('nMsg').textContent = $('gMsg').value; $('nFrom').textContent = $('gFrom').value.trim();
  $('nWith').textContent = `With ${C[c].scents[s][0]}, from ${C[c].name === 'The Jewel Box' ? C[c].name : 'the ' + C[c].name + ' collection'}`;
}
const shut = v => { $('env').classList.toggle('shut', v); $('seal').setAttribute('aria-pressed', v); };
chips.forEach((b, i) => b.onclick = () => { occ = b.textContent; press(chips, i); $('gMsg').value = OCC[occ]; shut(false); renderNote(); });
for (const id of ['gTo', 'gFrom', 'gMsg']) $(id).addEventListener('input', () => { shut(false); $('said').textContent = ''; renderNote(); });
$('gScent').onchange = e => { const k = e.target.value.slice(0, -1); shut(false); pick(k, +e.target.value.slice(-1)); };
$('footOcc').innerHTML = chips.map(b => `<button type="button">${b.textContent}</button>`).join('');
[...$('footOcc').children].forEach((b, i) => b.onclick = () => { chips[i].click(); $('gift').scrollIntoView(); });
$('year').textContent = Math.max(2026, new Date().getFullYear());
if (CONTACT_EMAIL) { $('mail').hidden = false; $('mail').href = 'mailto:' + CONTACT_EMAIL; $('mail').textContent = CONTACT_EMAIL; }
$('seal').onclick = () => shut(!$('env').classList.contains('shut'));
if (CONTACT_EMAIL) $('send').textContent = 'Seal and send the request';
$('form').onsubmit = async e => {
  e.preventDefault();
  // bring the envelope into view first, so the card is seen going in
  const box = $('env').getBoundingClientRect(), off = box.top < 60 || box.bottom > innerHeight;
  if (off) $('env').scrollIntoView({ block: 'center' });
  shut(false); setTimeout(() => shut(true), off && !still.matches ? 550 : 0);
  const text = [`Amora gift: ${C[c].scents[s][0]} (${C[c].name})`, `Occasion: ${occ}`, '', $('nTo').textContent, $('gMsg').value, $('gFrom').value.trim()].join('\n').trim();
  if (CONTACT_EMAIL) { location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Amora gift request')}&body=${encodeURIComponent(text)}`; return; }
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) { $('said').textContent = 'Your browser blocked copying.'; return; } }
  $('said').textContent = 'Copied, ready to paste.';
};

/* ---------- One choice changes the whole page ---------- */
function pick(k, i, first) {
  const changed = k !== c || first; c = k; s = i;
  if (changed) {
    const d = C[c];
    document.body.dataset.c = c; document.querySelector('meta[name=theme-color]').content = d.bg;
    showScene(c, !first); press($('tabs').children, keys.indexOf(c));
    $('blurb').textContent = d.blurb; $('namesTitle').textContent = d.title;
    $('list').innerHTML = d.scents.map(x => `<button type="button">${x[0]}<span>${({ B: 'Person, car', P: 'Person', C: 'Car' })[x[3]]}</span></button>`).join('');
    [...$('list').children].forEach((b, n) => b.onclick = () => { s = n; renderScent(); });
    setImg.src = `assets/img/${c}-set.webp`; setImg.alt = d.alt; lens.style.backgroundImage = `url(assets/img/${c}-set.webp)`;
    $('parts').innerHTML = d.parts.map(p => `<button type="button"><b>${p[0]}</b><span>${p[1]}</span></button>`).join('');
    [...$('parts').children].forEach((b, n) => b.onclick = () => aimPart(n));
    aimPart(first ? 4 : part, first);
  }
  renderScent();
}
press(chips, 0); $('gMsg').value = OCC[occ];
pick(c, s, true);

// Highlights on the glass follow the pointer
addEventListener('pointermove', e => { const g = e.target.closest?.('.glass'); if (!g) return; const r = g.getBoundingClientRect(); g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });

// The bar turns light-on-dark over the dark sections
{ const bar = document.querySelector('.nav'), dark = document.querySelectorAll('.gift,footer'), check = () => { const night = [...dark].some(d => { const r = d.getBoundingClientRect(); return r.top < 45 && r.bottom > 45; }); bar.classList.toggle('night', night); }; addEventListener('scroll', check, { passive: true }); check(); }

const fail = () => { if (flat) return; bottle = null; flat = true; document.documentElement.classList.add('nogl'); renderBottle(); };
document.fonts.load('80px Marcellus').catch(() => {}).then(() => {
  try { bottle = AmoraBottle.mount($('bottle'), { onfail: fail }); renderBottle(); } catch (e) { console.warn('3D bottle unavailable', e); fail(); }
});
setTimeout(spray, 700);
}
