// Fælles for alle sider: menu på telefon, kroner, datoer, projektkort.
(function(){
const D = window.SAH;
const kr = n => n.toLocaleString('da-DK') + ' kr.';
const iDag = (()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
// Tidligste afrejse: 14 dage fra i dag. Kilde: Save a Hearts FAQ "Hvornår skal jeg senest fremsende min tilmelding?":
// "I princippet kan du fremsende din tilmelding 14 dage før afrejse". Datoer før det fjernes overalt (kort, filtre, guide, booking).
const TIDLIGST_DAGE = 14;
const tidligst = (()=>{const d=new Date();d.setDate(d.getDate()+TIDLIGST_DAGE);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
if (D) D.projekter.forEach(p => { p.datoer = p.datoer.filter(d => d >= tidligst); }); // sider uden projektdata (fx faq.html) springer over
const dato = (s, o) => new Date(s+'T12:00:00').toLocaleDateString('da-DK', o||{weekday:'short',day:'numeric',month:'long',year:'numeric'});
const projekt = id => D.projekter.find(p => p.id === id);
const naeste = p => p.datoer.find(d => d >= iDag);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const flertal = (n, en, fl) => n + ' ' + (n === 1 ? en : fl);

// Projektkort til resultatsiden og spørgsmålene (samme kort begge steder)
function resultatkort(p, tid, ugr){ // ugr = [fra, til] uger, når man har valgt en længde (find-projekt)
  const k = p.kort || {};
  const alle = p.datoer.filter(d => d >= iDag);
  const kommende = alle.filter(d => !tid || d.startsWith(tid)).slice(0, 3);
  // Datoerne er muligheder, ikke én fast afrejse: sig det, og sig at der er flere at vælge imellem
  const iMd = tid ? ' i ' + new Date(tid + '-15').toLocaleDateString('da-DK', {month:'long'}) : '';
  const flere = alle.length - kommende.length;
  // Har man valgt en længde, vises prisen for den korteste længde i det valg, ikke den billigste på projektet (Oscar 10/12)
  // Længden som spænd fra hendes pristabel (fx 2-8 uger), som på projektsiden; "Fra 2 uger" lød som et kort projekt (Oscar 10/12). Uden priser: hendes egen tekst.
  const lo = p.priser[0], hi = p.priser[p.priser.length - 1];
  const laengde = lo ? (lo.uger === hi.uger ? flertal(lo.uger, 'uge', 'uger') : `${lo.uger}-${hi.uger} uger`) : k.varighed;
  const fra = (ugr && p.priser.find(x => x.uger >= ugr[0] && x.uger <= ugr[1])) || p.priser[0];
  const pris = fra ? `<small>Fra</small> ${kr(fra.kr)} <small>for ${flertal(fra.uger,'uge','uger')}</small>` : '<small>Pris: spørg os</small>';
  // Små ikoner, så man kan afkode kortet hurtigt: tid, bolig (efter første ord), arbejde
  const IK = {
    tid: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
    familie: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.3"/><path d="M3.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5M14.5 15.2c.7-.4 1.6-.7 2.5-.7 2.5 0 4 1.9 4 4.5"/>',
    hus: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    seng: '<path d="M3 18V7M3 14h18v4M21 14v-2.5a3 3 0 0 0-3-3h-7v5.5"/><circle cx="7" cy="11" r="1.8"/>',
    hat: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4M21.5 9.5v5"/>', // praktik: kun når hendes tekst siger det (js/praktik.js)
    arbejde: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17"/>',
  };
  const ik = n => `<svg class="rk-ik" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
  const boligIk = b => /^værtsfamilie/i.test(b) ? 'familie' : /^hostel/i.test(b) ? 'seng' : 'hus';
  const link = 'projekt.html?id=' + encodeURIComponent(p.id) + (ugr && fra ? '&uger=' + fra.uger : '') + (tid ? '&md=' + tid : ''); // valgt længde og måned følger med til projektsiden // alle projekter har nu en side (skabelon)
  return `<article class="rk">
    <a class="rk-bill" href="${link}" tabindex="-1" aria-hidden="true">${p.billede ? `<img src="img/${esc(p.billede)}" data-projekt="${esc(p.navn)}" alt="" loading="lazy">` : ''}</a>
    <div class="rk-ind">
      <div class="rk-sted">${esc(p.land)}${k.by ? ' · ' + esc(k.by) : ''}</div>
      <h2><a href="${link}">${esc(p.navn)}</a></h2>
      <ul class="rk-fakta">${window.SAHP && window.SAHP.projekter[p.id] ? `<li class="rk-pr">${ik('hat')}Praktik</li>` : ''}${laengde ? `<li>${ik('tid')}${esc(laengde)}</li>` : ''}${k.bolig ? `<li>${ik(boligIk(k.bolig))}${esc(k.bolig)}</li>` : ''}${p.omraader.slice(0,2).map(o => `<li>${ik('arbejde')}${esc(o)}</li>`).join('')}</ul>
      ${k.beskrivelse ? `<p class="rk-tekst">${esc(k.beskrivelse)}</p>` : ''}
      <div class="rk-bund">
        <div><div class="rk-pris">${pris}</div>
          ${kommende.length ? `<div class="rk-datoer">Mulige afrejser${iMd} ${kommende.map(d => `<span>${dato(d,{day:'numeric',month:'short'})}</span>`).join('')}${flere > 0 ? `<a class="rk-flere" href="${link}#book">+ ${flere} ${flere === 1 ? 'anden dato' : 'andre datoer'}</a>` : ''}</div>` : '<div class="rk-datoer">Ingen afrejser i den periode</div>'}</div>
        <a class="kn" href="${link}">Se projekt</a>
      </div>
    </div></article>`;
}


// De 5 arbejdsområder: bruges i guiden og som Hvad i søgefelterne (forside og projekter)
const HVAD = {
  'Børn og unge': {sub:'Børnehjem, børnehaver, skoler og gadebørn', omr:['Børn og unge','Handicappede børn','Undervisning']},
  'Sundhed og omsorg': {sub:'Hospital, klinik, jordemoder, fysio- og ergoterapi', omr:['Sygepleje og medicin','Jordemoder','Fysio- og ergoterapi','Bioanalytiker','Radiograf','Ernæring og sundhed','HIV/AIDS','Socialrådgiver']},
  'Dyr og natur': {sub:'Reservater og dyrepasning', omr:['Dyr']},
  'Sport': {sub:'Træning og leg med børn og unge', omr:['Sport']},
  'Kontor og organisation': {sub:'Administration, jura og NGO-arbejde', omr:['Administration og jura']},
};
// Et valg i Hvad er enten en af de 5 eller et enkelt fag
const iOmr = (p, v) => !v || (HVAD[v] ? HVAD[v].omr.some(o => p.omraader.includes(o)) : p.omraader.includes(v));
// Listen i Hvad: de 5, og under en gruppe med flere fag står fagene rykket ind.
// grund = projekter, der passer på de andre valg; et valg med 0 skjules (det valgte bliver stående)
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
// Blød overgang, når indhold skifter ved et tryk eller valg (sortering, filtre, uger, datoer).
// Kort (ca. 0,3 s), og slået fra, hvis man har bedt om mindre bevægelse.
const glat = fn => (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) ? fn() : document.startViewTransition(fn);
window.glat = glat;
window.SAHU = {glat, kr, iDag, tidligst, TIDLIGST_DAGE, dato, projekt, naeste, esc, flertal, resultatkort, HVAD, iOmr, omrValg};

const b = document.querySelector('.burger');
if (b) b.onclick = () => document.body.classList.toggle('menu-aaben');

// Projektkort på forsiden
const grid = document.getElementById('populaere');
function kort(p){
  const fra = p.priser[0], til = p.priser[p.priser.length-1], n = naeste(p);
  const varighed = fra ? `${fra.uger}-${til.uger} uger` : '';
  const pris = fra ? `<small>Fra</small> ${kr(fra.kr)} <small>for ${fra.uger} ${fra.uger===1?'uge':'uger'}</small>` : '<small>Pris: spørg os</small>';
  return `<a class="pk" href="projekt.html?id=${encodeURIComponent(p.id)}">
    <div class="bill">${p.billede ? `<img src="img/${esc(p.billede)}" data-projekt="${esc(p.navn)}" alt="${esc(p.navn)}" loading="lazy">` : ''}<span class="land">${esc(p.land)}</span></div>
    <div class="ind"><h3>${esc(p.navn)}</h3>
      <div class="meta">${varighed}${n ? (varighed?' · ':'') + 'næste afrejse ' + dato(n,{day:'numeric',month:'short'}) : ''}</div>
      <div class="pris">${pris}</div></div></a>`;
}
function visKort(land){
  if (!grid) return;
  const liste = land ? D.projekter.filter(p => p.land === land) : D.populaere.map(projekt);
  grid.innerHTML = liste.map(kort).join('') || '<p>Ingen projekter.</p>';
}
if (grid){
  visKort();
  const sl = document.getElementById('s-land');
  if (sl){
    // Hvor: verdensdele øverst, så lande. Begge felter tæller med det andet valg og skjuler det, der giver 0.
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
    // Søg åbner resultatsiden, næste trin i forløbet
    document.getElementById('soeg').onsubmit = e => {e.preventDefault();
      const u = new URLSearchParams(); if (sl.value) u.set('land', sl.value); if (so.value) u.set('omr', so.value);
      (window.gaaTil || (x => { location.href = x; }))('projekter.html' + (u.toString() ? '?' + u : ''));};
  }
}
})();

// Blødt sideskift, også når skitsen åbnes som fil (genvejen på skrivebordet).
// Chrome laver kun sin egen overgang mellem sider fra en server (målt 10/12: file:// gav ingen).
// Her toner indholdet ud ved klik og ind igen på den nye side; toppen står stille.
if (location.protocol === 'file:' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const h = document.documentElement;
  h.classList.add('fil-ind');
  addEventListener('pageshow', () => h.classList.remove('fil-ud'));
  const gaa = window.gaaTil = url => { h.classList.add('fil-ud'); setTimeout(() => { location.href = url; }, 170); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target || a.hasAttribute('download') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const u = new URL(a.getAttribute('href'), location.href);
    if (u.protocol !== 'file:' || (u.pathname === location.pathname && u.search === location.search)) return; // samme side / anker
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
