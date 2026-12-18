
(function(){
const D = window.SAH;
const kr = n => n.toLocaleString('da-DK') + ' kr.';
const iDag = (()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();


const TIDLIGST_DAGE = 14;
const tidligst = (()=>{const d=new Date();d.setDate(d.getDate()+TIDLIGST_DAGE);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();

const pris = (p, uger, bolig) => { const b = (p.boliger || []).find(x => x.navn === bolig); return ((b ? b.priser : p.priser).find(x => x.uger === uger) || {}).kr; };
if (D) D.projekter.forEach(p => { if (p.priser2) { p.boliger = [{navn: p.priser_bolig, priser: p.priser}, {navn: p.priser2_bolig, priser: p.priser2}]; p.priser = p.priser.map(x => ({uger: x.uger, kr: Math.min(x.kr, p.priser2.find(y => y.uger === x.uger).kr)})); }
  p.datoer = p.datoer.filter(d => d >= tidligst); 
  if (p.min_uger) p.priser = p.priser.filter(x => x.uger >= p.min_uger.uger); }); 
const dato = (s, o) => new Date(s+'T12:00:00').toLocaleDateString('da-DK', o||{weekday:'short',day:'numeric',month:'long',year:'numeric'});
const projekt = id => D.projekter.find(p => p.id === id);
const naeste = p => p.datoer.find(d => d >= iDag);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const flertal = (n, en, fl) => n + ' ' + (n === 1 ? en : fl);




const kraeverUdd = p => /relevant uddannelsesbaggrund/i.test((p.kort || {}).krav || '');
function kravLinje(p){
  const t = ((p.kort || {}).krav || '').trim(), udd = kraeverUdd(p);
  if (!t || !(udd || p.under18 || /praktik/i.test(t) || (window.SAHP && window.SAHP.projekter[p.id]))) return '';
  return `<p class="rk-krav${udd ? ' er-udd' : ''}" data-kilde="${esc(t)}">${esc(t.replace(/\.?$/, '.'))}${p.under18 ? ' ' + esc(p.under18.tekst) + '.' : ''}</p>`;
}
function resultatkort(p, tid, ugr, valgt){ 
  const k = p.kort || {};
  const alle = p.datoer.filter(d => d >= iDag);
  const kommende = alle.filter(d => !tid || d.startsWith(tid)).slice(0, 2);
  
  const iMd = tid ? ' i ' + new Date(tid + '-15').toLocaleDateString('da-DK', {month:'long'}) : '';
  const flere = alle.length - kommende.length;
  
  
  const lo = p.priser[0], hi = p.priser[p.priser.length - 1];
  const laengde = lo ? (lo.uger === hi.uger ? flertal(lo.uger, 'uge', 'uger') : `${lo.uger}-${hi.uger} uger`) : k.varighed;
  const fra = (ugr && p.priser.find(x => x.uger >= ugr[0] && x.uger <= ugr[1])) || p.priser[0];
  const pris = fra ? `<small>Fra</small> ${kr(fra.kr)} <small>for ${flertal(fra.uger,'uge','uger')}</small>` : '<small>Pris: spørg os</small>';
  
  const IK = {
    tid: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
    familie: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.3"/><path d="M3.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5M14.5 15.2c.7-.4 1.6-.7 2.5-.7 2.5 0 4 1.9 4 4.5"/>',
    hus: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    seng: '<path d="M3 18V7M3 14h18v4M21 14v-2.5a3 3 0 0 0-3-3h-7v5.5"/><circle cx="7" cy="11" r="1.8"/>',
    hat: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4M21.5 9.5v5"/>', 
    kalender: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    arbejde: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17"/>',
  };
  const ik = n => `<svg class="rk-ik" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
  const boligIk = b => /^værtsfamilie/i.test(b) ? 'familie' : /^hostel/i.test(b) ? 'seng' : 'hus';
  const link = 'projekt.html?id=' + encodeURIComponent(p.id) + (ugr && fra ? '&uger=' + fra.uger : '') + (tid ? '&md=' + tid : ''); 
  
  const afrejser = kommende.length
    ? `Mulig${alle.length === 1 ? '' : 'e'} ankomst${alle.length === 1 ? '' : 'dage'}${iMd} ${kommende.map(d => dato(d,{day:'numeric',month:'short'})).join(', ')}${flere > 0 ? ` <a class="rk-flere" href="${link}#book" aria-label="Se flere ankomstdage">+ flere</a>` : ''}`
    : 'Ingen ankomstdage i den periode';
  return `<article class="rk">
    <a class="rk-bill" href="${link}" tabindex="-1" aria-hidden="true">${p.billede ? `<img src="img/${esc(p.billede)}" data-projekt="${esc(p.navn)}" alt="" loading="lazy">` : ''}</a>
    <div class="rk-ind">
      <h2><a href="${link}">${esc(p.navn)}</a></h2>
      <div class="rk-sted">${esc(p.land)}${k.by && k.by !== p.land ? ' · ' + esc(k.by) : ''}</div>
      ${kravLinje(p)}
      <ul class="rk-fakta">${window.SAHP && window.SAHP.projekter[p.id] ? `<li class="rk-pr">${ik('hat')}Kan bruges som praktik</li>` : ''}${laengde ? `<li>${ik('tid')}${esc(laengde)}</li>` : ''}${k.bolig ? `<li>${ik(boligIk(k.bolig))}${esc(k.bolig)}</li>` : ''}${p.omraader.slice(0,2).map(o => `<li>${ik('arbejde')}${esc(o)}</li>`).join('')}<li class="rk-datoer">${ik('kalender')}<span>${afrejser}</span></li></ul>
      ${k.beskrivelse ? `<p class="rk-tekst">${esc(k.beskrivelse)}</p>` : ''}
      <div class="rk-bund">
        <div class="rk-pris">${pris}${valgt && fra ? `<span class="rk-valgt">Du valgte ${esc(valgt.toLowerCase())}</span>` : ''}</div>
        <a class="kn" href="${link}">Se projekt</a>
      </div>
    </div></article>`;
}



const HVAD = {
  'Børn og unge': {sub:'Børnehjem, børnehaver, skoler og gadebørn', omr:['Børn og unge','Handicappede børn','Undervisning']},
  'Sundhed og omsorg': {sub:'Hospital, klinik, jordemoder, fysio- og ergoterapi', omr:['Sygepleje og medicin','Jordemoder','Fysio- og ergoterapi','Bioanalytiker','Radiograf','Ernæring og sundhed','HIV/AIDS','Socialrådgiver']},
  'Dyr og natur': {sub:'Reservater og dyrepasning', omr:['Dyr']},
  'Sport': {sub:'Træning og leg med børn og unge', omr:['Sport']},
  'Kontor og organisation': {sub:'Administration, jura og NGO-arbejde', omr:['Administration og jura']},
};

const iOmr = (p, v) => !v || (HVAD[v] ? HVAD[v].omr.some(o => p.omraader.includes(o)) : p.omraader.includes(v));


function omrValg(grund, nu){
  const fl = n => n + ' ' + (n === 1 ? 'projekt' : 'projekter');
  const raekker = [];
  for (const g in HVAD){
    raekker.push({v: g, gruppe: true});
    if (HVAD[g].omr.length > 1) HVAD[g].omr.filter(o => o !== g).sort((a, b) => a.localeCompare(b, 'da')).forEach(o => raekker.push({v: o}));
  }
  raekker.forEach(x => x.n = grund.filter(p => iOmr(p, x.v)).length);
  const vis = raekker.filter(x => x.n || x.v === nu), skjult = raekker.filter(x => x.gruppe && !x.n && x.v !== nu).length;
  return `<option value="" data-antal="${grund.length}">Alle slags</option>` +
    vis.map(x => `<option value="${esc(x.v)}" ${x.gruppe ? 'data-gruppe="1"' : 'data-ind="1"'} data-antal="${x.n}">${esc(x.v)}</option>`).join('') +
    (skjult ? `<option disabled value="__note" data-note="${skjult} valg er skjult, fordi der ikke er projekter med dine andre valg."></option>` : '');
}


const glat = fn => (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) ? fn() : document.startViewTransition(fn);
window.glat = glat;

const LINKET = {}, LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

const GAMLE = {"/daginstitution-i-mexico-0-6-aar.html": "land-mexico.html", "/frivillig-i-afrika/": "lande.html", "/frivilligt-arbejde/vietnam/": "land-vietnam.html", "/artikel/majken-mork/?fbclid=IwAR2zfqnN1xRyE0OaZSFfvEQBMQkFjbdmd7uivWzPAPFCnKydi00MUyQaVoA": "historie.html?id=majken-mork", "/boernehave-i-zimbabwe.html": "projekt.html?id=boernehave-i-zimbabwe", "/boernehaveklasse-i-tanzania-3-6-aar.html": "projekt.html?id=boernehaveklasse-i-tanzania-3-6-aar", "/boernehjem-for-piger-6-18-aar.html": "projekt.html?id=boernehjem-i-sri-lanka", "/boernehjem-i-kenya.html": "projekt.html?id=boernehjem-i-kenya", "/dyreliv-og-natur-ved-amazonas-i-ecuador.html": "projekt.html?id=dyreliv-og-natur-ved-amazonas-i-ecuador", "/frivilligt-arbejde/tanzania.html": "land-tanzania.html", "/frivilligt-arbejde/zimbabwe.html?fbclid=IwAR0qeczVpo-jOxxvS3c-_iczEa5KbvbWd_q2GWnBLP6qty_83ayh_GIRdTo": "land-zimbabwe.html", "/hospital-i-uganda.html": "projekt.html?id=hospital-i-uganda", "/indsend-fly-og-forsikringsdetaljer.html": "flydetaljer.html", "/jakob-sygeplejerskestuderende.html": "historie.html?id=jakob-sygeplejerskestuderende", "/marticle/271617": "projekt.html?id=undervisning-i-zimbabwe", "/redningscenter-i-sydafrika.html": "projekt.html?id=redningscenter-i-sydafrika", "/search-by-interesser-destinationer.html?subjectguids0=&subjectguids1=16238": "projekter.html?land=Vietnam", "/search-by-interesser-destinationer.html?subjectguids0=17156&subjectguids1=": "projekter.html"};
const nyt = u => GAMLE[u.replace(/^https?:\/\/(www\.)?saveaheart\.dk/, '')];
const linkHtml = s => { let ud = '', i = 0; for (const m of s.matchAll(LINK)) { const foer = s.slice(i, m.index); ud += esc(foer); i = m.index + m[0].length;
  const ny = /indsend-fly-og-forsikring/.test(m[2]) && /forsikring/i.test(foer.split(/(?<=[.!?])\s+/).slice(-3).join(' ')) ? 'rejseforsikring.html' : nyt(m[2]), ud_af_siden = !ny && /^https?:/.test(m[2]), vagt = /^(her|link)$/i.test(m[1]) ? ` aria-label="${esc(m[1] + ': ' + foer.trim().split(/(?<=[.!?])\s+/).pop().replace(/:$/, ''))}"` : '';
  ud += `<a href="${esc(ny || m[2])}"${ny ? ` data-gammel="${esc(m[2])}"` : ''}${vagt}${ud_af_siden ? ' target="_blank" rel="noopener"' : ''}>${esc(m[1])}</a>`; } return ud + esc(s.slice(i)); };
const udenLinks = o => { if (typeof o === 'string') { const r = o.replace(LINK, '$1'); if (r !== o) LINKET[r] = linkHtml(o); return r; }
  if (Array.isArray(o)) return o.map(udenLinks); if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, udenLinks(v)])); return o; };
const medLinks = s => LINKET[s] || esc(s);

const ankomstdag = p => { const d = [...new Set(p.datoer.map(x => new Date(x + 'T12:00:00').getDay()))]; if (d.length !== 1) return '';
  const navn = ['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'][d[0]], uge = p.datoer.some((x, i) => i && Math.round((new Date(x) - new Date(p.datoer[i - 1])) / 864e5) === 7);
  return uge ? 'hver ' + navn : 'udvalgte ' + navn + 'e'; };
window.SAHU = {pris, ankomstdag, udenLinks, medLinks, linkHtml, kraeverUdd, kravLinje, glat, kr, iDag, tidligst, TIDLIGST_DAGE, dato, projekt, naeste, esc, flertal, resultatkort, HVAD, iOmr, omrValg};

const b = document.querySelector('.burger');
if (b) {
  const menu = til => { document.body.classList.toggle('menu-aaben', til); const a = document.body.classList.contains('menu-aaben'); b.setAttribute('aria-expanded', a); b.setAttribute('aria-label', a ? 'Luk menu' : 'Menu'); };
  b.setAttribute('aria-expanded', 'false'); b.onclick = () => menu();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-aaben')) { menu(false); b.focus(); } });
  document.querySelectorAll('nav.hov a').forEach(a => a.addEventListener('click', () => menu(false)));
}

window.vilLande = location.hash === '#lande';
const aabnLande = () => { if (location.hash !== '#lande' && !window.vilLande) return; window.vilLande = false; const k = document.querySelector('.soeg-lille .vlg-knap'); if (k) k.click(); };
addEventListener('load', aabnLande); addEventListener('hashchange', aabnLande);
document.querySelectorAll('a[href$="#lande"]').forEach(a => a.addEventListener('click', e => { if (location.hash === '#lande' && document.querySelector('.soeg-lille .vlg-knap')) { e.preventDefault(); e.stopPropagation(); aabnLande(); } }));


const grid = document.getElementById('populaere');
function kort(p){
  const fra = p.priser[0], til = p.priser[p.priser.length-1], n = naeste(p);
  const varighed = fra ? (fra.uger === til.uger ? flertal(fra.uger, 'uge', 'uger') : `${fra.uger}-${til.uger} uger`) : '';
  const pris = fra ? `<small>Fra</small> ${kr(fra.kr)} <small>for ${fra.uger} ${fra.uger===1?'uge':'uger'}</small>` : '<small>Pris: spørg os</small>';
  return `<a class="pk" href="projekt.html?id=${encodeURIComponent(p.id)}">
    <div class="bill">${p.billede ? `<img src="img/${esc(p.billede)}" data-projekt="${esc(p.navn)}" alt="${esc(p.navn)}" loading="lazy">` : ''}<span class="land">${esc(p.land)}</span></div>
    <div class="ind"><h3>${esc(p.navn)}</h3>
      <div class="meta">${varighed}${n ? (varighed?' · ':'') + 'næste ankomst ' + dato(n,{day:'numeric',month:'short'}) : ''}</div>
      <div class="pris">${pris}</div></div></a>`;
}
window.SAHU.projektkort = kort;

const histLande = h => h.lande.join(' og ');
window.SAHU.histLande = histLande;
window.SAHU.histKort = h => `<a class="udt" href="historie.html?id=${encodeURIComponent(h.id)}">${h.billede ? `<img src="img/historier/${esc(h.billede)}" data-land="${esc(histLande(h))}" alt="" loading="lazy">` : ''}
  <blockquote>${h.citat ? '”' + esc(h.citat) + '”' : 'Læs om rejsen til ' + esc(histLande(h))}</blockquote><p class="udt-hvem">${h.dato ? esc(histLande(h) + ' · ' + h.dato.split(' ').pop()) : esc(h.navn) + (h.navn.includes(histLande(h)) ? '' : ' · ' + esc(histLande(h)))}</p></a>`;


window.SAHU.nyhedKort = h => `<a class="udt" href="historie.html?id=${encodeURIComponent(h.id)}">${h.billede ? `<img src="img/historier/${esc(h.billede)}" data-land="${esc(histLande(h))}" alt="" loading="lazy">` : ''}<h2>${esc(h.navn)}</h2><p class="udt-hvem">${esc(h.dato)}</p></a>`;
function visKort(land){
  if (!grid) return;
  const liste = land ? D.projekter.filter(p => p.land === land) : D.populaere.map(projekt);
  grid.innerHTML = liste.map(kort).join('') || '<p>Ingen projekter.</p>';
}
if (grid){
  visKort();
  const sl = document.getElementById('s-land');
  if (sl){
    
    const DEL = {Afrika:['Tanzania','Sydafrika','Zimbabwe','Uganda','Ghana','Kenya','Zambia'], Asien:['Cambodja','Nepal','Vietnam','Thailand','Sri Lanka'], Sydamerika:['Peru','Ecuador']};
    const lande = [...new Set(D.projekter.map(p => p.land))].sort((a,b)=>a.localeCompare(b,'da'));
    const so = document.getElementById('s-omr');
    const iLand = (p, v) => !v || (DEL[v] ? DEL[v].includes(p.land) : p.land === v);
    const fl = n => n + ' ' + (n === 1 ? 'projekt' : 'projekter');
    function byg(){
      const lv = sl.value, ov = so.value;
      const gL = D.projekter.filter(p => iOmr(p, ov)), gO = D.projekter.filter(p => iLand(p, lv));
      const ja = Object.keys(DEL).concat(lande).map(v => ({v, n: gL.filter(p => iLand(p, v)).length})).filter(x => x.n || x.v === lv);
      sl.innerHTML = `<option value="" data-antal="${gL.length}">Hele verden</option>` + ja.map((x, i) => `<option value="${esc(x.v)}" ${!DEL[x.v] && i > 0 && DEL[ja[i-1].v] ? 'data-skille="1"' : ''} data-antal="${x.n}">${esc(x.v)}</option>`).join('');
      so.innerHTML = omrValg(gO, ov);
      sl.value = lv; so.value = ov;
    }
    sl.innerHTML = '<option value=""></option>'; so.innerHTML = '<option value=""></option>';
    byg(); sl.addEventListener('change', byg); so.addEventListener('change', byg);
    
    document.getElementById('soeg').onsubmit = e => {e.preventDefault();
      const u = new URLSearchParams(); if (sl.value) u.set('land', sl.value); if (so.value) u.set('omr', so.value);
      (window.gaaTil || (x => { location.href = x; }))('projekter.html' + (u.toString() ? '?' + u : ''));};
  }
}
})();




if (location.protocol === 'file:' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const h = document.documentElement;
  h.classList.add('fil-ind');
  addEventListener('pageshow', () => h.classList.remove('fil-ud'));
  const gaa = window.gaaTil = url => { h.classList.add('fil-ud'); setTimeout(() => { location.href = url; }, 170); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target || a.hasAttribute('download') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const u = new URL(a.getAttribute('href'), location.href);
    if (u.protocol !== 'file:' || (u.pathname === location.pathname && u.search === location.search)) return; 
    e.preventDefault(); gaa(u.href);
  });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (e.defaultPrevented || (f.method || 'get').toLowerCase() !== 'get' || !f.getAttribute('action')) return;
    const u = new URL(f.getAttribute('action'), location.href);
    if (u.protocol !== 'file:') return;
    u.search = new URLSearchParams(new FormData(f)).toString();
    e.preventDefault(); gaa(u.href);
  });
}
