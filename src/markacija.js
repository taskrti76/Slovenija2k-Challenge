// ===================== "Markacija" look (preview): the new look (design.js) + trail-blaze skin + a bottom bar on the phone =====================
// On only with html.mk (Nastavitve → Videz → Markacija, or ?v2=mk). Red #C8102E and white like the Slovenian trail blaze,
// black 2 px outlines, Barlow Condensed for headings and numbers. Phone: one 64 px bar at the bottom (Vrhovi, Karta, the menu
// button as a blaze, Načrt, Jaz) instead of the peek sheet. Map: peaks drawn as blazes (red ring, white middle; climbed = red).
(function(){
if (!document.documentElement.classList.contains('mk')) return;
const $ = id => document.getElementById(id), B = document.body, L = (sl, en) => window.LANG === 'en' ? en : sl;
const f = document.createElement('link'); f.rel = 'stylesheet';
f.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=swap'; document.head.append(f);
const PH = '@media (max-width:700px),(max-height:500px) and (pointer:coarse)', PC = '@media (min-width:701px) and (min-height:501px),(min-width:701px) and (pointer:fine)';
const RED = '#C8102E', INK = 'var(--mkol)', CD = "'Barlow Condensed',Inter,system-ui,sans-serif";
const st = document.createElement('style'); st.id = 'mkcss'; st.textContent = `
html.mk{--mkol:#141414;--mkbtn:#141414;--mkcnt:${RED}}
/* dark theme (Nastavitve → Videz → Tema, or the system's): dark panels, light outlines; the blaze stays red and white */
html.mk.dk{--mkol:#5F6562;--mkbtn:#3A3F3D;--mkcnt:#FF5A6E;--panel:#1B1E1D;--solid:#1B1E1D;--ink:#ECEBE6;--mute:#A3A8A4;--line:#353A38;--bg:#121414}
html.mk.dk .maplibregl-popup-content{--ink:#ECEBE6;--mute:#A3A8A4;--line:#353A38;--solid:#1B1E1D;--panel:#1B1E1D;background:#1B1E1D!important;color:#ECEBE6!important}
html.mk.dk .maplibregl-popup-close-button{color:#ECEBE6}
html.mk.dk .maplibregl-ctrl-group{background:#1B1E1D!important}html.mk.dk .maplibregl-ctrl-group button{filter:invert(.9) hue-rotate(180deg)}
html.mk.dk #hleg,html.mk.dk #snowleg{background:#1B1E1D!important;color:#ECEBE6!important}
html.mk.dk #lbPage{--lbsky:linear-gradient(180deg,#121414 0%,#17202a 35%,#22364a 65%,#2f4d6a 100%);background-color:#121414}
html.mk.dk #lbPage .lbc{background:#1B1E1D;color:#ECEBE6}html.mk.dk #lbPage .lbh{background:linear-gradient(180deg,#24221c,#1B1E1D);border-color:#353A38}
html.mk.dk #lbPage .lbs,html.mk.dk #lbPage .bdg2 small,html.mk.dk #lbPage .ac2 h4,html.mk.dk #lbPage .ac2 .it span{color:#A3A8A4}
html.mk.dk #lbPage .lbtabs button{background:#24282A;border-color:#3A3F3D;color:#ECEBE6}
html.mk.dk #lbPage .lbx{background:rgba(255,255,255,.1);color:#ECEBE6}html.mk.dk #lbPage .lbq{background:#24282A;border-color:#3A3F3D;color:#ECEBE6}
html.mk.dk #lbPage .ac2{background:#24282A;border-color:#353A38}html.mk.dk #lbPage .ac2 .it{border-color:#2E3331}
html.mk.dk #lbPage .pd,html.mk.dk #lbPage .grid div,html.mk.dk #lbPage .pd.g2{background:#24282A;border-color:#353A38}html.mk.dk #lbPage .pd.g1{background:linear-gradient(180deg,#3a3220,#24282A);border-color:#7a6430}html.mk.dk #lbPage .pd.g3{background:#2e2722}
html.mk.dk #lbPage .lr:hover{background:#24282A}html.mk.dk #lbPage .more,html.mk.dk #lbPage .sb:not(.pri):not(.sure),html.mk.dk #lbPage .addf input,html.mk.dk #lbPage .inp{background:#24282A;color:#ECEBE6;border-color:#3A3F3D}
html.mk.dk #lbPage .lbf{border-color:#353A38}html.mk.dk #lbPage .lbf button{background:#ECEBE6;color:#141414}
html.mk.dk #lbPage .lbnav button:not(.on){color:#ECEBE6}html.mk.dk #lbPage .addf input,html.mk.dk #lbPage .inp,html.mk.dk #lbPage .lbc,html.mk.dk #lbPage .lbnav button,html.mk.dk #lbPage .lbtabs button,html.mk.dk #lbPage .sb{color:#ECEBE6}html.mk.dk #lbPage .ac2 .it span,html.mk.dk #lbPage .ac2 .nb,html.mk.dk #lbPage .ac2 h4,html.mk.dk #lbPage .ah2,html.mk.dk #lbPage .bdg2 small,html.mk.dk #lbPage .empty,html.mk.dk #lbPage .grid small,html.mk.dk #lbPage .lbs,html.mk.dk #lbPage .lbx,html.mk.dk #lbPage .mehero .who small,html.mk.dk #lbPage .nb,html.mk.dk #lbPage .num small,html.mk.dk #lbPage .pb>small,html.mk.dk #lbPage .pd small,html.mk.dk #lbPage .pdt small,html.mk.dk #lbPage .pg small,html.mk.dk #lbPage .pick small,html.mk.dk #lbPage .pk span,html.mk.dk #lbPage .rk,html.mk.dk #lbPage .sh,html.mk.dk #lbPage .who small{color:#A3A8A4}
html.mk.dk #lbPage .lbnav button.on,html.mk.dk #lbPage .lbtabs button.on{background:#C8102E!important;border-color:#C8102E!important;color:#fff!important}
html.mk.dk #lbPage .sb.pri,html.mk.dk #accWin .go,html.mk.dk #lbPage .sb.sure{background:#C8102E!important;border-color:#C8102E!important;color:#fff!important}
html.mk.dk .maplibregl-popup .wish{background:#24282A!important;border-color:#3A3F3D!important;color:#ECEBE6!important}
html.mk.dk .maplibregl-popup-content .v2act button.pri,html.mk.dk .card .go,html.mk.dk .maplibregl-popup-content .v2ok{background:#C8102E!important;border-color:#C8102E!important;color:#fff!important}html.mk.dk .maplibregl-popup-content .v2act button.pri svg{color:#fff}html.mk.dk .v2act button:not(.pri){color:#ECEBE6!important}html.mk.dk .v2act button:not(.pri) svg{color:#ECEBE6}
html.mk.dk .v2snow{color:#8EC0F5!important;border-color:#6EA8F0!important}
/* ⚙ Nastavitve in Markacija: same type, outlines, chips and buttons as the rest (it kept the old light card look) */
html.mk #setWin .setcard{background:var(--solid,#fff)!important;color:var(--ink,#141414)!important;border:2px solid ${INK};border-radius:20px!important;font:400 19px Inter,system-ui,sans-serif!important;line-height:1.45;box-shadow:0 10px 40px rgba(0,0,0,.3)!important}
${PH}{ html.mk #setWin .setcard{border-radius:0!important;border:0} }
html.mk #setWin h3{font:700 34px ${CD}!important;text-transform:uppercase;letter-spacing:.02em;margin:0 0 8px!important;color:var(--ink,#141414)}
html.mk #setWin h4{font:700 22px ${CD}!important;text-transform:uppercase;letter-spacing:.04em;color:var(--ink,#141414)!important;margin:18px 0 8px!important;padding-top:12px;border-top:1px solid var(--line,#E6E3DC)}
html.mk #setWin .x{color:var(--ink,#141414)!important;font-size:30px!important}
html.mk #setWin .q{font:600 19px Inter,system-ui,sans-serif!important;color:var(--ink,#141414)!important;margin:12px 0 6px!important}
html.mk #setWin .hint,html.mk #setWin .nb,html.mk #setWin .advbox .row,html.mk #setWin .advbox div[style*="color"],html.mk #setWin .ah,html.mk #setWin .apph{font-size:17px!important;line-height:1.45;color:var(--mute,#626870)!important}
html.mk #setWin .chips,html.mk #setWin .tchips{display:flex;flex-wrap:wrap;gap:6px!important}
html.mk #setWin .chips button,html.mk #setWin .tchips button{height:44px!important;padding:0 18px!important;border:2px solid ${INK}!important;border-radius:20px!important;background:var(--solid,#fff)!important;color:var(--ink,#141414)!important;font:600 18px Inter,system-ui,sans-serif!important}
html.mk #setWin .chips button.on,html.mk #setWin .tchips button.on{background:${RED}!important;border-color:${RED}!important;color:#fff!important}
html.mk #setWin .advbox,html.mk #setWin .advbox label{color:var(--ink,#141414)!important;font-size:19px}
html.mk #setWin .setcard :is(div,span,label,b,a,small,p,li,td){font-size:max(17px,1em)}html.mk #setWin .setcard label,html.mk #setWin .setcard label.f{font-size:18px!important}
html.mk #setWin .advbox .btn,html.mk #setWin .advbox .btn2,html.mk #setWin .sb{display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;margin:6px 0!important;padding:0 16px!important;border:2px solid ${INK}!important;border-radius:22px!important;background:var(--solid,#fff)!important;color:var(--ink,#141414)!important;font:600 18px Inter,system-ui,sans-serif!important;box-shadow:none!important}
html.mk #setWin .sb.pri{background:${RED}!important;border-color:${RED}!important;color:#fff!important}
html.mk #setWin .advbox .btn:hover,html.mk #setWin .sb:hover{background:rgba(127,127,127,.08)!important}html.mk #setWin .sb.pri:hover{background:#A50D26!important}
html.mk #setWin input[type=checkbox],html.mk #setWin input[type=radio],html.mk #setWin input[type=range]{accent-color:${RED}}
html.mk #setWin input[type=text],html.mk #setWin input[type=email],html.mk #setWin input[type=password],html.mk #setWin input:not([type]),html.mk #setWin select{min-height:48px;border:2px solid ${INK}!important;border-radius:12px!important;background:var(--solid,#fff)!important;color:var(--ink,#141414)!important;font:400 19px Inter,system-ui,sans-serif!important;padding:0 12px!important;box-sizing:border-box}
html.mk #setWin #setWg .it{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line,#E6E3DC);background:none!important;font-size:19px}
html.mk #setWin #setWg .it b{font-weight:600}html.mk #setWin #setWg label.it b{font:700 18px ${CD};text-transform:uppercase;letter-spacing:.02em}
html.mk #setWin #setWg input[type=checkbox]{width:22px;height:22px}
html.mk #setWin #setWg .sb{flex:1 1 auto;margin:0!important}
html.mk{--acc:${RED};--v2red:${RED};--v2float:0 0 0 2px ${INK};--v2sheet:0 0 0 2px ${INK}}
html.mk .maplibregl-popup-content{--acc:${RED};border:2px solid ${INK}!important;box-shadow:0 6px 0 rgba(20,20,20,.12)!important;border-radius:18px!important}
html.mk .maplibregl-popup-tip{display:none}
html.mk .panel h1,html.mk #dtitle,html.mk .v2p .v2n span:first-child,html.mk .rg,html.mk #tour h3,html.mk #setWin h2,html.mk #lbPage h2{font-family:${CD}!important;text-transform:uppercase;letter-spacing:.02em}
html.mk .v2p .v2n span:first-child{font-size:30px!important;line-height:1}
html.mk .v2ok{background:${RED}!important;color:#fff!important}
html.mk .v2act button{background:var(--solid)!important;border:2px solid ${INK}!important;color:${INK}!important;border-radius:14px!important}
html.mk .v2act button.pri{background:${RED}!important;border-color:${RED}!important;color:#fff!important}
html.mk .v2snow{background:var(--solid)!important;border:2px solid #1F5FAD}
html.mk #v2s{border:2px solid ${INK};border-radius:24px!important;box-shadow:none!important}
html.mk #v2s .av{background:${RED}!important}
html.mk .maplibregl-ctrl-group{border:2px solid ${INK}!important;border-radius:22px!important;box-shadow:none!important}
html.mk #hleg,html.mk #snowleg{border:2px solid ${INK}!important;box-shadow:none!important;border-radius:14px!important}
html.mk #hleg b,html.mk #snowleg b{font-family:${CD};text-transform:uppercase;letter-spacing:.02em;font-size:1.08em}
html.mk .btn:not(.btn2){background:var(--mkbtn)!important;border-color:var(--mkbtn)!important}
html.mk .sb.pri,html.mk #accBox .go,html.mk #plCard .go,html.mk #dcard .go,html.mk #tour .nx{background:${RED}!important;border-color:${RED}!important}
html.mk #chips button.on,html.mk .chips button.on,html.mk .tchips button.on{background:${RED}!important;border-color:${RED}!important;color:#fff!important}
html.mk #stchips button.on{background:var(--mkbtn)!important;color:#fff!important}
html.mk .it input[type=checkbox]{accent-color:${RED}}
html.mk .ri.on{border-color:${RED}!important;background:rgba(200,16,46,.06)!important}
html.mk #vcount3,html.mk #ptab em{color:${RED}!important;font-family:${CD}}
html.mk #fab .fb{background:radial-gradient(circle,#fff 0 11px,${RED} 11.5px)!important;border:2px solid ${INK}!important;box-shadow:none!important}
html.mk #fab .fb .fi{color:${RED}!important}html.mk #fab .fb .fi svg{width:16px!important;height:16px!important;stroke-width:3!important}
html.mk #fab.open .fb{background:var(--mkbtn)!important}html.mk #fab.open .fb .fx{color:#fff}
html.mk #fab .fo{border:2px solid ${INK}!important;box-shadow:none!important}
html.mk #fab .fo .ol{border:1.5px solid ${INK};box-shadow:none!important}
html.mk #fab.open .fo:hover,html.mk #fab.open .fo:active{background:${RED}!important}
html.mk #v2rail{border-right:2px solid ${INK}!important;box-shadow:none!important}
html.mk #v2rail .rl.on{background:${RED}!important;color:#fff!important}
html.mk #v2rail .logo{background:${RED}!important;color:#fff!important}
html.mk #v360 .vb{border:2px solid ${INK}}html.mk #v360 .vb .seg button.on,html.mk #v360 .vb button.on{background:${RED}!important;color:#fff!important}
html.mk #v360 .v2x{border:2px solid ${INK}}
html.mk #mkdock{display:none}
/* v1.05 Markacija on the computer (design board "PC A"): same layout, the blaze as the theme - rail logo + count, peak list rows
   with blaze ticks (ring = not yet, red with a white middle = climbed), the range as a black band, the progress as one dot per peak */
html.mk #v2rail .logo{background:none!important;width:44px;height:44px;padding:0}html.mk #v2rail .logo svg{width:44px!important;height:44px!important;stroke:none!important}
html.mk #mkrc{display:block;font:700 15px ${CD};color:${RED};text-align:center;margin:-2px 0 6px;letter-spacing:.02em}
html.mk #v2rail .rl span{font-weight:600}
html.mk #drawer{border-right:2px solid ${INK}!important;box-shadow:none!important}
html.mk #dlist .it input[type=checkbox],html.mk .maplibregl-popup-content .v2p input[type=checkbox]{-webkit-appearance:none;appearance:none;width:20px!important;height:20px!important;margin:0 2px 0 0;border-radius:50%;
  border:2.5px solid #B9B4AA;background:var(--solid,#fff);cursor:pointer;flex:none;box-sizing:border-box;transition:background .15s,border-color .15s}
html.mk #dlist .it input[type=checkbox]:hover{border-color:${RED}}
html.mk #dlist .it input[type=checkbox]:checked,html.mk .maplibregl-popup-content .v2p input[type=checkbox]:checked{border:0;background:radial-gradient(circle,#fff 0 3.6px,${RED} 4.2px)}
html.mk #dlist .it .rk{font:700 13px ${CD}!important;letter-spacing:.02em;background:none!important;border:1.5px solid var(--line,#DAD6CE);border-radius:8px;padding:0 5px}
html.mk #dlist .it .el{font-family:${CD};font-size:1.08em;font-weight:700}
${PC}{
  html.mk #dlist .rg{background:var(--mkbtn)!important;color:#fff!important;font:700 15px ${CD}!important;text-transform:uppercase;letter-spacing:.05em;padding:7px 16px!important;border:0!important;margin:0}
  html.mk #dlist .rg .cnt,html.mk #dlist .rg .chev{color:#fff!important;opacity:.85;font-family:Inter,system-ui,sans-serif;font-size:12.5px;font-weight:600;text-transform:none}
  html.mk .pmain .bar{display:none}
  html.mk #mkdots83{display:flex;flex-wrap:wrap;gap:3px;margin:8px 0 2px}html.mk #mkdots83 i{width:9px;height:9px;border-radius:50%;background:#E2DED6}
  html.mk #mkdots83 i.on{background:radial-gradient(circle,#fff 0 1.6px,${RED} 2px)}html.mk.dk #mkdots83 i{background:#3A3F3D}
}
${PH}{
  html.mk #fabTab{display:none!important}
  html.mk #mkdock{display:block;position:absolute;z-index:8;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));height:64px;background:var(--solid);border:2px solid ${INK};border-radius:32px;box-sizing:border-box;overflow:hidden;touch-action:pan-y}
  html.mk body.menu #mkdock,html.mk body.dopen #mkdock,html.mk body.in360 #mkdock,html.mk body.pop #mkdock{display:none}
  html.mk #mkdock .trk{display:flex;height:100%;transition:transform .28s cubic-bezier(.3,.7,.3,1)}
  html.mk #mkdock .pg{flex:0 0 100%;display:flex;align-items:center;padding:0 4px;box-sizing:border-box;position:relative}
  html.mk #mkdock button,html.mk #mkdock .ph{flex:1;min-width:0;height:58px;border:0;background:none;color:${INK};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:600 11px Inter,system-ui,sans-serif;padding:0;cursor:pointer;position:relative}
  html.mk #mkdock button .lb{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  html.mk #mkdock button svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
  html.mk #mkdock button .bdg{position:absolute;top:4px;right:calc(50% - 20px)}
  html.mk #fab .fb .bdg{display:none!important}
  html.mk #mkdock .cnt{font:700 18px ${CD};color:var(--mkcnt);line-height:22px}
  html.mk #mkdock .gap{flex:0 0 70px}
  html.mk #fab:not(.open) .fb .fi{display:none!important}
  html.mk body.gpson #fab:not(.open) .fb{box-shadow:0 0 0 4px rgba(46,125,79,.85),0 0 16px 4px rgba(46,125,79,.55)!important;animation:mkgps 1.6s ease-in-out infinite}
  @keyframes mkgps{50%{box-shadow:0 0 0 7px rgba(46,125,79,.5),0 0 22px 8px rgba(46,125,79,.35)}}
  html.mk #mkdock .dots{position:absolute;left:50%;bottom:3px;transform:translateX(-50%);display:flex;gap:4px}
  html.mk #mkdock .dots{display:none}
  html.mk #mkdots{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:2.5px;pointer-events:none;z-index:3}
  html.mk #mkdots i{width:4.5px;height:4.5px;border-radius:50%;background:#E9C3C9}html.mk #mkdots i.on{background:${RED}}html.mk #fab.open #mkdots{display:none}
  html.mk #fab{bottom:calc(24px + env(safe-area-inset-bottom))!important}
  html.mk body.dopen #fab,html.mk body.menu #fab,html.mk body.pop #fab:not(.open){display:none}
}
@media (max-height:500px) and (pointer:coarse) and (orientation:landscape){
  html.mk #mkdock{left:auto;right:calc(10px + env(safe-area-inset-right));top:10px;bottom:10px;width:64px;height:auto;touch-action:none}
  html.mk #mkdock .trk{flex-direction:column;height:100%}
  html.mk #mkdock .pg{flex:0 0 100%;flex-direction:column;padding:4px 0;width:100%}
  html.mk #mkdock button,html.mk #mkdock .ph{width:100%;height:auto;flex:1}
  html.mk #mkdock .gap{flex:0 0 64px}
  html.mk #mkdots{flex-direction:column}
  html.mk #fab{left:auto!important;margin-left:0!important;right:calc(13px + env(safe-area-inset-right))!important;bottom:calc(50% - 29px)!important}
  html.mk .maplibregl-ctrl-top-right{right:82px!important}
  html.mk body.pop #mkdock{display:block}html.mk body.pop #fab:not(.open){display:block}
}
`; document.head.append(st);

// ---------- dark theme for the profile / leaderboard / friends / groups page and the account window: their own styles use fixed
// light colours, so a dark twin of every such rule is made here (light backgrounds -> dark, dark text -> light, light lines -> dark).
// Built from the live style sheets, so new rules there are covered too. ----------
{ const RX = /#(lbPage|accWin)\b/, rgb = v => { const m = String(v).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const lum = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255, all = v => (String(v).match(/rgba?\([^)]*\)/g) || []).map(rgb);
  const out = [], SC = ['.maplibregl-popup-content', '.card', '#wxBig', '.panel', '#drawer', '#setWin', '#v360 .vb'];
  const walk = list => { for (const r of list){ if (r.cssRules && !r.selectorText){ walk(r.cssRules); continue; } if (!r.selectorText) continue;
      let sel = r.selectorText.split(',').map(x => x.trim()); if (sel.some(x => /^#(lbPage|accWin)$/.test(x))) continue;   // the page itself keeps its picture
      if (!RX.test(r.selectorText)){   // a plain class rule (weather block, GPS button, chips ...): its dark twin applies inside the windows only
        sel = sel.filter(x => /^[.a-z]/i.test(x) && !/^(html|body)\b/.test(x)); if (!sel.length) continue;
        sel = sel.flatMap(x => SC.some(c => x.includes(c.split(' ')[0])) ? [x] : SC.map(c => c + ' ' + x)); }
      const st = r.style, o = [], bg = all(st.backgroundColor + ' ' + st.backgroundImage);
      if (bg.length && !/url\(/.test(st.backgroundImage) && bg.every(c => c && c[3] > .5 && lum(c) > .75)){
        const c = bg[0], mn = Math.min(c[0], c[1], c[2]), tint = Math.max(c[0], c[1], c[2]) - mn > 10;
        const d = /\.lbc\b|\.acard\b/.test(r.selectorText) ? [27, 30, 29] : /\bbar\b/.test(r.selectorText) ? [58, 63, 61] : tint ? [36 + (c[0] - mn) * .5, 40 + (c[1] - mn) * .5, 42 + (c[2] - mn) * .5] : [36, 40, 42];
        o.push(`background:rgb(${d.map(Math.round).join(',')})!important`); }
      const fg = rgb(st.color); if (fg && lum(fg) < .45) o.push(`color:${lum(fg) < .2 ? '#ECEBE6' : '#C4C8C4'}!important`);
      for (const k of ['borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor']){ const b = rgb(st[k]); if (b && lum(b) > .7) o.push(k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + ':#3A3F3D!important'); }
      if (o.length) out.push(sel.map(x => 'html.mk.dk ' + x).join(',') + '{' + o.join(';') + '}'); } };
  const make = () => { out.length = 0; for (const sh of document.styleSheets){ try{ walk(sh.cssRules); }catch(_){} }
    let e = $('mkdarkpg'); if (!e){ e = document.createElement('style'); e.id = 'mkdarkpg'; document.head.append(e); } e.textContent = out.join('\n'); };
  setTimeout(make, 0); setTimeout(make, 4000);
  const fix = document.createElement('style'); fix.textContent = 'html.mk.dk #lbPage [style*="color:#5b6461"],html.mk.dk #accWin [style*="color:#5b6461"]{color:#A3A8A4!important}html.mk.dk #lbPage [style*="color:#2e7d32"]{color:#6CC07A!important}html.mk.dk #lbPage [style*="color:#b3261e"]{color:#FF7A85!important}'; document.head.append(fix); }

// ---------- phone: bottom bar with pages. The blaze in the middle stays; tap it (or swipe the bar) and the four buttons around
// it change to the next set. Hold the blaze = the old round menu with everything. ----------
const ico = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC = {'◧': ico('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'), '🗓': ico('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
  '👤': ico('<circle cx="12" cy="8.5" r="3.8"/><path d="M5 20c1-3.8 3.8-5.5 7-5.5s6 1.7 7 5.5"/>')};
const SHORT = {'🗓': L('Načrt','Plan'), '👤': L('Jaz','Me'), '◧': L('Karta','Map'), '✏️': L('Riši','Draw'), '⚙': L('Nastavitve','Settings'), '🏆': L('Lestvica','Ranking'),
  '❓': L('Vodič','Guide'), '📍': 'GPS', '🛠': 'Admin', '👥': L('Prijatelji','Friends'), '⛰': L('Skupine','Groups')};
const dock = document.createElement('nav'); dock.id = 'mkdock'; dock.setAttribute('aria-label', L('Glavna vrstica','Main bar'));
dock.innerHTML = '<div class="trk"></div><div class="dots"></div>'; B.append(dock);
const trk = dock.querySelector('.trk'), dots = dock.querySelector('.dots');
let PG = 0, PAGES = [], sig = '';
const items = () => window.fabItemsList ? fabItemsList() : [];
window.mkBuild = () => { sig = ''; build(); };
function build(){ const it = items(), first = ['◧', '🗓', '👤'], rest = it.filter(x => !first.includes(x[0]));
  const s2 = it.map(x => x[0] + x[1] + (x[3] || '')).join('|'); if (s2 === sig) return; sig = s2;
  const P1 = [['peaks'], ...first.map(k => it.find(x => x[0] === k) || [k])];
  PAGES = [P1]; for (let i = 0; i < rest.length; i += 4) PAGES.push(rest.slice(i, i + 4));
  const btn = x => { if (!x) return '<span class="ph"></span>';
    if (x[0] === 'peaks') return `<button data-k="peaks"><span class="cnt" id="mkcnt">0/0</span>${L('Vrhovi','Peaks')}</button>`;
    const bd = x[3] || (x[0] === '👤' && window.socBadgeN && socBadgeN()) || '';   // friend requests / invites: on "Jaz", not on the blaze (it looked like a GPS alert)
    return `<button data-k="${x[0]}">${(window.V2I && V2I[x[0]]) || IC[x[0]] || x[0]}<span class="lb">${SHORT[x[0]] || x[1]}</span>${bd ? `<i class="bdg">${bd}</i>` : ''}</button>`; };
  trk.innerHTML = PAGES.map(p => `<div class="pg">${btn(p[0])}${btn(p[1])}<span class="gap"></span>${btn(p[2])}${btn(p[3])}</div>`).join('');
  dots.innerHTML = PAGES.map((_, i) => `<i class="${i === PG ? 'on' : ''}"></i>`).join(''); if (PG >= PAGES.length) PG = 0; go(PG, true); up(); }
function go(i, inst){ setTimeout(() => window.mkCentre && mkCentre(), inst ? 0 : 320); PG = (i + PAGES.length) % PAGES.length; trk.style.transition = inst ? 'none' : ''; trk.style.transform = matchMedia('(max-height:500px) and (pointer:coarse) and (orientation:landscape)').matches ? `translateY(${-PG * 100}%)` : `translateX(${-PG * 100}%)`;
  dots.querySelectorAll('i').forEach((d, j) => d.classList.toggle('on', j === PG));
  // the page dots sit in the white middle of the blaze (the bar's own dots were hidden behind it)
  const fb2 = $('fab') && $('fab').querySelector('.fb'); if (fb2){ let md = $('mkdots'); if (!md){ md = document.createElement('span'); md.id = 'mkdots'; fb2.append(md); }
    md.innerHTML = PAGES.length > 1 ? PAGES.map((_, j) => `<i class="${j === PG ? 'on' : ''}"></i>`).join('') : ''; } }
dock.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
  if (window.fabClose) fabClose();
  if (k === 'peaks'){ if (window.DRAW_ON && window.stopDraw) stopDraw(); B.classList.remove('menu'); $('drawer').classList.add('open'); return; }
  const x = items().find(y => y[0] === k); if (x) x[2](); setTimeout(() => { sig = ''; build(); }, 300); };
{ let x0 = null, y0 = 0; dock.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  dock.addEventListener('pointercancel', e => { if (x0 == null) return; const vert = matchMedia('(max-height:500px) and (pointer:coarse) and (orientation:landscape)').matches;   // the browser took the gesture: still a swipe
    const d = vert ? e.clientY - y0 : e.clientX - x0; if (Math.abs(d) > 40) go(PG + (d < 0 ? 1 : -1)); x0 = null; });
  dock.addEventListener('pointerup', e => { if (x0 == null) return; const vert = matchMedia('(max-height:500px) and (pointer:coarse) and (orientation:landscape)').matches;
    const d = vert ? e.clientY - y0 : e.clientX - x0; if (Math.abs(d) > 40) go(PG + (d < 0 ? 1 : -1)); x0 = null; });
  addEventListener('resize', () => go(PG, true)); }
// the blaze: tap = GPS summit check on/off (it glows while on); the buttons change by swiping the bar
const fab = $('fab'), fb = fab && fab.querySelector('.fb'); let hold = null, held = false;
if (fb){
  // (holding the blaze used to open the old round menu; the bar has every item, so the hold does nothing now)
  fab.addEventListener('click', e => { if (!window.PHONE_UI || !PHONE_UI() || fab.classList.contains('open') || B.classList.contains('touring')) return;
    if (!e.target.closest('.fb')) return; e.stopPropagation(); e.preventDefault(); if (held){ held = false; return; } window.gpsToggle && gpsToggle(); }, true);
  // keep the blaze exactly in the middle of the bar's gap (phone upright or sideways, any safe-area)
  // layout offsets, not screen positions: the page slide and the bar's slide-away are transforms, so the blaze lands right
  // even mid-swipe (it used to be measured during the slide and parked off screen for up to 2 s - "the blaze disappears")
  const centre = () => { const g = trk.querySelectorAll('.gap')[PG]; if (!g || !PHONE_UI() || !dock.offsetWidth){ fab.style.removeProperty('left'); fab.style.removeProperty('top'); fab.style.removeProperty('bottom'); fab.style.removeProperty('right'); return; }
    const w = fab.offsetWidth || 58, h = fab.offsetHeight || 58; if (!g.offsetWidth && !g.offsetHeight) return;
    const x = dock.offsetLeft + dock.clientLeft + g.offsetLeft + g.offsetWidth / 2, y = dock.offsetTop + dock.clientTop + g.offsetTop + g.offsetHeight / 2;
    fab.style.setProperty('left', (x - w / 2).toFixed(1) + 'px', 'important'); fab.style.setProperty('top', (y - h / 2).toFixed(1) + 'px', 'important');
    fab.style.setProperty('bottom', 'auto', 'important'); fab.style.setProperty('right', 'auto', 'important'); fab.style.setProperty('margin', '0', 'important'); };
  window.mkCentre = centre; addEventListener('resize', () => setTimeout(centre, 80)); new ResizeObserver(() => centre()).observe(dock); setTimeout(centre, 300); setInterval(centre, 2000); }
// rail (computer): the blaze as the logo, the count under it; peak list: one dot per main-list peak, climbed ones red
const BLAZE = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="#C8102E" stroke="#141414" stroke-width="2"/><circle cx="22" cy="22" r="8" fill="#fff"/></svg>';
window.RAIL_LOGO = `<span class="logo" data-mk="1">${BLAZE}</span><span id="mkrc"></span>`;   // design.js draws it with the column
const rail = () => { const lg = document.querySelector('#v2rail .logo'); if (!lg) return; if (!lg.dataset.mk){ lg.dataset.mk = 1; lg.innerHTML = BLAZE; }
  if (!$('mkrc')){ const c = document.createElement('span'); c.id = 'mkrc'; lg.after(c); } up(); };
const vc = $('vcount3'), up = () => { const m = (vc && vc.textContent || '').match(/(\d+)\s*\/\s*(\d+)/), c = $('mkcnt'); if (m && c) c.textContent = `${m[1]}/${m[2]}`;
  const r = $('mkrc'); if (m && r) r.textContent = `${m[1]}/${m[2]}`;
  const bar = document.querySelector('.pmain .bar'); if (m && bar && +m[2] <= 120){ let d = $('mkdots83'); if (!d){ d = document.createElement('div'); d.id = 'mkdots83'; bar.after(d); }
    const a = +m[1], b = +m[2]; if (d.childElementCount !== b || d.dataset.a !== String(a)){ d.dataset.a = a; d.innerHTML = Array.from({length: b}, (_, i) => `<i${i < a ? ' class="on"' : ''}></i>`).join(''); d.title = `${a} / ${b}`; } } };
window.railAfter = () => up(); rail(); setInterval(rail, 2000);
if (vc) new MutationObserver(up).observe(vc, {childList: true, characterData: true, subtree: true});
build(); setInterval(build, 3000); setInterval(() => { if (!$('mkdots') && PAGES.length) go(PG, true); }, 1000);   // the menu button's face can be redrawn
window.mkDockPage = go;   // the guide shows the pages

// ---------- map: peaks as trail blazes ----------
const paint = () => { if (typeof map === 'undefined' || !map.getLayer || !map.getLayer('pk')) return false;
  // blaze in the range's colour (Julijske red, Kamniške blue, Karavanke purple ...): ring = not yet, filled = climbed; 1500-2000 m thinner
  map.setPaintProperty('pk', 'circle-color', ['case', ['get', 'v'], ['get', 'col'], '#ffffff']);
  map.setPaintProperty('pk', 'circle-stroke-color', ['case', ['get', 'v'], '#ffffff', ['get', 'col']]);
  map.setPaintProperty('pk', 'circle-stroke-width', ['case', ['get', 'v'], 2, ['get', 't15'], 2, 3.6]); return true; };
if (!paint()){ const t = setInterval(() => { if (paint()) clearInterval(t); }, 500); setTimeout(() => clearInterval(t), 30000); }
})();
