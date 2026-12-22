// Wortarten-Karten (22.12.2026, Papa: „… dass er zum Beispiel auf einer Seite der Karte ein Verb, Adjektiv oder
// Substantiv bekommt und auf der anderen Seite dann erraten muss, was ist das für eine Wortart. … 10 Karten … in einem
// extra Format“). Vorne steht das Wort in GROSSBUCHSTABEN – sonst verrät der große Anfangsbuchstabe jedes Substantiv.
// Hinten: Wortart, richtige Schreibweise (Substantiv mit Artikel) und eine Probe. Max dreht um und markiert selbst.
// 10 Karten am Tag (Tagesplan, ferientraining.js), mindestens drei je Wortart, nicht gewusste Wörter kommen öfter.
// Statistik je Wort über Storage.getLernkartenStats('deutsch_wortarten') mit festem Index:
// WOERTER deshalb NUR HINTEN ERGÄNZEN, nie umsortieren oder löschen. Keine Wörter mit ß (wird in Großbuchstaben „SS“).
const Wortarten = (function () {
  const STAT = 'deutsch_wortarten';
  const ITEM = 'deutsch_wortarten';
  const KARTEN_PRO_RUNDE = 10;
  const SITZT_AB_SERIE = 2;
  const ART = {
    S: { name: 'Substantiv', zusatz: 'Nomen', klasse: 'wa-s' },
    V: { name: 'Verb', zusatz: 'Tuwort', klasse: 'wa-v' },
    A: { name: 'Adjektiv', zusatz: 'Wiewort', klasse: 'wa-a' }
  };
  // [Wortart, Wort (Substantiv mit Artikel), Probe] – Stoff aus Buch S. 48/49 und Arbeitsheft, dazu Winterwörter
  const WOERTER = [
    ['S', 'die Vorsicht'], ['S', 'der Advent'], ['S', 'die Kurve'], ['S', 'der Pullover'], ['S', 'die Vase'], ['S', 'das Ventil'],
    ['S', 'der Verein'], ['S', 'die Verschmutzung'], ['S', 'die Vorfahrt'], ['S', 'der Ast'], ['S', 'das Beispiel'], ['S', 'die Elster'],
    ['S', 'die Knospe'], ['S', 'der Spaziergang'], ['S', 'die Spur'], ['S', 'das Stadion'], ['S', 'die Stimme'], ['S', 'der Stoff'],
    ['S', 'die Angst'], ['S', 'die Pflaume'], ['S', 'das Pferd'], ['S', 'der Schlitten'], ['S', 'die Erfindung'], ['S', 'die Freude'],
    ['S', 'der Mut'], ['S', 'die Verpackung'],
    ['V', 'verbrauchen', 'das Auto verbraucht'], ['V', 'verbrennen', 'das Holz verbrennt'], ['V', 'verpacken', 'sie verpackt'],
    ['V', 'knistern', 'das Feuer knistert'], ['V', 'spazieren', 'wir spazieren'], ['V', 'starren', 'er starrt'], ['V', 'starten', 'das Rennen startet'],
    ['V', 'streiten', 'sie streiten'], ['V', 'verlaufen', 'wir verlaufen uns'], ['V', 'vortragen', 'sie trägt ein Gedicht vor'],
    ['V', 'versetzen', 'er wird versetzt'], ['V', 'spielen', 'ich spiele'], ['V', 'gewinnen', 'er gewinnt'], ['V', 'schreiben', 'du schreibst'],
    ['V', 'erzählen', 'Oma erzählt'], ['V', 'rodeln', 'wir rodeln'], ['V', 'schneien', 'es schneit'], ['V', 'frieren', 'ich friere'],
    ['V', 'helfen', 'du hilfst'], ['V', 'entdecken', 'er entdeckt'], ['V', 'lachen', 'sie lacht'], ['V', 'flüstern', 'er flüstert'],
    ['A', 'brav', 'ein braver Hund'], ['A', 'stumm', 'ein stummer Fisch'], ['A', 'listig', 'ein listiger Fuchs'], ['A', 'violett', 'ein violetter Pullover'],
    ['A', 'stark', 'ein starker Wind'], ['A', 'spät', 'ein später Bus'], ['A', 'glatt', 'eine glatte Straße'], ['A', 'kalt', 'ein kalter Tag'],
    ['A', 'mutig', 'ein mutiges Mädchen'], ['A', 'fröhlich', 'ein fröhliches Lied'], ['A', 'müde', 'ein müdes Kind'], ['A', 'leise', 'eine leise Stimme'],
    ['A', 'schnell', 'ein schnelles Auto'], ['A', 'lustig', 'ein lustiger Witz'], ['A', 'vorsichtig', 'ein vorsichtiger Fahrer'],
    ['A', 'gefährlich', 'eine gefährliche Kurve'], ['A', 'warm', 'ein warmer Pullover'], ['A', 'weich', 'ein weiches Kissen'],
    ['A', 'frech', 'ein freches Eichhörnchen'], ['A', 'ehrlich', 'ein ehrliches Kind'], ['A', 'eisig', 'ein eisiger Wind'], ['A', 'hungrig', 'ein hungriger Bär']
  ];

  const wortOhneArtikel = w => w[0] === 'S' ? w[1].replace(/^(der|die|das) /, '') : w[1];
  function vorne(w) {
    return `<div class="wa-frage">Welche Wortart?</div><div class="wa-gross">${wortOhneArtikel(w).toUpperCase()}</div>`;
  }
  function hinten(w) {
    const a = ART[w[0]];
    const probe = w[0] === 'S' ? 'Du kannst <strong>der, die</strong> oder <strong>das</strong> davorsetzen. Substantive schreibt man <strong>groß</strong>.'
      : w[0] === 'V' ? `Es sagt, was jemand <strong>tut</strong> oder was <strong>passiert</strong>: <em>${w[2]}</em>.`
        : `Es sagt, <strong>wie</strong> etwas ist: <em>${w[2]}</em>.`;
    return `<div class="wa-art ${a.klasse}">${a.name} <small>(${a.zusatz})</small></div><div class="wa-wort">${w[1]}</div><div class="wa-probe">${probe}</div>`;
  }
  /** Für die Eltern-App (tools/export_lernkarten.js): alle Karten als { front, back } ohne Tablet-Formatierung. */
  function karten() { return WOERTER.map(w => ({ front: wortOhneArtikel(w).toUpperCase(), back: `${ART[w[0]].name}: ${w[1]}${w[2] ? ' – ' + w[2] : ''}` })); }

  let session = null;
  let umgedreht = false;
  function nurText(html) { return String(html).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }

  function gewicht(stat) {
    if (!stat) return 3;
    const w = Math.max(1, 3 + (stat.falsch || 0) * 2 - Math.min(stat.serie || 0, 4));
    return (stat.serie || 0) >= SITZT_AB_SERIE ? w * 0.3 : w;   // sichere Wörter seltener
  }
  function zieheGewichtet(pool, n) {
    const p = pool.slice(), out = [];
    while (out.length < n && p.length) {
      let ziel = Math.random() * p.reduce((s, x) => s + x.w, 0);
      let i = p.findIndex(x => (ziel -= x.w) <= 0);
      if (i < 0) i = p.length - 1;
      out.push(p.splice(i, 1)[0]);
    }
    return out;
  }
  /** anzahl Karten: zuerst bis zu drei je Wortart, der Rest aus allen – schwache Wörter haben mehr Gewicht. */
  function waehleKarten(anzahl) {
    const stats = Storage.getLernkartenStats(STAT);
    const alle = WOERTER.map((w, i) => ({ i, art: w[0], w: gewicht(stats[i]) }));
    const jeArt = Math.min(3, Math.floor(anzahl / 3));
    let gezogen = [];
    ['S', 'V', 'A'].forEach(a => { gezogen = gezogen.concat(zieheGewichtet(alle.filter(x => x.art === a), jeArt)); });
    gezogen = gezogen.concat(zieheGewichtet(alle.filter(x => !gezogen.includes(x)), anzahl - gezogen.length));
    for (let i = gezogen.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [gezogen[i], gezogen[j]] = [gezogen[j], gezogen[i]]; }
    return gezogen.map(x => ({ _idx: x.i }));
  }

  function stand() {
    const stats = Storage.getLernkartenStats(STAT);
    let sitzt = 0;
    WOERTER.forEach((w, i) => { if (stats[i] && (stats[i].serie || 0) >= SITZT_AB_SERIE) sitzt++; });
    return { sitzt, gesamt: WOERTER.length };
  }

  /** Tagesrunde: angefangene Runde von heute geht an derselben Stelle weiter; danach jederzeit eine neue Runde. */
  function starte() {
    const offen = Storage.getOffeneSession(ITEM);
    if (offen && Array.isArray(offen.karten) && offen.index > 0 && offen.index < offen.karten.length && !Storage.getFerienErledigt(ITEM)) {
      session = { karten: offen.karten, index: offen.index, richtig: offen.richtig || 0, sterne: offen.sterne || 0, verlauf: offen.verlauf || [] };
    } else {
      session = { karten: waehleKarten(Ferientraining.restAnzahl(ITEM, KARTEN_PRO_RUNDE)), index: 0, richtig: 0, sterne: 0, verlauf: [] };
    }
    App.setLastStarter(starte);
    zeichneKarte();
  }

  function zeichneKarte() {
    const s = session; if (!s) return;
    umgedreht = false;
    const w = WOERTER[s.karten[s.index]._idx];
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Wortarten.zurueck()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="progress-row"><span>Karte ${s.index + 1} / ${s.karten.length}</span><span>WORTARTEN</span></div>
      <div class="karteikarte wa-karte" onclick="Wortarten.umdrehen()">
        <div class="karteikarte-inner" id="karteikarte-inner">
          <div class="karteikarte-seite karteikarte-vorne">
            <div class="lernkarte-text">${vorne(w)}</div>
            <div class="karteikarte-hinweis">Substantiv, Verb oder Adjektiv? Überleg dir die Antwort, dann tippen zum Umdrehen.</div>
          </div>
          <div class="karteikarte-seite karteikarte-hinten">
            <div class="lernkarte-text">${hinten(w)}</div>
            <div class="karteikarte-hinweis">Tippen: zurück zum Wort</div>
          </div>
        </div>
      </div>
      <div class="karteikarte-bewertung" id="karteikarte-bewertung">
        <div class="btn-bewertung btn-falsch" onclick="Wortarten.bewerte(false)">✘ Nicht gewusst</div>
        <div class="btn-bewertung btn-richtig" onclick="Wortarten.bewerte(true)">✔ Richtig gewusst</div>
      </div>`);
  }

  // Nach dem ersten Umdrehen erscheint die Bewertung; danach lässt sich die Karte beliebig oft drehen
  function umdrehen() {
    const inner = document.getElementById('karteikarte-inner');
    if (!session || !inner) return;
    if (umgedreht) { inner.classList.toggle('umgedreht'); return; }
    umgedreht = true;
    inner.classList.add('umgedreht');
    document.getElementById('karteikarte-bewertung').classList.add('sichtbar');
  }

  function bewerte(korrekt) {
    const s = session;
    if (!s || !umgedreht) return;
    const k = s.karten[s.index];
    const w = WOERTER[k._idx];
    Storage.meldeLernkartenErgebnis(STAT, k._idx, korrekt);
    if (korrekt) { s.richtig++; Storage.addSterne(1); s.sterne++; App.updateTopbar(); }
    s.verlauf.push({ frage: 'Wortart: ' + wortOhneArtikel(w).toUpperCase(), ergebnis: korrekt ? 'richtig' : 'falsch', richtigeAntwort: `${ART[w[0]].name} (${w[1]})` });
    // nicht gewusst: das Wort kommt ein paar Karten später noch einmal (zählt nicht doppelt für den Tagesplan)
    if (!korrekt && !k._wiederholung) s.karten.splice(Math.min(s.karten.length, s.index + 4), 0, { _idx: k._idx, _wiederholung: true });
    if (!k._wiederholung) Ferientraining.melde(ITEM, korrekt);
    s.index++;
    if (s.index >= s.karten.length) {
      Storage.loescheOffeneSession(ITEM);
      Ferientraining.abschluss(ITEM);
      ergebnis();
    } else {
      Storage.setOffeneSession(ITEM, { karten: s.karten, index: s.index, richtig: s.richtig, sterne: s.sterne, verlauf: s.verlauf });
      zeichneKarte();
    }
  }

  function ergebnis() {
    const s = session;
    const st = stand();
    const n = s.karten.length;
    App.render(`
      <div class="result-card">
        <div class="result-emoji">${s.richtig === n ? '🏆' : '📇'}</div>
        <div class="result-title">${s.richtig} von ${n} gewusst!</div>
        <div class="result-sterne">${s.sterne} ⭐ verdient · <b>${st.sitzt} von ${st.gesamt}</b> Wörtern sitzen sicher</div>
        <div class="lese-text">Ein Wort sitzt sicher, wenn du es zweimal hintereinander gewusst hast.</div>
        <div class="btn-primary" onclick="App.gotoHome()">Zum Tagesplan</div>
        <div class="btn-primary" style="background:var(--accent-soft);color:var(--accent-dark);" onclick="Wortarten.starte()">Noch eine Runde</div>
      </div>`);
    try {
      FernSync.meldeLernsetErledigt('Wortarten-Karten', `${s.richtig} von ${n} gewusst · ${st.sitzt} von ${st.gesamt} Wörtern sitzen sicher`, s.sterne, 'deutsch', s.verlauf);
    } catch (e) { /* optional */ }
  }

  function zurueck() { session = null; App.gotoHome(); }

  return { starte, umdrehen, bewerte, zurueck, stand, karten, _woerter: WOERTER, _waehleKarten: waehleKarten };
})();
