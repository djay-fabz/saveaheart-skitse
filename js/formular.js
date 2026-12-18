
document.addEventListener('DOMContentLoaded', () => {
  const f = document.querySelector('form.fo'); if (!f) return;
  const iDag = new Date().toLocaleDateString('sv-SE'), esc = window.SAHU.esc, ring = f.querySelector('.tf-ring');
  f.querySelectorAll('input[type=date]').forEach(d => d.min = iDag);
  const fejl = el => { const v = (el.value || '').trim(), tom = el.dataset.fejl || 'Skriv dit svar her.';
    if (el.tagName === 'FIELDSET') return el.querySelector(':checked') ? '' : tom;
    if (!v) return el.required ? tom : '';
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Det ligner ikke en e-mail. Skriv den som navn@mail.dk.';
    if (el.type === 'tel' && (/[^\d\s+()-]/.test(v) || v.replace(/\D/g, '').length < 8)) return 'Skriv et telefonnummer med mindst 8 tal.';
    if (el.type === 'date' && v < iDag) return 'Datoen er allerede gået. Vælg den dato, du lander.';
    if (el.name === 'postnr' && !/^\d{4}$/.test(v)) return 'Et postnummer er 4 tal, fx 8600.';
    if (el.type === 'number' && (!(+v >= 1) || (el.max && +v > +el.max))) return tom;
    return ''; };
  const vis = (el, b) => { const x = el.closest('.felt'); let p = x.querySelector('.tf-felt-fejl'); x.classList.toggle('tf-mangler', !!b);
    if (!b) { if (p) p.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); return; }
    if (!p) { p = document.createElement('p'); p.className = 'tf-felt-fejl'; p.setAttribute('role', 'alert'); p.id = 'fejl-' + (el.name || el.dataset.navn); x.append(p); }
    p.textContent = b; if (el.tagName !== 'FIELDSET') el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id); };
  const felter = () => [...f.querySelectorAll('input:not([type=checkbox]),select,textarea,fieldset')], af = t => t.closest('fieldset') || t;
  const nej = () => { const g = f.elements.gyldig, n = !!g && g.value === 'Nej'; ring.hidden = !n; return n; }; 
  f.addEventListener('input', e => { const el = af(e.target); if (el.closest('.tf-mangler') && !fejl(el)) vis(el, ''); });
  f.addEventListener('change', e => { const el = af(e.target); nej(); if (el.closest('.tf-mangler')) vis(el, fejl(el)); });
  f.addEventListener('focusout', e => { const el = af(e.target); if (el.matches('input,textarea') && el.value.trim()) vis(el, fejl(el)); });
  f.addEventListener('submit', e => { e.preventDefault(); let foerste = null;
    for (const el of felter()) { const b = fejl(el); vis(el, b); if (b && !foerste) foerste = el; }
    if (foerste) { (foerste.querySelector && foerste.querySelector('input') || foerste).focus(); foerste.closest('.felt').scrollIntoView({block: 'center'}); return; }
    if (nej()) { ring.scrollIntoView({block: 'center'}); return; }
    const svar = felter().map(el => { const l = el.closest('.felt').querySelector('legend,span').cloneNode(true); l.querySelectorAll('em').forEach(x => x.remove());
      const v = el.tagName === 'FIELDSET' ? [...el.querySelectorAll(':checked')].map(x => x.value).join(', ') : el.type === 'date' ? new Date(el.value + 'T12:00').toLocaleDateString('da-DK', {day: 'numeric', month: 'long', year: 'numeric'}) : el.type === 'time' ? 'kl. ' + el.value.replace(':', '.') : el.name === 'beloeb' ? (+el.value).toLocaleString('da-DK') + ' kr.' : el.name === 'uger' ? window.SAHU.flertal(+el.value, 'uge', 'uger') : el.value.trim();
      return v && `<div><dt>${esc(l.textContent.replace('(valgfri)', '').trim())}</dt><dd>${esc(v)}</dd></div>`; }).join('');
    const d = document.createElement('div'); d.className = 'fo-tak formkort'; d.tabIndex = -1; d.setAttribute('role', 'status');
    d.innerHTML = `<h2>${esc(f.dataset.tak)}</h2><p>${esc(f.dataset.naeste)}</p><dl>${svar}</dl><a class="kn lys" href="forside.html">Til forsiden</a><p class="smaat">Det her er en skitse, så intet er sendt.</p>`;
    f.replaceWith(d); d.focus({preventScroll: true}); d.scrollIntoView({block: 'start'}); });
});
