// Lernrunden für den Hof-Bonus (seit 15.11.2026; vorher die Tagesaufgaben-Liste „Such dir heute etwas aus“).
//
// 15.11.2026, Uli: „Streich die Tagesaufgaben. Ab jetzt muss Max erst mal aus den Kategorien wählen, was er macht.“
// – „Bonus sollte nicht wegfallen.“ Darum gibt es keine Liste und keine Startseiten-Karte mehr. PLAN ist nur noch
// die Liste der Lernarten, die auf der Hof-Farm zählen: Jede fertige Runde einer Lernart (einmal am Tag je Art)
// macht dort alles schneller, je mehr beim ersten Versuch richtig, desto mehr (siehe farm-meldung.js schulaufgaben).
//
// Zählen: Storage.getFerienZaehler(id) = heute zum ersten Mal beantwortete Aufgaben/bewertete Karten,
// Storage.getFerienRichtig(id) = davon richtig. „Fertig“ ist eine Art, sobald heute eine Runde davon komplett
// abgeschlossen ist (Ferientraining.abschluss), inklusive der Wiederholungen falscher Aufgaben/Karten.
//
// Neue Lernart: Eintrag hier + in der Sitzung ferienItem/melde/abschluss mit derselben id.
// Quizze ohne eigene id zählen über ihr pensumFach (App.startQuizSession, RUNDE_FUER_FACH).
// Der Name „Ferientraining“ bleibt, weil Hof-Farm, Sitzungen und Tests ihn benutzen.
const Ferientraining = (function () {
  const PLAN = [
    // ziel = Rundengröße beim ersten Start am Tag (App.starteFerienQuiz holt nur den heute noch fehlenden Rest)
    // 22.12.2026: tägliche Pflicht-Aufgabe (siehe PFLICHT unten), Rundengröße = Mathe-Tagespensum (Standard 10)
    { id: 'mathe_minus', titel: 'Mathe: Aufgaben für heute', ziel: () => Storage.getTagesPensumAnzahl('mathe') },
    { id: 'mathe_zettel', titel: 'Mathe: Schriftlich rechnen', ziel: () => 10 },
    { id: 'mathe_mio', titel: 'Mathe: Zahlen bis 1 000 000', ziel: () => 10 },
    { id: 'mathe_tag', titel: 'Mathe: Zahlen bis 10 000', ziel: () => 10 },
    { id: 'mathe_gemischt', titel: 'Mathe: Übungen', ziel: () => 10 },
    { id: 'mathe_malfolgen', titel: 'Malfolgen', ziel: () => Math.min(40, Mathe.malfolgenAnzahl()) },
    { id: 'geometrie_karten', titel: 'Geometrie-Lernkarten', ziel: () => 6 },
    { id: 'geometrie', titel: 'Geometrie-Aufgaben', ziel: () => 10 },
    { id: 'gb_mathe', titel: 'Mathe-Grundbegriffe', ziel: () => 10 },
    // 22.12.2026: Tagesplan Deutsch (siehe PFLICHT unten)
    { id: 'deutsch_pflicht', titel: 'Deutsch: Aufgaben für heute', ziel: () => Storage.getTagesPensumAnzahl('deutsch') },
    { id: 'deutsch_wortarten', titel: 'Wortarten-Karten', ziel: () => 10 },
    { id: 'deutsch_abschreiben', titel: 'Abschreiben', ziel: () => Abschreiben.anzahlAbschnitte() },
    { id: 'deutsch_gemischt', titel: 'Deutsch-Aufgaben', ziel: () => 10 },
    { id: 'gb_deutsch', titel: 'Deutsch-Grundbegriffe', ziel: () => 10 },
    { id: 'deutsch_tag', titel: 'Deutsch: Fälle & Regeln', ziel: () => 10 },
    { id: 'deutsch_lesen', titel: 'Deutsch: Lesen', ziel: () => 8 },
    { id: 'sport_karten', titel: 'Sport-Lernkarten', ziel: () => 6 },
    { id: 'musik_karten', titel: 'Musik-Lernkarten', ziel: () => 6 },
    { id: 'wald_karten', titel: 'Wald-Lernkarten', ziel: () => 6 },
    { id: 'musik_zeichnen', titel: 'Noten zeichnen', ziel: () => 6 },
    { id: 'musik_taktstriche', titel: 'Taktstriche setzen', ziel: () => 5 }
  ];

  function wert(x) { return typeof x === 'function' ? x() : x; }
  const finde = id => PLAN.find(i => i.id === id);

  function stand(item) {
    const n = Storage.getFerienZaehler(item.id);
    let z = 10;
    try { z = Math.max(1, wert(item.ziel)); } catch (e) { /* z.B. Mathe noch nicht geladen */ }
    return { n, z, fertig: Storage.getFerienErledigt(item.id) };
  }

  function anzahlErledigt() { return PLAN.filter(i => stand(i).fertig).length; }

  /** Zählt eine erledigte Einheit (unbekannte ids werden ignoriert). */
  function melde(id, korrekt) {
    if (!finde(id)) return;
    Storage.meldeFerienFortschritt(id, korrekt);
  }

  /** Runde der Lernart ist komplett (inkl. Wiederholungen) -> heute fertig, Hof-Farm bekommt den Bonus. */
  function abschluss(id) {
    if (!finde(id)) return;
    Storage.setFerienErledigt(id);
    try { if (typeof FarmMeldung !== 'undefined') FarmMeldung.schulaufgaben(); } catch (e) { /* Spiel darf das Lernen nie stören */ }
  }

  /** Noch fehlende Einheiten der ersten Runde heute; ist die Art schon fertig (oder unbekannt): `fallback`. */
  function restAnzahl(id, fallback) {
    const item = finde(id);
    if (!item) return fallback;
    const s = stand(item);
    return s.fertig ? fallback : Math.max(1, s.z - s.n);
  }

  /** Früher „Zurück zur Auswahl“ auf den Ergebnis-Seiten – die Auswahl ist jetzt die Startseite. */
  function rueckkehrButtonHtml() { return ''; }
  function renderListe() { App.gotoHome(); }

  /** Heutige Lernarten für die Hof-Farm: [{ id, titel, fertig, n, z, richtig }] */
  function liste() { return PLAN.map(i => { const s = stand(i); return { id: i.id, titel: i.titel, fertig: s.fertig, n: s.n, z: s.z, richtig: Math.min(s.n, Storage.getFerienRichtig(i.id)) }; }); }

  /** Heute schon fertig? (für den Haken auf den Kategorie-Karten der Startseite) */
  function heuteFertig(ids) { return ids.some(id => finde(id) && Storage.getFerienErledigt(id)); }

  // Tagesplan auf der Startseite (22.12.2026). Papa: „Das sind neue Matheaufgaben, die soll Max jetzt jeden Tag lernen
  // müssen. Also mach es ihm zum Task.“ und danach: „finde ein Pensum, das er pro Tag schafft, extra die Abschreibübung …
  // und extra Mathe … Dann soll er die Malaufgaben durchgehen … Es soll alles auf einem Dashboard auf dem Startbildschirm
  // angezeigt [werden], also sicher sehen, was er am Tag abarbeiten muss.“
  // Ein Punkt ist abgehakt, sobald die Runde heute komplett fertig ist (inkl. Wiederholungen), wie die übrigen Lernarten.
  // Weiterer Punkt: Eintrag hier (id muss in PLAN stehen). blatt = Max schreibt auf Papier. Leere Liste = keine Karte.
  const PFLICHT = [
    { id: 'mathe_minus', titel: 'Mathe: Aufgaben', einheit: 'Aufgaben', blatt: true, text: () => 'wie im Buch S. 45–47 und im Arbeitsheft, rechne auf deinem Blatt', start: 'Mathe.starteMinusTraining()' },
    { id: 'mathe_malfolgen', titel: 'Malfolgen', einheit: 'Karten', text: () => 'das Einmaleins', start: 'Mathe.starteMalfolgenKarten()' },
    { id: 'deutsch_pflicht', titel: 'Deutsch: Aufgaben', einheit: 'Aufgaben', text: () => 'Rechtschreibung, Zeitformen, Satzglieder', start: 'Deutsch.startePflicht()' },
    { id: 'deutsch_wortarten', titel: 'Wortarten-Karten', einheit: 'Karten', text: () => 'Substantiv, Verb oder Adjektiv?', start: 'Wortarten.starte()' },
    { id: 'deutsch_abschreiben', titel: 'Abschreiben', einheit: 'Abschnitte', blatt: true, text: () => '„' + Abschreiben.titelHeute() + '“ auf dein Blatt', start: 'Abschreiben.starte()' }
  ];
  function pflichtKarteHtml() {
    const punkte = PFLICHT.filter(p => finde(p.id));
    if (!punkte.length) return '';
    const staende = punkte.map(p => stand(finde(p.id)));
    const fertig = staende.filter(st => st.fertig).length;
    const alle = fertig === punkte.length;
    const zeilen = punkte.map((p, i) => {
      const st = staende[i], n = Math.min(st.n, st.z);
      let text = '';
      try { text = p.text(); } catch (e) { text = ''; }
      return `
        <div class="fth-zeile${st.fertig ? ' fth-fertig' : ''}" onclick="${p.start}">
          <span class="fth-haken">${st.fertig ? '✓' : i + 1}</span>
          <span class="fth-text"><span class="fth-titel">${p.titel}${p.blatt ? '<span class="pf-blatt">✎ Blatt</span>' : ''}</span><span class="fth-sub">${st.fertig ? 'Geschafft – üben darfst du trotzdem.' : `${st.z} ${p.einheit} · ${text}`}</span></span>
          <span class="fth-stand">${st.fertig ? 'Fertig' : n ? `${n} / ${st.z}` : 'Los ▶'}</span>
        </div>`;
    }).join('');
    const prozent = Math.round(punkte.reduce((s, p, i) => s + (staende[i].fertig ? 1 : Math.min(staende[i].n, staende[i].z) / staende[i].z), 0) / punkte.length * 100);
    return `
      <div class="fth-karte pf-karte${alle ? ' pf-alle' : ''}">
        <div class="fth-kopf">
          <span class="fth-kopf-titel">${alle ? 'Tagesplan geschafft – jetzt hast du frei!' : 'Dein Tagesplan für heute'}</span>
          <span class="fth-kopf-zahl">${fertig}<small> von ${punkte.length} erledigt</small></span>
        </div>
        <div class="fth-balken"><div style="width:${prozent}%"></div></div>
        ${zeilen}
      </div>`;
  }

  // ---- Kinoabend (Uli 31.12.2026, nur freies Tablet) ----
  // Einer pro Woche (Mo-So), wenn der Tagesplan an KINO_ZIEL Tagen komplett geschafft ist, egal an welchen. Dienstag und
  // Donnerstag ist Kampfsport: dann besteht der Plan nur aus einer kurzen Einheit und der Tag zaehlt trotzdem.
  const KINO_ZIEL = 5, KINO_KEY = 'fokus_kino_v1';
  const MINI_TAGE = { 2: ['mathe_malfolgen'], 4: ['deutsch_pflicht'] };   // Date.getDay(): 2 = Di, 4 = Do

  function tagText(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function planFuer(wochentag) {
    const mini = App.nurLernen() ? MINI_TAGE[wochentag] : null;
    return PFLICHT.filter(p => finde(p.id) && (!mini || mini.includes(p.id)));
  }
  function istMiniTag() { return !!(App.nurLernen() && MINI_TAGE[new Date().getDay()]); }

  /** Heutigen Tag merken, sobald alles erledigt ist. Einmal geschafft bleibt geschafft. */
  function kinoPruefen() {
    const plan = planFuer(new Date().getDay());
    if (!plan.length || !plan.every(p => stand(finde(p.id)).fertig)) return;
    const tage = kinoTage(), heute = tagText(new Date());
    if (tage.includes(heute)) return;
    try { localStorage.setItem(KINO_KEY, JSON.stringify(tage.concat(heute).slice(-120))); } catch (e) { /* ohne Speicher */ }
  }
  function kinoTage() { try { const t = JSON.parse(localStorage.getItem(KINO_KEY)); return Array.isArray(t) ? t : []; } catch (e) { return []; } }

  /** { ziel, anzahl, frei, tage: [Mo..So] } der laufenden Woche */
  function kinoStand() {
    kinoPruefen();
    const alle = kinoTage(), mo = new Date();
    mo.setHours(12, 0, 0, 0); mo.setDate(mo.getDate() - (mo.getDay() + 6) % 7);
    const tage = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(mo); d.setDate(mo.getDate() + i); return alle.includes(tagText(d)); });
    const anzahl = tage.filter(Boolean).length;
    return { ziel: KINO_ZIEL, anzahl, frei: anzahl >= KINO_ZIEL, tage, montag: tagText(mo) };
  }

  /** Tagesplan als Daten (LernApp zeichnet ihn selbst) */
  function pflichtStand() {
    return planFuer(new Date().getDay()).map(p => {
      const st = stand(finde(p.id));
      return { id: p.id, titel: p.titel, einheit: p.einheit, blatt: !!p.blatt, start: p.start, fertig: !!st.fertig, n: Math.min(st.n, st.z), z: st.z };
    });
  }

  // Stand fuers Android-Widget "Mein Tagesplan" (freies Tablet, 30.12.2026) - nur bei Aenderung melden
  let widgetZuletzt = '';
  function widgetMelden() {
    if (typeof AndroidBridge === 'undefined' || typeof AndroidBridge.widgetStand !== 'function') return;
    const d = new Date(), datum = tagText(d);
    const punkte = planFuer(d.getDay()).map(p => {
      const st = stand(finde(p.id));
      return { t: p.titel, f: !!st.fertig, n: Math.min(st.n, st.z), z: st.z };
    });
    const papa = Storage.getFernZusatzaufgaben().filter(a => !a.erledigt).map(a => String(a.text || ''));
    const json = JSON.stringify({ datum, punkte, papa, chat: false, kino: kinoStand(),
      woche: [0, 1, 2, 3, 4, 5, 6].map(t => planFuer(t).map(p => p.titel)) });   // So..Sa: Plan fuer einen neuen Tag, bevor die App offen war
    if (json === widgetZuletzt) return;
    widgetZuletzt = json;
    AndroidBridge.widgetStand(json);
  }

  return { pflichtStand, istMiniTag, kinoStand, widgetMelden, liste, melde, abschluss, restAnzahl, renderListe, rueckkehrButtonHtml, anzahlErledigt, heuteFertig, pflichtKarteHtml, anzahlPunkte: () => PLAN.length };
})();
