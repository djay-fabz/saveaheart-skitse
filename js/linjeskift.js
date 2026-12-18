

(() => {
  const N = '\u00a0', NAVNE = ['Save a Heart', 'Map Media', 'Cape Town', 'Sri Lanka', 'Victoria Falls', 'Silkeborg Caminoen'];
  const re = new RegExp(NAVNE.join('|').replace(/ /g, '\\s'), 'gi');
  function hold(rod) {
    const tw = document.createTreeWalker(rod, 4); let n;
    while (n = tw.nextNode()) {
      const e = n.parentElement; if (!n.data.trim() || !e || e.closest('script,style,svg,textarea,select,title')) continue;
      let s = n.data.replace(re, m => m.replace(/\s/g, N)).replace(/((?:gade|vej|stræde|allé|torv|plads)) (?=\d)/gi, '$1' + N).replace(/(?<=^|[\s("”])(\d+\.|\d(?:[\d.,-]*\d)?|[ée]n|et|fem|højst|DKK|kl\.|ca\.|§) (?=[\wæøåÆØÅ])/gi, (m, b) => /^(1[89]|20)\d\d$/.test(b) ? m : b + N).replace(/(\d[-–])(?=\d)/g, '$1\u2060').replace(/ (?=(1[89]|20)\d\d(?!\d))/g, N).replace(/(\u00a0(?:\d+\.|\d(?:[\d.,-]*\d)?)) (?=[a-zæøå])/g, (m, a) => a + N);
      s = s.replace(/(\d) (?=%)/g, '$1' + N);
      if (e.closest('h1,h2')) for (let k = 0; k < 2; k++) s = s.replace(/(^|\s)(i|på|af|til|og|at|for|så|der|om|det|du|før|de) (?=\S)/gi, (m, a, b) => a + b + N);
      const sidst = !n.nextSibling && /^(P|LI|SPAN|SMALL|H1|H2|H3|B|DD|FIGCAPTION)$/.test(e.tagName);
      if (sidst && s.trim().split(/\s+/).length > 4) s = s.replace(/([^ ]+) ([^ ]+)(\s*)$/, (m, a, b, c) => (a + b).length <= 15 ? a + N + b + c : m); 
      if (s !== n.data) n.data = s;
    }
  }
  hold(document.body);
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(x => x.nodeType === 1 ? hold(x) : x.nodeType === 3 && x.parentElement && hold(x.parentElement)))).observe(document.body, {childList: true, subtree: true});
})();
