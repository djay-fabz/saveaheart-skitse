

(function(){
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const tid = s => s < 60 ? s + ' sek.' : Math.floor(s / 60) + ' min.' + (s % 60 ? ' ' + s % 60 + ' sek.' : '');
  const kort = (f, i) => `<figure class="film-k"><div class="film-ramme" data-film="${e(f.film)}" data-kilde="${e(f.kilde || '')}" data-titel="${e(f.titel)}"><img src="${e(f.billede)}" alt=""><button type="button" class="film-afspil" aria-label="Afspil: ${e(f.titel)}"><span aria-hidden="true"></span></button></div><figcaption><b>${e(f.titel)}</b><span>${tid(f.sekunder)}</span></figcaption></figure>`;
  window.filmTil = land => { const F = window.SAHF || []; return land ? [...F.filter(f => (f.lande || []).includes(land)), ...F.filter(f => !(f.lande || []).length)] : F.filter(f => f.forside); };
  window.filmFeed = film => `<div class="film-grid" tabindex="0" role="group" aria-label="Film">${film.map(kort).join('')}</div>`;

  const S = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const LYD = S('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>'), STILLE = S('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5m0-5-5 5"/>');
  let d, v, liste = [], nr = 0;
  function byg(){
    d = document.createElement('dialog'); d.className = 'fs'; d.setAttribute('aria-label', 'Film');
    d.innerHTML = `<button type="button" class="fs-pil" data-g="-1" aria-label="Forrige film">‹</button>
      <div class="fs-film"><video playsinline></video>
        <div class="fs-top"><input type="range" class="fs-tid" min="0" max="1000" value="0" aria-label="Spol i filmen"><b class="fs-titel"></b><button type="button" class="fs-kn fs-lyd"></button><button type="button" class="fs-kn fs-luk" aria-label="Luk filmen">${S('<path d="m6 6 12 12M18 6 6 18"/>')}</button></div>
        <button type="button" class="fs-spil" aria-label="Pause"><span aria-hidden="true"></span></button></div>
      <button type="button" class="fs-pil" data-g="1" aria-label="Næste film">›</button>`;
    document.body.append(d); v = d.querySelector('video');
    const t = d.querySelector('.fs-tid'), sp = d.querySelector('.fs-spil'), ly = d.querySelector('.fs-lyd');
    const lyd = () => { ly.innerHTML = v.muted ? STILLE : LYD; ly.setAttribute('aria-label', v.muted ? 'Slå lyden til' : 'Slå lyden fra'); };
    const stand = () => { d.classList.toggle('pause', v.paused); d.classList.toggle('slut', v.ended); sp.setAttribute('aria-label', v.ended ? 'Se filmen igen' : v.paused ? 'Afspil' : 'Pause'); };
    const streg = () => { const p = v.duration ? v.currentTime / v.duration : 0; t.value = p * 1000; t.style.setProperty('--p', p * 100 + '%'); };
    (function loeb(){ if (d.open) streg(); requestAnimationFrame(loeb); })();
    t.oninput = () => { if (v.duration) v.currentTime = t.value / 1000 * v.duration; };
    sp.onclick = () => v.paused ? v.play() : v.pause();
    ly.onclick = () => { v.muted = !v.muted; };
    v.onloadedmetadata = () => d.style.setProperty('--form', v.videoWidth + '/' + v.videoHeight); 
    v.onvolumechange = lyd; v.onplay = v.onpause = v.onended = stand; lyd();
    d.querySelector('.fs-luk').onclick = () => d.close();
    d.onclick = ev => { if (ev.target === d) d.close(); const p = ev.target.closest('.fs-pil'); if (p) vis(nr + +p.dataset.g); };
    d.onkeydown = ev => { if (ev.target === t) return; if (ev.key === 'ArrowRight') vis(nr + 1); if (ev.key === 'ArrowLeft') vis(nr - 1); if (ev.key === ' ' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); sp.click(); } };
    d.onclose = () => { v.pause(); v.removeAttribute('src'); v.load(); document.documentElement.style.overflow = ''; liste[nr].querySelector('button').focus(); };
    let x0 = null, y0 = 0; 
    d.addEventListener('touchstart', ev => { x0 = ev.target === t ? null : ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, {passive: true});
    d.addEventListener('touchend', ev => { if (x0 === null) return; const x = ev.changedTouches[0].clientX - x0, y = ev.changedTouches[0].clientY - y0; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.5) vis(nr - Math.sign(x)); else if (y > 90) d.close(); });
  }
  function vis(i){
    if (i < 0 || i >= liste.length) return;
    nr = i; const r = liste[i], [f, n] = d.querySelectorAll('.fs-pil');
    v.poster = r.querySelector('img').src; v.src = r.dataset.film; v.dataset.kilde = r.dataset.kilde; v.setAttribute('aria-label', r.dataset.titel);
    d.querySelector('.fs-titel').textContent = r.dataset.titel; f.disabled = i === 0; n.disabled = i === liste.length - 1;
    const p = v.play(); if (p) p.catch(() => d.classList.add('pause'));
  }
  document.addEventListener('click', ev => {
    const r = ev.target.closest('.film-k .film-ramme'); if (!r) return;
    if (!d) byg();
    liste = [...r.closest('.film-grid').querySelectorAll('.film-ramme')];
    document.documentElement.style.overflow = 'hidden'; d.showModal(); vis(liste.indexOf(r));
  });
})();
