



(function(){
const tlf = () => matchMedia('(max-width:820px)').matches;
const kortDato = s => new Date(s+'T12:00:00').toLocaleDateString('da-DK', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
const iso = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

function luk(undtagen){
  document.querySelectorAll('.vlg.aaben').forEach(v => { if (v !== undtagen){ v.classList.remove('aaben'); v.querySelector('.vlg-knap').setAttribute('aria-expanded','false'); }});
  document.body.classList.toggle('ark-aaben', !!undtagen && tlf());
}
document.addEventListener('click', e => { if (!e.target.closest('.vlg')) luk(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const a = document.querySelector('.vlg.aaben'); luk(); if (a) a.querySelector('.vlg-knap').focus();
});


function tekstOm(vals){
  const dage = [...new Set(vals.map(d => new Date(d+'T12:00:00').toLocaleDateString('da-DK',{weekday:'long'})))];
  return dage.length === 1 ? `Ankomst er altid en ${dage[0]}` : 'Vælg en af de mulige ankomstdage';
}
function pynt(sel){
  const kal = sel.dataset.vis === 'kalender';
  const v = document.createElement('div');
  v.className = 'vlg' + (kal ? ' vlg-kal' : '');
  v.innerHTML = `<button type="button" class="vlg-knap" aria-haspopup="${kal?'dialog':'listbox'}" aria-expanded="false">
      ${sel.dataset.label ? `<small>${sel.dataset.label}</small>` : ''}<span class="vlg-vaerdi"></span></button>
    <div class="vlg-pop" role="${kal?'dialog':'listbox'}" aria-label="${sel.dataset.label || ''}"></div>`;
  sel.before(v); v.append(sel); sel.hidden = true;
  const knap = v.querySelector('.vlg-knap'), pop = v.querySelector('.vlg-pop'), vaerdi = v.querySelector('.vlg-vaerdi');
  let maaned = null; 

  function vis(){ const o = sel.selectedOptions[0]; vaerdi.textContent = o ? (kal ? kortDato(o.value) : o.text) : ''; }
  function vaelg(x){ sel.value = x; sel.dispatchEvent(new Event('change', {bubbles:true})); vis(); luk(); knap.focus(); }

  function tegnListe(){
    pop.innerHTML = [...sel.options].map(o => o.dataset.note ? '' :
      `${o.dataset.skille ? '<div class="vlg-skille" role="presentation"></div>' : ''}<button type="button" role="option" class="vlg-punkt${o.dataset.ind ? ' vlg-ind' : ''}${o.dataset.gruppe ? ' vlg-gruppe' : ''}" aria-selected="${o.selected}" data-v="${o.value}" ${o.disabled ? 'disabled aria-disabled="true"' : ''}>
        <span><b>${o.text}</b>${o.dataset.sub ? `<small>${o.dataset.sub}</small>` : ''}</span></button>`).join('');
  }
  function tegnKalender(){
    const ok = new Set([...sel.options].map(o => o.value)), vals = [...ok].sort();
    if (!vals.length){ pop.innerHTML = '<p>Ingen datoer</p>'; return; }
    const forste = new Date(vals[0]+'T12:00:00'), sidste = new Date(vals[vals.length-1]+'T12:00:00');
    if (!maaned){ const s = new Date((sel.value || vals[0])+'T12:00:00'); maaned = new Date(s.getFullYear(), s.getMonth(), 1); }
    const antal = tlf() ? 1 : 2;
    const kanTilbage = maaned > new Date(forste.getFullYear(), forste.getMonth(), 1);
    const kanFrem = new Date(maaned.getFullYear(), maaned.getMonth()+antal, 1) <= sidste;
    let html = `<div class="kal-top"><button type="button" class="kal-pil" data-skift="-1" aria-label="Forrige måned" ${kanTilbage?'':'disabled'}>‹</button>
      <span>${tekstOm(vals)}</span><button type="button" class="kal-pil" data-skift="1" aria-label="Næste måned" ${kanFrem?'':'disabled'}>›</button></div><div class="kal-mdr">`;
    for (let i = 0; i < antal; i++){
      const m = new Date(maaned.getFullYear(), maaned.getMonth()+i, 1);
      html += `<div class="kal-md"><h3>${m.toLocaleDateString('da-DK',{month:'long',year:'numeric'})}</h3><div class="kal-gitter">
        ${['ma','ti','on','to','fr','lø','sø'].map(d => `<span class="kal-ugedag">${d}</span>`).join('')}
        ${'<span></span>'.repeat((m.getDay()+6)%7)}`;
      for (let d = 1; d <= new Date(m.getFullYear(), m.getMonth()+1, 0).getDate(); d++){
        const s = iso(new Date(m.getFullYear(), m.getMonth(), d));
        html += ok.has(s)
          ? `<button type="button" class="kal-dag" data-v="${s}" aria-pressed="${s===sel.value}" aria-label="${kortDato(s)}">${d}</button>`
          : `<span class="kal-dag" aria-hidden="true">${d}</span>`;
      }
      html += '</div></div>';
    }
    pop.innerHTML = html + '</div>' + (sel.dataset.fod ? `<p class="kal-fod">${sel.dataset.fod}</p>` : '');
  }
  const tegn = () => kal ? tegnKalender() : tegnListe();

  knap.onclick = () => {
    const aaben = !v.classList.contains('aaben');
    luk(aaben ? v : null);
    if (!aaben) return;
    maaned = null; tegn(); v.classList.add('aaben'); knap.setAttribute('aria-expanded','true');
    const f = pop.querySelector('[aria-selected=true],[aria-pressed=true]') || pop.querySelector('button:not([disabled])');
    if (f) f.focus({preventScroll:true});
    if (!tlf()) pop.scrollIntoView({block:'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); 
  };
  pop.onclick = e => {
    const sk = e.target.closest('[data-skift]');
    if (sk){ maaned = new Date(maaned.getFullYear(), maaned.getMonth() + +sk.dataset.skift, 1); (window.glat || (f => f()))(tegn); return; }
    const b = e.target.closest('[data-v]'); if (b) vaelg(b.dataset.v);
  };
  pop.onkeydown = e => {
    const knapper = [...pop.querySelectorAll('[data-v]:not([disabled])')], i = knapper.indexOf(document.activeElement);
    const trin = {ArrowDown: kal ? 1 : 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (trin && i > -1){ e.preventDefault(); (knapper[i+trin] || knapper[i]).focus(); }
  };
  sel.addEventListener('change', vis);
  new MutationObserver(() => { vis(); if (v.classList.contains('aaben')) tegn(); }).observe(sel, {childList:true});
  vis();
}
document.querySelectorAll('select.pynt').forEach(pynt);


const mb = document.querySelector('.mobilbar a[href="#book"]'), boks = document.getElementById('book');
if (mb && boks){
  const lukArk = () => { if (!document.body.classList.contains('book-aaben')) return; document.body.classList.remove('book-aaben'); fra.focus({preventScroll: true}); };
  
  let fra = mb;
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#book"]'); if (!a || !tlf()) return; e.preventDefault(); fra = a; document.body.classList.add('book-aaben'); x.focus({preventScroll: true}); });
  
  boks.addEventListener('keydown', e => { if (e.key !== 'Tab' || !document.body.classList.contains('book-aaben')) return;
    const t = [...boks.querySelectorAll('button,a[href]')].filter(y => y.offsetParent && !y.disabled), i = t.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); t[t.length - 1].focus(); } else if (!e.shiftKey && i === t.length - 1) { e.preventDefault(); t[0].focus(); } });
  const x = document.createElement('button'); x.type = 'button'; x.className = 'ark-luk'; x.setAttribute('aria-label','Luk'); x.textContent = '×'; x.onclick = lukArk;
  boks.prepend(x);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lukArk(); });
}
})();
