// Lernkarten-Stapel, die Papa in der Eltern-App anlegt (31.12.2026). Nur auf dem freien Tablet (App.nurLernen).
// Holt sie, wenn sich stapelTs in /api/state aendert; eine Karte sitzt nach zweimal hintereinander gewusst.
const PapaStapel = (function () {
  const KEY = 'fokus_stapel_v1';
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let d = { ts: 0, stapel: [], serie: {} }, s = null, offen = false;
  try { d = Object.assign(d, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* leer anfangen */ }
  const merke = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* voll */ } };
  const serie = (id, k) => (d.serie[id] || {})[k.front] || 0;
  const sicher = st => st.karten.filter(k => serie(st.id, k) >= 2).length;

  async function pruefe(ts, hole) {
    if (!ts || ts === d.ts) return;
    const neu = await hole('/api/stapel');
    const bekannt = new Set(d.stapel.map(x => x.id)), dazu = neu.stapel.filter(x => !bekannt.has(x.id)), erstes = !d.ts;
    const da = new Set(neu.stapel.map(x => x.id));
    Object.keys(d.serie).forEach(id => { if (!da.has(id)) delete d.serie[id]; });
    d.ts = neu.ts; d.stapel = neu.stapel; merke();
    return erstes ? [] : dazu;
  }

  function karteHtml() {
    const l = d.stapel.filter(st => sicher(st) < st.karten.length);
    if (!l.length) return '';
    return `<section class="la-karte la-stapel"><div class="la-kopf"><h3>Karten von Papa</h3></div>
      ${l.slice(0, 3).map(st => `<button class="la-zeile" onclick="PapaStapel.starte('${esc(st.id)}')"><span class="la-zt"><b>${esc(st.titel)}</b><small>${sicher(st)} von ${st.karten.length} sitzen</small></span></button>`).join('')}</section>`;
  }

  function menue() {
    App.render(`<div class="la-seite"><div class="back-row"><span class="back-btn" onclick="LernApp.geh('lernen')">${Icons.svg('zurueck')} Zurück</span></div>
      <header class="la-gruss"><h1>Karten von Papa</h1></header><section class="la-karte">
      ${d.stapel.map(st => `<button class="la-zeile" onclick="PapaStapel.starte('${esc(st.id)}')"><span class="la-zt"><b>${esc(st.titel)}</b><small>${st.karten.length} Karten</small></span><span class="la-stand">${sicher(st)} von ${st.karten.length} sitzen</span></button>`).join('')}</section></div>`);
  }

  function starte(id) {
    const st = d.stapel.find(x => x.id === id); if (!st) return menue();
    // zuerst, was noch nicht sitzt, dann der Rest; hoechstens 15 je Runde
    const misch = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const k = misch(st.karten.filter(x => serie(id, x) < 2)).concat(misch(st.karten.filter(x => serie(id, x) >= 2))).slice(0, 15).map(x => ({ front: x.front, back: x.back }));
    s = { st, k, i: 0, richtig: 0, punkte: 0, n: k.length, verlauf: [] };
    zeige();
  }
  function zeige() {
    offen = false; const k = s.k[s.i];
    App.render(`<div class="back-row"><span class="back-btn" onclick="PapaStapel.menue()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="progress-row"><span>Karte ${s.i + 1} / ${s.k.length}</span><span>${esc(s.st.titel)}</span></div>
      <div class="karteikarte" onclick="PapaStapel.dreh()"><div class="karteikarte-inner" id="karteikarte-inner">
        <div class="karteikarte-seite karteikarte-vorne"><div class="lernkarte-text">${esc(k.front)}</div><div class="karteikarte-hinweis">Überleg dir die Antwort, dann tippen.</div></div>
        <div class="karteikarte-seite karteikarte-hinten"><div class="lernkarte-text">${esc(k.back)}</div></div></div></div>
      <div class="karteikarte-bewertung" id="karteikarte-bewertung"><div class="btn-bewertung btn-falsch" onclick="PapaStapel.wertung(false)">Nicht gewusst</div><div class="btn-bewertung btn-richtig" onclick="PapaStapel.wertung(true)">Gewusst</div></div>`);
  }
  function dreh() {
    const i = document.getElementById('karteikarte-inner'); if (!s || !i) return;
    i.classList.toggle('umgedreht', !offen || !i.classList.contains('umgedreht')); offen = true;
    document.getElementById('karteikarte-bewertung').classList.add('sichtbar');
  }
  function wertung(ja) {
    if (!s || !offen) return;
    const k = s.k[s.i], id = s.st.id, x = d.serie[id] = d.serie[id] || {};
    x[k.front] = ja ? Math.min(9, (x[k.front] || 0) + 1) : 0; merke();
    if (!k.nochmal) s.verlauf.push({ frage: k.front.slice(0, 200), ergebnis: ja ? 'richtig' : 'falsch', richtigeAntwort: k.back.slice(0, 60) });
    if (ja && !k.nochmal) { s.richtig++; s.punkte++; Storage.addSterne(1); }
    if (!ja && !k.nochmal) s.k.splice(Math.min(s.k.length, s.i + 4), 0, { front: k.front, back: k.back, nochmal: true });
    s.i++;
    if (s.i < s.k.length) return zeige();
    const f = s; s = null;
    App.render(`<div class="result-card"><div class="result-title">${f.richtig} von ${f.n} gewusst</div><div class="result-sterne">${sicher(f.st)} von ${f.st.karten.length} Karten sitzen</div>
      <div class="lese-text">Eine Karte sitzt, wenn du sie zweimal hintereinander gewusst hast.</div>
      <div class="btn-primary" onclick="PapaStapel.starte('${esc(f.st.id)}')">Noch eine Runde</div><div class="btn-primary" style="background:var(--accent-soft);color:var(--ink);" onclick="App.gotoHome()">Fertig</div></div>`);
    try {
      FernSync.meldeLernsetErledigt(f.st.titel, `${f.richtig} von ${f.n} gewusst`, f.punkte, f.st.fach, f.verlauf);
      FernSync.sende('/api/stapel/' + encodeURIComponent(f.st.id) + '/stand', { sicher: f.st.karten.filter(c => serie(f.st.id, c) >= 2).map(c => c.front) });
    } catch (e) { /* optional */ }
  }
  return { pruefe, karteHtml, menue, starte, dreh, wertung, anzahl: () => d.stapel.length };
})();
