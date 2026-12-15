// Film-feed til forsiden og projekterne. Filmene står i indhold/film/ og rettes under Film i admin (Oscar 15/12).
(() => {
  const e = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const tid = s => s < 60 ? s + ' sek.' : Math.floor(s / 60) + ' min.' + (s % 60 ? ' ' + s % 60 + ' sek.' : '');
  const kort = f => `<figure class="film-k"><div class="film-ramme"><video playsinline preload="none" data-kilde="${e(f.kilde || '')}" poster="${e(f.billede)}" src="${e(f.film)}" aria-label="${e(f.titel)}"></video><button type="button" class="film-afspil" aria-label="Afspil: ${e(f.titel)}"><span aria-hidden="true"></span></button></div><figcaption><b>${e(f.titel)}</b><span>${tid(f.sekunder)}</span></figcaption></figure>`;
  window.filmTil = land => { const F = window.SAHF || []; return land ? [...F.filter(f => (f.lande || []).includes(land)), ...F.filter(f => !(f.lande || []).length)] : F.filter(f => f.forside); };
  window.filmFeed = film => `<div class="film-grid" tabindex="0" role="group" aria-label="Film">${film.map(kort).join('')}</div>`;
  document.addEventListener('click', ev => {
    const b = ev.target.closest('.film-afspil'); if (!b) return;
    document.querySelectorAll('.film-ramme video').forEach(o => o.pause());
    const r = b.closest('.film-ramme'), v = r.querySelector('video');
    r.classList.add('spiller'); v.controls = true; v.play();
  });
})();
