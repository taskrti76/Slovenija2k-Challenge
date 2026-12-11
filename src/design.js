// ===================== "Nov videz" (v2, experimental): one design system over the existing UI =====================
// On only when html.v2 is set (Nastavitve → Nov videz, or ?v2=1 / ?v2=0 on the address; remembered). Everything here is scoped
// to html.v2, so with it off the site looks exactly as before. Tokens: Inter; one accent (alpine red #B42318), ink #1B1F23,
// grey #626870, stone #F5F4F0, line #E6E3DC, selection blue #1F5FAD; radius 10 (controls) / 14 (cards) / 20 (sheets) / pill;
// two shadows (floating on the map, sheet / window); line icons instead of emoji in the round menu.
(function(){
if (!document.documentElement.classList.contains('v2')) return;
const f = document.createElement('link'); f.rel = 'stylesheet';
f.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; document.head.append(f);
const PC = '@media (min-width:701px) and (min-height:501px),(min-width:701px) and (pointer:fine)';
const PH = '@media (max-width:700px),(max-height:500px) and (pointer:coarse)';
const c = document.createElement('style'); c.id = 'v2css'; c.textContent = `
html.v2{--acc:#B42318;--v2red:#B42318;--v2blue:#1F5FAD;--v2float:0 1px 3px rgba(16,24,32,.22);--v2sheet:0 8px 28px rgba(16,24,32,.18)}
html.v2.lt{--ink:#1B1F23;--mute:#626870;--line:#E6E3DC;--bg:#F5F4F0;--panel:#ffffff;--solid:#ffffff}
html.v2.dk{--acc:#F07167;--v2blue:#6EA8F0}
/* the peak window is always white: keep its text dark when the phone is in dark mode (buttons looked disabled) */
html.v2 .maplibregl-popup-content{--ink:#1B1F23;--mute:#626870;--line:#E6E3DC;--solid:#fff;--panel:#fff;--acc:#B42318;color:#1B1F23}
html.v2 body,html.v2 button,html.v2 input,html.v2 select,html.v2 textarea,html.v2 .maplibregl-popup-content,html.v2 .maplibregl-ctrl{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}
html.v2 body{-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}

/* panels, sheets, cards, windows */
html.v2 .panel,html.v2 #drawer,html.v2 .card,html.v2 #plCard{backdrop-filter:none!important;border:0!important;box-shadow:var(--v2sheet)!important}
${PC}{ html.v2 .card,html.v2 #plCard{border-radius:14px!important} }
${PH}{ html.v2 .card,html.v2 #plCard,html.v2 #drawer,html.v2 .panel{border-radius:20px 20px 0 0!important} }
html.v2 .maplibregl-popup-content{border-radius:14px!important;box-shadow:0 8px 28px rgba(16,24,32,.24)!important;padding:14px 14px 12px!important}
html.v2 #setWin .setcard,html.v2 #accWin .acard{border-radius:16px!important}
html.v2 .panel h1,html.v2 #dtitle{letter-spacing:-.015em}

/* buttons: primary (red), secondary (outlined), all 10 px corners */
html.v2 .btn,html.v2 .pbtns button,html.v2 .rb button,html.v2 .sb,html.v2 .alt,html.v2 #accBox .go,html.v2 #plCard .go,html.v2 #dcard .go,html.v2 .tb{border-radius:10px!important;font-weight:600!important}
html.v2 .pbtns button,html.v2 .rb button{min-height:40px;border:1px solid var(--line)!important;background:var(--solid)!important;color:var(--ink)!important}
html.v2 .btn:not(.btn2){background:var(--ink);border-color:var(--ink)}
html.v2 .sb.pri,html.v2 #accBox .go,html.v2 #plCard .go,html.v2 #dcard .go,html.v2 #tour .nx,html.v2 .admd .pri{background:var(--v2red)!important;border-color:var(--v2red)!important;color:#fff!important}
html.v2 .pplan{border-radius:10px!important;border-style:solid!important;font-weight:600}

/* chips (pills) and segmented switches */
html.v2 #chips button,html.v2 .chips button,html.v2 .tchips button{border-radius:999px!important;font-weight:500}
html.v2 #chips button.on,html.v2 .chips button.on,html.v2 .tchips button.on{background:var(--ink)!important;color:var(--panel)!important;border-color:var(--ink)!important}
html.v2 #stchips{border:0!important;background:rgba(127,127,127,.14);border-radius:10px!important;padding:3px;gap:3px}
html.v2 #stchips button{border:0!important;border-radius:8px!important;font-weight:500}
html.v2 #stchips button.on{background:var(--solid)!important;color:var(--ink)!important;font-weight:600;box-shadow:0 1px 2px rgba(16,24,32,.14)}

/* peak list */
html.v2 .rg{letter-spacing:.06em;font-weight:700}
html.v2 .it .rk{border:0!important;background:rgba(127,127,127,.13);border-radius:6px!important;font-weight:600;color:var(--ink)}
html.v2 .it input[type=checkbox]{accent-color:#2E7D4F}

/* route card */
html.v2 .ri{border-radius:12px!important}
html.v2 .ri.on{border-color:var(--v2blue)!important;background:rgba(31,95,173,.07)!important}
html.v2 .pzs{background:var(--v2red)!important;border-radius:4px!important}

/* map buttons, legends, little pills on the map */
html.v2 .maplibregl-ctrl-group{border-radius:12px!important;box-shadow:var(--v2float)!important;overflow:hidden}
html.v2 #hleg,html.v2 #snowleg{border-radius:12px!important;box-shadow:var(--v2float)!important}
/* a shrunk legend = a small round button like the map buttons above it (tap opens it) */
html.v2 #hleg.min,html.v2 #snowleg.min{width:var(--cs)!important;height:var(--cs)!important;min-width:0!important;padding:0!important;border-radius:50%!important;justify-content:center;cursor:pointer}
html.v2 #hleg.min .lh,html.v2 #snowleg.min .lh{justify-content:center}html.v2 #hleg.min .lh>*:not(b),html.v2 #snowleg.min .lh>*:not(b){display:none!important}
html.v2 #hleg.min .lh b,html.v2 #snowleg.min .lh b{font-size:0!important;display:block;width:calc(var(--cs) * .46);height:calc(var(--cs) * .46);background:currentColor;margin:0 auto}
html.v2 #hleg.min .lh b{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M2 21 9.5 7l4.5 8 2.5-4L22 21Z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M2 21 9.5 7l4.5 8 2.5-4L22 21Z'/%3E%3C/svg%3E") center/contain no-repeat}
html.v2 #snowleg.min .lh b{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10'/%3E%3C/svg%3E") center/contain no-repeat}
html.v2 #hleg.min .lh,html.v2 #snowleg.min .lh{width:100%;height:100%;display:flex!important;align-items:center;justify-content:center;padding:0;margin:0}
/* map buttons grow with the text size, but only half as much (30-40 px) */
html.v2{--cs:calc(20px + 14px * var(--ui,1))}
html.v2 .maplibregl-ctrl-group button{width:var(--cs)!important;height:var(--cs)!important}
html.v2 .maplibregl-ctrl-group button .maplibregl-ctrl-icon{background-size:100% 100%}
html.v2 .dimbtn{font-size:calc(var(--cs) * .36)!important}
html.v2 .maplibregl-ctrl-group:empty{display:none}
@media (max-width:700px),(max-height:500px) and (pointer:coarse){html.v2 .maplibregl-ctrl-group:has(.maplibregl-ctrl-fullscreen){display:none}}

/* the red button, its menu and the peaks tab */
html.v2 #fab .fb{background:var(--v2red)!important}
html.v2 #fab.open .fb{background:#1B1F23!important}
html.v2 #fab .fo{width:52px!important;height:52px!important;left:5px!important;top:5px!important;box-shadow:0 4px 14px rgba(16,24,32,.24)!important}
${PH}{ html.v2 #fab .fo{left:5px!important;top:5px!important} }
html.v2 #fab .fb .fi svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;display:block}
html.v2 #fab .fo .oi svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;display:block}
html.v2 #fab .fo .ol{font:600 12px Inter,system-ui,sans-serif!important;border-radius:6px!important;padding:2px 7px!important;box-shadow:0 1px 3px rgba(16,24,32,.14)}
html.v2 #fab.open .fo:hover,html.v2 #fab.open .fo:focus-visible,html.v2 #fab.open .fo:active{background:var(--v2red)!important;color:#fff!important;box-shadow:0 6px 18px rgba(180,35,24,.4)!important}
html.v2 #fab .fo:hover .ol,html.v2 #fab .fo:focus-visible .ol,html.v2 #fab .fo:active .ol{background:var(--v2red)!important;color:#fff!important}
html.v2 #fabTab{font-family:Inter,system-ui,sans-serif!important;font-weight:600!important;box-shadow:0 -4px 16px rgba(16,24,32,.16)!important}
html.v2 #fabTab .tr{color:var(--v2red)!important}

/* PC side tabs: calm white handles instead of a blue and a red bar */
${PC}{ html.v2 #ltab,html.v2 #ptab{background:var(--solid)!important;color:var(--ink)!important;box-shadow:var(--v2float)!important;border:0!important}
  html.v2 #ptab em,html.v2 #vcount3{color:var(--v2red)!important} }

/* guide */
html.v2 #tour .tc{border-radius:18px!important}
html.v2 #tour h3{letter-spacing:-.01em}
`;
document.head.append(c);
})();
// line icons for the round menu (account.js uses them when html.v2 is on)
window.V2I = (() => { const s = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`; return {
  '◧': s('<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  '⚙': s('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h12M20 18h0"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
  '👤': s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  '✏️': s('<path d="M4 20l4-1 11-11-3-3L5 16l-1 4Z"/><path d="m14 7 3 3"/>'),
  '🗓': s('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>'),
  '🏆': s('<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4"/>'),
  '👥': s('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3.2 2.3 3.5 5"/>'),
  '⛰': s('<path d="m3 20 6.5-11 4 6 2.5-3.5L21 20H3Z"/><path d="M9.5 9V4l3 1.2-3 1.3"/>'),
  '📍': s('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  '❓': s('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'),
  '🛠': s('<path d="M15 4a5 5 0 0 0-4.6 6.9L4 17.3V20h2.7l6.4-6.4A5 5 0 0 0 20 9l-3 1-2-2 1-3Z"/>'),
  '☰': s('<path d="M4 7h16M4 12h16M4 17h16"/>')
}; })();
if (window.V2 && window.fabFace) fabFace();

// ===================== new look: layout (only with html.v2) =====================
(function(){
if (!window.V2) return;
const $ = id => document.getElementById(id), B = document.body, PH = () => window.PHONE_UI && PHONE_UI();
const I = k => (window.V2I && V2I[k]) || '', L = (sl, en) => window.LANG === 'en' ? en : sl;
const ICON = {route: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/></svg>',
  pano: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4"/><path d="M3 12v1c0 2.2 4 4 9 4s9-1.8 9-4v-1"/><path d="M12 8V5"/></svg>',
  cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4V8Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4M12 17h.01"/></svg>',
  peaks: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 20 6.5-11 4 6 2.5-3.5L21 20H3Z"/></svg>'};

// ---------- peak window: header, 4 actions, warning, then the same parts as before ----------
window.v2PeakBox = (box, p, o) => {
  const vis = typeof visited !== 'undefined' && visited.has(p.id), tg = window.peakTG ? peakTG(p) : null, PR = window.PROFILE || {};
  const over = tg && ((PR.maxT && tg.t > PR.maxT) || (tg.f && PR.ferrata === false));
  const all = [...box.childNodes], st = all.findIndex(n => n.nodeType === 1 && (n.classList.contains('wish') || n === o.lab));
  const rest = all.slice(Math.max(0, st)).filter(n => n.nodeType === 1);   // (the old text header before it is dropped) wish, label, visit, weather, buttons row, cams, gps, admin, plan
  const wish = rest.find(n => n.classList.contains('wish')), cams = rest.find(n => n.classList.contains('pcams')), plan = rest.find(n => n.classList.contains('pplan') && !n.classList.contains('gpsb'));
  const camN = cams ? cams.querySelectorAll('a').length : 0;
  box.className = 'v2p'; box.textContent = '';
  const h = document.createElement('div'); h.className = 'v2h';
  h.innerHTML = `<div class="v2hn"><div class="v2n"><span>${p.name}</span>${vis ? `<span class="v2ok">✓ ${L('Obiskan','Climbed')}</span>` : ''}</div>
    <div class="v2s">${p.elev.toFixed(p.elev % 1 ? 1 : 0)} m${p.rank ? ` · #${p.rank}` : ''}${p.prom != null ? ` · ${L('prominenca','prominence')} ${Math.round(p.prom)} m` : ''}</div>
    <div class="v2s2">${p.range}${p.massif ? ' · ' + p.massif : ''}${p.is_sub === 'yes' ? ' · ' + L('podvrh','subpeak') : ''}${p.tier === '1500' ? ' · 1500–2000 m' : ''}</div></div>`;
  if (wish) h.append(wish); box.append(h);
  const a = document.createElement('div'); a.className = 'v2act';
  const btn = (ic, t, fn, pri) => { const b = document.createElement('button'); b.className = pri ? 'pri' : ''; b.innerHTML = ic + `<span>${t}</span>`; b.onclick = fn; a.append(b); };
  btn(ICON.route, L('Poti','Routes'), o.rb.onclick, true); btn(ICON.pano, '360°', o.vb.onclick); a.lastChild.classList.add('p360');   // p360: the guide's 360 step points at it
  if (plan) btn(I('🗓'), L('V načrt','Plan'), plan.onclick);
  if (camN) btn(ICON.cam, L('Kamere','Webcams'), () => { const c = box.querySelector('.v2cams'), md = box.querySelector('.v2more'); if (md) md.open = true; if (c) c.scrollIntoView({block: 'nearest', behavior: 'smooth'}); });
  if (camN){ const cb = a.lastChild; cb.title = `${L('Kamere','Webcams')}: ${camN}`; cb.insertAdjacentHTML('beforeend', `<i class="v2cnt">${camN}</i>`); }   // count as a bubble: "Kamere · 3" was cut to "Kamere …" on phones
  box.append(a);
  // photos (Wikimedia Commons, like the peak of the week): a strip of thumbnails, tap = big view with credit
  if (window.peakPics && p.lat != null){ const ps = document.createElement('div'); ps.className = 'v2pics'; ps.dataset.pk = p.id; box.append(ps);
    peakPics(p).then(pics => setTimeout(() => {   // after the window is on the page; it may have been redrawn meanwhile
      const all = [...document.querySelectorAll('.v2pics')].filter(x => x.dataset.pk === p.id && !x.childElementCount); if (!all.length) return;
      if (!pics.length){ all.forEach(x => x.remove()); return; }
      for (const ps of all){ const ea = t => String(t || '').replace(/[<>&"]/g, '');
        ps.innerHTML = pics.map((x, i) => `<button data-i="${i}" title="${ea(x.artist || 'Wikimedia Commons')} · ${ea(x.lic)}" aria-label="${L('Fotografija','Photo')} ${i + 1}: ${ea(x.artist)}"><img loading="lazy" alt="" src="${(x.img || '').replace(/\/1280px-/, '/330px-').replace(/"/g, '%22')}" data-full="${(x.img || '').replace(/"/g, '%22')}" onerror="if(this.dataset.full&&this.src!==this.dataset.full){this.src=this.dataset.full}else{this.parentNode.remove()}"><i class="pa">${ea(x.artist || 'Commons').slice(0, 22)} · ${ea(x.lic)}</i></button>`).join('')
        + `<small>${L('Foto','Photos')}: Wikimedia Commons</small>`;
      ps.querySelectorAll('button').forEach(b => b.onclick = () => peakPicsBig(pics, +b.dataset.i, p.name)); } }, 60)); }
  if (window.isAlp && isAlp(p)){ const w = document.createElement('div'); w.className = 'v2warn'; w.innerHTML = ICON.warn + `<span><b>${L('Alpinistični vzpon','Alpinistic climb')}</b> — ${L('najlažja smer je brezpotje T6 ali plezanje — ni planinska tura. Vreme in razmere se zanj ocenijo strožje.','the easiest way is pathless T6 or climbing — not a hike. Weather and conditions are judged stricter for it.')}</span>`; box.append(w); }
  else if (over){ const w = document.createElement('div'); w.className = 'v2warn'; w.innerHTML = ICON.warn + `<span>${L('Normalna pot','Normal route')} <b>${tg.f ? L('ferata','via ferrata') : 'T' + tg.t}</b> — ${L('nad tvojo mejo','above your limit')} T${PR.maxT}</span>`; box.append(w); }
  { const sb = $('snow'), cm = window.snowAt && sb && sb.checked ? snowAt(p.lat, p.lon) : null;   // snow on the summit (snow layer on)
    if (cm != null){ const d = document.createElement('div'); d.className = 'v2snow'; d.textContent = `❄ ${L('Sneg','Snow')} (${L('model','model')}, ${snowDay()}): ~${cm} cm`; box.append(d); } }
  // phone: only the "climbed" switch stays open; visit details, weather, GPS, admin, webcams and the LiDAR line fold under "Več"
  const ph = window.PHONE_UI && PHONE_UI(), more = ph ? document.createElement('details') : null, tgt = more || box;
  if (more){ more.className = 'v2more'; more.innerHTML = `<summary>${L('Več', 'More')} <small>${L('vreme, obisk, GPS', 'weather, visit, GPS')}${camN ? L(', kamere', ', webcams') : ''}</small></summary>`;
    const cb = o.lab.querySelector('input'); if (cb) cb.addEventListener('change', () => { if (cb.checked) more.open = true; }); }
  for (const n of rest) if (n !== wish && n !== plan && n !== cams && !n.classList.contains('pbtns')) (n === o.lab ? box : tgt).append(n);   // visited, visit info, weather, GPS, admin
  if (more) box.append(more);
  if (cams){ const c2 = document.createElement('div'); c2.className = 'v2cams';
    cams.querySelectorAll('a').forEach(a0 => { const sm = a0.nextElementSibling, ch = document.createElement('button');
      ch.innerHTML = ICON.cam + `<span>${a0.textContent.replace(/[<>&]/g, '')}</span>` + (sm ? `<small>${sm.textContent}</small>` : ''); ch.onclick = a0.onclick; c2.append(ch); });
    tgt.append(c2); }
  const meta = document.createElement('div'); meta.className = 'v2meta';
  meta.textContent = [p.dem_h != null ? `LiDAR ${p.dem_h.toFixed(1)} m` : '', p.coord_status !== 'ok' ? L('približna lega (±150 m)','approximate position (±150 m)') : ''].filter(Boolean).join(' · ');
  if (meta.textContent) tgt.append(meta); };

// ---------- free part of the map on a computer: right of the rail and the open left panel ----------
window.v2Free = () => { const r = $('v2rail'), pn = document.querySelector('.panel'), dr = $('drawer');
  let L = r ? r.getBoundingClientRect().right : 0;
  if (pn && !B.classList.contains('lclosed')) L = Math.max(L, pn.getBoundingClientRect().right);
  if (dr && dr.classList.contains('open')) L = Math.max(L, dr.getBoundingClientRect().right);
  return [L, innerWidth]; };
const setLw = () => { if (PH()){ B.style.removeProperty('--lw'); return; }
  const r = $('v2rail'), pn = document.querySelector('.panel'), dr = $('drawer'); let L = r ? r.offsetWidth : 72;
  if (!B.classList.contains('lclosed') && pn) L += pn.offsetWidth; else if (dr && dr.classList.contains('open')) L += dr.offsetWidth;
  B.style.setProperty('--lw', L + 'px'); };

// ---------- computer: a rail of icons on the left; the peak list and the map panel open next to it, one at a time ----------
const rail = document.createElement('nav'); rail.id = 'v2rail'; rail.setAttribute('aria-label', 'Glavni meni'); B.append(rail);
let railSig = '';
function railRender(){ const items0 = window.fabItemsList ? fabItemsList().filter(x => x[0] !== '◧' && x[0] !== '❓') : [];
  const items = [...items0].sort((a, b) => (a[0] === '👤' && b[0] === '🗓') ? 1 : (a[0] === '🗓' && b[0] === '👤') ? -1 : 0);   // PC: Načrt above Moj profil
  const dOpen = $('drawer').classList.contains('open'), lOpen = !B.classList.contains('lclosed');
  // only the open / closed state changed: switch the highlight in place. Rebuilding the whole column (as before v1.06) made it
  // flash empty for a frame and dropped the Markacija logo + count until they were put back
  const sig = items.map(x => x[1] + (x[3] || '')).join('|') + '|' + (window.RAIL_LOGO || '').length;
  if (sig === railSig){ const p = rail.querySelector('.rl[data-k="peaks"]'), l = rail.querySelector('.rl[data-k="layers"]');
    if (p) p.classList.toggle('on', dOpen); if (l) l.classList.toggle('on', lOpen); return; }
  railSig = sig;
  const it = (ic, t, on, k, badge, e) => `<button class="rl${on ? ' on' : ''}" data-k="${k}"${e ? ` data-e="${e}"` : ''} title="${t}">${ic}<span>${t}</span>${badge ? `<i class="bdg">${badge}</i>` : ''}</button>`;
  rail.innerHTML = (window.RAIL_LOGO || `<span class="logo">${ICON.peaks}</span>`) + it(ICON.peaks, L('Vrhovi','Peaks'), dOpen, 'peaks') + it(I('◧'), L('Karta','Map'), lOpen, 'layers')
    + items.map((x, i) => it(I(x[0]) || x[0], x[1], false, 'i' + i, x[3], x[0])).join('') + '<span class="sp"></span>' + it(I('❓'), L('Vodič','Guide'), false, 'guide');
  if (window.railAfter) railAfter();
  rail.querySelectorAll('.rl').forEach(b => b.onclick = () => { const k = b.dataset.k, dr = $('drawer');
    if (k === 'peaks'){ const o = !dr.classList.contains('open'); dr.classList.toggle('open', o); if (o) B.classList.add('lclosed'); }
    else if (k === 'layers'){ const o = B.classList.contains('lclosed'); B.classList.toggle('lclosed', !o); if (o) dr.classList.remove('open'); try{ localStorage.setItem('dvat3d_lclosed', o ? '0' : '1'); }catch(_){} }
    else if (k === 'guide') window.startTour && startTour();
    else { const x = items[+k.slice(1)]; if (x) x[2](); }
    setTimeout(() => { railRender(); setLw(); window.placeLegends && placeLegends(); }, 30); }); }
if (!PH()){ B.classList.add('lclosed'); if ($('drawer')) $('drawer').classList.add('open'); }   // start: the peak list open, the map panel closed
new MutationObserver(() => { railRender(); setLw(); }).observe(B, {attributes: true, attributeFilter: ['class']});
new MutationObserver(() => { railRender(); setLw(); }).observe($('drawer'), {attributes: true, attributeFilter: ['class']});
addEventListener('resize', setLw); setInterval(railRender, 3000); setTimeout(() => { railRender(); setLw(); }, 0);

// ---------- search bar on the map: peaks, huts, trailheads, towns and villages ----------
const sb = document.createElement('div'); sb.id = 'v2s';
sb.innerHTML = `<label>${ICON.search}<input type="search" placeholder="${L('Išči vrh, kočo ali kraj','Search peak, hut or place')}" aria-label="${L('Iskanje','Search')}" autocomplete="off"></label><button class="av" aria-label="${L('Moj profil','My profile')}">${I('👤')}</button><div class="res" role="listbox"></div>`;
B.append(sb);
const inp = sb.querySelector('input'), res = sb.querySelector('.res');
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const KN = window.LANG === 'en' ? {peak: 'peak', hut: 'hut', biv: 'bivouac', sh: 'shelter', start: 'trailhead', place: 'place'} : {peak: 'vrh', hut: 'koča', biv: 'bivak', sh: 'zavetišče', start: 'izhodišče', place: 'kraj'};
function search(){ const q = norm(inp.value.trim()); if (q.length < 2){ res.innerHTML = ''; sb.classList.remove('open'); return; }
  const out = [];
  for (const p of (typeof PEAKS !== 'undefined' ? PEAKS : [])) if (p.lat != null){ const n = norm(p.name); const i = n.indexOf(q); if (i >= 0) out.push({s: (i === 0 ? 0 : 1) - (p.rank ? .5 : 0), t: p.name, sub: `${Math.round(p.elev)} m · ${p.range}`, k: 'peak', id: p.id}); }
  try{ for (const [lab, o] of (window.searchIndex ? searchIndex() : [])){ if (o.k === 'peak') continue; const n = norm(o.name), i = n.indexOf(q);
    if (i >= 0) out.push({s: (i === 0 ? 2 : 3) + (o.k === 'place' ? .5 : 0), t: o.name, sub: KN[o.k] || '', k: o.k, lat: o.lat, lon: o.lon}); } }catch(_){}
  out.sort((a, b) => a.s - b.s || a.t.length - b.t.length);
  res.innerHTML = out.slice(0, 8).map((r, i) => `<button role="option" data-i="${i}"><b>${r.t.replace(/[<>&]/g, '')}</b><span>${r.sub}</span></button>`).join('') || `<div class="no">${L('Ni zadetkov','No results')}</div>`;
  sb.classList.add('open');
  res.querySelectorAll('button').forEach(b => b.onclick = () => { const r = out[+b.dataset.i]; inp.value = ''; res.innerHTML = ''; sb.classList.remove('open'); inp.blur();
    // trip plan open: a result becomes the next stop of the plan
    if (window.planActive && planActive()){ if (r.k === 'peak') planAddPeak(r.id); else planAdd({name: r.t, lat: r.lat, lon: r.lon, k: r.k}); return; }
    if (r.k === 'peak') openPeak(r.id, true); else map.flyTo({center: [r.lon, r.lat], zoom: Math.max(map.getZoom(), 14), essential: true}); }); }
const PH0 = L('Išči vrh, kočo ali kraj','Search peak, hut or place');
window.searchPh = t => { inp.placeholder = t || PH0; };
inp.oninput = search; inp.onkeydown = e => { if (e.key === 'Enter'){ const b = res.querySelector('button'); if (b) b.click(); } if (e.key === 'Escape'){ inp.value = ''; search(); } };
addEventListener('pointerdown', e => { if (!sb.contains(e.target)){ sb.classList.remove('open'); } });
sb.querySelector('.av').onclick = () => window.showMe && showMe();

// ---------- phone: the peak list peeks from the bottom as a sheet (title, count, progress ring); the red button sits on its edge ----------
const tab = $('fabTab');
if (tab){ tab.innerHTML = `<span class="g"></span><div class="tx"><b>${L('Moji vrhovi','My peaks')}</b><span id="v2cnt"></span></div><span class="mn">${L('Meni','Menu')}</span><div class="pr"><div><b id="v2pct"></b><span>${L('povleci gor','swipe up')}</span></div><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(127,127,127,.2)" stroke-width="5"/><circle id="v2ring" cx="20" cy="20" r="16" fill="none" stroke="#B42318" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 100.5" transform="rotate(-90 20 20)"/></svg></div>`;
  const vc = $('vcount3'), up = () => { const m = (vc && vc.textContent || '').match(/(\d+)\s*\/\s*(\d+)/); if (!m) return; const a = +m[1], b = +m[2] || 1;
    $('v2cnt').textContent = L(`${a} od ${b} prominentnih`, `${a} of ${b} prominent`); $('v2pct').textContent = Math.round(a / b * 100) + ' %'; $('v2ring').setAttribute('stroke-dasharray', `${(a / b * 100.5).toFixed(1)} 100.5`); };
  if (vc) new MutationObserver(up).observe(vc, {childList: true, characterData: true, subtree: true}); up(); }

// ---------- Karta in sloji: base maps as picture tiles, layers as switches ----------
const sv = b => `<svg viewBox="0 0 80 56" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}</svg>`;
const SW = {   // little map pictures for the base maps (relief: badge style; satellite, topo, snow: mini maps)
  relief: sv('<rect width="80" height="56" fill="#2a73c6"/><path d="M0 56V36l14-10 8 4 12-16 10 8 8-6 12 8 16 12v20Z" fill="#4a5a82"/><path d="M14 26l8 4 12-16 10 8 8-6 12 8-8-1-8 3-6-4-6 5-6-3-8 6Z" fill="#c9c6cc"/><path d="M30 18l4-4 4 4-4 1Z" fill="#fff5e8"/><path d="M0 46c20-6 50-4 80-10v20H0Z" fill="#3b5733"/>'),
  sat: sv('<rect width="80" height="56" fill="#3E5530"/><path d="M0 0h34l-6 14-14 4-14-2Z" fill="#7E8C52"/><path d="M40 0h40v22l-12-4-8-10-14 4Z" fill="#9C978C"/><path d="M58 4l6 6 6-2-4-6Z" fill="#EEF0F2"/><path d="M0 40l14-4 10 6-6 14H0Z" fill="#8FA35C"/><ellipse cx="50" cy="40" rx="11" ry="6" fill="#2F5F6E"/><path d="M0 30c18 2 30-6 46-4s22 6 34 2" fill="none" stroke="#D6CDB8" stroke-width="1.6"/><g fill="#2C4122"><circle cx="20" cy="26" r="4"/><circle cx="30" cy="20" r="3.5"/><circle cx="70" cy="44" r="5"/><circle cx="34" cy="48" r="4"/><circle cx="64" cy="30" r="3"/></g><g transform="translate(67 11) rotate(-35)"><rect x="-3.2" y="-4" width="6.4" height="8" rx="1.4" fill="#F2F4F6" stroke="#1B1F23" stroke-width=".8"/><rect x="-13" y="-2.6" width="8.6" height="5.2" fill="#2F6FB2" stroke="#1B1F23" stroke-width=".7"/><rect x="4.4" y="-2.6" width="8.6" height="5.2" fill="#2F6FB2" stroke="#1B1F23" stroke-width=".7"/><path d="M-13 0h8.6M4.4 0H13" stroke="#9EC3EA" stroke-width=".6"/></g><path d="M58 22a8 8 0 0 1 10-4M55 25a12 12 0 0 1 15-6" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>'),
  topo: sv('<rect width="80" height="56" fill="#F6F1E2"/><path d="M-2 30C8 30 14 36 20 44S28 56 30 58H-2Z" fill="#DCE9C8"/><g fill="none" stroke="#B8946A" stroke-width=".8" stroke-linejoin="round"><path d="M8 58C12 53 16 52 20 54C22 48 26 42 34 36S46 18 58 16C68 14 76 20 82 24"/><path d="M26 58C30 51 34 45 40 41S50 27 58 25C66 23 72 29 76 35S82 48 82 50"/><path d="M46 32C48 26 54 22 60 24S66 34 60 36S46 38 46 32Z"/><path d="M52.5 30.5C53 27.5 57 26.5 59 28.3S58 33 55.5 32.6S52.3 32 52.5 30.5Z"/></g><path d="M-2 50C6 46 12 44 16 47C18 44 20 36 28 30S44 10 58 8C70 6 78 10 82 14" fill="none" stroke="#9C7448" stroke-width="1.3" stroke-linejoin="round"/><path d="M-2 43C4 43 10 45 14 48.5S19 54 21 58" fill="none" stroke="#3E8DD0" stroke-width="1.7" stroke-linecap="round"/><path d="M80 52C72 50 68 44 64 40S58 33 56 30" fill="none" stroke="#D32F2F" stroke-width="1.5" stroke-dasharray="2.6 1.8"/><path d="M56 26.3l3 4.6h-6Z" fill="#3B3027"/><text x="53" y="25" text-anchor="end" font-family="sans-serif" font-size="5.6" font-weight="700" fill="#3B3027">2864</text>'),
  snow: sv('<rect width="80" height="56" fill="#3F5A48"/><path d="M0 56V44l12-6 10 2 14-22 12 9 9-6 23 17v18Z" fill="#7D8F82"/><path d="M22 40l14-22 12 9 9-6 23 17-6 2-11-5-7 3-6-5-7 4-8-2Z" fill="#E9F6FF"/><path d="M33 26l3-8 12 9 9-6 10 8-9-1-6 2-6-4-6 3Z" fill="#7FB8F0"/><path d="M34.6 21.6 36 18l4.6 3.4-3.2 1.3Z" fill="#6B3CCF"/><rect y="50" width="80" height="6" fill="url(#sgv4)"/><defs><linearGradient id="sgv4"><stop offset="0" stop-color="#E2F3FF"/><stop offset=".45" stop-color="#56A8F5"/><stop offset=".75" stop-color="#6B3CCF"/><stop offset="1" stop-color="#6E0B35"/></linearGradient></defs>')};
const base = document.querySelector('.panel .grp input[name=base]'), bg = base && base.closest('.grp');
if (bg){ bg.classList.add('v2base'); bg.querySelectorAll('label').forEach(l => { const v = l.querySelector('input').value, th = document.createElement('span'); th.className = 'th'; th.innerHTML = SW[v] || ''; l.prepend(th);
  const tx = [...l.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (tx) tx.textContent = ' ' + tx.textContent.trim().replace(/\s*\(.*\)$/, '').replace(/^Snežna karta$/, 'Sneg').replace(/^OpenTopoMap$/, 'Topo'); }); }
document.querySelectorAll('.panel .grp label input[type=checkbox]').forEach(c => { const l = c.closest('label'); l.classList.add('v2sw');
  const t = document.createElement('span'); t.className = 'v2tx'; [...l.childNodes].filter(n => n !== c).forEach(n => t.append(n)); l.append(t); });
// ---------- phone held sideways: bars out of the way (search = a button, menu = a column on the right edge) and
// both slide away while you move the map; a tap on the map or 3 s of rest brings them back ----------
{ const LS = () => matchMedia('(max-height:500px) and (pointer:coarse) and (orientation:landscape)').matches;
  let t = 0; const show = () => { clearTimeout(t); B.classList.remove('v2hide'); };
  map.on('movestart', e => { if (!LS() || !e.originalEvent) return; clearTimeout(t); B.classList.add('v2hide'); });
  map.on('moveend', () => { if (!B.classList.contains('v2hide')) return; clearTimeout(t); t = setTimeout(show, 3000); });
  map.on('click', show); addEventListener('orientationchange', show); }
// ---------- 360° view: name + direction top left with a close button, the controls in one white card at the bottom ----------
{ const v = $('v360'), ex = $('v360exit');
  if (v && ex){ ex.classList.add('v2x'); ex.setAttribute('aria-label', L('Zapri razgled','Close view')); ex.title = L('Zapri razgled','Close view');
    ex.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; v.append(ex); } }
// ---------- floating windows step aside: never under the search bar (computer) or Markacija's bar (phone: above it upright,
// left of it sideways). Planner, routes, drawing, sharing. ----------
{ const CARDS = ['plCard', 'rcard', 'dcard', 'shCard'], shown = e => e && e.offsetWidth > 0 && getComputedStyle(e).display !== 'none';
  const setP = (c, p, v) => { c.style.setProperty(p, v, 'important'); const L = (c.dataset.dg || '').split(' '); if (!L.includes(p)) c.dataset.dg = (L.join(' ') + ' ' + p).trim(); };
  const clr = c => { for (const p of (c.dataset.dg || '').split(' ').filter(Boolean)) c.style.removeProperty(p); delete c.dataset.dg; };
  // phone keyboard open over a window's text field: the bars step away and the window gets the whole space above the keyboard
  const kb = () => { const a = document.activeElement, on = !!(PH() && a && a.matches && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea') && a.closest('#plCard,#rcard,#dcard,#shCard,.card'));
    if (on !== B.classList.contains('kbdcard')){ B.classList.toggle('kbdcard', on); CARDS.forEach(id => { const c = $(id); if (c) delete c.dataset.dgs; }); setTimeout(dodge, 30); } };
  addEventListener('focusin', kb); addEventListener('focusout', () => setTimeout(kb, 60));
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { CARDS.forEach(id => { const c = $(id); if (c) delete c.dataset.dgs; }); setTimeout(dodge, 30); });
  const dodge = () => { const s = $('v2s'), d = $('mkdock'), K = B.classList.contains('kbdcard'), W = innerWidth, H = window.visualViewport ? Math.min(innerHeight, visualViewport.height) : innerHeight;
    const sr = !K && shown(s) && !B.classList.contains('v2hide') ? s.getBoundingClientRect() : null, dr = !K && shown(d) ? d.getBoundingClientRect() : null;
    for (const id of CARDS){ const c = $(id); if (!shown(c)) continue;
      if (PH()){ let bot = null, rt = null;
        if (dr && dr.width > dr.height) bot = Math.round(H - dr.top + 8); else if (dr) rt = Math.round(W - dr.left + 8);
        const sig = bot + '|' + rt + '|' + (sr ? Math.round(sr.bottom) : '') + '|' + (c.dataset.st || '');
        if (c.dataset.dgs === sig && c.style.getPropertyValue('max-height')) continue;   // (the card's own code may have cleared our styles)
        clr(c); c.dataset.dgs = sig;
        if (K){ setP(c, 'top', 'calc(8px + env(safe-area-inset-top))'); setP(c, 'bottom', 'auto'); setP(c, 'left', '8px'); setP(c, 'right', '8px'); setP(c, 'border-radius', '20px'); setP(c, 'max-height', (H - 16) + 'px'); continue; }
        if (bot != null){ setP(c, 'bottom', bot + 'px'); setP(c, 'left', '8px'); setP(c, 'right', '8px'); setP(c, 'border-radius', '20px'); }
        if (rt != null) setP(c, 'right', rt + 'px');
        const top = sr ? sr.bottom + 8 : 8; let mh = Math.max(160, H - (bot || 0) - top);
        if (c.dataset.st === 'half') mh = Math.min(mh, Math.max(260, Math.round(mh * 0.55)));   // sliding sheets (plan, drawing): half height, the map stays above
        // summit routes upright: at most ~half the screen (it scrolls inside), so the routes stay visible on the map above it
        if (id === 'rcard' && bot != null) mh = Math.min(mh, Math.max(220, Math.round(mh * 0.55)));
        setP(c, 'max-height', mh + 'px'); }
      else { if (c.dataset.dg){ clr(c); delete c.dataset.dgs; } if (!sr) continue;
        const r = c.getBoundingClientRect();
        if (r.left < sr.right && sr.left < r.right && r.top < sr.bottom + 6 && r.bottom > sr.top){ c.style.top = Math.round(sr.bottom + 10) + 'px'; c.style.bottom = 'auto';
          c.style.maxHeight = Math.round(H - sr.bottom - 22) + 'px'; } } } };
  window.dodgeNow = () => setTimeout(dodge, 0);
  setInterval(dodge, 300); addEventListener('resize', () => { CARDS.forEach(id => { const c = $(id); if (c) delete c.dataset.dgs; }); setTimeout(dodge, 60); }); }

// ---------- phone: the peak window is a compact sheet (bottom upright, left side sideways); the peak moves into the free
// part of the map; weather, visit details, GPS, admin fold under "Več"; swipe its header down to close ----------
{ const LS = () => matchMedia('(max-height:500px) and (pointer:coarse) and (orientation:landscape)').matches;
  const fit = () => { if (!PH() || typeof popup === 'undefined' || !popup || !popup.getElement) return; const el = popup.getElement(); if (!el || !el.querySelector('.v2p')) return;
    el.classList.add('v2sh');
    const go = () => { const r = el.getBoundingClientRect(), ll = popup.getLngLat(); if (!ll) return; const pt = map.project(ll), s = $('v2s'), d = $('mkdock');
      let tx, ty;
      if (LS()){ const R = d && d.offsetWidth ? d.getBoundingClientRect().left : innerWidth; tx = (r.right + R) / 2; ty = innerHeight / 2; }
      else { const T = s && s.offsetWidth ? s.getBoundingClientRect().bottom : 0; tx = innerWidth / 2; ty = (T + r.top) / 2; }
      if (Math.hypot(pt.x - tx, pt.y - ty) > 30) map.panBy([pt.x - tx, pt.y - ty], {duration: 350}); };
    if (map.isMoving()) map.once('moveend', () => setTimeout(go, 30)); else setTimeout(go, 30);
    // the sheet: swipe its header up (or open »Več«) = almost the whole screen; down = back to small, then closed; tap the handle = toggle
    const full = on => { el.classList.toggle('v2full', on); const md = el.querySelector('.v2more'); if (on && md) md.open = true; };
    const hd = el.querySelector('.v2h'); if (hd && !hd.dataset.sw){ hd.dataset.sw = 1; let y0 = null;
      hd.addEventListener('pointerdown', e => { y0 = e.clientY; });
      hd.addEventListener('pointerup', e => { if (y0 == null) return; const d = e.clientY - y0; y0 = null;
        if (d < -40) full(true); else if (d > 50){ if (el.classList.contains('v2full')) full(false); else if (popup) popup.remove(); }
        else if (e.clientY - hd.getBoundingClientRect().top < 14) full(!el.classList.contains('v2full')); }); }
    const md = el.querySelector('.v2more'); if (md && !md.dataset.sw){ md.dataset.sw = 1; md.addEventListener('toggle', () => { if (md.open && !LS()) el.classList.add('v2full'); }); } };
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('maplibregl-popup')) setTimeout(fit, 0); })
    .observe(map.getContainer(), {childList: true}); }

if (window.fabFace) fabFace();
})();

// layout styles
{ const PCq = '@media (min-width:701px) and (min-height:501px),(min-width:701px) and (pointer:fine)', PHq = '@media (max-width:700px),(max-height:500px) and (pointer:coarse)';
const st = document.createElement('style'); st.id = 'v2lay'; st.textContent = `
#v2rail{display:none}
html.v2 #v2s{position:absolute;z-index:12;top:calc(12px + env(safe-area-inset-top));left:12px;right:12px;display:flex;align-items:center;gap:6px;height:48px;padding:0 6px 0 14px;background:var(--solid);border-radius:14px;box-shadow:0 2px 10px rgba(16,24,32,.16);box-sizing:border-box}
html.v2 #v2s label{flex:1;display:flex;align-items:center;gap:10px;min-width:0}
html.v2 #v2s svg,html.v2 #v2rail svg,html.v2 .v2act svg,html.v2 .v2warn svg,html.v2 .v2cams svg{fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
html.v2 #v2s label svg{width:20px;height:20px;color:var(--mute)}
html.v2 #v2s input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:400 15px Inter,system-ui,sans-serif;color:var(--ink);-webkit-appearance:none}
html.v2 #v2s .av{width:36px;height:36px;border-radius:50%;border:0;background:#1B1F23;color:#fff;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;flex:none}
html.v2 #v2s .av svg{width:18px;height:18px}
html.v2 #v2s .res{display:none;position:absolute;left:0;right:0;top:54px;background:var(--solid);border-radius:14px;box-shadow:var(--v2sheet);max-height:60vh;overflow-y:auto}
html.v2 #v2s.open .res{display:block}
html.v2 #v2s .res button{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;border:0;border-bottom:1px solid var(--line);background:transparent;padding:10px 14px;text-align:left;color:var(--ink);font:500 15px Inter,system-ui,sans-serif;cursor:pointer}
html.v2 #v2s .res button:hover{background:rgba(127,127,127,.08)}html.v2 #v2s .res button span{font-size:13px;color:var(--mute);font-weight:400}
html.v2 #v2s .no{padding:12px 14px;color:var(--mute)}
html.v2 body.in360 #v2s,html.v2 body.drawing #v2s{display:none}
${PHq}{ html.v2 body.dopen #v2s,html.v2 body.menu #v2s,html.v2 body.fabopen #v2s{display:none}
  html.v2 .maplibregl-ctrl-top-right{top:calc(60px + env(safe-area-inset-top))!important}
  html.v2 #fabTab{left:0!important;right:0!important;width:auto!important;transform:none!important;height:calc(88px + env(safe-area-inset-bottom))!important;border-radius:20px 20px 0 0!important;
    padding:0 20px env(safe-area-inset-bottom)!important;justify-content:space-between!important;align-items:center!important;background:var(--solid)!important;color:var(--ink)!important}
  html.v2 #fabTab .g{position:absolute;left:50%;top:8px;width:36px;height:4px;border-radius:2px;background:rgba(127,127,127,.35);margin-left:-18px}
  html.v2 #fabTab .tx{display:flex;flex-direction:column;gap:2px;max-width:38%}html.v2 #fabTab .tx b{font-size:16px;font-weight:700}html.v2 #fabTab .tx span{font-size:12.5px;color:var(--mute);font-weight:500}
  html.v2 #fabTab .pr{display:flex;align-items:center;gap:10px}html.v2 #fabTab .pr>div{display:flex;flex-direction:column;text-align:right}html.v2 #fabTab .pr b{font-size:16px;color:#B42318}html.v2 #fabTab .pr span{font-size:12px;color:var(--mute);font-weight:500}
  html.v2 #fabTab .mn{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));font-size:11px;font-weight:600;color:var(--mute)}
  html.v2 #fab{bottom:calc(56px + env(safe-area-inset-bottom))!important}html.v2 #fab .fb .fl{display:none!important}
  html.v2 #fab .fb{box-shadow:0 6px 18px rgba(180,35,24,.38),0 0 0 4px var(--solid)!important}
  html.v2 .maplibregl-ctrl-bottom-right,html.v2 .maplibregl-ctrl-bottom-left{bottom:calc(92px + env(safe-area-inset-bottom))!important} }
${PCq}{ html.v2 #v2s{left:calc(var(--lw,72px) + 16px);right:auto;width:min(380px,40vw);height:44px;transition:left .25s}
  html.v2 #ltab,html.v2 #ptab,html.v2 #fab,html.v2 #fabBg{display:none!important}
  html.v2 #v2rail{position:absolute;left:0;top:0;bottom:0;width:72px;z-index:13;background:var(--solid);border-right:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 0;box-sizing:border-box;overflow-y:auto;scrollbar-width:none}
  html.v2 #v2rail .logo{width:40px;height:40px;border-radius:11px;background:#B42318;color:#fff;display:flex;align-items:center;justify-content:center;margin-bottom:8px;flex:none}html.v2 #v2rail .logo svg{width:24px;height:24px;stroke-width:2}
  html.v2 #v2rail .rl{position:relative;width:64px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;border:0;border-radius:12px;background:transparent;color:var(--mute);font:600 10.5px Inter,system-ui,sans-serif;cursor:pointer;flex:none}
  html.v2 #v2rail .rl svg{width:22px;height:22px}html.v2 #v2rail .rl span{max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  html.v2 #v2rail .rl:hover{background:rgba(127,127,127,.1);color:var(--ink)}html.v2 #v2rail .rl.on{background:rgba(180,35,24,.1);color:#B42318}
  html.v2 #v2rail .rl .bdg{position:absolute;top:2px;right:10px;margin:0}html.v2 #v2rail .sp{flex:1}
  html.v2 .panel{left:72px!important;z-index:12!important}html.v2 body.lclosed .panel{transform:translateX(calc(-100% - 80px))}
  html.v2 #drawer{left:72px!important;right:auto!important;border-left:0!important;border-right:1px solid var(--line)!important;transform:translateX(calc(-100% - 80px));box-shadow:4px 0 18px rgba(16,24,32,.12)!important;z-index:12!important}
  html.v2 #drawer.open{transform:none}
  html.v2 .maplibregl-ctrl-top-right,html.v2 body.dopen .maplibregl-ctrl-top-right{right:calc(var(--sr) + 4px)!important} }
/* peak window */
html.v2 .v2p{min-width:230px}
html.v2 .v2h{display:flex;align-items:flex-start;gap:4px;padding-right:22px}html.v2 .v2hn{flex:1;min-width:0}
html.v2 .v2n{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:20px;font-weight:700;letter-spacing:-.015em;line-height:1.2}
html.v2 .v2ok{font-size:12px;font-weight:600;color:#1F5E3A;background:#E7F2EB;border-radius:999px;padding:2px 8px;letter-spacing:0}
html.v2 .v2s{font-size:13.5px;color:var(--mute);margin-top:3px}html.v2 .v2s2{font-size:12.5px;color:var(--mute)}
html.v2 .v2h .wish{float:none!important;margin:0!important;width:36px;height:36px}
html.v2 .v2act{display:flex;gap:6px;margin:12px 0 4px}
html.v2 .v2act button{position:relative}html.v2 .v2act .v2cnt{position:absolute;top:4px;right:6px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#C8102E;color:#fff;font:700 11px/18px Inter,system-ui,sans-serif;font-style:normal;text-align:center}
.v2p .v2pics{display:flex;gap:6px;overflow-x:auto;margin:8px 0 2px;padding-bottom:2px;align-items:flex-end;scrollbar-width:none}.v2p .v2pics::-webkit-scrollbar{display:none}.v2p .v2pics button{flex:none;position:relative;padding:0;border:0;border-radius:8px;overflow:hidden;cursor:zoom-in;background:#0002;height:68px}.v2p .v2pics .pa{position:absolute;left:0;right:0;bottom:0;padding:1px 4px;font:9px/1.25 system-ui,sans-serif;font-style:normal;color:#fff;background:rgba(0,0,0,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}.v2p .v2pics img{display:block;height:68px;width:auto;min-width:68px;object-fit:cover}.v2p .v2pics small{flex:none;align-self:flex-end;font-size:11px;opacity:.6;white-space:nowrap;padding:0 4px}
html.v2 .v2act button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 2px 7px;border:0;border-radius:12px;background:rgba(127,127,127,.12);color:var(--ink);font:600 12px Inter,system-ui,sans-serif;cursor:pointer;min-height:44px}
html.v2 .v2act button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
html.v2 .v2act button.pri{background:#B42318;color:#fff}html.v2 .v2act svg{width:20px;height:20px}
html.v2 .v2warn{display:flex;gap:8px;align-items:center;margin:8px 0;padding:9px 10px;border-radius:10px;background:#FFF4E5;color:#6B4100;font-size:13px;line-height:1.35}
html.v2 .v2warn svg{width:18px;height:18px;color:#B26A00}
html.v2 .v2p>label{display:flex;align-items:center;gap:8px;margin-top:8px!important;font-weight:500}
html.v2 .v2cams{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
html.v2 .v2cams button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:var(--solid);color:var(--ink);font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer}
html.v2 .v2cams svg{width:16px;height:16px}html.v2 .v2cams small{color:var(--mute);font-weight:500}
html.v2 .v2snow{font-size:13px;font-weight:600;color:#1F5FAD;background:#EEF4FB;border-radius:10px;padding:6px 10px;margin:8px 0 0}
html.v2 .v2meta{font-size:12px;color:var(--mute);margin-top:8px}
/* routes */
html.v2 .v2sort{display:flex;background:rgba(127,127,127,.14);border-radius:10px;padding:3px;gap:3px;margin:6px 0 10px}
html.v2 .v2sort button{flex:1;height:32px;border:0;border-radius:8px;background:transparent;font:500 12.5px Inter,system-ui,sans-serif;color:var(--mute);cursor:pointer}
html.v2 .v2sort button.on{background:var(--solid);color:var(--ink);font-weight:600;box-shadow:0 1px 2px rgba(16,24,32,.14)}
html.v2 .ri.v2sel{border:1.5px solid var(--v2blue)!important;background:rgba(31,95,173,.06)!important;padding:12px!important;cursor:default}
html.v2 .v2t b{font-size:16px}
html.v2 .v2m{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0 4px}
html.v2 .v2m b{display:block;font-size:16px;font-weight:700;white-space:nowrap}html.v2 .v2m span{font-size:11.5px;color:var(--mute)}
html.v2 .v2tb{font-style:normal;font-size:12.5px;font-weight:700;border-radius:6px;padding:1px 6px;background:var(--ink);color:var(--solid)}html.v2 .v2tb.w{background:#FFF4E5;color:#6B4100}
html.v2 .v2x{font-size:12.5px;color:var(--mute)}
html.v2 .v2sel .rb{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}html.v2 .v2sel .rb button{flex:1 1 auto}
html.v2 .v2sel .rb .pri{background:#B42318!important;color:#fff!important;border-color:#B42318!important;flex:1 1 100%}
html.v2 .ri.v2c{display:flex;align-items:center;gap:10px;padding:10px 6px!important;border:0!important;border-top:1px solid var(--line)!important;border-radius:0!important}
html.v2 .v2c .l{flex:1;min-width:0}html.v2 .v2c .l b{display:block;font-size:15px}html.v2 .v2c .l span{font-size:12.5px;color:var(--mute);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.v2 .v2c .r{text-align:right;flex:none}html.v2 .v2c .r b{display:block;font-size:15px}html.v2 .v2c .r span{font-size:12px;color:var(--mute)}
/* map & layers panel */
html.v2 .panel .grp>b{display:block;font:700 12px Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:4px 0 8px}
html.v2 .v2base{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}html.v2 .v2base>b{grid-column:1/-1}
html.v2 .v2base label{display:flex!important;flex-direction:column;gap:5px;font-size:12px!important;font-weight:600;text-align:center;cursor:pointer;margin:0!important;position:relative;line-height:1.2}
html.v2 .v2base label input{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
html.v2 .v2base .th{display:block;width:100%;height:auto;aspect-ratio:80/56;box-sizing:border-box;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);border:2px solid transparent}
html.v2 .v2base label:has(input:checked) .th{border-color:#B42318}html.v2 .v2base .th{overflow:hidden;padding:0}html.v2 .v2base .th svg{display:block;width:100%;height:100%}
html.v2 label.v2sw{display:flex!important;align-items:center;justify-content:space-between;gap:10px;min-height:36px}html.v2 label.v2sw input{order:2}html.v2 label.v2sw .v2tx{flex:1;min-width:0}
html.v2 label.v2sw input{appearance:none;-webkit-appearance:none;width:40px!important;height:24px!important;border-radius:12px;background:#CFCBC2;position:relative;margin:0!important;flex:none;cursor:pointer;transition:background .15s}
html.v2 label.v2sw input::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:left .15s}
html.v2 label.v2sw input:checked{background:#2E7D4F}html.v2 label.v2sw input:checked::after{left:19px}
/* peak list */
html.v2 .pmain{background:rgba(127,127,127,.08);border-radius:14px;padding:12px 14px}
html.v2 #tiers{display:flex;background:rgba(127,127,127,.14);border-radius:10px;padding:3px;gap:3px;border:0!important}
html.v2 #tiers button{border:0!important;border-radius:8px!important;background:transparent!important;color:var(--mute)!important;font-weight:500}
html.v2 #tiers button.on{background:var(--solid)!important;color:var(--ink)!important;font-weight:600;box-shadow:0 1px 2px rgba(16,24,32,.14)}
html.v2 #q{border-radius:10px!important}

/* 360 view (v2) */
html.v2 body.in360 #v2rail,html.v2 body.in360 #mkdock{display:none!important}
html.v2 #v360 .vt{margin:calc(16px + env(safe-area-inset-top)) 16px 0 72px;width:auto;max-width:none;background:transparent!important;padding:0;border-radius:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.45);font:700 17px Inter,system-ui,sans-serif}
html.v2 #v360dir{min-width:0;text-align:left;font:500 13px Inter,system-ui,sans-serif}
html.v2 #v360 .v2x{position:absolute;top:calc(16px + env(safe-area-inset-top));left:16px;width:44px;height:44px;border-radius:12px;border:0;background:rgba(255,255,255,.94);color:#1B1F23;display:flex;align-items:center;justify-content:center;padding:0;pointer-events:auto;cursor:pointer;box-shadow:0 1px 3px rgba(16,24,32,.25)}
html.v2 #v360 .v2x svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}
html.v2 #v360 .vb{left:12px;right:12px;transform:none;width:auto;max-width:560px;margin:0 auto;bottom:calc(16px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);border-radius:16px;padding:12px;gap:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);justify-content:center}
html.v2 #v360 .vb button{background:#F2F0EB!important;color:#1B1F23!important;backdrop-filter:none;font:600 14px Inter,system-ui,sans-serif;border-radius:999px;padding:10px 14px}
html.v2 #v360 .vb button.on{background:#1B1F23!important;color:#fff!important}
html.v2 #v360 .seg{background:#F2F0EB!important;backdrop-filter:none}
html.v2 #v360 .vb .seg button{background:transparent!important;color:#626870!important}
html.v2 #v360 .vb .seg button.on{background:#B42318!important;color:#fff!important}
html.v2 #v360 .vh{bottom:calc(150px + env(safe-area-inset-bottom));text-shadow:0 1px 3px #000}
html.v2 #v360cmp{position:absolute;left:0;right:0;top:calc(72px + env(safe-area-inset-top));height:24px;border-bottom:1px solid rgba(255,255,255,.7);pointer-events:none}
html.v2 #v360cmp b{position:absolute;bottom:4px;transform:translateX(-50%);font:600 12px Inter,system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5)}
html.v2 #v360cmp i{position:absolute;bottom:0;width:1px;height:6px;background:rgba(255,255,255,.75)}

/* phone: the peak window as a compact sheet */
${PHq}{
  html.v2 .maplibregl-popup.v2sh{transform:none!important;position:fixed!important;left:8px!important;right:8px!important;top:auto!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;max-width:none!important;margin:0!important;z-index:14}
  html.v2 .maplibregl-popup.v2sh .maplibregl-popup-tip{display:none}
  html.v2 .maplibregl-popup.v2sh .maplibregl-popup-content{max-height:min(52dvh,430px);overflow-y:auto;overscroll-behavior:contain;border-radius:20px!important;padding:16px 14px 12px!important}
  html.v2 .maplibregl-popup.v2sh .v2h{touch-action:none;position:relative;padding-top:6px}
  html.v2 .maplibregl-popup.v2sh.v2full .maplibregl-popup-content{max-height:calc(100dvh - 76px - env(safe-area-inset-top) - env(safe-area-inset-bottom));min-height:min(70dvh,560px)}
  html.v2 .maplibregl-popup.v2sh .maplibregl-popup-content{transition:max-height .22s ease,min-height .22s ease}
  html.v2 .maplibregl-popup.v2sh .v2h::before{content:"";position:absolute;left:50%;top:-8px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:rgba(127,127,127,.35)}
  html.v2 .maplibregl-popup.v2sh .v2n span:first-child{font-size:22px!important}
  html.v2 .maplibregl-popup.v2sh .v2act button{padding:8px 4px!important}
  html.v2 body.kbdcard #mkdock,html.v2 body.kbdcard #fab,html.v2 body.kbdcard #v2s,html.v2 body.kbdcard #fabTab{display:none!important}
  html.v2 .v2more{margin-top:8px;border-top:1px solid var(--line)}
  html.v2 .v2more>summary{cursor:pointer;padding:10px 2px 4px;font-weight:600;list-style:none;display:flex;align-items:baseline;gap:6px}
  html.v2 .v2more>summary::-webkit-details-marker{display:none}html.v2 .v2more>summary::after{content:"▾";margin-left:auto;color:var(--mute)}
  html.v2 .v2more[open]>summary::after{content:"▴"}html.v2 .v2more>summary small{color:var(--mute);font-weight:400;font-size:.85em}
}
@media (max-height:500px) and (pointer:coarse) and (orientation:landscape){
  html.v2 .maplibregl-popup.v2sh{right:auto!important;width:min(370px,48vw);top:calc(8px + env(safe-area-inset-top))!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;left:calc(8px + env(safe-area-inset-left))!important}
  html.v2 .maplibregl-popup.v2sh .maplibregl-popup-content{max-height:100%;height:auto;box-sizing:border-box}
  html.v2 .maplibregl-popup.v2sh{display:flex;flex-direction:column;justify-content:flex-start}
  html.v2 body.pop #v2s{display:none}
}

/* phone held sideways */
@media (max-height:500px) and (pointer:coarse) and (orientation:landscape){
  html.v2 #v2s{right:auto;width:48px;padding:0;justify-content:center;border-radius:24px;transition:width .2s}
  html.v2 #v2s label{justify-content:center;flex:0 0 auto}html.v2 #v2s:not(:focus-within) input,html.v2 #v2s:not(:focus-within) .av{display:none}
  html.v2 #v2s:focus-within{width:min(420px,60vw);padding:0 6px 0 14px;justify-content:flex-start}html.v2 #v2s:focus-within label{flex:1}
  html.v2 #fabTab{left:12px!important;right:auto!important;width:220px!important;height:44px!important;bottom:calc(10px + env(safe-area-inset-bottom))!important;border-radius:22px!important;padding:0 14px!important}
  html.v2 #fabTab .g,html.v2 #fabTab .mn,html.v2 #fabTab .pr span,html.v2 #fabTab .tx span,html.v2 #fabTab svg{display:none!important}
  html.v2 #fab{left:auto!important;right:calc(14px + env(safe-area-inset-right));margin-left:0!important;bottom:calc(10px + env(safe-area-inset-bottom))!important}
  html.v2 #v2s,html.v2 #fabTab,html.v2 #fab,html.v2 #mkdock,html.v2 .maplibregl-ctrl-top-right,html.v2 #hleg,html.v2 #snowleg{transition:transform .25s ease,opacity .25s}
  html.v2 body.v2hide #v2s{transform:translateY(-90px)}html.v2 body.v2hide #fabTab{transform:translateY(90px)!important}
  html.v2 body.v2hide #fab:not(.open){transform:translateX(110px)}html.v2 body.v2hide #mkdock{transform:translateX(110px)}
  html.v2 body.v2hide .maplibregl-ctrl-top-right,html.v2 body.v2hide #hleg,html.v2 body.v2hide #snowleg{opacity:0;pointer-events:none}
}
`; document.head.append(st); }
