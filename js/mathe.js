const Mathe = (function () {
  function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = rnd(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function ggt(a, b) { return b === 0 ? a : ggt(b, a % b); }

  // Verhindert, dass innerhalb kurzer Distanz dieselbe Variante/Vorlage
  // nochmal drankommt (z.B. immer wieder dasselbe Diagramm-Thema oder dieselbe
  // Sachaufgaben-Geschichte in einem 20er-Set) - Uli-Feedback 13.08.2026:
  // "er hat jetzt in einem Set vielfach diese Aufgabe [...] gehabt". Reines
  // unabhaengiges Wuerfeln liess das zu oft passieren. Merkt sich pro "topf"
  // (Schluessel) die zuletzt verwendeten Indizes ueber den Modul-Scope hinweg
  // (bleibt bis zum naechsten Seiten-/App-Neuladen bestehen - ausreichend, das
  // muss keine Session ueberdauern) und wuerfelt bei einem Treffer neu.
  const zuletztVerwendet = {};
  function waehleOhneWiederholung(topf, anzahlOptionen, merkTiefe) {
    if (!zuletztVerwendet[topf]) zuletztVerwendet[topf] = [];
    const kuerzlich = zuletztVerwendet[topf];
    let idx, versuche = 0;
    do {
      idx = rnd(0, anzahlOptionen - 1);
      versuche++;
    } while (kuerzlich.includes(idx) && versuche < 20 && anzahlOptionen > merkTiefe);
    kuerzlich.push(idx);
    if (kuerzlich.length > merkTiefe) kuerzlich.shift();
    return idx;
  }

  // 20.11.2026 (Papa: „die vorherigen matheaufgaben, außer natürlich einmaleins kannst du entfernen“): die alten
  // Bereiche sind nur ausgeblendet, der Code bleibt – true holt sie zurück. Neu oben: Zahlen bis 1 000 000 (Test 23.11.).
  // ACHTUNG nach dem Test (23.11.2026): Papa fragen, welche alten Bereiche zurückkommen sollen (Geometrie?).
  const ALTE_AUFGABEN_ZEIGEN = false;
  const TEST_TAG = '2026-11-23';
  // 22.12.2026 (Papa: neue Matheaufgaben „Schriftlich subtrahieren“ jeden Tag, „ersetze die anderen normalen
  // Matheaufgaben. Aber nicht … Malaufgaben oder die Begriffe“): „Zahlen bis 1 000 000“ und „Schriftlich rechnen
  // (mit Zettel)“ vom 12.12. sind nur ausgeblendet, der Code bleibt – true holt sie zurück.
  const MIO_UND_ZETTEL_ZEIGEN = false;

  // „Test am Montag“ / „Test morgen“ / „Test heute“ – relativ statt Datum; nach dem Test nichts
  function testHinweis() {
    const heute = new Date(); heute.setHours(0, 0, 0, 0);
    const tage = Math.round((new Date(TEST_TAG + 'T00:00:00') - heute) / 86400000);
    return tage < 0 ? '' : tage === 0 ? ' – Test heute' : tage === 1 ? ' – Test morgen' : ' – Test am Montag';
  }

  function kategorieText() {
    return ALTE_AUFGABEN_ZEIGEN ? 'Aufgaben, Malfolgen, Geometrie' : 'Aufgaben aus dem Buch, Malfolgen, Begriffe';
  }

  function renderMenu() {
    const alte = ALTE_AUFGABEN_ZEIGEN ? [
      ...(typeof Grundbegriffe !== 'undefined' ? [Grundbegriffe.menueEintrag('mathe')] : []),
      { icon: 'tagesaufgabe', titel: 'Gemischte Aufgaben', onclick: 'Mathe.starteTagesaufgabe()' },
      { icon: 'tagesaufgabe', titel: 'Zahlen bis 10 000 & Rechenregeln', onclick: 'Mathe.starteFerienTraining()' },
      { icon: 'wortarten', titel: 'Rechenarten & Fachbegriffe', onclick: 'Mathe.renderFachbegriffeMenu()' },
      { icon: 'geometrie', titel: 'Geometrie-Lernkarten', onclick: "Heimatkunde.starteThemenwahl('geo')" },
      { icon: 'geometrie', titel: 'Geometrie-Aufgaben', onclick: 'Geometrie.starteTraining()' }
    ] : [];
    const mioUndZettel = MIO_UND_ZETTEL_ZEIGEN ? [
      { icon: 'tagesaufgabe', titel: 'Schriftlich rechnen (mit Zettel)', onclick: 'Mathe.starteZettelTraining()' },
      { icon: 'lesen', titel: 'So geht’s: schriftlich rechnen', onclick: 'Mathe.zeigeZettelRegeln()' },
      { icon: 'tagesaufgabe', titel: 'Zahlen bis 1 000 000' + testHinweis(), onclick: 'Mathe.starteMioTraining()' },
      { icon: 'lesen', titel: 'So geht’s: Zahlen bis 1 000 000', onclick: 'Mathe.zeigeMioRegeln()' }
    ] : [];
    // Grundbegriffe (Karteikarten) stehen sonst nur in den alten Bereichen – sie bleiben für Max im Menü
    const begriffe = !ALTE_AUFGABEN_ZEIGEN && typeof Grundbegriffe !== 'undefined' ? [Grundbegriffe.menueEintrag('mathe')] : [];
    App.render(App.subMenuHtml('Mathe', [
      { icon: 'tagesaufgabe', titel: 'Mathe – deine Aufgaben für heute (wie im Buch S. 45–47)', onclick: 'Mathe.starteMinusTraining()' },
      { icon: 'lesen', titel: 'So geht’s: schriftlich subtrahieren', onclick: 'Mathe.zeigeMinusRegeln()' },
      ...mioUndZettel,
      ...alte,
      ...begriffe,
      { icon: 'malfolgen', titel: 'Malfolgen üben', onclick: 'Mathe.starteMalfolgenKarten()' },
      { icon: 'taktik', titel: 'Malfolgen-Fortschritt', onclick: 'Mathe.renderMalfolgenUebersicht()' },
      { icon: 'einstellungen', titel: 'Reihen wählen', onclick: 'Mathe.renderReihenwahl()' }
    ]));
  }

  // Frei zugaenglich (kein Eltern-PIN) - Max soll selbst entscheiden koennen,
  // welche 1x1-Reihen er bei "Malfolgen üben" trainiert (z.B. klein anfangen
  // mit nur der 2er- und 5er-Reihe, spaeter erweitern).
  function renderReihenwahl(bestaetigt) {
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Welche Reihen willst du üben?</div>
      <div class="lese-text">Wähl die 1×1-Reihen aus, die bei "Malfolgen üben" drankommen sollen.</div>
      <div class="regel-karte">
        <div class="reihen-grid">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `
            <label class="reihen-check">
              <input type="checkbox" class="reihen-checkbox" value="${n}"${Storage.getMalfolgenReihen().includes(n) ? ' checked' : ''}>
              ${n}er-Reihe
            </label>
          `).join('')}
        </div>
        <div id="reihen-hinweis" class="reihen-hinweis${bestaetigt ? ' reihen-hinweis-erfolg' : ''}">${bestaetigt ? '✔ Gespeichert!' : ''}</div>
        <div class="btn-primary" onclick="Mathe.speichereMalfolgenReihen()">Speichern</div>
      </div>
    `);
  }

  function speichereMalfolgenReihen() {
    const boxen = document.querySelectorAll('.reihen-checkbox:checked');
    const reihen = Array.from(boxen).map(b => parseInt(b.value, 10));
    if (reihen.length === 0) {
      document.getElementById('reihen-hinweis').textContent = 'Bitte mindestens eine Reihe auswählen.';
      return;
    }
    Storage.setMalfolgenReihen(reihen);
    renderReihenwahl(true);
  }

  // ============================================================
  // Aufgaben-Bereiche fuer die Tagesaufgabe - Stand 10.08.2026,
  // ausgerichtet an Max' tatsaechlichen Schulaufgaben (siehe von Uli
  // geschickte Fotos: schriftliches Addieren/Subtrahieren mit/ohne
  // Uebertrag, Rechenketten, fehlende Ziffern, Fehlersuche, Sach-
  // aufgaben, Diagramme/Tabellen lesen, Teiler & Vielfache, Malfolgen/
  // Geteiltfolgen mit 10/100/Zehnerzahlen, Vergleiche, Zahlzerlegung).
  // Jeder Generator erzeugt bei JEDEM Aufruf neue Zufallszahlen, daher
  // liefert "Nochmal üben" automatisch immer wieder frische Aufgaben.
  // Wenn Uli neue Foto-Beispiele schickt, werden die Generatoren hier
  // ersetzt statt die alten zu behalten.
  //
  // JEDER Generator liefert zusaetzlich ein Feld "hilfe" (HTML-String):
  // eine vorgerechnete, ANDERE Beispielaufgabe desselben Typs. Der
  // Hilfe-Button in app.js (verarbeiteQuizAntwort/zeigeHilfe) erscheint
  // nur beim 2. Versuch nach einer falschen Antwort und kostet die
  // Punkte fuer diese Aufgabe. Bei neuen Aufgabentypen IMMER eine
  // passende hilfe mit einpflegen (siehe erklaerungAddition/-Subtraktion
  // als wiederverwendbare Bausteine fuer schriftliches Rechnen).
  // ============================================================

  // Zerlegt eine 3-stellige Zahl in [H, Z, E]-Ziffern.
  function ziffern3(n) { return String(n).padStart(3, '0').split('').map(Number); }

  // Baut eine Ziffernfolge fester Breite fuer die Spaltenanzeige - fuehrende
  // Stellen ohne Ziffer bleiben leer (kein "0" davor), damit z.B. eine
  // 2-stellige Zahl neben einer 3-stelligen sauber rechtsbuendig steht.
  function spalteZiffern(n, breite) {
    const s = String(n);
    return Array(breite - s.length).fill('').concat(s.split(''));
  }

  // Gemeinsamer Rahmen fuer beide Rechenarten: Ziffern rechtsbuendig in
  // Spalten, ein Strich, das Ergebnis darunter - statt einer Satz-Erklaerung
  // Stelle fuer Stelle (dieser Text-Stil war fuer Max verwirrend, weil er
  // nicht dem gewohnten Rechenweg auf Papier entspricht). zeilenHtml enthaelt
  // die beiden Operanden-Zeilen (inkl. evtl. Merk-Zahlen) und kommt aus
  // htmlAdditionsZeilen/htmlSubtraktionsZeilen weiter unten.
  function htmlSpaltenRahmen(breite, zeilenHtml, ergebnis) {
    const spaltenStil = `grid-template-columns: 26px repeat(${breite}, 1fr);`;
    const zelle = (inhalt, klasse) => `<div class="${klasse}">${inhalt}</div>`;
    const zeile = (zeichen, ziffern, klasse) =>
      `<div class="sr-zeile" style="${spaltenStil}">${zelle(zeichen, 'sr-zeichen')}` +
      `${ziffern.map(d => zelle(d, klasse)).join('')}</div>`;
    return '<div class="sr-rechnung">' + zeilenHtml +
      `<div class="sr-strich" style="margin-left:26px;"></div>` +
      zeile('', spalteZiffern(ergebnis, breite), 'sr-ziffer sr-ergebnis') +
      '</div>';
  }

  // Uebertrag bei der Addition: entsteht in einer Spalte, wird bei BEIDEN
  // Ziffern der naechsten (linken) Spalte addiert - deshalb eine eigene
  // kleine Zeile darueber, in der Spalte, in der addiert wird.
  // digitsA/digitsB (nullgepolstert) dienen nur der Rechnung, anzeigeA/
  // anzeigeB (leer statt "0" bei fuehrenden Stellen) sind fuer die Darstellung.
  function htmlAdditionsZeilen(digitsA, digitsB, anzeigeA, anzeigeB, breite, spaltenStil) {
    const hinweisZeile = Array(breite).fill('');
    let uebertrag = 0;
    for (let i = breite - 1; i >= 0; i--) {
      const s = digitsA[i] + digitsB[i] + uebertrag;
      uebertrag = s >= 10 ? 1 : 0;
      if (uebertrag && i > 0) hinweisZeile[i - 1] = '+1';
    }
    const zelle = (inhalt, klasse) => `<div class="${klasse}">${inhalt}</div>`;
    const zeile = (zeichen, ziffern, klasse) =>
      `<div class="sr-zeile" style="${spaltenStil}">${zelle(zeichen, 'sr-zeichen')}` +
      `${ziffern.map(d => zelle(d, klasse)).join('')}</div>`;
    let html = '';
    if (hinweisZeile.some(h => h)) html += zeile('', hinweisZeile, 'sr-hinweis');
    html += zeile('', anzeigeA, 'sr-ziffer');
    html += zeile('+', anzeigeB, 'sr-ziffer');
    return html;
  }

  // Subtraktion nach dem Ergaenzungsverfahren (so rechnet Max im Heft): pro
  // Spalte wird ermittelt, was zur unteren Ziffer dazugezaehlt werden muss,
  // um auf die obere zu kommen. Reicht das nicht ohne den naechsten Zehner,
  // wird eine Eins gemerkt - die kommt DIREKT NEBEN die untere Ziffer der
  // naechsten (naechst-linken) Spalte (nicht in eine eigene Zeile darueber,
  // und nicht als Abzug von der oberen Zahl wie beim Entbuendelungsverfahren).
  // Beispiel 437 − 238: von 8 bis 7 sind 9, merke 1 → die 1 kommt neben die
  // untere 3 (naechste Spalte); von 4 (3+1) bis 3 sind 9, merke 1 → die 1
  // kommt neben die 2 (naechste Spalte).
  function htmlSubtraktionsZeilen(digitsA, digitsB, anzeigeA, anzeigeB, breite, spaltenStil) {
    const bPlusEins = Array(breite).fill(false);
    let merkeEins = 0;
    for (let i = breite - 1; i >= 0; i--) {
      if (merkeEins) bPlusEins[i] = true;
      const bEffektiv = digitsB[i] + merkeEins;
      merkeEins = digitsA[i] < bEffektiv ? 1 : 0;
    }
    const zelle = (inhalt, klasse) => `<div class="${klasse}">${inhalt}</div>`;
    const aZellen = anzeigeA.map(d => zelle(d, 'sr-ziffer')).join('');
    const bZellen = anzeigeB.map((d, i) => {
      // Falls die Merk-Eins in eine Spalte faellt, in der b (Anzeige) leer
      // waere (fuehrende Stelle): trotzdem "0" zeigen, sonst haengt das "+1"
      // scheinbar in der Luft.
      const anzeige = bPlusEins[i] && d === '' ? '0' : d;
      return `<div class="sr-ziffer">${anzeige}${bPlusEins[i] ? '<span class="sr-carry-inline">+1</span>' : ''}</div>`;
    }).join('');
    return `<div class="sr-zeile" style="${spaltenStil}">${zelle('', 'sr-zeichen')}${aZellen}</div>` +
      `<div class="sr-zeile" style="${spaltenStil}">${zelle('−', 'sr-zeichen')}${bZellen}</div>`;
  }

  function htmlSpaltenRechnung(a, b, operator, ergebnis) {
    const breite = Math.max(String(a).length, String(b).length, String(ergebnis).length);
    const digitsA = String(a).padStart(breite, '0').split('').map(Number);
    const digitsB = String(b).padStart(breite, '0').split('').map(Number);
    const anzeigeA = spalteZiffern(a, breite);
    const anzeigeB = spalteZiffern(b, breite);
    const spaltenStil = `grid-template-columns: 26px repeat(${breite}, 1fr);`;
    const zeilenHtml = operator === '+'
      ? htmlAdditionsZeilen(digitsA, digitsB, anzeigeA, anzeigeB, breite, spaltenStil)
      : htmlSubtraktionsZeilen(digitsA, digitsB, anzeigeA, anzeigeB, breite, spaltenStil);
    return htmlSpaltenRahmen(breite, zeilenHtml, ergebnis);
  }

  // Schritt-fuer-Schritt-Beispiel einer schriftlichen Addition (mit Uebertrag),
  // dargestellt genau so, wie es untereinander gerechnet wird.
  function erklaerungAddition(a, b) {
    const summe = a + b;
    return `<strong>Beispiel:</strong> ${a} + ${b} = ?` +
      htmlSpaltenRechnung(a, b, '+', summe) +
      `<strong>Ergebnis: ${summe}</strong>`;
  }

  // Schritt-fuer-Schritt-Beispiel einer schriftlichen Subtraktion nach dem
  // Ergaenzungsverfahren, dargestellt genau so, wie es untereinander gerechnet wird.
  function erklaerungSubtraktion(a, b) {
    const differenz = a - b;
    return `<strong>Beispiel:</strong> ${a} − ${b} = ?` +
      htmlSpaltenRechnung(a, b, '−', differenz) +
      `<strong>Ergebnis: ${differenz}</strong>`;
  }

  // ---- Schriftlich Addieren/Subtrahieren (3-stellig) ----
  // Die Aufgabe selbst wird als normale Fliesstext-Frage gestellt ("437 + 238
  // = ?"), NICHT im Spalten-Layout - die Spaltenansicht (untereinander wie im
  // Heft) gibt es bewusst nur in der Hilfe (siehe erklaerungAddition/
  // erklaerungSubtraktion), auf Ulis ausdruecklichen Wunsch (12.08.2026: eine
  // fruehere Version zeigte die Frage selbst schon in Spalten, das sollte
  // wieder normale Aufgabenanzeige werden).
  function genAddSubFrage() {
    const plus = Math.random() < 0.5;
    if (plus) {
      const a = rnd(100, 600), b = rnd(100, 999 - a);
      const a2 = rnd(100, 600), b2 = rnd(100, 999 - a2);
      return { typ: 'numeric', frage: `${a} + ${b} = ?`, antwort: a + b, hilfe: erklaerungAddition(a2, b2) };
    }
    const a = rnd(200, 950), b = rnd(100, a - 10);
    const a2 = rnd(200, 950), b2 = rnd(100, a2 - 10);
    return { typ: 'numeric', frage: `${a} − ${b} = ?`, antwort: a - b, hilfe: erklaerungSubtraktion(a2, b2) };
  }

  // Erzeugt ein Zahlenpaar OHNE Uebertrag: jede Ziffer des 2. Werts <= der des 1.
  function beispielOhneUebertrag() {
    const h1 = rnd(2, 9), z1 = rnd(0, 9), e1 = rnd(0, 9);
    const h2 = rnd(1, h1), z2 = rnd(0, z1), e2 = rnd(0, e1);
    return { a: h1 * 100 + z1 * 10 + e1, b: h2 * 100 + z2 * 10 + e2 };
  }

  function brauchtUebertrag(a, b) {
    const [ah, az, ae] = ziffern3(a);
    const [bh, bz, be] = ziffern3(b);
    return ae < be || az < bz || ah < bh;
  }

  // Erzeugt ein Zahlenpaar MIT Uebertrag (mind. eine Stelle muss geliehen werden).
  function beispielMitUebertrag() {
    let a, b;
    do {
      a = rnd(200, 950);
      b = rnd(100, a - 10);
    } while (!brauchtUebertrag(a, b));
    return { a, b };
  }

  function genSubtraktionOhneUebertrag() {
    const { a, b } = beispielOhneUebertrag();
    const bsp = beispielOhneUebertrag();
    return {
      typ: 'numeric',
      frage: `${a} − ${b} = ?<br><span class="aufgaben-hinweis">(ohne Übertrag)</span>`,
      antwort: a - b,
      hilfe: erklaerungSubtraktion(bsp.a, bsp.b)
    };
  }

  function genSubtraktionMitUebertrag() {
    const { a, b } = beispielMitUebertrag();
    const bsp = beispielMitUebertrag();
    return {
      typ: 'numeric',
      frage: `${a} − ${b} = ?<br><span class="aufgaben-hinweis">(mit Übertrag)</span>`,
      antwort: a - b,
      hilfe: erklaerungSubtraktion(bsp.a, bsp.b)
    };
  }

  function genFehlendeZifferAddition() {
    const a = rnd(100, 700);
    const b = rnd(100, 899 - a);
    const summe = a + b;
    const bZiffern = ziffern3(b).map(String);
    const pos = rnd(0, 2);
    const versteckt = bZiffern[pos];
    bZiffern[pos] = '▢';
    const a2 = rnd(100, 700), b2 = rnd(100, 899 - a2);
    return {
      typ: 'numeric',
      frage: `${a} + ${bZiffern.join('')} = ${summe}.<br>Welche Ziffer fehlt?`,
      antwort: parseInt(versteckt, 10),
      hilfe: `${erklaerungAddition(a2, b2)}<br>So rechnest du Stelle für Stelle - auch wenn eine Ziffer versteckt ist, findest du sie, indem du die anderen Stellen ganz normal ausrechnest.`
    };
  }

  function genFehlendeZifferSubtraktion() {
    const a = rnd(300, 899);
    const b = rnd(100, a - 10);
    const differenz = a - b;
    const bZiffern = ziffern3(b).map(String);
    const pos = rnd(0, 2);
    const versteckt = bZiffern[pos];
    bZiffern[pos] = '▢';
    const a2 = rnd(300, 899), b2 = rnd(100, a2 - 10);
    return {
      typ: 'numeric',
      frage: `${a} − ${bZiffern.join('')} = ${differenz}.<br>Welche Ziffer fehlt?`,
      antwort: parseInt(versteckt, 10),
      hilfe: `${erklaerungSubtraktion(a2, b2)}<br>So rechnest du Stelle für Stelle - auch wenn eine Ziffer versteckt ist, findest du sie, indem du die anderen Stellen ganz normal ausrechnest.`
    };
  }

  function genRechenketteFrage() {
    const start = rnd(100, 400);
    let wert = start;
    const schritte = [];
    const anzahlSchritte = rnd(3, 4);
    for (let i = 0; i < anzahlSchritte; i++) {
      // Bei zu wenig Rest zwingend addieren, sonst koennte das Ergebnis negativ werden.
      const plus = wert <= 30 ? true : Math.random() < 0.5;
      if (plus) {
        const delta = rnd(50, 250);
        wert += delta;
        schritte.push(`+ ${delta}`);
      } else {
        const delta = rnd(10, Math.min(250, wert - 20));
        wert -= delta;
        schritte.push(`− ${delta}`);
      }
    }
    return { typ: 'numeric', frage: `${start} ${schritte.join(' ')} = ?`, antwort: wert, hilfe: hilfeRechenkette() };
  }

  function hilfeRechenkette() {
    const s0 = rnd(50, 200);
    const d1 = rnd(20, 100), d2 = rnd(10, Math.max(10, s0 + d1 - 30));
    const s1 = s0 + d1;
    const s2 = s1 - d2;
    return `<strong>Beispiel:</strong> ${s0} + ${d1} − ${d2} = ?<br>` +
      `Rechne Schritt für Schritt von links nach rechts:<br>` +
      `${s0} + ${d1} = ${s1}<br>${s1} − ${d2} = ${s2}<br><strong>Ergebnis: ${s2}</strong>`;
  }

  function genStimmtDasFrage() {
    const plus = Math.random() < 0.5;
    const a = rnd(200, 700);
    const b = plus ? rnd(100, 999 - a) : rnd(100, a - 10);
    const echtesErgebnis = plus ? a + b : a - b;
    const stimmt = Math.random() < 0.5;
    let angezeigt = echtesErgebnis;
    if (!stimmt) {
      // Abweichung bewusst so gewaehlt, dass der ANGEZEIGTE (falsche) Wert
      // trotzdem < 1000 bleibt - fand das Schwierigkeits-Audit (siehe
      // genVergleichAddSubFrage weiter oben, gleicher Abend): bei echtesErgebnis
      // nahe 999 konnte die alte Abweichung von bis zu 90 einen vierstelligen
      // "angezeigten" Wert erzeugen.
      const abweichung = rnd(1, 9) * (Math.random() < 0.5 ? 10 : 1);
      const raufGeht = echtesErgebnis + abweichung < 1000;
      const runterGeht = echtesErgebnis - abweichung >= 0;
      const raufWaehlen = raufGeht && (!runterGeht || Math.random() < 0.5);
      angezeigt = raufWaehlen ? echtesErgebnis + abweichung : echtesErgebnis - abweichung;
    }
    const zeichen = plus ? '+' : '−';
    const a2 = rnd(200, 700), b2 = plus ? rnd(100, 999 - a2) : rnd(100, a2 - 10);
    const erklaerung2 = plus ? erklaerungAddition(a2, b2) : erklaerungSubtraktion(a2, b2);
    return {
      typ: 'mc',
      frage: `Stimmt diese Rechnung?<br>${a} ${zeichen} ${b} = ${angezeigt}`,
      optionen: ['Ja, stimmt', 'Nein, falsch'],
      richtigIndex: stimmt ? 0 : 1,
      hilfe: `Rechne die Aufgabe selbst nach und vergleiche mit dem Ergebnis:<br>${erklaerung2}<br>Stimmt dein eigenes Ergebnis nicht mit dem in der Aufgabe überein, ist die Rechnung falsch.`
    };
  }

  // ---- Sachaufgaben zu Subtraktion (Minuend/Subtrahend/Differenz) ----
  // Die ersten drei Vorlagen ueben bewusst die Fach-Vokabeln Minuend/Subtrahend/
  // Differenz (aus Max' tatsaechlichen Schulaufgaben, siehe Foto-Beispiele) -
  // die weiteren sind echte kleine Geschichten mit wechselndem Kontext, damit
  // sich nicht nur die Zahlen, sondern auch der TEXT von Aufgabe zu Aufgabe
  // unterscheidet (frueher wiederholten sich effektiv nur 3 immer gleiche
  // Satzmuster mit anderen Zahlen).
  const sachaufgabenSubtraktion = [
    () => { const a = rnd(400, 980), b = rnd(100, a - 20);
      return `Subtrahiere ${b} von ${a}.`; },
    () => { const a = rnd(400, 980), b = rnd(100, a - 20);
      return `Der Minuend heißt ${a}, der Subtrahend ${b}. Berechne die Differenz.`; },
    () => { const a = rnd(400, 980), b = rnd(100, a - 20);
      return `Berechne die Differenz von ${a} und ${b}.`; },
    () => { const a = rnd(20, 32), b = rnd(3, 15);
      return `In Max' Klasse sind ${a} Schüler. ${b} von ihnen sind heute krank. Wie viele Schüler sind da?`; },
    () => { const a = rnd(30, 90), b = rnd(5, 25);
      return `Auf dem Schulhof spielen ${a} Kinder. ${b} gehen zurück ins Klassenzimmer. Wie viele Kinder spielen noch auf dem Schulhof?`; },
    () => { const a = rnd(200, 500), b = rnd(30, 150);
      return `Ein Zug hat ${a} Plätze. ${b} davon sind schon besetzt. Wie viele Plätze sind noch frei?`; },
    () => { const a = rnd(40, 200), b = rnd(5, 30);
      return `Im Parkhaus stehen ${a} Autos. ${b} Autos fahren weg. Wie viele Autos stehen noch im Parkhaus?`; },
    () => { const a = rnd(30, 90), b = rnd(4, 20);
      return `Ein Bauer hat ${a} Hühner. Er verkauft ${b} davon auf dem Markt. Wie viele Hühner hat er jetzt noch?`; },
    () => { const a = rnd(150, 600), b = rnd(20, 90);
      return `In der Schulbücherei gibt es ${a} Bücher. ${b} davon sind gerade ausgeliehen. Wie viele Bücher stehen noch im Regal?`; },
    () => { const a = rnd(25, 80), b = rnd(5, 18);
      return `${a} Vögel sitzen auf einem Baum. ${b} von ihnen fliegen weg. Wie viele Vögel sitzen noch auf dem Baum?`; },
    () => { const a = rnd(15, 30), b = rnd(2, 12);
      return `Bei der Klassenfahrt sind ${a} Kinder dabei. ${b} davon fahren mit dem ersten Bus, der Rest mit dem zweiten. Wie viele Kinder sind im zweiten Bus?`; }
  ];

  function genSachaufgabeSubtraktion() {
    const vorlageIdx = waehleOhneWiederholung('sachaufgabe-subtraktion-vorlage', sachaufgabenSubtraktion.length, 5);
    const vorlage = sachaufgabenSubtraktion[vorlageIdx]();
    const zahlen = vorlage.match(/\d+/g).map(Number);
    const a = Math.max(zahlen[0], zahlen[1]);
    const b = Math.min(zahlen[0], zahlen[1]);
    const a2 = rnd(400, 980), b2 = rnd(100, a2 - 20);
    return {
      typ: 'numeric',
      frage: vorlage,
      antwort: a - b,
      hilfe: `<strong>Wörter:</strong> Minuend = die Zahl, von der abgezogen wird. Subtrahend = die Zahl, die abgezogen wird. Differenz = das Ergebnis.<br>` +
        `"Subtrahiere ${b2} von ${a2}" heißt: ${a2} − ${b2}.<br>${erklaerungSubtraktion(a2, b2)}`
    };
  }

  // ---- Einkaufen: mehrere Preise zusammenzählen ----
  const einkaufsArtikel = ['ein Kleid', 'eine Hose', 'ein Paar Schuhe', 'ein Buch', 'ein Ball', 'eine Jacke', 'eine Mütze', 'ein Rucksack'];

  function genEinkaufSumme() {
    const anzahl = rnd(2, 3);
    const gewaehlt = shuffle(einkaufsArtikel.slice()).slice(0, anzahl);
    const preise = gewaehlt.map(() => rnd(15, 130));
    const teile = gewaehlt.map((art, i) => `${art} kostet ${preise[i]} €`);
    const summe = preise.reduce((s, p) => s + p, 0);
    const p1 = rnd(15, 130), p2 = rnd(15, 130);
    return {
      typ: 'numeric',
      frage: `${teile.join(', ')}. Wie viel bezahlst du insgesamt?`,
      antwort: summe,
      hilfe: `<strong>Beispiel:</strong> ein Buch kostet ${p1} €, ein Ball kostet ${p2} €. Was bezahlst du insgesamt?<br>` +
        `Addiere einfach alle Preise: ${erklaerungAddition(p1, p2)}`
    };
  }

  // ---- 10er & 100er: ×10/×100/:10/:100 und Zehnerzahlen ----
  function genZehnHundertFrage() {
    const typ = rnd(1, 4);
    if (typ === 1) {
      const a = rnd(2, 99);
      return { typ: 'numeric', frage: `${a} · 10 = ?`, antwort: a * 10, hilfe: hilfeZehnHundert(1) };
    }
    if (typ === 2) {
      const a = rnd(2, 9);
      return { typ: 'numeric', frage: `${a} · 100 = ?`, antwort: a * 100, hilfe: hilfeZehnHundert(2) };
    }
    if (typ === 3) {
      const erg = rnd(2, 99);
      return { typ: 'numeric', frage: `${erg * 10} : 10 = ?`, antwort: erg, hilfe: hilfeZehnHundert(3) };
    }
    const erg = rnd(2, 9);
    return { typ: 'numeric', frage: `${erg * 100} : 100 = ?`, antwort: erg, hilfe: hilfeZehnHundert(4) };
  }

  function hilfeZehnHundert(typ) {
    if (typ === 1) { const a = rnd(2, 99); return `<strong>Beispiel:</strong> ${a} · 10 = ?<br>Beim Malnehmen mit 10 hängst du einfach eine 0 an die Zahl an.<br><strong>Ergebnis: ${a * 10}</strong>`; }
    if (typ === 2) { const a = rnd(2, 9); return `<strong>Beispiel:</strong> ${a} · 100 = ?<br>Beim Malnehmen mit 100 hängst du zwei Nullen an die Zahl an.<br><strong>Ergebnis: ${a * 100}</strong>`; }
    if (typ === 3) { const erg = rnd(2, 99); return `<strong>Beispiel:</strong> ${erg * 10} : 10 = ?<br>Beim Teilen durch 10 streichst du eine 0 am Ende der Zahl.<br><strong>Ergebnis: ${erg}</strong>`; }
    const erg = rnd(2, 9); return `<strong>Beispiel:</strong> ${erg * 100} : 100 = ?<br>Beim Teilen durch 100 streichst du zwei Nullen am Ende der Zahl.<br><strong>Ergebnis: ${erg}</strong>`;
  }

  function genZehnerzahlenFrage() {
    if (Math.random() < 0.5) {
      const a = rnd(2, 9), b = rnd(2, 9) * 10;
      return { typ: 'numeric', frage: `${a} · ${b} = ?`, antwort: a * b, hilfe: hilfeZehnerzahlenMal() };
    }
    const b = rnd(2, 9) * 10, erg = rnd(2, 9);
    return { typ: 'numeric', frage: `${b * erg} : ${b} = ?`, antwort: erg, hilfe: hilfeZehnerzahlenGeteilt() };
  }

  function hilfeZehnerzahlenMal() {
    const a = rnd(2, 9), zehnerFaktor = rnd(2, 9);
    const b = zehnerFaktor * 10;
    return `<strong>Beispiel:</strong> ${a} · ${b} = ?<br>Rechne erst ohne die 0: ${a} · ${zehnerFaktor} = ${a * zehnerFaktor}<br>Dann hänge die 0 wieder an: ${a * zehnerFaktor}0<br><strong>Ergebnis: ${a * b}</strong>`;
  }

  function hilfeZehnerzahlenGeteilt() {
    const zehnerFaktor = rnd(2, 9), erg = rnd(2, 9);
    const b = zehnerFaktor * 10;
    return `<strong>Beispiel:</strong> ${b * erg} : ${b} = ?<br>Streiche bei beiden Zahlen eine 0: ${zehnerFaktor * erg} : ${zehnerFaktor} = ${erg}<br><strong>Ergebnis: ${erg}</strong>`;
  }

  // ---- Aufgabenfamilien: aus einer bekannten Malaufgabe (z. B. 60 · 9 = 540)
  // eine der drei verwandten Aufgaben ableiten (Tauschaufgabe oder Umkehraufgabe) ----
  function genAufgabenfamilieFrage() {
    const a = rnd(2, 9), b = rnd(2, 9) * 10, produkt = a * b;
    const variante = rnd(1, 3);
    const a2 = rnd(2, 9), b2 = rnd(2, 9) * 10, produkt2 = a2 * b2;
    const hilfe = `<strong>Beispiel:</strong> ${a2} · ${b2} = ${produkt2}.<br>Daraus lassen sich alle diese Aufgaben ableiten:<br>` +
      `${a2} · ${b2} = ${produkt2}<br>${b2} · ${a2} = ${produkt2} (Tauschaufgabe)<br>` +
      `${produkt2} : ${a2} = ${b2} (Umkehraufgabe)<br>${produkt2} : ${b2} = ${a2} (Umkehraufgabe)`;
    if (variante === 1) {
      return { typ: 'numeric', frage: `${a} · ${b} = ${produkt}.<br>Wie lautet die Tauschaufgabe? ${b} · ${a} = ?`, antwort: produkt, hilfe };
    }
    if (variante === 2) {
      return { typ: 'numeric', frage: `${a} · ${b} = ${produkt}.<br>Wie lautet die Umkehraufgabe? ${produkt} : ${a} = ?`, antwort: b, hilfe };
    }
    return { typ: 'numeric', frage: `${a} · ${b} = ${produkt}.<br>Wie lautet die Umkehraufgabe? ${produkt} : ${b} = ?`, antwort: a, hilfe };
  }

  // Vergleiche zwei Rechnungen mit <, = oder > - es gibt ZWEI Varianten
  // (rechts eine fertige Zahl ODER rechts nochmal eine Rechnung), die
  // unterschiedlich viel Rechenarbeit brauchen. Die Hilfe muss zur jeweils
  // GESTELLTEN Variante passen: steht rechts schon eine Zahl, muss (und darf)
  // nur die linke Seite ausgerechnet werden - eine Hilfe, die trotzdem zeigt,
  // wie man "beide Seiten" ausrechnet, waere fuer genau diese Variante falsch
  // bzw. verwirrend (zeigt mehr Arbeit, als die Aufgabe verlangt).
  function genVergleichRechnungFrage() {
    const a = rnd(2, 9), b = rnd(2, 9) * 10;
    const links = a * b;
    const zahlRechts = Math.random() < 0.4;
    let rechts, rechtsText, hilfe;
    if (zahlRechts) {
      // rechte Seite: bloße Zahl, manchmal absichtlich daneben
      rechts = links + (Math.random() < 0.4 ? 0 : (rnd(1, 5) * 10 * (Math.random() < 0.5 ? 1 : -1)));
      rechtsText = `${rechts}`;
      hilfe = hilfeVergleichMitZahl();
    } else {
      const c = rnd(2, 9), d = rnd(2, 9) * 10;
      rechts = c * d;
      rechtsText = `${c} · ${d}`;
      hilfe = hilfeVergleichMitRechnung();
    }
    const zeichen = links < rechts ? '<' : links > rechts ? '>' : '=';
    return {
      typ: 'mc',
      frage: `${a} · ${b} ___ ${rechtsText}`,
      optionen: ['<', '=', '>'],
      richtigIndex: ['<', '=', '>'].indexOf(zeichen),
      hilfe
    };
  }

  // Rechts steht schon eine fertige Zahl - nur die linke Seite muss gerechnet werden.
  function hilfeVergleichMitZahl() {
    const a = rnd(2, 9), b = rnd(2, 9) * 10;
    const links = a * b;
    const rechts = links + (Math.random() < 0.4 ? 0 : (rnd(1, 5) * 10 * (Math.random() < 0.5 ? 1 : -1)));
    const zeichen = links < rechts ? '<' : links > rechts ? '>' : '=';
    return `<strong>Beispiel:</strong> ${a} · ${b} ___ ${rechts}<br>` +
      `Rechts steht schon eine fertige Zahl - du musst nur die linke Seite ausrechnen: ${a} · ${b} = ${links}<br>` +
      `Jetzt vergleiche direkt mit der Zahl rechts: ${links} ${zeichen} ${rechts}<br><strong>Richtiges Zeichen: ${zeichen}</strong>`;
  }

  // Rechts steht nochmal eine Rechnung - hier muessen wirklich BEIDE Seiten
  // ausgerechnet werden, bevor man vergleichen kann.
  function hilfeVergleichMitRechnung() {
    const a = rnd(2, 9), b = rnd(2, 9) * 10, c = rnd(2, 9), d = rnd(2, 9) * 10;
    const links = a * b, rechts = c * d;
    const zeichen = links < rechts ? '<' : links > rechts ? '>' : '=';
    return `<strong>Beispiel:</strong> ${a} · ${b} ___ ${c} · ${d}<br>Hier stehen auf beiden Seiten Rechnungen - du musst BEIDE ausrechnen: ${a} · ${b} = ${links}, ${c} · ${d} = ${rechts}<br>Jetzt vergleiche die Zahlen: ${links} ${zeichen} ${rechts}<br><strong>Richtiges Zeichen: ${zeichen}</strong>`;
  }

  // Zahl in ein Produkt mit einer Zehnerzahl zerlegen: ▢ · 60 = 420
  // Frage bewusst als "▢ · Zehnerzahl = Ergebnis" (nicht umgekehrt) - auf
  // Uli-Feedback 01.09.2026 ("die Aufgaben ... sind verdreht, das Ergebnis
  // kommt zuerst") korrigiert: vorher stand hier "produkt = ▢ · faktorZehn",
  // also das Ergebnis VOR der Rechnung, anders als bei allen Geschwister-
  // Aufgaben (genFehlenderFaktorFrage/genFehlenderTeilerDividendFrage), die
  // konsequent "Rechnung = Ergebnis" schreiben.
  function genZahlZerlegenFrage() {
    const faktorKlein = rnd(2, 9), faktorZehn = rnd(2, 9) * 10;
    const produkt = faktorKlein * faktorZehn;
    return {
      typ: 'numeric',
      frage: `▢ · ${faktorZehn} = ${produkt}.<br>Welche Zahl fehlt?`,
      antwort: faktorKlein,
      hilfe: hilfeZahlZerlegen()
    };
  }

  function hilfeZahlZerlegen() {
    const faktorKlein = rnd(2, 9), faktorZehn = rnd(2, 9) * 10;
    const produkt = faktorKlein * faktorZehn;
    return `<strong>Beispiel:</strong> ▢ · ${faktorZehn} = ${produkt}.<br>Rechne rückwärts mit Teilen: ${produkt} : ${faktorZehn} = ${faktorKlein}<br><strong>Fehlende Zahl: ${faktorKlein}</strong>`;
  }

  // ---- Zehnerzahl mal Zehnerzahl (20 · 30, 50 · 10, ...) - eigener Bereich,
  // da genZehnerzahlenFrage oben nur "einstellig · Zehnerzahl" abdeckt.
  // Ergaenzt am 28.08.2026 fuer die Mathearbeit ueber "Multiplizieren und
  // Dividieren" (siehe Hausaufgaben-Foto: 20·30=600, 30·30=900, 50·10=500 ...).
  //
  // rnd(2,9) fuer BEIDE Faktoren (01.09.2026 urspruenglich so) konnte bis
  // 90·90=8100 erzeugen - auf Uli-Feedback korrigiert: "er rechnet doch noch
  // nicht mit 1000ern". Per-Zufallswahl-mit-Wiederholung (statt fixer
  // Bereichseinschraenkung) gewaehlt, damit die Vielfalt nicht zu stark leidet
  // und weiterhin auch "×10" vorkommt (wie im Hausaufgaben-Beispiel "50·10=500").
  function zweiZehnerfaktorenUnter1000() {
    let aZehn, bZehn;
    do { aZehn = rnd(1, 9) * 10; bZehn = rnd(1, 9) * 10; } while (aZehn * bZehn >= 1000);
    return [aZehn, bZehn];
  }

  function genRundeZehnerMalFrage() {
    const [aZehn, bZehn] = zweiZehnerfaktorenUnter1000();
    return { typ: 'numeric', frage: `${aZehn} · ${bZehn} = ?`, antwort: aZehn * bZehn, hilfe: hilfeRundeZehnerMal() };
  }

  function hilfeRundeZehnerMal() {
    const [aZehn, bZehn] = zweiZehnerfaktorenUnter1000();
    const a = aZehn / 10, b = bZehn / 10;
    return `<strong>Beispiel:</strong> ${aZehn} · ${bZehn} = ?<br>Rechne erst ohne die Nullen: ${a} · ${b} = ${a * b}<br>Dann hänge beide Nullen wieder an: ${a * b}00<br><strong>Ergebnis: ${aZehn * bZehn}</strong>`;
  }

  // ---- Fehlender Faktor (7 · ▢ = 210, ▢ · 30 = 900, ...) - der bekannte
  // Faktor ist entweder einstellig ODER eine Zehnerzahl (NIE eine beliebige
  // zweistellige Zahl), damit sich die Umkehr-Division immer per "Null
  // wegstreichen"-Trick oder kleinem Einmaleins loesen laesst.
  //
  // Erster Wurf zog den bekannten Faktor aus einer Liste beliebiger
  // zweistelliger "netter" Zahlen (10-99, z.B. 24, 63, 81) - das erzeugte u.a.
  // "▢ · 24 = 720" (720 : 24 im Kopf), von Uli live am Tablet als "viel zu
  // schwer" zurueckgemeldet ("er ist in der 4. Klasse", 01.09.2026). Direkt
  // nach der genMalGeteiltKetteFrage-Korrektur derselbe Grundfehler: zu breit
  // gestreute Zahlenraeume ohne zu pruefen, ob die noetige RUECKWAERTS-Rechnung
  // (hier: Division durch den bekannten Faktor) noch 4.-Klasse-Niveau ist.
  // bekannterFaktor/fehlenderFaktor konnten beide Zehnerzahlen sein (bis
  // 90·90=8100) - auf Uli-Feedback 01.09.2026 ("er rechnet doch noch nicht mit
  // 1000ern") per Wiederholung auf Produkt < 1000 begrenzt, gleiche Technik
  // wie bei genRundeZehnerMalFrage oben.
  function bekannterUndFehlenderFaktorUnter1000() {
    let bekannterFaktor, fehlenderFaktor;
    do {
      bekannterFaktor = Math.random() < 0.5 ? rnd(2, 9) : rnd(2, 9) * 10;
      fehlenderFaktor = rnd(2, 9) * 10;
    } while (bekannterFaktor * fehlenderFaktor >= 1000);
    return [bekannterFaktor, fehlenderFaktor];
  }

  function genFehlenderFaktorFrage() {
    const [bekannterFaktor, fehlenderFaktor] = bekannterUndFehlenderFaktorUnter1000();
    const produkt = bekannterFaktor * fehlenderFaktor;
    const ersterFehlt = Math.random() < 0.5;
    const frageText = ersterFehlt ? `▢ · ${bekannterFaktor} = ${produkt}` : `${bekannterFaktor} · ▢ = ${produkt}`;
    return { typ: 'numeric', frage: `${frageText}.<br>Welche Zahl fehlt?`, antwort: fehlenderFaktor, hilfe: hilfeFehlenderFaktor() };
  }

  function hilfeFehlenderFaktor() {
    const [bekannterFaktor, fehlenderFaktor] = bekannterUndFehlenderFaktorUnter1000();
    const produkt = bekannterFaktor * fehlenderFaktor;
    return `<strong>Beispiel:</strong> ${bekannterFaktor} · ▢ = ${produkt}.<br>Rechne rückwärts mit Teilen: ${produkt} : ${bekannterFaktor} = ${fehlenderFaktor}<br><strong>Fehlende Zahl: ${fehlenderFaktor}</strong>`;
  }

  // ---- Einfache Geteiltaufgaben (81 : 9, 63 : 7, ...) - kleines Einmaleins
  // rueckwaerts, ergaenzt die Malfolgen-Karteikarten um die Umkehrung.
  function genGeteiltEinfachFrage() {
    const teiler = rnd(2, 9), quotient = rnd(2, 9);
    const dividend = teiler * quotient;
    return { typ: 'numeric', frage: `${dividend} : ${teiler} = ?`, antwort: quotient, hilfe: hilfeGeteiltEinfach() };
  }

  function hilfeGeteiltEinfach() {
    const teiler = rnd(2, 9), quotient = rnd(2, 9);
    const dividend = teiler * quotient;
    return `<strong>Beispiel:</strong> ${dividend} : ${teiler} = ?<br>Überlege: ${teiler} · ? = ${dividend}. Das kennst du aus dem kleinen Einmaleins: ${teiler} · ${quotient} = ${dividend}<br><strong>Ergebnis: ${quotient}</strong>`;
  }

  // ---- Fehlender Teiler/Dividend (360 : ▢ = 6, ▢ : 80 = 3, ...) - der
  // Quotient ist immer bekannt, Teiler ODER Dividend fehlt (Foto, Aufgabe 4).
  const TEILER_OPTIONEN = [2, 3, 4, 5, 6, 7, 8, 9, 20, 30, 40, 50, 60, 70, 80, 90];

  function genFehlenderTeilerDividendFrage() {
    const teiler = TEILER_OPTIONEN[rnd(0, TEILER_OPTIONEN.length - 1)];
    const quotient = rnd(2, 9);
    const dividend = teiler * quotient;
    const dividendFehlt = Math.random() < 0.5;
    const frageText = dividendFehlt ? `▢ : ${teiler} = ${quotient}` : `${dividend} : ▢ = ${quotient}`;
    return { typ: 'numeric', frage: `${frageText}.<br>Welche Zahl fehlt?`, antwort: dividendFehlt ? dividend : teiler, hilfe: hilfeFehlenderTeilerDividend() };
  }

  function hilfeFehlenderTeilerDividend() {
    const teiler = TEILER_OPTIONEN[rnd(0, TEILER_OPTIONEN.length - 1)];
    const quotient = rnd(2, 9);
    const dividend = teiler * quotient;
    return `<strong>Beispiel:</strong> ${dividend} : ▢ = ${quotient}.<br>Rechne rückwärts mit Malnehmen: ${quotient} · ${teiler} = ${dividend}, also ist die fehlende Zahl ${teiler}.<br><strong>Fehlende Zahl: ${teiler}</strong>`;
  }

  // ---- Division mit Rest (14:4=3R2, 56:10=5R6, ...) - fehlte bisher komplett,
  // genGeteiltEinfachFrage oben deckt nur GLATTE Teilung ab. Ergaenzt am
  // 01.09.2026 fuer Max' Mathearbeit morgen (Hausaufgaben-Foto "Dividieren mit
  // Rest") - Teiler bewusst bis 10 (nicht nur kleines Einmaleins), da das Blatt
  // u.a. ":10"-Aufgaben mit Rest zeigt. Teiler/Quotient-Untergrenze bewusst auf
  // 3 gesetzt (statt 2) - auf Uli-Wunsch "nicht die ganz einfachen, sondern die
  // schwereren" sollen zweistellige Dividenden mit echtem Kopfrechen-Aufwand
  // ueberwiegen, nicht der Trivialfall Teiler=2 (Rest kann dort nur 1 sein).
  //
  // Erster Wurf fragte das Ergebnis "Q R R" als Mehrfachauswahl ab (da 'numeric'
  // nur eine einzelne Zahl abfragen kann) - auf Uli-Feedback direkt danach
  // korrigiert: "ich haette die Aufgaben aber nicht so, dass Max Antworten
  // vorgegeben hat" (die Optionen liessen sich zu leicht erraten/eingrenzen).
  // Die App hat keine UI fuer eine kombinierte "Q R R"-Zahleneingabe (Keypad in
  // app.js liefert nur eine einzelne Zahl pro Frage) - daher jetzt ZWEI
  // eigenstaendige Fragen mit freier Zifferneingabe statt einer kombinierten:
  // einmal das Ergebnis ohne Rest, einmal nur der Rest. Beide zusammen decken
  // exakt dieselbe Rechenfertigkeit ab, ohne dass irgendwo eine Antwort
  // vorgegeben wird.
  function genDivisionRestErgebnisFrage() {
    const teiler = rnd(3, 10), quotient = rnd(3, 9), rest = rnd(1, teiler - 1);
    const dividend = teiler * quotient + rest;
    return {
      typ: 'numeric',
      frage: `${dividend} : ${teiler} = ? Rest ...<br>Wie oft passt ${teiler} komplett in ${dividend}? (Rest erstmal weglassen)`,
      antwort: quotient,
      hilfe: hilfeDivisionMitRest()
    };
  }

  function genDivisionRestRestFrage() {
    const teiler = rnd(3, 10), quotient = rnd(3, 9), rest = rnd(1, teiler - 1);
    const dividend = teiler * quotient + rest;
    return {
      typ: 'numeric',
      frage: `${dividend} : ${teiler} = ${quotient} Rest ?<br>Wie groß ist der Rest?`,
      antwort: rest,
      hilfe: hilfeDivisionMitRest()
    };
  }

  function hilfeDivisionMitRest() {
    const teiler = rnd(3, 10);
    const quotient = rnd(3, 9);
    const rest = rnd(1, teiler - 1);
    const dividend = teiler * quotient + rest;
    return `<strong>Beispiel:</strong> ${dividend} : ${teiler} = ?<br>Suche das größte Vielfache von ${teiler}, das nicht größer als ${dividend} ist: ${teiler} · ${quotient} = ${dividend - rest}<br>Rest: ${dividend} - ${dividend - rest} = ${rest}<br>Probe (Umkehraufgabe): ${quotient} · ${teiler} + ${rest} = ${dividend}<br><strong>Ergebnis: ${quotient} R ${rest}</strong>`;
  }

  // ---- Rechenkette mit Malnehmen/Teilen (56 ·10 :8 ·3 :70 = ?) - wie
  // genRechenketteFrage, aber mit ×/÷ statt +/− (Foto, Aufgabe 5).
  // Bewusst NUR ×10/×100/:10/:100 verkettet (2 Schritte, wie die Blumen-
  // Diagramme auf dem Hausaufgaben-Blatt) - erster Wurf liess beliebige
  // Faktoren 2-9 UND bis zu 4 Schritte zu (z.B. "45 · 10 · 4 : 9 · 2 = ?" mit
  // Zwischenwert 1800 und einer Division, die exakt aufgehen musste), von Uli
  // live am Tablet als "viel zu schwer" zurueckgemeldet (01.09.2026). Deckel
  // fuer ×10/×100 danach zunaechst auf 9000 gesetzt (nur die Schrittanzahl/
  // Faktorenvielfalt korrigiert, die absolute Obergrenze nicht bedacht) - auf
  // weiteres Uli-Feedback ("er rechnet doch noch nicht mit 1000ern") auf 999
  // gesenkt, damit KEIN Zwischen- oder Endwert der Kette vierstellig wird.
  function genMalGeteiltKetteFrage() {
    const start = Math.random() < 0.5 ? rnd(2, 9) : rnd(2, 9) * 10;
    let wert = start;
    const schritte = [];
    for (let i = 0; i < 2; i++) {
      const moeglichkeiten = [];
      if (wert * 10 <= 999) moeglichkeiten.push({ text: '· 10', neu: wert * 10 });
      if (wert * 100 <= 999) moeglichkeiten.push({ text: '· 100', neu: wert * 100 });
      if (wert % 10 === 0 && wert / 10 >= 1) moeglichkeiten.push({ text: ': 10', neu: wert / 10 });
      if (wert % 100 === 0 && wert / 100 >= 1) moeglichkeiten.push({ text: ': 100', neu: wert / 100 });
      const wahl = moeglichkeiten[rnd(0, moeglichkeiten.length - 1)];
      schritte.push(wahl.text);
      wert = wahl.neu;
    }
    return { typ: 'numeric', frage: `${start} ${schritte.join(' ')} = ?`, antwort: wert, hilfe: hilfeMalGeteiltKette() };
  }

  function hilfeMalGeteiltKette() {
    const s0 = rnd(2, 9), s1 = s0 * 10, s2 = s1 * 10;
    return `<strong>Beispiel:</strong> ${s0} · 10 · 10 = ?<br>Rechne Schritt für Schritt von links nach rechts:<br>${s0} · 10 = ${s1}<br>${s1} · 10 = ${s2}<br><strong>Ergebnis: ${s2}</strong>`;
  }

  // ---- Rechenkette mit GEMISCHTEN Rechenzeichen (350 : 50 · 60 − 80 + 240 = ?,
  // Foto "Setze das richtige Zeichen ein"/Blumenketten, 12.09.2026) - anders
  // als genMalGeteiltKetteFrage oben (nur ×10/×100/:10/:100, 2 Schritte) sind
  // hier alle vier Zeichen gemischt und 3-4 Schritte erlaubt, weil Max laut
  // Foto genau solche Ketten in der Schule schon selbststaendig loest (grüne
  // Haken auf dem Foto). Jeder Schritt wird trotzdem nur aus Optionen
  // gewaehlt, die den Zwischenwert positiv UND < 1000 halten (":" nur bei
  // glatter Teilbarkeit durch 2-9) - dieselbe Sicherheitslogik wie bei allen
  // anderen Ketten-/Faktoren-Generatoren in dieser Datei.
  function moeglicheKettenSchritte(wert) {
    const optionen = [];
    const plusDelta = rnd(1, 9) * 10;
    if (wert + plusDelta < 1000) optionen.push({ text: `+ ${plusDelta}`, neu: wert + plusDelta });
    const minusDelta = rnd(1, 9) * 10;
    if (wert - minusDelta >= 10) optionen.push({ text: `− ${minusDelta}`, neu: wert - minusDelta });
    for (let f = 2; f <= 9; f++) {
      if (wert * f < 1000) optionen.push({ text: `· ${f}`, neu: wert * f });
    }
    for (let f = 2; f <= 9; f++) {
      if (wert % f === 0 && wert / f >= 2) optionen.push({ text: `: ${f}`, neu: wert / f });
    }
    return optionen.length ? optionen : [{ text: '+ 10', neu: wert + 10 }];
  }

  function genRechenketteFrage() {
    const start = rnd(2, 9) * 10;
    let wert = start;
    const anzeige = [];
    const anzahlSchritte = rnd(3, 4);
    for (let i = 0; i < anzahlSchritte; i++) {
      const optionen = moeglicheKettenSchritte(wert);
      const wahl = optionen[rnd(0, optionen.length - 1)];
      anzeige.push(wahl.text);
      wert = wahl.neu;
    }
    return {
      typ: 'numeric',
      frage: `Rechenkette: Starte bei ${start}.<br>${anzeige.join(' ')} = ?`,
      antwort: wert,
      hilfe: hilfeRechenkette()
    };
  }

  function hilfeRechenkette() {
    const start = rnd(2, 9) * 10;
    let wert = start;
    const anzeige = [];
    const zwischenwerte = [];
    for (let i = 0; i < 3; i++) {
      const optionen = moeglicheKettenSchritte(wert);
      const wahl = optionen[rnd(0, optionen.length - 1)];
      anzeige.push(wahl.text);
      wert = wahl.neu;
      zwischenwerte.push(wert);
    }
    return `<strong>Beispiel:</strong> Starte bei ${start}.<br>${anzeige.join(' ')} = ?<br>Rechne Schritt für Schritt von links nach rechts:<br>` +
      `${start} ${anzeige[0]} = ${zwischenwerte[0]}<br>${zwischenwerte[0]} ${anzeige[1]} = ${zwischenwerte[1]}<br>${zwischenwerte[1]} ${anzeige[2]} = ${zwischenwerte[2]}<br>` +
      `<strong>Ergebnis: ${zwischenwerte[2]}</strong>`;
  }

  // ---- Setze das richtige Rechenzeichen ein (90 ▢ 9 = 810, Foto Aufgabe 2,
  // 12.09.2026) - gegeben sind BEIDE Zahlen und das Ergebnis, gesucht ist nur
  // das Rechenzeichen (+, −, ·, :) dazwischen. ▢ steht hier bewusst fuer die
  // fehlende STELLE (das Zeichen), nicht fuer eine Zahl - deshalb greift das
  // ▢-Rueckwaerts-Audit in tests/pruefe_matheaufgaben_schwierigkeit.js hier
  // nicht (das prueft nur "▢ · Zahl = Zahl"-Faelle mit einer unbekannten
  // ZAHL). Eindeutigkeit wird trotzdem selbst geprueft: nur Zahlenpaare, bei
  // denen GENAU EIN Zeichen zum Ergebnis passt, werden verwendet.
  const RECHENZEICHEN = ['+', '−', '·', ':'];

  function zeichenAufgabeZutaten() {
    let a, b, op, ergebnis, kandidaten;
    do {
      op = RECHENZEICHEN[rnd(0, 3)];
      if (op === '+') {
        a = rnd(50, 900);
        b = rnd(5, Math.min(400, 999 - a));
      } else if (op === '−') {
        a = rnd(100, 999);
        b = rnd(10, a - 10);
      } else if (op === '·') {
        const klein = rnd(2, 9);
        let gross;
        do { gross = rnd(2, 99); } while (klein * gross >= 1000);
        [a, b] = Math.random() < 0.5 ? [klein, gross] : [gross, klein];
      } else {
        b = TEILER_OPTIONEN[rnd(0, TEILER_OPTIONEN.length - 1)];
        const quotient = rnd(2, 9);
        a = b * quotient;
      }
      ergebnis = op === '+' ? a + b : op === '−' ? a - b : op === '·' ? a * b : a / b;
      kandidaten = [a + b, a - b, a * b, b !== 0 ? a / b : NaN];
    } while (kandidaten.filter(v => v === ergebnis).length > 1);
    return [a, b, op, ergebnis];
  }

  function genRechenzeichenFrage() {
    const [a, b, op, ergebnis] = zeichenAufgabeZutaten();
    return {
      typ: 'mc',
      frage: `${a} ▢ ${b} = ${ergebnis}<br>Welches Rechenzeichen fehlt?`,
      optionen: RECHENZEICHEN,
      richtigIndex: RECHENZEICHEN.indexOf(op),
      hilfe: hilfeRechenzeichen(op)
    };
  }

  function hilfeRechenzeichen(op) {
    if (op === '+') {
      const a = rnd(50, 900), b = rnd(5, Math.min(400, 999 - a));
      return `<strong>Beispiel:</strong> ${a} ▢ ${b} = ${a + b}<br>Das Ergebnis ist GRÖSSER als beide Zahlen - das spricht für Plus.<br>${a} + ${b} = ${a + b} - passt!<br><strong>Richtiges Zeichen: +</strong>`;
    }
    if (op === '−') {
      const a = rnd(100, 999), b = rnd(10, a - 10);
      return `<strong>Beispiel:</strong> ${a} ▢ ${b} = ${a - b}<br>Das Ergebnis ist KLEINER als die erste Zahl - das spricht für Minus.<br>${a} − ${b} = ${a - b} - passt!<br><strong>Richtiges Zeichen: −</strong>`;
    }
    if (op === '·') {
      const klein = rnd(2, 9);
      let gross;
      do { gross = rnd(2, 99); } while (klein * gross >= 1000);
      const [a, b] = Math.random() < 0.5 ? [klein, gross] : [gross, klein];
      return `<strong>Beispiel:</strong> ${a} ▢ ${b} = ${a * b}<br>Das Ergebnis ist VIEL GRÖSSER als beide Zahlen - das spricht für Mal.<br>${a} · ${b} = ${a * b} - passt!<br><strong>Richtiges Zeichen: ·</strong>`;
    }
    const teiler = TEILER_OPTIONEN[rnd(0, TEILER_OPTIONEN.length - 1)];
    const quotient = rnd(2, 9);
    const dividend = teiler * quotient;
    return `<strong>Beispiel:</strong> ${dividend} ▢ ${teiler} = ${quotient}<br>Das Ergebnis ist KLEINER als die erste Zahl - probiere Geteilt: ${dividend} : ${teiler} = ${quotient} - passt!<br><strong>Richtiges Zeichen: :</strong>`;
  }

  // ---- Doppeltes/Hälfte von Produkt/Quotient (Foto, Aufgabe 6) ----
  function genDoppeltHaelfteFrage() {
    const doppelt = Math.random() < 0.5;
    if (doppelt) {
      // Wiederholung bis Produkt·2 < 1000 - unbegrenzt (a bis 90, b bis 9)
      // konnte das verdoppelte Ergebnis auf bis zu 1620 kommen, auf Uli-
      // Feedback 01.09.2026 ("er rechnet doch noch nicht mit 1000ern")
      // begrenzt, gleiche Technik wie bei genRundeZehnerMalFrage oben.
      let a, b, produkt;
      do { a = rnd(2, 9) * 10; b = rnd(2, 9); produkt = a * b; } while (produkt * 2 >= 1000);
      return { typ: 'numeric', frage: `Welche Zahl ist das Doppelte des Produktes aus ${a} und ${b}?`, antwort: produkt * 2, hilfe: hilfeDoppeltHaelfte() };
    }
    // q bewusst auf 2/4/6/8/10 begrenzt (nicht bis 18) - sonst muss Max z.B.
    // 1620 : 90 rechnen (= 162 : 9 = 18, kein Einmaleins-Faktum mehr, siehe
    // Uli-Feedback zu genFehlenderFaktorFrage weiter oben, gleicher Fehler).
    // So bleibt a : b immer ein Wert bis 10, per "Null wegstreichen" loesbar.
    const b = rnd(2, 9) * 10, q = rnd(1, 5) * 2;
    const a = b * q;
    return { typ: 'numeric', frage: `Welche Zahl ist die Hälfte des Quotienten aus ${a} und ${b}?`, antwort: q / 2, hilfe: hilfeDoppeltHaelfte() };
  }

  function hilfeDoppeltHaelfte() {
    if (Math.random() < 0.5) {
      let a, b, produkt;
      do { a = rnd(2, 9) * 10; b = rnd(2, 9); produkt = a * b; } while (produkt * 2 >= 1000);
      return `<strong>Beispiel:</strong> Doppeltes des Produktes aus ${a} und ${b}?<br>Erst das Produkt ausrechnen: ${a} · ${b} = ${produkt}<br>Dann verdoppeln (·2): ${produkt} · 2 = ${produkt * 2}<br><strong>Ergebnis: ${produkt * 2}</strong>`;
    }
    const b = rnd(2, 9) * 10, q = rnd(1, 5) * 2, a = b * q;
    return `<strong>Beispiel:</strong> Hälfte des Quotienten aus ${a} und ${b}?<br>Erst den Quotienten ausrechnen: ${a} : ${b} = ${q}<br>Dann halbieren (:2): ${q} : 2 = ${q / 2}<br><strong>Ergebnis: ${q / 2}</strong>`;
  }

  // ---- Teiler & Vielfache ----
  function genVielfachesFrage() {
    const n = rnd(3, 9);
    const richtig = n * rnd(2, 9);
    const falsche = [];
    while (falsche.length < 3) {
      const kandidat = rnd(Math.max(2, richtig - 15), richtig + 15);
      if (kandidat > 0 && kandidat % n !== 0 && kandidat !== richtig && !falsche.includes(kandidat)) {
        falsche.push(kandidat);
      }
    }
    const alle = shuffle([richtig, ...falsche]);
    return {
      typ: 'mc',
      frage: `Welche Zahl ist ein Vielfaches von ${n}?`,
      optionen: alle,
      richtigIndex: alle.indexOf(richtig),
      hilfe: hilfeVielfaches()
    };
  }

  function hilfeVielfaches() {
    const n = rnd(3, 9);
    const reihe = [1, 2, 3, 4, 5, 6].map(f => n * f);
    return `<strong>Beispiel:</strong> Vielfache von ${n} sind alle Zahlen aus der ${n}er-Reihe:<br>${reihe.join(', ')}, ... (immer wieder ${n} dazuzählen)<br>Eine Zahl ist ein Vielfaches von ${n}, wenn sie sich ohne Rest durch ${n} teilen lässt.`;
  }

  function genTeilerFrage() {
    const teilerPool = [24, 36, 45, 56, 60, 72, 48, 63, 42, 54, 30, 40, 18, 28];
    const ziel = teilerPool[rnd(0, teilerPool.length - 1)];
    const echteTeiler = [];
    for (let t = 2; t < ziel; t++) if (ziel % t === 0) echteTeiler.push(t);
    const richtig = echteTeiler[rnd(0, echteTeiler.length - 1)];
    const falsche = [];
    while (falsche.length < 3) {
      const kandidat = rnd(2, ziel - 1);
      if (ziel % kandidat !== 0 && !falsche.includes(kandidat)) falsche.push(kandidat);
    }
    const alle = shuffle([richtig, ...falsche]);
    return {
      typ: 'mc',
      frage: `Welche Zahl ist ein Teiler von ${ziel}?`,
      optionen: alle,
      richtigIndex: alle.indexOf(richtig),
      hilfe: hilfeTeiler()
    };
  }

  function hilfeTeiler() {
    const teilerPool = [24, 36, 45, 56, 60, 72, 48, 63, 42, 54, 30, 40, 18, 28];
    const ziel = teilerPool[rnd(0, teilerPool.length - 1)];
    const echteTeiler = [];
    for (let t = 1; t <= ziel; t++) if (ziel % t === 0) echteTeiler.push(t);
    return `<strong>Beispiel:</strong> Teiler von ${ziel} findest du, indem du testest, welche Zahlen ${ziel} ohne Rest teilen:<br>${echteTeiler.join(', ')}<br>Das sind alle Teiler von ${ziel}.`;
  }

  // Welche Zahl ist Vielfaches von 2 UND 3 (also von 6)?
  function genGemeinsamesVielfachesFrage() {
    const richtig = 6 * rnd(1, 8);
    const falsche = [];
    while (falsche.length < 3) {
      const kandidat = rnd(4, 55);
      const passtNicht = kandidat % 6 !== 0;
      if (passtNicht && !falsche.includes(kandidat) && kandidat !== richtig) falsche.push(kandidat);
    }
    const alle = shuffle([richtig, ...falsche]);
    return {
      typ: 'mc',
      frage: 'Welche Zahl ist ein Vielfaches von 2 UND von 3?',
      optionen: alle,
      richtigIndex: alle.indexOf(richtig),
      hilfe: `<strong>Beispiel:</strong> Vielfache von 2: 2, 4, 6, 8, 10, 12, 14, 16, 18 ...<br>Vielfache von 3: 3, 6, 9, 12, 15, 18 ...<br>` +
        `Zahlen, die in BEIDEN Reihen vorkommen (6, 12, 18, ...), sind Vielfache von 2 UND 3.`
    };
  }

  // "Die gesuchte Zahl ist Teiler von A und B. Sie ist größer als N." -
  // A und B werden so konstruiert, dass ggT(A,B) = d und die Antwort eindeutig ist.
  function genTeilerRaetselFrage() {
    const d = rnd(3, 9);
    let x, y;
    do {
      x = rnd(2, 9); y = rnd(2, 9);
    } while (x === y || ggt(x, y) !== 1);
    const a = d * x, b = d * y;
    const n = d - 2;
    return {
      typ: 'numeric',
      frage: `Die gesuchte Zahl ist Teiler von ${a} und ${b}.<br>Sie ist größer als ${n}. Welche Zahl ist gesucht?`,
      antwort: d,
      hilfe: hilfeTeilerRaetsel()
    };
  }

  function hilfeTeilerRaetsel() {
    const d = rnd(3, 9);
    let x, y;
    do { x = rnd(2, 9); y = rnd(2, 9); } while (x === y || ggt(x, y) !== 1);
    const a = d * x, b = d * y, n = d - 2;
    const teilerA = []; for (let t = 1; t <= a; t++) if (a % t === 0) teilerA.push(t);
    const teilerB = []; for (let t = 1; t <= b; t++) if (b % t === 0) teilerB.push(t);
    const gemeinsame = teilerA.filter(t => teilerB.includes(t));
    return `<strong>Beispiel:</strong> Gesucht: Teiler von ${a} und ${b}, größer als ${n}.<br>` +
      `Teiler von ${a}: ${teilerA.join(', ')}<br>Teiler von ${b}: ${teilerB.join(', ')}<br>` +
      `Gemeinsame Teiler: ${gemeinsame.join(', ')}<br>Davon größer als ${n}: nur die <strong>${d}</strong>.`;
  }

  // ---- Diagramme lesen: generiertes Balkendiagramm + Fragen dazu ----
  const monate = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  // Mehrere Themen statt immer nur "Regentage" - frueher war JEDES Diagramm
  // thematisch dasselbe (Uli-Feedback 13.08.2026: "er hat jetzt in einem Set
  // vielfach diese Aufgabe mit den Regentagen gehabt"), obwohl sich die
  // FRAGE (Summe/Maximum/Vergleich/Schwelle) schon abwechselte.
  const DIAGRAMM_THEMEN = [
    { titel: 'Regentage im Monat', einheitMehrzahl: 'Regentage', min: 2, max: 16 },
    { titel: 'Sonnenstunden im Monat', einheitMehrzahl: 'Sonnenstunden', min: 3, max: 14 },
    { titel: 'Verkaufte Eis am Kiosk', einheitMehrzahl: 'verkaufte Eis', min: 20, max: 90 },
    { titel: 'Gelesene Bücher in der Klasse', einheitMehrzahl: 'gelesene Bücher', min: 2, max: 18 },
    { titel: 'Fahrräder auf dem Schulhof', einheitMehrzahl: 'Fahrräder', min: 5, max: 40 },
    { titel: 'Ausgeliehene Spiele in der Pause', einheitMehrzahl: 'ausgeliehene Spiele', min: 3, max: 20 }
  ];

  function genDiagrammDaten() {
    const themaIdx = waehleOhneWiederholung('diagramm-thema', DIAGRAMM_THEMEN.length, 3);
    const thema = DIAGRAMM_THEMEN[themaIdx];
    const indices = [];
    while (indices.length < 5) {
      const i = rnd(0, 11);
      if (!indices.includes(i)) indices.push(i);
    }
    indices.sort((a, b) => a - b);
    // Werte MUESSEN sich alle unterscheiden - sonst kann "In welchem Monat gab
    // es die meisten X?" (siehe genMaxMonatFrage) einen echten Gleichstand
    // haben, bei dem mehrere Monate denselben Hoechstwert zeigen, aber nur
    // EINER als richtig gilt (indexOf findet nur den ersten Treffer). Bei 5
    // unabhaengig gewuerfelten Werten kam das frueher in ca. 15% der Faelle
    // vor - bei Max real aufgetreten (12.08.2026).
    const werte = [];
    while (werte.length < 5) {
      const w = rnd(thema.min, thema.max);
      if (!werte.includes(w)) werte.push(w);
    }
    return {
      titel: thema.titel,
      einheitMehrzahl: thema.einheitMehrzahl,
      kategorien: indices.map(i => monate[i]),
      werte
    };
  }

  function htmlBalkenDiagramm(d) {
    const max = Math.max(...d.werte);
    const zeilen = d.kategorien.map((k, i) => {
      const wert = d.werte[i];
      const breite = Math.max(10, Math.round((wert / max) * 100));
      return `<div class="balken-zeile"><div class="balken-label">${k}</div>` +
        `<div class="balken-spur"><div class="balken-fuellung" style="width:${breite}%">${wert}</div></div></div>`;
    }).join('');
    return `<div class="balken-chart"><div class="balken-titel">${d.titel}</div>${zeilen}</div>`;
  }

  // Kleines, eigenstaendiges Beispieldiagramm nur fuer die Hilfe-Erklaerungen
  // (bewusst ANDERS als das gerade angezeigte, echte Diagramm der Frage).
  function hilfeBeispielDiagramm() {
    const d = { titel: 'Sonnenstunden im Monat', einheitMehrzahl: 'Sonnenstunden',
      kategorien: ['März', 'April', 'Mai'], werte: [rnd(3, 6), rnd(5, 9), rnd(8, 12)] };
    return { d, chart: htmlBalkenDiagramm(d) };
  }

  function genSummenFrage(d, chartHtml) {
    const idxA = rnd(0, d.kategorien.length - 1);
    let idxB = rnd(0, d.kategorien.length - 1);
    while (idxB === idxA) idxB = rnd(0, d.kategorien.length - 1);
    const bsp = hilfeBeispielDiagramm();
    return {
      typ: 'numeric',
      lesetext: chartHtml,
      frage: `Wie viele ${d.einheitMehrzahl} gab es in ${d.kategorien[idxA]} und ${d.kategorien[idxB]} zusammen?`,
      antwort: d.werte[idxA] + d.werte[idxB],
      hilfe: `<strong>Beispiel:</strong>${bsp.chart}Wie viele ${bsp.d.einheitMehrzahl} gab es in ${bsp.d.kategorien[0]} und ${bsp.d.kategorien[2]} zusammen?<br>` +
        `Lies beide Balkenwerte ab und zähle sie zusammen: ${bsp.d.werte[0]} + ${bsp.d.werte[2]} = ${bsp.d.werte[0] + bsp.d.werte[2]}<br><strong>Ergebnis: ${bsp.d.werte[0] + bsp.d.werte[2]}</strong>`
    };
  }

  function genMaxMonatFrage(d, chartHtml) {
    const maxWert = Math.max(...d.werte);
    const maxIdx = d.werte.indexOf(maxWert);
    const uebrige = shuffle(d.kategorien.map((_, i) => i).filter(i => i !== maxIdx));
    const gewaehlt = shuffle([maxIdx, ...uebrige.slice(0, 3)]);
    const bsp = hilfeBeispielDiagramm();
    const bspMaxIdx = bsp.d.werte.indexOf(Math.max(...bsp.d.werte));
    return {
      typ: 'mc',
      lesetext: chartHtml,
      frage: `In welchem Monat gab es die meisten ${d.einheitMehrzahl}?`,
      optionen: gewaehlt.map(i => d.kategorien[i]),
      richtigIndex: gewaehlt.indexOf(maxIdx),
      hilfe: `<strong>Beispiel:</strong>${bsp.chart}Suche den längsten/höchsten Balken - das ist der Monat mit den meisten ${bsp.d.einheitMehrzahl}.<br>` +
        `Hier ist das <strong>${bsp.d.kategorien[bspMaxIdx]}</strong> mit ${bsp.d.werte[bspMaxIdx]}.`
    };
  }

  // Wie viele Monate lagen über einer bestimmten Schwelle?
  function genMehrAlsFrage(d, chartHtml) {
    const sortiert = d.werte.slice().sort((a, b) => a - b);
    const schwelle = sortiert[Math.floor(sortiert.length / 2)];
    const anzahl = d.werte.filter(w => w > schwelle).length;
    const bsp = hilfeBeispielDiagramm();
    const bspSchwelle = bsp.d.werte[1];
    const bspAnzahl = bsp.d.werte.filter(w => w > bspSchwelle).length;
    return {
      typ: 'numeric',
      lesetext: chartHtml,
      frage: `Wie viele Monate hatten mehr als ${schwelle} ${d.einheitMehrzahl}?`,
      antwort: anzahl,
      hilfe: `<strong>Beispiel:</strong>${bsp.chart}Wie viele Monate hatten mehr als ${bspSchwelle} ${bsp.d.einheitMehrzahl}?<br>` +
        `Gehe jeden Balken durch und zähle, bei welchen der Wert größer als ${bspSchwelle} ist.<br><strong>Ergebnis: ${bspAnzahl}</strong>`
    };
  }

  // Vergleiche zwei Werte aus dem Diagramm mit <, = oder >
  function genDiagrammVergleichFrage(d, chartHtml) {
    const idxA = rnd(0, d.kategorien.length - 1);
    let idxB = rnd(0, d.kategorien.length - 1);
    while (idxB === idxA) idxB = rnd(0, d.kategorien.length - 1);
    const wa = d.werte[idxA], wb = d.werte[idxB];
    const zeichen = wa < wb ? '<' : wa > wb ? '>' : '=';
    const bsp = hilfeBeispielDiagramm();
    const bspZeichen = bsp.d.werte[0] < bsp.d.werte[1] ? '<' : bsp.d.werte[0] > bsp.d.werte[1] ? '>' : '=';
    return {
      typ: 'mc',
      lesetext: chartHtml,
      frage: `Vergleiche: ${d.kategorien[idxA]} ___ ${d.kategorien[idxB]}`,
      optionen: ['<', '=', '>'],
      richtigIndex: ['<', '=', '>'].indexOf(zeichen),
      hilfe: `<strong>Beispiel:</strong>${bsp.chart}Vergleiche: ${bsp.d.kategorien[0]} ___ ${bsp.d.kategorien[1]}<br>` +
        `Lies beide Werte ab (${bsp.d.werte[0]} und ${bsp.d.werte[1]}) und vergleiche die Zahlen.<br><strong>Richtiges Zeichen: ${bspZeichen}</strong>`
    };
  }

  // Eine Frage pro Diagramm (statt fest zusammengehoerendem Paar) - so passt die
  // Diagramm-Kategorie zum gleichen "eine Frage pro Auswahl"-Schema wie alle
  // anderen Bereiche der Tagesaufgabe (siehe AUFGABEN_BEREICHE).
  function genDiagrammFrage() {
    const d = genDiagrammDaten();
    const chartHtml = htmlBalkenDiagramm(d);
    const varianten = [genSummenFrage, genMaxMonatFrage, genMehrAlsFrage, genDiagrammVergleichFrage];
    const idx = waehleOhneWiederholung('diagramm-variante', varianten.length, 2);
    return varianten[idx](d, chartHtml);
  }

  // ---- Streifendiagramm/Tabelle: Mädchen/Jungen pro Schuljahr, eine fehlende
  // Zelle (Summe je Schuljahr oder Summe je Zeile) muss berechnet werden. ----
  const schuljahre = ['1. Schuljahr', '2. Schuljahr', '3. Schuljahr', '4. Schuljahr'];

  function tabelleHtmlBauen(maedchen, jungen, versteckterTyp, versteckterIndex) {
    function zelle(typ, i) {
      if (typ === versteckterTyp && i === versteckterIndex) return '<td class="tab-luecke">?</td>';
      if (typ === 'maedchen') return `<td>${maedchen[i]}</td>`;
      if (typ === 'jungen') return `<td>${jungen[i]}</td>`;
      return `<td>${maedchen[i] + jungen[i]}</td>`;
    }
    const kopf = schuljahre.map(s => `<th>${s}</th>`).join('');
    const zeileMaedchen = schuljahre.map((_, i) => zelle('maedchen', i)).join('');
    const zeileJungen = schuljahre.map((_, i) => zelle('jungen', i)).join('');
    const zeileZusammen = schuljahre.map((_, i) => zelle('zusammen', i)).join('');
    return `<table class="daten-tabelle"><tr><th></th>${kopf}</tr>` +
      `<tr><th>Mädchen</th>${zeileMaedchen}</tr>` +
      `<tr><th>Jungen</th>${zeileJungen}</tr>` +
      `<tr><th>zusammen</th>${zeileZusammen}</tr></table>`;
  }

  function genStreifentabelleFrage() {
    const maedchen = schuljahre.map(() => rnd(14, 30));
    const jungen = schuljahre.map(() => rnd(14, 30));
    const i = rnd(0, 3);

    if (Math.random() < 0.5) {
      // "zusammen" fuer ein Schuljahr fehlt
      return {
        typ: 'numeric',
        lesetext: tabelleHtmlBauen(maedchen, jungen, 'zusammen', i),
        frage: `Wie viele Kinder waren insgesamt im ${schuljahre[i]}?`,
        antwort: maedchen[i] + jungen[i],
        hilfe: hilfeStreifentabelle('zusammen')
      };
    }
    // eine Jungen-Zahl fehlt, "zusammen" ist bekannt
    return {
      typ: 'numeric',
      lesetext: tabelleHtmlBauen(maedchen, jungen, 'jungen', i),
      frage: `Im ${schuljahre[i]} waren insgesamt ${maedchen[i] + jungen[i]} Kinder, davon ${maedchen[i]} Mädchen. Wie viele Jungen waren es?`,
      antwort: jungen[i],
      hilfe: hilfeStreifentabelle('jungen')
    };
  }

  function hilfeStreifentabelle(art) {
    const m = rnd(14, 25), j = rnd(14, 25);
    if (art === 'zusammen') {
      return `<strong>Beispiel:</strong> Im Beispiel-Schuljahr sind ${m} Mädchen und ${j} Jungen.<br>` +
        `"Zusammen" heißt: beide Zahlen addieren.<br>${erklaerungAddition(m, j)}`;
    }
    const summe = m + j;
    return `<strong>Beispiel:</strong> Insgesamt sind ${summe} Kinder da, davon ${m} Mädchen. Wie viele Jungen?<br>` +
      `Rechne "zusammen" minus "Mädchen": ${erklaerungSubtraktion(summe, m)}`;
  }

  // ---- Rechenvorteile bei 3 Zahlen (430+50+70, 755-36-15, ...) - ergaenzt
  // am 28.08.2026 fuer die Mathearbeit (Wiederholungsblatt "Klasse 3").
  // Plus-Variante: zwei der drei Zahlen ergeben absichtlich einen glatten
  // Zehner/Hunderter (der eigentliche "Vorteil"). Minus-Variante: beide
  // abgezogenen Zahlen zuerst addieren, dann nur einmal abziehen.
  function genRechenvorteilFrage() {
    const plus = Math.random() < 0.5;
    if (plus) {
      const teil = rnd(1, 9) * 10;
      const partner = 100 - teil;
      const dritte = rnd(20, 500);
      const zahlen = shuffle([teil, partner, dritte]);
      return { typ: 'numeric', frage: `${zahlen[0]} + ${zahlen[1]} + ${zahlen[2]} = ?`, antwort: teil + partner + dritte, hilfe: hilfeRechenvorteil() };
    }
    const start = rnd(500, 990);
    const b = rnd(10, 90), c = rnd(10, Math.max(10, Math.min(90, start - b - 10)));
    return { typ: 'numeric', frage: `${start} − ${b} − ${c} = ?`, antwort: start - b - c, hilfe: hilfeRechenvorteil() };
  }

  function hilfeRechenvorteil() {
    if (Math.random() < 0.5) {
      const teil = rnd(1, 9) * 10, partner = 100 - teil, dritte = rnd(20, 500);
      return `<strong>Beispiel:</strong> ${teil} + ${partner} + ${dritte} = ?<br>Suche zwei Zahlen, die zusammen einen glatten Zehner/Hunderter ergeben: ${teil} + ${partner} = ${teil + partner}<br>Dann die dritte Zahl dazu: ${teil + partner} + ${dritte} = ${teil + partner + dritte}<br><strong>Ergebnis: ${teil + partner + dritte}</strong>`;
    }
    const start = rnd(500, 990), b = rnd(10, 90), c = rnd(10, Math.max(10, Math.min(90, start - b - 10)));
    return `<strong>Beispiel:</strong> ${start} − ${b} − ${c} = ?<br>Rechenvorteil: addiere zuerst beide Zahlen, die abgezogen werden: ${b} + ${c} = ${b + c}<br>Dann einmal abziehen: ${start} − ${b + c} = ${start - (b + c)}<br><strong>Ergebnis: ${start - (b + c)}</strong>`;
  }

  // ---- Zahlenfolge fortsetzen (110, 111, 220, 222, ...) - vereinfacht auf
  // eine gleichbleibende Schrittweite (Regel finden + fortsetzen).
  function genZahlenfolgeFrage() {
    const schritt = rnd(2, 25), start = rnd(1, 30);
    const folge = [start, start + schritt, start + 2 * schritt, start + 3 * schritt];
    return { typ: 'numeric', frage: `${folge.join(', ')}, ?<br>Wie geht die Zahlenfolge weiter?`, antwort: start + 4 * schritt, hilfe: hilfeZahlenfolge() };
  }

  function hilfeZahlenfolge() {
    const schritt = rnd(2, 20), start = rnd(1, 20);
    const folge = [start, start + schritt, start + 2 * schritt];
    return `<strong>Beispiel:</strong> ${folge.join(', ')}, ?<br>Finde die Regel: von einer Zahl zur nächsten wird immer ${schritt} dazugezählt.<br>Wende die Regel nochmal an: ${folge[2]} + ${schritt} = ${folge[2] + schritt}<br><strong>Nächste Zahl: ${folge[2] + schritt}</strong>`;
  }

  // ---- Vergleiche mit </=/> bei Additions-/Subtraktionsaufgaben (366+34 ? 400,
  // 170+90 ? 60+210, ...) - wie genVergleichRechnungFrage, aber fuer +/− statt ×.
  // Alle drei Zahlen (links, rechts als Zahl ODER als zweite Rechnung) per
  // Wiederholung auf < 1000 begrenzt - fand das automatische Schwierigkeits-
  // Audit (tests/pruefe_matheaufgaben_schwierigkeit.js, 01.09.2026) direkt
  // nach den vier Live-Vorfaellen desselben Abends: "639 − 362 ___ 337" sieht
  // harmlos aus, aber ${a}+${b} allein konnte schon bis 1100 gehen.
  function genVergleichAddSubFrage() {
    let plus, a, b, links;
    do {
      plus = Math.random() < 0.5;
      a = rnd(100, 700);
      b = plus ? rnd(10, 400) : rnd(10, a - 10);
      links = plus ? a + b : a - b;
    } while (links >= 1000);
    const zahlRechts = Math.random() < 0.5;
    let rechts, rechtsText;
    if (zahlRechts) {
      do {
        rechts = links + (Math.random() < 0.3 ? 0 : (rnd(1, 8) * 10 * (Math.random() < 0.5 ? 1 : -1)));
      } while (rechts < 0 || rechts >= 1000);
      rechtsText = `${rechts}`;
    } else {
      let plus2, c, d;
      do {
        plus2 = Math.random() < 0.5;
        c = rnd(100, 700);
        d = plus2 ? rnd(10, 400) : rnd(10, c - 10);
        rechts = plus2 ? c + d : c - d;
      } while (rechts >= 1000);
      rechtsText = `${c} ${plus2 ? '+' : '−'} ${d}`;
    }
    const zeichen = links < rechts ? '<' : links > rechts ? '>' : '=';
    return {
      typ: 'mc',
      frage: `${a} ${plus ? '+' : '−'} ${b} ___ ${rechtsText}`,
      optionen: ['<', '=', '>'],
      richtigIndex: ['<', '=', '>'].indexOf(zeichen),
      hilfe: hilfeVergleichAddSub()
    };
  }

  function hilfeVergleichAddSub() {
    let a, b, links, rechts;
    do {
      a = rnd(100, 700); b = rnd(10, 400);
      links = a + b;
      rechts = links + rnd(1, 5) * 10;
    } while (rechts >= 1000);
    const zeichen = links < rechts ? '<' : links > rechts ? '>' : '=';
    return `<strong>Beispiel:</strong> ${a} + ${b} ___ ${rechts}<br>Rechne die linke Seite aus: ${a} + ${b} = ${links}<br>Vergleiche mit der Zahl rechts: ${links} ${zeichen} ${rechts}<br><strong>Richtiges Zeichen: ${zeichen}</strong>`;
  }

  // ---- Malfolgen üben: Karteikarten-Prinzip. Falsch beantwortete Aufgaben
  // kommen (dank App.startQuizSession-Option wiederholeFalsche) noch in
  // derselben Sitzung wieder dran; ueber Storage.getMalfolgenStats() merkt
  // sich die App zusaetzlich ueber Tage hinweg, welche Fakten oft falsch waren,
  // und legt genau die in kuenftigen Sitzungen haeufiger vor. ----
  function malfolgenAlleFakten() {
    const reihen = Storage.getMalfolgenReihen().filter(r => r <= MALFOLGEN_MAX_REIHE);
    const fakten = [];
    for (const a of reihen) {
      for (let b = 1; b <= 10; b++) fakten.push(`${a}x${b}`);
    }
    return fakten;
  }

  // Je oefter etwas falsch war (und je laenger keine Erfolgsserie danach lief),
  // desto hoeher das Gewicht - so kommen schwache Fakten/Bereiche haeufiger dran.
  // Genutzt sowohl fuer einzelne Malfolgen-Fakten als auch fuer die Tagesaufgabe-
  // Bereiche (siehe waehleKategorieGewichtet).
  function gewichtFuerStat(stat) {
    if (!stat) return 3;
    const serieBonus = Math.min(stat.serie || 0, 4);
    return Math.max(1, 3 + (stat.falsch || 0) * 2 - serieBonus);
  }

  // Baut ein frisch gemischtes "Kartendeck" aus ALLEN aktuell ausgewaehlten
  // Fakten (siehe Storage.getMalfolgenReihen) - schwache Fakten (hohes
  // gewichtFuerStat) kommen mehrfach rein, jeder Fakt aber MINDESTENS einmal.
  // Das Deck wird in Storage.malfolgenDeck persistiert und von
  // ziehMalfolgenFakten() Session fuer Session von VORNE abgebaut (nicht bei
  // jeder Session neu gewuerfelt) - dadurch ist garantiert, dass jeder Fakt
  // im Deck einmal drankommt, bevor irgendeiner ein zweites Mal drankommt.
  // gewichtFuerStat liefert bei "neutral" (keine Fehler) 3, ein Fakt braucht
  // also im Schnitt 3 Gewichtspunkte pro Deck-Kopie - eine 1x1-Fehlerserie
  // (gewicht 9) landet dadurch ca. 3x im Deck statt nur 1x.
  // Wie shuffle(), verhindert zusaetzlich, dass ein und derselbe Fakt (bei
  // schwachen Fakten stecken mehrere Kopien im Deck) direkt hintereinander
  // zweimal vorkommt - reines Fisher-Yates-Mischen laesst das gelegentlich zu,
  // was sich nicht "zufaellig" anfuehlt (13.08.2026 Uli-Wunsch: "Malfolgen
  // sollten in Zufallswiedergabe angezeigt werden", aehnlich Musik-Shuffle).
  // Klassisches "Reorganize String"-Verfahren: verteilt bei jedem Schritt
  // eine zufaellig gewaehlte Gruppe unter den jeweils HAEUFIGSTEN noch
  // uebrigen Werten (die nicht der zuletzt gesetzte Wert ist) - das
  // garantiert (wenn ueberhaupt moeglich) keine zwei gleichen Werte direkt
  // nebeneinander, anders als "mischen + hinterher reparieren", das bei
  // dichteren Wiederholungen nicht zuverlaessig konvergiert.
  function mischeOhneNachbarWiederholung(arr) {
    const gruppen = new Map();
    for (const x of arr) gruppen.set(x, (gruppen.get(x) || 0) + 1);
    let eintraege = shuffle([...gruppen.entries()]);

    const ergebnis = [];
    let vorheriger = null;
    while (ergebnis.length < arr.length) {
      eintraege.sort((a, b) => b[1] - a[1]);
      const maxCount = eintraege[0][1];
      const kandidaten = eintraege.filter(([wert, anzahl]) => anzahl === maxCount && wert !== vorheriger);
      const pool = kandidaten.length > 0 ? kandidaten : eintraege.filter(([wert]) => wert !== vorheriger);
      const gewaehlt = pool.length > 0 ? pool[rnd(0, pool.length - 1)] : eintraege[0];
      const wert = gewaehlt[0];
      ergebnis.push(wert);
      vorheriger = wert;
      const eintrag = eintraege.find(e => e[0] === wert);
      eintrag[1]--;
      eintraege = eintraege.filter(e => e[1] > 0);
    }
    return ergebnis;
  }

  // Wie oft eine Aufgabe in den Malfolgen-Deck kommt (19.11.2026, Uli: „jetzt kann er die Aufgaben, die Stapel sind aber immer noch so lang“):
  // Das Gewicht zählt ALLE jemals falschen Antworten (3 + 2×falsch, Serie nur bis −4) – eine Aufgabe, die einmal 5× falsch war,
  // steckte darum für immer 3× im Stapel, auch nachdem sie längst saß (6×8: 12× falsch, danach 31× in Folge richtig, trotzdem 5×).
  // Jetzt: sitzt sie (2× in Folge richtig), kommt sie 1× dran; nach 1× richtig höchstens 2×; nur wackelige Aufgaben werden vervielfacht.
  function malfolgenKopien(stat) {
    const serie = (stat && stat.serie) || 0;
    if (serie >= 2) return 1;
    const roh = Math.min(5, Math.max(1, Math.round(gewichtFuerStat(stat) / 3)));
    return serie === 1 ? Math.min(2, roh) : roh;
  }

  function baueMalfolgenDeck() {
    const stats = Storage.getMalfolgenStats();
    const deck = [];
    for (const fakt of malfolgenAlleFakten()) {
      // Obergrenze 5 Kopien: gewichtFuerStat waechst mit der Fehlerzahl
      // unbegrenzt (kein Deckel), ein staendig falsch beantworteter Fakt
      // koennte sonst so viele Kopien bekommen, dass sich Nachbar-
      // Wiederholungen bei wenigen ausgewaehlten Reihen gar nicht mehr
      // vermeiden lassen (Schubfachprinzip: bei 5 Kopien unter mind. 9
      // Karten kein Problem, bei mehr Kopien in kleinen Decks schon).
      const kopien = malfolgenKopien(stats[fakt]);
      for (let i = 0; i < kopien; i++) deck.push(fakt);
    }
    return mischeOhneNachbarWiederholung(deck);
  }

  // Zieht `anzahl` Fakten vom Deck-Rest (siehe baueMalfolgenDeck) - wird das
  // Deck dabei leer, wird sofort ein frisches gemischt und weitergezogen
  // (garantiert IMMER exakt `anzahl` Fakten, auch bei wenigen ausgewaehlten
  // Reihen). Der Rest wird zurueck in Storage gespeichert, damit die naechste
  // Session (auch nach App-Neustart) an derselben Stelle im Deck weitermacht.
  function ziehMalfolgenFakten(anzahl) {
    let deck = Storage.getMalfolgenDeck();
    // Rest-Deck an den heutigen Stand anpassen (19.11.2026): inzwischen gelernte Aufgaben verlieren ihre Extra-Kopien sofort,
    // nicht erst, wenn das (bis zu 150 Karten lange) Deck aufgebraucht ist.
    const stats = Storage.getMalfolgenStats(), schonDrin = {};
    deck = deck.filter(f => (schonDrin[f] = (schonDrin[f] || 0) + 1) <= malfolgenKopien(stats[f]));
    const gezogen = [];
    let versuche = 0;
    while (gezogen.length < anzahl && versuche++ < 2000) {
      if (deck.length === 0) deck = baueMalfolgenDeck();
      const f = deck.shift();
      if (gezogen.indexOf(f) >= 0) continue;   // jede Aufgabe hoechstens einmal je Sitzung (schwache Kopien im Deck bleiben fuers naechste Mal)
      gezogen.push(f);
    }
    Storage.setMalfolgenDeck(deck);
    return gezogen;
  }

  // ---- Malfolgen als Karteikarten: Vorderseite zeigt die Aufgabe, Antippen
  // dreht die Karte um und zeigt das Ergebnis - Max sagt danach SELBST, ob er
  // es richtig gewusst hat (zwei Buttons), statt eine Zahl einzutippen. Kein
  // Wiederholen-innerhalb-der-Session mehr (das gehoerte zum alten Zahlen-
  // Eingabe-Quiz) - ueber Tage hinweg lenkt Storage.meldeMalfolgenErgebnis die
  // Deck-Gewichtung trotzdem weiter Richtung schwacher Fakten.
  let mfSession = null;
  let mfUmgedreht = false;
  // Countdown auf der Vorderseite (Uli-Wunsch 12.09.2026): nach
  // MALFOLGEN_COUNTDOWN_SEKUNDEN dreht sich die Karte VON SELBST um, Max muss
  // dann ehrlich "Nicht gewusst" anklicken, falls er in der Zeit nicht drauf
  // gekommen ist - keine automatische Falsch-Wertung, keine Farbe/Warnung am
  // Countdown selbst (bewusst neutral, siehe [[feedback_...]]-Prinzip "Rückmeldung
  // ohne Bestrafung" aus dem vorherigen Gespraech). Manuelles Umdrehen vor
  // Ablauf bleibt weiterhin jederzeit moeglich und stoppt den Countdown.
  const MALFOLGEN_COUNTDOWN_SEKUNDEN = 10;
  let mfCountdownTimer = null;

  function stoppeMalfolgenCountdown() {
    if (mfCountdownTimer) {
      clearInterval(mfCountdownTimer);
      mfCountdownTimer = null;
    }
  }

  function starteMalfolgenCountdown() {
    stoppeMalfolgenCountdown();
    let verbleibend = MALFOLGEN_COUNTDOWN_SEKUNDEN;
    mfCountdownTimer = setInterval(() => {
      const el = document.getElementById('karteikarte-countdown');
      if (!el) { stoppeMalfolgenCountdown(); return; } // Karte nicht mehr sichtbar (z.B. "Zurück" geklickt)
      verbleibend--;
      if (verbleibend <= 0) {
        stoppeMalfolgenCountdown();
        karteUmdrehen();
      } else {
        el.textContent = verbleibend;
      }
    }, 1000);
  }

  // Wie AKTIVITAET_GEMISCHT oben: ermoeglicht das Fortsetzen einer
  // unterbrochenen Karteikarten-Runde am selben Tag statt sie zu verwerfen.
  const AKTIVITAET_MALFOLGEN = 'malfolgen';
  const MALFOLGEN_TAGESZIEL = 40; // Tagesziel im Ferientraining (siehe ferientraining.js), 11.10.2026 von 20 auf 40 erhoeht
  // Nie mehr Karten als es verschiedene Aufgaben gibt (23.10.2026, Uli: "anfaenglich werden dieselben Aufgaben doppelt und dreifach
  // abgefragt"): mit nur 1-2 Reihen (10-20 Aufgaben) wuerden 40 Karten sonst jede Aufgabe mehrfach zeigen.
  function anzahlMalfolgen() { return Math.max(1, Math.min(MALFOLGEN_TAGESZIEL, malfolgenAlleFakten().length)); }

  // ---- Reihen automatisch aufbauen (Ferientraining, Uli 11.10.2026): Max startet mit
  // den Reihen 5, 6, 7, 8. Kann er "die meisten" Aufgaben der gewaehlten Reihen
  // (>= 80 %, beim letzten Mal richtig), kommt die naechste Reihe dazu - hoechstens
  // EINE pro Tag: erst die naechsthoehere (9, 10), danach die fehlenden kleinen
  // (1, 2, 3, 4). Maximal bis zur 10er-Reihe. ----
  const MALFOLGEN_START_REIHEN = [5, 6, 7, 8];
  const MALFOLGEN_WEITER_ANTEIL = 0.8;
  const MALFOLGEN_MAX_REIHE = 10; // Max lernt nur das kleine Einmaleins (1-10)

  function malfolgenZaehlung() {
    const stats = Storage.getMalfolgenStats();
    const fakten = malfolgenAlleFakten();
    return { kann: fakten.filter(f => stats[f] && (stats[f].serie || 0) >= 1).length, gesamt: fakten.length };
  }

  function erweitereMalfolgenReihen() {
    const heute = Storage.getHeutigesDatum();
    const aufbau = Storage.getMalfolgenAufbau();
    if (!aufbau) {
      // Erstmaliger Start des Aufbaus: mit 5-8 beginnen, heute noch keine Erweiterung
      Storage.setMalfolgenReihen(MALFOLGEN_START_REIHEN.slice());
      Storage.setMalfolgenAufbau({ letzte: heute });
      return;
    }
    // Reihen ueber 10 (z.B. 11/12 aus einer frueheren Auswahl) gibt es nicht mehr
    const gueltig = Storage.getMalfolgenReihen().filter(r => r >= 1 && r <= MALFOLGEN_MAX_REIHE);
    if (gueltig.length !== Storage.getMalfolgenReihen().length) Storage.setMalfolgenReihen(gueltig.length ? gueltig : MALFOLGEN_START_REIHEN.slice());
    if (aufbau.letzte === heute) return; // heute schon erweitert
    const z = malfolgenZaehlung();
    if (z.gesamt === 0 || z.kann / z.gesamt < MALFOLGEN_WEITER_ANTEIL) return;
    const reihen = Storage.getMalfolgenReihen();
    let naechste = Math.max(...reihen) + 1;
    if (naechste > MALFOLGEN_MAX_REIHE) {
      naechste = 1;
      while (reihen.includes(naechste) && naechste <= MALFOLGEN_MAX_REIHE) naechste++;
    }
    if (naechste > MALFOLGEN_MAX_REIHE) return; // alle Reihen sind dabei
    Storage.setMalfolgenReihen(reihen.concat(naechste).sort((a, b) => a - b));
    Storage.setMalfolgenAufbau({ letzte: heute });
  }

  function malfolgenText() {
    const z = malfolgenZaehlung();
    return `Reihen ${Storage.getMalfolgenReihen().join(', ')} · ${z.kann} von ${z.gesamt} Aufgaben gekonnt`;
  }

  /** Stand des Reihen-Aufbaus fuer Papas Verlaufs-Ansicht (siehe FernSync.meldeLernsetErledigt). */
  function aufbauInfo() {
    const z = malfolgenZaehlung();
    return { reihen: Storage.getMalfolgenReihen().slice().sort((a, b) => a - b), kann: z.kann, gesamt: z.gesamt };
  }

  function starteMalfolgenKarten() {
    erweitereMalfolgenReihen();
    const offen = Storage.getOffeneSession(AKTIVITAET_MALFOLGEN);
    if (offen && Array.isArray(offen.fakten) && Array.isArray(offen.istWdh) && offen.idx > 0 && offen.idx < offen.fakten.length) {
      // Kompletter Stapel samt noch offener Wiederholungen wiederhergestellt
      mfSession = {
        fakten: offen.fakten, index: offen.idx, richtig: offen.richtigCount || 0, sterne: offen.sessionSterne || 0,
        anzeigeOffset: 0, verlauf: offen.verlauf || [], istWdh: offen.istWdh
      };
    } else if (offen && offen.index > 0 && offen.index < anzahlMalfolgen()) {
      const fakten = ziehMalfolgenFakten(anzahlMalfolgen() - offen.index);
      mfSession = {
        fakten, index: 0,
        richtig: offen.richtigCount || 0,
        sterne: offen.sessionSterne || 0,
        anzeigeOffset: offen.index,
        verlauf: offen.verlauf || []
      };
      mfSession.istWdh = fakten.map(() => false);
    } else {
      const fakten = ziehMalfolgenFakten(anzahlMalfolgen());
      mfSession = { fakten, index: 0, richtig: 0, sterne: 0, anzeigeOffset: 0, verlauf: [], istWdh: fakten.map(() => false) };
    }
    App.setLastStarter(starteMalfolgenKarten);
    renderMalfolgenKarte();
  }

  function renderMalfolgenKarte() {
    mfUmgedreht = false;
    const fakt = mfSession.fakten[mfSession.index];
    const [a, b] = fakt.split('x').map(Number);
    const nr = mfSession.index + mfSession.anzeigeOffset + 1;
    const total = mfSession.fakten.length + mfSession.anzeigeOffset;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="progress-row"><span>Karte ${nr} / ${total}</span><span>MALFOLGEN</span></div>
      <div class="karteikarte" onclick="Mathe.karteUmdrehen()">
        <div class="karteikarte-inner" id="karteikarte-inner">
          <div class="karteikarte-seite karteikarte-vorne">
            <div class="karteikarte-frage">${a} × ${b}</div>
            <div class="karteikarte-countdown" id="karteikarte-countdown">${MALFOLGEN_COUNTDOWN_SEKUNDEN}</div>
            <div class="karteikarte-hinweis">Tippen zum Umdrehen</div>
          </div>
          <div class="karteikarte-seite karteikarte-hinten">
            <div class="karteikarte-ergebnis">${a * b}</div>
            <div class="karteikarte-hinweis">Tippen: zurück zur Aufgabe</div>
          </div>
        </div>
      </div>
      <div class="karteikarte-bewertung" id="karteikarte-bewertung">
        <div class="btn-bewertung btn-falsch" onclick="Mathe.bewerteMalfolgenKarte(false)">✘ Nicht gewusst</div>
        <div class="btn-bewertung btn-richtig" onclick="Mathe.bewerteMalfolgenKarte(true)">✔ Richtig gewusst</div>
      </div>
    `);
    starteMalfolgenCountdown();
  }

  // Nach dem ersten Umdrehen erscheint die Bewertung; die Karte laesst sich danach beliebig oft hin- und herdrehen
  function karteUmdrehen() {
    const inner = document.getElementById('karteikarte-inner');
    if (!inner) return;
    if (mfUmgedreht) { inner.classList.toggle('umgedreht'); return; }
    mfUmgedreht = true;
    stoppeMalfolgenCountdown();
    inner.classList.add('umgedreht');
    document.getElementById('karteikarte-bewertung').classList.add('sichtbar');
  }

  function bewerteMalfolgenKarte(korrekt) {
    if (!mfUmgedreht) return; // erst umdrehen, dann bewerten
    const fakt = mfSession.fakten[mfSession.index];
    Storage.meldeMalfolgenErgebnis(fakt, korrekt);
    if (!mfSession.istWdh[mfSession.index]) Ferientraining.melde('mathe_malfolgen', korrekt);
    // Nicht gewusst: dieselbe Karte kommt ein paar Karten spaeter noch einmal dazu
    if (!korrekt && !mfSession.istWdh[mfSession.index]) {   // nur die erste Karte wird wiederholt, nicht auch noch die Wiederholung (sonst 3x und mehr)
      const pos = Math.min(mfSession.fakten.length, mfSession.index + 4);
      mfSession.fakten.splice(pos, 0, fakt);
      mfSession.istWdh.splice(pos, 0, true);
    }
    const gained = Storage.addAntwort('mathe', korrekt, 1);
    if (korrekt) { mfSession.richtig++; mfSession.sterne += gained; }
    // Fuer die Aufgaben-Verlaufsliste in Papas Auswertung, siehe App.js
    // abschlussFrage fuers Vorbild bei den anderen Faechern.
    mfSession.verlauf.push({ frage: fakt.replace('x', ' × '), ergebnis: korrekt ? 'richtig' : 'falsch' });
    App.updateTopbar();
    mfSession.index++;
    const fertig = mfSession.index >= mfSession.fakten.length;
    if (fertig) {
      Storage.loescheOffeneSession(AKTIVITAET_MALFOLGEN);
      renderMalfolgenErgebnis();
    } else {
      Storage.setOffeneSession(AKTIVITAET_MALFOLGEN, {
        fakten: mfSession.fakten, istWdh: mfSession.istWdh, idx: mfSession.index,
        index: mfSession.index + mfSession.anzeigeOffset,
        richtigCount: mfSession.richtig,
        sessionSterne: mfSession.sterne,
        verlauf: mfSession.verlauf
      });
      renderMalfolgenKarte();
    }
  }

  function renderMalfolgenErgebnis() {
    Ferientraining.abschluss('mathe_malfolgen');
    const total = mfSession.fakten.length + mfSession.anzeigeOffset;
    const quote = Math.round((mfSession.richtig / total) * 100);
    let emoji = '🙂';
    if (quote >= 90) emoji = '🏆';
    else if (quote >= 70) emoji = '🎉';
    else if (quote >= 40) emoji = '👍';

    App.render(`
      <div class="result-card">
        <div class="result-emoji">${emoji}</div>
        <div class="result-title">${mfSession.richtig} von ${total} gewusst!</div>
        <div class="result-sterne">Du hast ${mfSession.sterne} ⭐ verdient</div>
        ${Ferientraining.rueckkehrButtonHtml()}
        <div class="btn-primary" onclick="App.restartLast()">Nochmal üben</div>
        <div class="btn-primary" style="background:var(--accent-soft);color:var(--accent-dark);" onclick="Mathe.renderMalfolgenUebersicht()">Fortschritt ansehen</div>
        <div class="btn-primary" style="background:var(--muted);color:var(--ink);" onclick="App.gotoHome()">Zum Hauptmenü</div>
      </div>
    `);
    FernSync.meldeLernsetErledigt('Malfolgen üben', `${mfSession.richtig} von ${total} gewusst`, mfSession.sterne, 'malfolgen', mfSession.verlauf);
  }

  // ---- Fortschritts-Uebersicht: zeigt pro ausgewaehlter Reihe UND pro
  // einzelner Aufgabe (Fakt), wie weit Max ist - basierend auf denselben
  // Daten wie das Karteikarten-Deck (Storage.getMalfolgenStats fuer den
  // Sitzt-Status je Fakt, Storage.getMalfolgenDeck fuer "kommt in dieser
  // Runde noch dran"). Rein informativ, keine eigene Logik/Punkte.
  function malfolgenFaktStatus(stat) {
    if (!stat) return 'neu';
    return (stat.serie || 0) >= 2 ? 'sicher' : 'uebung';
  }

  function renderMalfolgenUebersicht() {
    const reihen = Storage.getMalfolgenReihen();
    const stats = Storage.getMalfolgenStats();
    const restDeck = new Set(Storage.getMalfolgenDeck());

    let gesamtSicher = 0;
    const reihenHtml = reihen.map(a => {
      let sicher = 0;
      const chipsHtml = Array.from({ length: 10 }, (_, i) => i + 1).map(b => {
        const fakt = `${a}x${b}`;
        const status = malfolgenFaktStatus(stats[fakt]);
        if (status === 'sicher') sicher++;
        const offenKlasse = restDeck.has(fakt) ? ' uebersicht-chip-offen' : '';
        return `<div class="uebersicht-chip uebersicht-chip-${status}${offenKlasse}" title="${a} × ${b} = ${a * b}">${b}</div>`;
      }).join('');
      gesamtSicher += sicher;
      return `
        <div class="uebersicht-reihe">
          <div class="uebersicht-reihe-kopf"><span>${a}er-Reihe</span><span>${sicher === 10 ? '✅ alle sicher!' : sicher + ' von 10 sicher'}</span></div>
          <div class="uebersicht-chips">${chipsHtml}</div>
        </div>
      `;
    }).join('');

    const gesamtAnzahl = reihen.length * 10;
    const alleSicher = gesamtAnzahl > 0 && gesamtSicher === gesamtAnzahl;

    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Dein Fortschritt bei den Malfolgen</div>
      ${alleSicher ? `<div class="uebersicht-banner-fertig">🎉 Du kannst alle ausgewählten Reihen sicher!</div>` : ''}
      <div class="lese-text">Insgesamt <strong>${gesamtSicher} von ${gesamtAnzahl}</strong> Aufgaben sitzen sicher. In der aktuellen Karten-Runde kommen noch <strong>${restDeck.size}</strong> Aufgaben dran, bevor sich alles wiederholt.</div>
      <div class="uebersicht-legende">
        <span><span class="uebersicht-punkt uebersicht-punkt-sicher"></span> sitzt sicher</span>
        <span><span class="uebersicht-punkt uebersicht-punkt-uebung"></span> wird noch geübt</span>
        <span><span class="uebersicht-punkt uebersicht-punkt-neu"></span> noch nie dran gewesen</span>
        <span><span class="uebersicht-punkt uebersicht-punkt-offen"></span> kommt in dieser Runde noch dran</span>
      </div>
      <div class="uebersicht-liste">${reihenHtml}</div>
    `);
  }

  // ============================================================
  // Punkt vor Strich & Klammern (24.09.2026) - Mathearbeit-Vorbereitung.
  // Grundlage: Uli schickte Buch-/Heftseiten (SB S.8-9, UeH S.5, FO S.4 + ein
  // Arbeitsblatt "Achte auf die Rechenregeln und schreibe den vollstaendigen
  // Rechenweg auf!" + Max' Heft). Das Niveau dort: Zehner-/Hunderterzahlen,
  // Ergebnisse < 1000 (z.B. 424 + 6 · 3, 340 − 72 : 8, (290 − 20) : 9,
  // 6 · (120 − 60), 7 · (83 − 76) + 4 · 3), dazu "Setze die Klammern an die
  // richtige Stelle", "Setze das richtige Zeichen" mit Klammer-Termen,
  // Woerter-Aufgaben ("Multipliziere die Summe aus 46 und 14 mit 7") und
  // Sachaufgaben mit Klammern.
  //
  // (27.09.2026 kurz entfernt, 29.09.2026 auf Uli-Wunsch wieder eingefuegt -
  // "mit dem Schwierigkeitsgrad der bekannten": die Zahlenraeume unten waren
  // unveraendert, entsprechen also weiterhin dem oben beschriebenen Niveau
  // dieser Sektion, siehe KLAMMER_SACHAUFGABEN weiter unten.)
  //
  // Alle Aufgaben hier entstehen als TEXT-Ausdruck (z.B. "(43 + 7) · 3") und
  // werden mit dem kleinen Auswerter unten (werteAus) gerechnet - so stimmt die
  // Loesung garantiert nach den echten Regeln, und jede Zwischenrechnung wird
  // dabei streng geprueft: nur ganze Zahlen (Division muss aufgehen), nie
  // negativ, nie >= 1000 (siehe tests/pruefe_matheaufgaben_schwierigkeit.js).
  // Die Hilfe zeigt den Rechenweg genau so, wie ihn die Schule aufschreiben
  // laesst (Klammer zuerst -> Punkt vor Strich -> Strich).
  // ============================================================
  const SICHERE_TEILER = [2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90];

  function tokenisiere(text) {
    return text.match(/\d+|[+−·:()]/g).map(t => (/\d/.test(t) ? Number(t) : t));
  }

  function ausdruckText(tokens) {
    let s = '';
    tokens.forEach((t, i) => {
      if (i > 0 && t !== ')' && tokens[i - 1] !== '(') s += ' ';
      s += t;
    });
    return s;
  }

  // Rechnet nach den echten Regeln (Klammer, Punkt vor Strich). Liefert null,
  // sobald irgendein Zwischenwert nicht ganzzahlig, negativ oder >= 1000 ist.
  function werteAus(tokens) {
    let pos = 0, ok = true;
    const pruefe = w => { if (!Number.isInteger(w) || w < 0 || w >= 1000) ok = false; return w; };
    function ausdruck() {
      let w = term();
      while (ok && (tokens[pos] === '+' || tokens[pos] === '−')) {
        const op = tokens[pos++];
        const r = term();
        w = pruefe(op === '+' ? w + r : w - r);
      }
      return w;
    }
    function term() {
      let w = faktor();
      while (ok && (tokens[pos] === '·' || tokens[pos] === ':')) {
        const op = tokens[pos++];
        const r = faktor();
        if (op === '·') w = pruefe(w * r);
        else if (r === 0 || w % r !== 0) ok = false;
        else w = pruefe(w / r);
      }
      return w;
    }
    function faktor() {
      if (tokens[pos] === '(') {
        pos++;
        const w = ausdruck();
        pos++;
        return w;
      }
      return pruefe(tokens[pos++]);
    }
    const w = ausdruck();
    return ok && pos === tokens.length ? w : null;
  }

  // Typischer Fehler 1: "einfach von links nach rechts" (Punkt vor Strich und
  // Klammern ignoriert).
  function werteLinksNachRechts(tokens) {
    const t = tokens.filter(x => x !== '(' && x !== ')');
    let w = t[0];
    for (let i = 1; i < t.length; i += 2) {
      const op = t[i], r = t[i + 1];
      if (op === '+') w += r;
      else if (op === '−') w -= r;
      else if (op === '·') w *= r;
      else if (r === 0 || w % r !== 0) return null;
      else w /= r;
      if (w < 0 || w >= 1000) return null;
    }
    return w;
  }

  // Typischer Fehler 2: Klammern uebersehen (aber Punkt vor Strich beachtet).
  function werteOhneKlammern(tokens) {
    return werteAus(tokens.filter(x => x !== '(' && x !== ')'));
  }

  function hatPunktUndStrich(tokens) {
    return tokens.some(t => t === '·' || t === ':') && tokens.some(t => t === '+' || t === '−');
  }

  // ---- Rechenweg wie in der Schule: Klammer zuerst -> Punkt vor Strich -> Strich ----
  function reduziereKlammern(tokens) {
    const neu = [];
    let i = 0;
    while (i < tokens.length) {
      if (tokens[i] === '(') {
        let j = i + 1;
        while (j < tokens.length && tokens[j] !== ')' && tokens[j] !== '(') j++;
        if (tokens[j] === ')') {
          neu.push(werteAus(tokens.slice(i + 1, j)));
          i = j + 1;
          continue;
        }
      }
      neu.push(tokens[i]);
      i++;
    }
    return neu;
  }

  function reduzierePunkt(tokens) {
    const neu = [];
    let i = 0;
    while (i < tokens.length) {
      if (typeof tokens[i] === 'number' && (tokens[i + 1] === '·' || tokens[i + 1] === ':')) {
        let w = tokens[i], j = i + 1;
        while (tokens[j] === '·' || tokens[j] === ':') {
          w = tokens[j] === '·' ? w * tokens[j + 1] : w / tokens[j + 1];
          j += 2;
        }
        neu.push(w);
        i = j;
      } else {
        neu.push(tokens[i]);
        i++;
      }
    }
    return neu;
  }

  function reduziereStrichEinmal(tokens) {
    const i = tokens.findIndex(t => t === '+' || t === '−');
    const w = tokens[i] === '+' ? tokens[i - 1] + tokens[i + 1] : tokens[i - 1] - tokens[i + 1];
    return [...tokens.slice(0, i - 1), w, ...tokens.slice(i + 2)];
  }

  function rechenwegSchritte(text) {
    let t = tokenisiere(text);
    const schritte = [];
    while (t.includes('(')) {
      t = reduziereKlammern(t);
      schritte.push({ text: ausdruckText(t), label: 'Klammer zuerst' });
    }
    if (t.length > 1 && t.some(x => x === '·' || x === ':')) {
      t = reduzierePunkt(t);
      schritte.push({ text: ausdruckText(t), label: 'Punkt vor Strich' });
    }
    while (t.length > 1) {
      t = reduziereStrichEinmal(t);
      schritte.push({ text: ausdruckText(t), label: 'Strich' });
    }
    return { schritte, wert: t[0] };
  }

  // Ein Rechenweg in einer Zeile: "3 · 4 + 7 · 5 = 12 + 35 = 47"
  function rechenwegKette(text) {
    const { schritte } = rechenwegSchritte(text);
    return [text, ...schritte.map(s => s.text)].join(' = ');
  }

  function hilfeRechenweg(text) {
    const { schritte } = rechenwegSchritte(text);
    const zeilen = schritte.map((s, i) => {
      const zeile = `= ${s.text} <em>(${s.label})</em>`;
      return i === schritte.length - 1 ? `<strong>${zeile}</strong>` : zeile;
    });
    return `<strong>Beispiel:</strong> ${text}<br>Erst Klammern, dann Punkt vor Strich, zuletzt Strich (von links nach rechts):<br>${zeilen.join('<br>')}`;
  }

  // ---- Zahlen-Bausteine ----
  function grosseZahl() { return Math.random() < 0.5 ? rnd(11, 99) : rnd(100, 900); }
  function kleineZahl() { return rnd(2, 99); }

  // [Faktor, Faktor]: meist kleines Einmaleins, oft Zehnerzahl dabei (3 · 60)
  function malAufgabe() {
    return rnd(1, 10) <= 6 ? [rnd(2, 9), rnd(2, 9)] : [rnd(2, 9), rnd(2, 9) * 10];
  }

  // [Dividend, Teiler, Quotient] - Teiler immer aus dem sicheren Satz
  // (Einmaleins/Zehnerzahl), Ergebnis ggf. per "Null wegstreichen" (420 : 7 = 60).
  function quotientAufgabe() {
    const art = rnd(1, 10);
    let c, q;
    if (art <= 5) { c = rnd(2, 9); q = rnd(2, 9); }
    else if (art <= 7) { c = rnd(2, 9); q = rnd(2, 9) * 10; }
    else if (art <= 9) { c = rnd(2, 9) * 10; q = rnd(2, 9); }
    else { c = rnd(2, 9); q = rnd(10, 24); }
    return [c * q, c, q];
  }

  function summeZahlen() {
    const r = rnd(1, 3);
    if (r === 1) return [rnd(2, 9) * 10, rnd(1, 9) * 10];
    if (r === 2) return [rnd(11, 60), rnd(2, 20)];
    return [rnd(2, 30), rnd(2, 30)];
  }

  function differenzZahlen() {
    const r = rnd(1, 3);
    if (r === 1) { const b = rnd(2, 9) * 10; return [b + rnd(1, 9) * 10, b]; }
    if (r === 2) { const b = rnd(2, 60); return [b + rnd(2, 40), b]; }
    const b = rnd(2, 20); return [b + rnd(2, 9), b];
  }

  // ---- Punkt vor Strich ----
  const PVS_MAKER = [
    () => { const [b, c] = malAufgabe(); return `${grosseZahl()} + ${b} · ${c}`; },                       // 424 + 6 · 3
    () => { const [b, c] = malAufgabe(); return `${b * c + rnd(5, 400)} − ${b} · ${c}`; },                // 153 − 5 · 8
    () => { const [a, b] = malAufgabe(); return `${a} · ${b} + ${kleineZahl()}`; },                       // 5 · 70 + 63
    () => { const [a, b] = malAufgabe(); return `${a} · ${b} − ${rnd(1, Math.min(99, a * b - 1))}`; },    // 3 · 60 − 42
    () => { const [n, c] = quotientAufgabe(); return `${grosseZahl()} + ${n} : ${c}`; },                  // 421 + 360 : 40
    () => { const [n, c, q] = quotientAufgabe(); return `${q + rnd(5, 400)} − ${n} : ${c}`; },            // 340 − 72 : 8
    () => { const [n, c] = quotientAufgabe(); return `${n} : ${c} + ${kleineZahl()}`; },                  // 98 : 7 + 86
    () => { const [n, c, q] = quotientAufgabe(); return `${n} : ${c} − ${rnd(1, Math.max(1, q - 1))}`; }, // 88 : 4 − 17
    () => {                                                                                                // 3 · 4 + 7 · 5 / 5 · 8 − 6 · 3
      let [a, b] = [rnd(2, 9), rnd(2, 9)], [c, d] = [rnd(2, 9), rnd(2, 9)];
      if (Math.random() < 0.5) return `${a} · ${b} + ${c} · ${d}`;
      if (a * b < c * d) [a, b, c, d] = [c, d, a, b];
      return `${a} · ${b} − ${c} · ${d}`;
    },
    () => {                                                                                                // 48 : 8 + 81 : 9 / 140 : 14 − 64 : 8
      let [n1, c1, q1] = quotientAufgabe(), [n2, c2, q2] = quotientAufgabe();
      if (Math.random() < 0.5) return `${n1} : ${c1} + ${n2} : ${c2}`;
      if (q1 < q2) [n1, c1, n2, c2] = [n2, c2, n1, c1];
      return `${n1} : ${c1} − ${n2} : ${c2}`;
    },
    () => {                                                                                                // gleichrangig: von links nach rechts
      const a = grosseZahl();
      return Math.random() < 0.5 ? `${a} − ${rnd(2, 60)} + ${kleineZahl()}` : `${a} + ${rnd(2, 60)} − ${rnd(2, 60)}`;
    },
    () => {                                                                                                // 8 − 5 + 9 · 4
      const [c, d] = malAufgabe();
      return Math.random() < 0.5 ? `${rnd(20, 90)} − ${rnd(2, 19)} + ${c} · ${d}` : `${rnd(20, 90)} + ${c} · ${d} − ${rnd(2, 19)}`;
    }
  ];

  // ---- Klammern ----
  const KL_MAKER = [
    () => { const [a, b] = summeZahlen(); return `(${a} + ${b}) · ${rnd(2, 9)}`; },                        // (43 + 7) · 3
    () => { const [a, b] = summeZahlen(); return `${rnd(2, 9)} · (${a} + ${b})`; },                        // 4 · (19 + 6)
    () => { const [a, b] = differenzZahlen(); return `(${a} − ${b}) · ${rnd(2, 9)}`; },                    // (66 − 26) · 5
    () => { const [a, b] = differenzZahlen(); return `${rnd(2, 9)} · (${a} − ${b})`; },                    // 6 · (120 − 60)
    () => {                                                                                                 // (320 + 40) : 60
      const [gesamt, c] = quotientAufgabe();
      const a = rnd(1, gesamt - 1);
      return `(${a} + ${gesamt - a}) : ${c}`;
    },
    () => {                                                                                                 // (56 − 12) : 4
      const [gesamt, c] = quotientAufgabe(), b = rnd(2, 100);
      return `(${gesamt + b} − ${b}) : ${c}`;
    },
    () => {                                                                                                 // 72 : (36 − 28)
      const d = rnd(2, 9), q = rnd(2, 12), b = rnd(10, 90);
      return `${d * q} : (${b + d} − ${b})`;
    },
    () => {                                                                                                 // 600 : (13 + 7)
      const d = SICHERE_TEILER[rnd(0, SICHERE_TEILER.length - 1)], q = rnd(2, 9);
      const a = rnd(1, d - 1);
      return `${d * q} : (${a} + ${d - a})`;
    },
    () => { const [b, c] = summeZahlen(); return `${b + c + rnd(5, 300)} − (${b} + ${c})`; },              // 200 − (30 + 20)
    () => { const [b, c] = differenzZahlen(); return `${b + rnd(5, 300)} − (${b} − ${c})`; }               // 300 − (60 − 20)
  ];

  // ---- Alles gemischt (wie Arbeitsblatt f/g: (19 + 6) : 5 + 8 · 4) ----
  const RG_MAKER = [
    () => {                                                                                                 // (19 + 6) : 5 + 8 · 4
      const c = rnd(2, 9), q = rnd(2, 9), gesamt = c * q, a = rnd(1, gesamt - 1);
      const [d, e] = malAufgabe();
      return `(${a} + ${gesamt - a}) : ${c} + ${d} · ${e}`;
    },
    () => {                                                                                                 // 7 · (83 − 76) + 4 · 3
      const c = rnd(2, 9), b = rnd(10, 80), a = b + rnd(2, 9);
      const [d, e] = [rnd(2, 9), rnd(2, 9)];
      return `${c} · (${a} − ${b}) + ${d} · ${e}`;
    },
    () => {                                                                                                 // 60 + (45 − 30) · 4
      const b = rnd(20, 90), c = b - rnd(2, 20);
      return `${rnd(10, 200)} + (${b} − ${c}) · ${rnd(2, 9)}`;
    },
    () => { const [a, b] = summeZahlen(); return `(${a} + ${b}) · ${rnd(2, 9)} − ${rnd(2, 50)}`; },
    () => {
      const [n, c] = quotientAufgabe(), [a, b] = summeZahlen();
      return `${n} : ${c} + (${a} + ${b}) · ${rnd(2, 5)}`;
    }
  ];

  // Baut per Wiederholung einen gueltigen Ausdruck. art:
  //  'pvs'      - bei gemischten Raengen muss "links nach rechts" ein ANDERES
  //               (falsches) Ergebnis liefern, sonst waere die Regel egal
  //  'klammern' - ohne die Klammern muss ein anderes Ergebnis herauskommen
  function baueAusdruck(makers, art, nichtDieser) {
    for (let versuch = 0; versuch < 800; versuch++) {
      const text = makers[rnd(0, makers.length - 1)]();
      if (text === nichtDieser) continue;
      const tokens = tokenisiere(text);
      const wert = werteAus(tokens);
      if (wert === null) continue;
      if (art === 'pvs' && hatPunktUndStrich(tokens) && werteLinksNachRechts(tokens) === wert) continue;
      if (art === 'klammern' && werteOhneKlammern(tokens) === wert) continue;
      return { text, tokens, wert };
    }
    return { text: '6 + 3 · 4', tokens: tokenisiere('6 + 3 · 4'), wert: 18 };
  }

  // ---- Stufen (Uli 19.10.2026, wie bei den Faellen): Stufe 1 = Zwischenschritt "Was rechnest du
  // als Erstes?" vor der Aufgabe, Stufe 2 (Bereichs-Serie >= 3 auf Anhieb richtig) = nur die
  // Aufgabe. Nach einem Fehler gilt wieder Stufe 1. Max waehlt den ersten Rechenschritt selbst
  // aus - keine Dauerhilfe. ----
  const REGELN_STUFE_SERIE = 3;
  function ersterRechenschritt(tokens) {
    const i = tokens.indexOf('(');
    if (i >= 0) { const j = tokens.indexOf(')', i); return ausdruckText(tokens.slice(i, j + 1)); }
    let k = tokens.findIndex(t => t === '·' || t === ':');
    if (k < 0) k = tokens.findIndex(t => t === '+' || t === '−');
    return `${tokens[k - 1]} ${tokens[k]} ${tokens[k + 1]}`;
  }
  // Falsche "erste Schritte": Rechnungen, die laut Regel NICHT zuerst drankommen (nie ein
  // gleichwertig richtiger Schritt, z.B. die zweite Punktrechnung bei "3 · 4 + 7 · 5").
  function falscheErsteSchritte(tokens) {
    const i = tokens.indexOf('('), j = tokens.indexOf(')');
    const hatKlammer = i >= 0 && j > i;
    const hatPunkt = tokens.some(t => t === '·' || t === ':');
    const ops = [];
    tokens.forEach((t, k) => { if (/^[+−·:]$/.test(t)) ops.push(k); });
    const erstesStrich = tokens.findIndex(t => t === '+' || t === '−');
    const out = [];
    ops.forEach(k => {
      const op = tokens[k], punkt = op === '·' || op === ':';
      const innen = hatKlammer && k > i && k < j;
      if (hatKlammer ? innen : (hatPunkt ? punkt : k === erstesStrich)) return; // das waere (auch) richtig
      let l = k - 1; while (l >= 0 && typeof tokens[l] !== 'number') l--;
      let r = k + 1; while (r < tokens.length && typeof tokens[r] !== 'number') r++;
      if (l >= 0 && r < tokens.length) out.push(`${tokens[l]} ${op} ${tokens[r]}`);
    });
    return out;
  }
  function mitRechenwegStufe(f, kategorie, tokens) {
    f.rueckfrage = 'Denke an die Reihenfolge: Klammer zuerst, dann Punkt (· :), dann Strich (+ −). Was kommt in dieser Aufgabe zuerst dran?';
    const serie = ((Storage.getMatheKategorienStats()[kategorie]) || {}).serie || 0;
    f.stufe = serie >= REGELN_STUFE_SERIE ? 2 : 1;
    if (f.stufe === 2) return f;
    const richtig = ersterRechenschritt(tokens);
    const andere = [...new Set(falscheErsteSchritte(tokens))].filter(x => x !== richtig).slice(0, 3);
    if (andere.length < 1) { f.stufe = 2; return f; } // kein sinnvoller Zwischenschritt moeglich (z.B. 20 · 10 · 10)
    const optionen = shuffle([richtig, ...andere]);
    f.vorfrage = { frage: 'Was rechnest du <strong>als Erstes</strong>?', optionen, richtigIndex: optionen.indexOf(richtig) };
    return f;
  }

  function genPunktVorStrichFrage() {
    const a = baueAusdruck(PVS_MAKER, 'pvs');
    const bsp = baueAusdruck(PVS_MAKER, 'pvs', a.text);
    return mitRechenwegStufe({ typ: 'numeric', frage: `${a.text} = ?`, antwort: a.wert, hilfe: hilfeRechenweg(bsp.text) }, 'punktstrich', a.tokens);
  }

  function genKlammernFrage() {
    const a = baueAusdruck(KL_MAKER, 'klammern');
    const bsp = baueAusdruck(KL_MAKER, 'klammern', a.text);
    return mitRechenwegStufe({ typ: 'numeric', frage: `${a.text} = ?`, antwort: a.wert, hilfe: hilfeRechenweg(bsp.text) }, 'klammern', a.tokens);
  }

  function genRechenregelnGemischtFrage() {
    const a = baueAusdruck(RG_MAKER, 'klammern');
    const bsp = baueAusdruck(RG_MAKER, 'klammern', a.text);
    return mitRechenwegStufe({ typ: 'numeric', frage: `${a.text} = ?`, antwort: a.wert, hilfe: hilfeRechenweg(bsp.text) }, 'rechenregeln', a.tokens);
  }

  // ---- Fehler finden: jemand hat falsch gerechnet, Max rechnet richtig ----
  const FEHLER_NAMEN = ['Tim', 'Lena', 'Ben', 'Mia', 'Paul', 'Emma', 'Noah', 'Lea'];

  function fehlerFrage(makers, art) {
    for (let versuch = 0; versuch < 200; versuch++) {
      const a = baueAusdruck(makers, art);
      const falsch = art === 'pvs' ? werteLinksNachRechts(a.tokens) : werteOhneKlammern(a.tokens);
      if (falsch === null || falsch === a.wert) continue;
      const bsp = baueAusdruck(makers, art, a.text);
      const grund = art === 'pvs' ? 'Punkt vor Strich vergessen' : 'die Klammern übersehen';
      const name = FEHLER_NAMEN[rnd(0, FEHLER_NAMEN.length - 1)];
      return {
        typ: 'numeric',
        frage: `${name} rechnet:<br>${a.text} = ${falsch}<br>Das ist falsch! Was ist das richtige Ergebnis?`,
        antwort: a.wert,
        hilfe: `<strong>Tipp:</strong> Hier wurde ${grund}.<br>` + hilfeRechenweg(bsp.text)
      };
    }
    return art === 'pvs' ? genPunktVorStrichFrage() : genKlammernFrage();
  }

  function genFehlerPunktVorStrichFrage() { return fehlerFrage(PVS_MAKER, 'pvs'); }
  function genFehlerKlammernFrage() { return fehlerFrage(KL_MAKER, 'klammern'); }

  // ---- "Setze die Klammern an die richtige Stelle" (Buch: 44 + 26 · 4 = 280) ----
  // Genau ZWEI Moeglichkeiten (Klammer um die erste oder um die zweite
  // Rechnung), genau eine stimmt. Wie im Buch darf die richtige Klammer auch
  // um die Punktrechnung stehen (340 − (40 : 8) = 335) - sie aendert dann
  // nichts, ist aber trotzdem die gefragte "richtige Stelle".
  function klammernSetzenZutaten() {
    for (let versuch = 0; versuch < 800; versuch++) {
      const form = rnd(1, 6);
      let a, b, c, o1, o2;
      if (form === 1) { [b, c] = malAufgabe(); a = grosseZahl(); o1 = '+'; o2 = '·'; }
      else if (form === 2) { [b, c] = malAufgabe(); a = b * c + rnd(5, 300); o1 = '−'; o2 = '·'; }
      else if (form === 3) { const [n, cc, q] = quotientAufgabe(); b = n; c = cc; a = cc * rnd(2, 60); o1 = '+'; o2 = ':'; }
      else if (form === 4) { const [n, cc, q] = quotientAufgabe(); b = n; c = cc; a = cc * (q + rnd(1, 40)); o1 = '−'; o2 = ':'; }
      else if (form === 5) { [a, b] = malAufgabe(); c = kleineZahl(); o1 = '·'; o2 = '+'; }
      else { [a, b] = malAufgabe(); c = rnd(1, Math.max(1, b - 1)); o1 = '·'; o2 = '−'; }
      const links = `(${a} ${o1} ${b}) ${o2} ${c}`;
      const rechts = `${a} ${o1} (${b} ${o2} ${c})`;
      const wl = werteAus(tokenisiere(links)), wr = werteAus(tokenisiere(rechts));
      if (wl === null || wr === null || wl === wr) continue;
      return { text: `${a} ${o1} ${b} ${o2} ${c}`, links, rechts, wl, wr };
    }
    return { text: '6 + 3 · 4', links: '(6 + 3) · 4', rechts: '6 + (3 · 4)', wl: 36, wr: 18 };
  }

  function genKlammernSetzenFrage() {
    const z = klammernSetzenZutaten();
    const bsp = klammernSetzenZutaten();
    const zielLinks = Math.random() < 0.5;
    const ziel = zielLinks ? z.wl : z.wr;
    const optionen = Math.random() < 0.5 ? [z.links, z.rechts] : [z.rechts, z.links];
    const richtig = zielLinks ? z.links : z.rechts;
    return {
      typ: 'mc',
      frage: `${z.text} = ${ziel}<br>Wohin gehört die Klammer?`,
      optionen,
      richtigIndex: optionen.indexOf(richtig),
      hilfe: `<strong>Beispiel:</strong> ${bsp.text} = ${bsp.wl}<br>Probiere beide Möglichkeiten aus:<br>` +
        `${rechenwegKette(bsp.links)}<br>${rechenwegKette(bsp.rechts)}<br>` +
        `<strong>${bsp.wl} kommt bei ${bsp.links} heraus.</strong>`
    };
  }

  // ---- Setze das richtige Zeichen (Buch: 4 · (90 − 40) ___ 250) ----
  function genKlammerVergleichFrage() {
    for (let versuch = 0; versuch < 200; versuch++) {
      const a = baueAusdruck(KL_MAKER, 'klammern');
      const r = rnd(0, 2);
      const n = r === 1 ? a.wert : r === 0 ? a.wert + rnd(1, 9) * 10 : a.wert - rnd(1, 9) * 10;
      if (n < 1 || n >= 1000) continue;
      const zeichen = a.wert < n ? '<' : a.wert > n ? '>' : '=';
      const bsp = baueAusdruck(KL_MAKER, 'klammern', a.text);
      return {
        typ: 'mc',
        frage: `${a.text} ___ ${n}`,
        optionen: ['<', '=', '>'],
        richtigIndex: ['<', '=', '>'].indexOf(zeichen),
        hilfe: `<strong>Tipp:</strong> Rechne zuerst die linke Seite aus, dann vergleiche mit der Zahl rechts.<br>` + hilfeRechenweg(bsp.text)
      };
    }
    return genKlammernFrage();
  }

  // ---- Woerter in Rechnungen uebersetzen (Buch Nr. 4: "Multipliziere die
  // Summe aus den Zahlen 46 und 14 mit der Zahl 7") ----
  function wortAusdruck() {
    for (let versuch = 0; versuch < 400; versuch++) {
      const art = rnd(1, 4);
      let a, b, c, satz, text;
      if (art === 1) {
        [a, b] = summeZahlen(); c = rnd(2, 9);
        satz = `Multipliziere die Summe aus den Zahlen ${a} und ${b} mit der Zahl ${c}.`;
        text = `(${a} + ${b}) · ${c}`;
      } else if (art === 2) {
        [a, b] = differenzZahlen(); c = rnd(2, 9);
        satz = `Multipliziere die Differenz aus den Zahlen ${a} und ${b} mit der Zahl ${c}.`;
        text = `(${a} − ${b}) · ${c}`;
      } else if (art === 3) {
        const [gesamt, teiler] = quotientAufgabe();
        a = rnd(1, gesamt - 1); b = gesamt - a; c = teiler;
        satz = `Dividiere die Summe aus den Zahlen ${a} und ${b} durch die Zahl ${c}.`;
        text = `(${a} + ${b}) : ${c}`;
      } else {
        const [gesamt, teiler] = quotientAufgabe();
        b = rnd(2, 100); a = gesamt + b; c = teiler;
        satz = `Dividiere die Differenz aus den Zahlen ${a} und ${b} durch die Zahl ${c}.`;
        text = `(${a} − ${b}) : ${c}`;
      }
      const wert = werteAus(tokenisiere(text));
      if (wert !== null) return { satz, text, wert };
    }
    return { satz: 'Multipliziere die Summe aus den Zahlen 46 und 14 mit der Zahl 7.', text: '(46 + 14) · 7', wert: 420 };
  }

  function genWortAusdruckFrage() {
    const a = wortAusdruck();
    let bsp = wortAusdruck();
    for (let i = 0; i < 20 && bsp.satz === a.satz; i++) bsp = wortAusdruck();
    return {
      typ: 'numeric',
      frage: `${a.satz}<br>Wie lautet das Ergebnis?`,
      antwort: a.wert,
      hilfe: `<strong>Wörter:</strong> Summe = Ergebnis einer Plus-Aufgabe, Differenz = Ergebnis einer Minus-Aufgabe. Die Summe oder Differenz kommt in eine <strong>Klammer</strong>!<br>` +
        `"${bsp.satz}" heißt: ${bsp.text}<br>` + hilfeRechenweg(bsp.text)
    };
  }

  // ---- Sachaufgaben mit Klammern (Buch Nr. 5-7) ----
  const KLAMMER_SACHAUFGABEN = [
    () => {
      const a = rnd(8, 20), b = rnd(5, 20), c = rnd(2, 9);
      return { frage: `In der Arbeitsgemeinschaft „Lustiges Basteln“ sind ${a} Mädchen und ${b} Jungen. Für jedes Kind wurde für ${c} Euro Bastelmaterial gekauft. Wie viel musste insgesamt bezahlt werden?`, ausdruck: `(${a} + ${b}) · ${c}`, form: '(Mädchen + Jungen) · Euro pro Kind' };
    },
    () => {
      // Teiler (Preis Hose + Preis T-Shirt) bewusst eine Zehnerzahl (20..90) - eine
      // beliebige Summe wie 15 oder 31 waere "300 : 15" und damit zu schwer.
      const summe = rnd(2, 9) * 10, a = rnd(8, summe - 6), b = summe - a, n = rnd(2, 9);
      return { frage: `Eine Sporthose kostet ${a} Euro und ein T-Shirt ${b} Euro. Insgesamt hat die neue Sportkleidung ${summe * n} Euro gekostet. Für wie viele Sportler wurde Sportkleidung gekauft?`, ausdruck: `${summe * n} : (${a} + ${b})`, form: 'Gesamtpreis : (Preis Hose + Preis T-Shirt)' };
    },
    () => {
      const a = rnd(3, 8), b = rnd(2, 4), c = rnd(2, 5), n = rnd(2, 4) * 10; // Zehnerzahl: 30 · 12 statt 37 · 12
      return { frage: `Die Lehrerin sammelt für den Wandertag von jedem Kind ${a} Euro für das Mittagessen, ${b} Euro für die Getränke und ${c} Euro für die Bahnfahrt ein. An der Wanderfahrt nehmen ${n} Kinder teil. Wie viel Geld hat die Lehrerin insgesamt eingesammelt?`, ausdruck: `${n} · (${a} + ${b} + ${c})`, form: 'Kinder · (Essen + Getränke + Bahn)' };
    },
    () => {
      const a = rnd(6, 20), b = rnd(6, 20), c = rnd(2, 9);
      return { frage: `Im Bus sitzen vorne ${a} Kinder und hinten ${b} Kinder. Jedes Kind bekommt ${c} Kekse. Wie viele Kekse werden gebraucht?`, ausdruck: `(${a} + ${b}) · ${c}`, form: '(Kinder vorne + Kinder hinten) · Kekse pro Kind' };
    },
    () => {
      const c = rnd(2, 9), q = rnd(2, 9), b = rnd(5, 40);
      return { frage: `Lena hat ${c * q + b} Euro. Sie kauft ein Buch für ${b} Euro. Den Rest teilt sie gerecht unter ${c} Kindern auf. Wie viel Euro bekommt jedes Kind?`, ausdruck: `(${c * q + b} − ${b}) : ${c}`, form: '(Geld − Buch) : Anzahl Kinder' };
    },
    () => {
      const n = rnd(2, 3) * 10, a = rnd(3, 9), b = rnd(2, 8); // Zehnerzahl, kein 26 · 12
      return { frage: `Für einen Ausflug bezahlt jedes der ${n} Kinder ${a} Euro für den Bus und ${b} Euro für den Eintritt. Wie viel kostet der Ausflug für alle Kinder zusammen?`, ausdruck: `${n} · (${a} + ${b})`, form: 'Kinder · (Bus + Eintritt)' };
    }
  ];

  function genKlammerSachaufgabeFrage() {
    for (let versuch = 0; versuch < 100; versuch++) {
      const idx = waehleOhneWiederholung('klammer-sachaufgabe', KLAMMER_SACHAUFGABEN.length, 3);
      const s = KLAMMER_SACHAUFGABEN[idx]();
      const wert = werteAus(tokenisiere(s.ausdruck));
      if (wert === null) continue;
      const bsp = KLAMMER_SACHAUFGABEN[idx]();
      if (werteAus(tokenisiere(bsp.ausdruck)) === null) continue;
      return {
        typ: 'numeric',
        frage: s.frage,
        antwort: wert,
        pruefAusdruck: s.ausdruck, // fuer den Schwierigkeits-Audit (steht nicht im Fragetext)
        hilfe: `<strong>Tipp:</strong> Schreibe die Rechnung mit Klammern auf: ${s.form}.<br>Beispiel mit anderen Zahlen:<br>` + hilfeRechenweg(bsp.ausdruck).replace('<strong>Beispiel:</strong> ', '')
      };
    }
    return genKlammernFrage();
  }

  // ---- Bereiche fuer "Punkt vor Strich & Klammern" - UND (mit erhoehtem
  // Gewicht, siehe KATEGORIE_BASISGEWICHT) Teil der "Gemischten Aufgaben", weil
  // das aktueller Schulstoff ist (Foto-Regel: neuer Stoff = Schwerpunkt). ----
  const RECHENREGELN_BEREICHE = [
    { kategorie: 'punktstrich', gen: genPunktVorStrichFrage },
    { kategorie: 'punktstrich', gen: genPunktVorStrichFrage },
    { kategorie: 'punktstrich', gen: genPunktVorStrichFrage },
    { kategorie: 'punktstrich', gen: genFehlerPunktVorStrichFrage },
    { kategorie: 'klammern', gen: genKlammernFrage },
    { kategorie: 'klammern', gen: genKlammernFrage },
    { kategorie: 'klammern', gen: genKlammernSetzenFrage },
    { kategorie: 'klammern', gen: genKlammerVergleichFrage },
    { kategorie: 'klammern', gen: genFehlerKlammernFrage },
    { kategorie: 'klammern', gen: genWortAusdruckFrage },
    { kategorie: 'klammern', gen: genKlammerSachaufgabeFrage },
    { kategorie: 'rechenregeln', gen: genRechenregelnGemischtFrage },
    { kategorie: 'rechenregeln', gen: genRechenregelnGemischtFrage }
  ];

  const RECHENREGELN_MODI = {
    punktstrich: { titel: 'Punkt vor Strich üben', kategorien: ['punktstrich'] },
    klammern: { titel: 'Klammern üben', kategorien: ['klammern'] },
    gemischt: { titel: 'Rechenregeln gemischt', kategorien: ['punktstrich', 'klammern', 'rechenregeln'] }
  };

  function genRechenregelnUebung(modus, anzahl) {
    const kategorien = RECHENREGELN_MODI[modus].kategorien;
    const pool = RECHENREGELN_BEREICHE.filter(b => kategorien.includes(b.kategorie));
    const fragen = [];
    let letzte = null;
    while (fragen.length < anzahl) {
      const b = pool[rnd(0, pool.length - 1)];
      if (b.gen === letzte && Math.random() < 0.8) continue; // gleiche Aufgabenart nicht ständig hintereinander
      letzte = b.gen;
      fragen.push(erzeugeFrage(b.kategorie, b.gen));
    }
    return fragen;
  }

  function starteRechenregelnUebung(modus) {
    const starter = () => App.startQuizSession('mathe', genRechenregelnUebung(modus, 10), {
      titel: RECHENREGELN_MODI[modus].titel,
      wiederholeFalsche: true,
      pensumFach: 'mathe'
    });
    App.setLastStarter(starter);
    starter();
  }

  function renderRechenregelnMenu() {
    const kachel = (icon, titel, onclick) =>
      `<div class="sub-card" onclick="${onclick}"><span class="sub-icon">${Icons.svg(icon)}</span><span class="sub-label">${titel}</span></div>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Punkt vor Strich & Klammern</div>
      <div class="lese-text">Schau dir erst die Regeln an, dann kannst du üben.</div>
      <div class="sub-grid">
        ${kachel('lesen', 'Regeln ansehen', 'Mathe.zeigeRechenregeln()')}
        ${kachel('malfolgen', 'Punkt vor Strich üben', "Mathe.starteRechenregelnUebung('punktstrich')")}
        ${kachel('klammern', 'Klammern üben', "Mathe.starteRechenregelnUebung('klammern')")}
        ${kachel('tagesaufgabe', 'Alles gemischt üben', "Mathe.starteRechenregelnUebung('gemischt')")}
      </div>
    `);
  }

  // Regel-Bildschirm - alle Rechenwege werden vom Auswerter erzeugt (nie von
  // Hand getippt), damit ein Beispiel nicht falsch sein kann.
  function zeigeRechenregeln() {
    const karte = (titel, inhalt) => `<div class="regel-karte" style="margin-bottom:16px;"><strong>${titel}</strong><div style="margin-top:8px;line-height:1.7;">${inhalt}</div></div>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderRechenregelnMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Die Rechenregeln</div>
      ${karte('Reihenfolge - immer so:', '1. <strong>Klammern</strong> zuerst<br>2. <strong>Punkt</strong>rechnung (· und :) vor<br>3. <strong>Strich</strong>rechnung (+ und −)<br>Gleiche Rechenzeichen rechnest du von links nach rechts.')}
      ${karte('Punkt vor Strich', `${rechenwegKette('3 · 4 + 7 · 5')}<br>${rechenwegKette('8 − 5 + 9 · 4')}<br>${rechenwegKette('48 : 8 + 81 : 9')}`)}
      ${karte('Klammern zuerst', `${rechenwegKette('(19 + 6) : 5 + 8 · 4')}<br>${rechenwegKette('7 · (83 − 76) + 4 · 3')}<br>${rechenwegKette('(66 − 26) · 5')}`)}
      ${karte('Klammern setzen', `<strong>44 + 26 · 4 = 280</strong> - wohin gehört die Klammer?<br>Ohne Klammer: ${rechenwegKette('44 + 26 · 4')} - das stimmt nicht.<br>Mit Klammer: ${rechenwegKette('(44 + 26) · 4')} - passt!<br><br>Manchmal steht die Klammer um die Punktrechnung: <strong>340 − (40 : 8) = 335</strong>. Sie ändert nichts, ist aber trotzdem richtig.`)}
      ${karte('Wörter für Rechnungen', '<strong>Summe</strong> = Ergebnis von +<br><strong>Differenz</strong> = Ergebnis von −<br><strong>Produkt</strong> = Ergebnis von ·<br><strong>Quotient</strong> = Ergebnis von :<br>"Multipliziere die Summe aus 46 und 14 mit 7" = ' + rechenwegKette('(46 + 14) · 7'))}
      <div class="lese-text">Schreibe in der Schule immer den <strong>vollständigen Rechenweg</strong> auf!</div>
      <div class="weiter-row"><span class="btn-primary" onclick="Mathe.starteRechenregelnUebung('gemischt')">Jetzt üben ➜</span></div>
    `);
  }

  // ============================================================
  // Rechenarten & Fachbegriffe (03.10.2026) - Uli-Wunsch: Max soll sicher
  // wissen, dass Addition/Subtraktion/Multiplikation/Division den Zeichen
  // +/−/·/: entsprechen, UND wie die einzelnen Zahlen und das Ergebnis jeder
  // Rechenart heissen (Summand + Summand = Summe, Minuend − Subtrahend =
  // Differenz, Faktor · Faktor = Produkt, Dividend : Divisor = Quotient).
  // Eigener Mathe-Menuepunkt nach demselben Muster wie "Punkt vor Strich &
  // Klammern" (Begriffe-ansehen-Lernscreen VOR dem Uben - siehe Projektlehre
  // vom 02.09.2026: ein Lern-Screen vor dem Quiz fehlte dort anfangs und
  // wurde erst auf Nachfrage nachgezogen).
  // ============================================================
  const RECHENARTEN_INFO = {
    '+': { name: 'Addition', operand1: 'Summand', operand2: 'Summand', operandAlt: ['Summanden'], ergebnis: 'Summe', ergebnisArtikel: 'die' },
    '−': { name: 'Subtraktion', operand1: 'Minuend', operand2: 'Subtrahend', ergebnis: 'Differenz', ergebnisArtikel: 'die' },
    '·': { name: 'Multiplikation', operand1: 'Faktor', operand2: 'Faktor', operandAlt: ['Faktoren'], ergebnis: 'Produkt', ergebnisArtikel: 'das' },
    ':': { name: 'Division', operand1: 'Dividend', operand2: 'Divisor', ergebnis: 'Quotient', ergebnisArtikel: 'der' }
  };

  // ---- Rechenzeichen <-> Name der Rechenart ----
  const FACHBEGRIFFE_ALLE = ['Addition', 'Subtraktion', 'Multiplikation', 'Division', 'Summand', 'Minuend', 'Subtrahend',
    'Faktor', 'Dividend', 'Divisor', 'Summe', 'Differenz', 'Produkt', 'Quotient'];

  function genRechenartNameFrage() {
    const zeichen = RECHENZEICHEN[rnd(0, 3)];
    const info = RECHENARTEN_INFO[zeichen];
    return {
      typ: 'text',
      frage: `Wie heißt die Rechenart mit dem Zeichen „${zeichen}“?`,
      antwort: info.name, begriffe: FACHBEGRIFFE_ALLE,
      hilfe: `<strong>Die vier Rechenarten:</strong><br>+ = Addition<br>− = Subtraktion<br>· = Multiplikation<br>: = Division<br><strong>Richtig: ${info.name}</strong>`
    };
  }

  // MC statt Freitext, weil die Antwort hier ein TIPP-schwieriges Zeichen
  // sein kann (· ist auf keiner Standard-Tastatur) - gleiches Prinzip wie
  // beim bestehenden genRechenzeichenFrage weiter oben.
  function genRechenzeichenNameFrage() {
    const zeichen = RECHENZEICHEN[rnd(0, 3)];
    const info = RECHENARTEN_INFO[zeichen];
    const optionen = RECHENZEICHEN.slice();
    return {
      typ: 'mc',
      frage: `Welches Rechenzeichen gehört zur ${info.name}?`,
      optionen,
      richtigIndex: optionen.indexOf(zeichen),
      hilfe: `<strong>Die vier Rechenarten:</strong><br>Addition = +<br>Subtraktion = −<br>Multiplikation = ·<br>Division = :<br><strong>Richtig: ${zeichen}</strong>`
    };
  }

  // ---- Wie heissen die beiden Zahlen und das Ergebnis einer Rechnung? ----
  // Nutzt zeichenAufgabeZutaten() (siehe oben, selbe Zahlenraeume wie beim
  // bestehenden Rechenzeichen-Raten) fuer eine echte, zufaellige Rechnung -
  // gefragt wird nach EINEM ihrer drei Teile (die beiden Zahlen oder das
  // Ergebnis), nie abstrakt ohne Beispiel.
  function hilfeFachbegriff(a, b, op, ergebnis) {
    const info = RECHENARTEN_INFO[op];
    const zahlenErklaerung = info.operandAlt
      ? `${a} und ${b} heißen die <strong>${info.operandAlt[0]}</strong>`
      : `${a} heißt der <strong>${info.operand1}</strong>, ${b} heißt der <strong>${info.operand2}</strong>`;
    return `<strong>${a} ${op} ${b} = ${ergebnis}</strong><br>${zahlenErklaerung}, ${ergebnis} ist ${info.ergebnisArtikel} <strong>${info.ergebnis}</strong>.`;
  }

  function genFachbegriffFrage() {
    const [a, b, op, ergebnis] = zeichenAufgabeZutaten();
    const info = RECHENARTEN_INFO[op];
    const gleichung = `${a} ${op} ${b} = ${ergebnis}`;
    const hilfe = hilfeFachbegriff(a, b, op, ergebnis);
    const teil = ['operand1', 'operand2', 'ergebnis'][rnd(0, 2)];
    if (teil === 'operand1') {
      return { typ: 'text', frage: `${gleichung}<br>Wie heißt die Zahl ${a} in dieser Rechnung?`, antwort: info.operand1, antwortAlternativen: info.operandAlt, begriffe: FACHBEGRIFFE_ALLE, hilfe };
    }
    if (teil === 'operand2') {
      return { typ: 'text', frage: `${gleichung}<br>Wie heißt die Zahl ${b} in dieser Rechnung?`, antwort: info.operand2, antwortAlternativen: info.operandAlt, begriffe: FACHBEGRIFFE_ALLE, hilfe };
    }
    return { typ: 'text', frage: `${gleichung}<br>Wie heißt das Ergebnis (${ergebnis}) in dieser Rechnung?`, antwort: info.ergebnis, begriffe: FACHBEGRIFFE_ALLE, hilfe };
  }

  const FACHBEGRIFFE_MODI = {
    rechenarten: { titel: 'Rechenarten üben', kategorien: ['rechenart'] },
    fachbegriffe: { titel: 'Fachbegriffe üben', kategorien: ['fachbegriff'] },
    gemischt: { titel: 'Alles gemischt üben', kategorien: ['rechenart', 'fachbegriff'] }
  };

  const FACHBEGRIFFE_BEREICHE = [
    { kategorie: 'rechenart', gen: genRechenartNameFrage },
    { kategorie: 'rechenart', gen: genRechenartNameFrage },
    { kategorie: 'rechenart', gen: genRechenzeichenNameFrage },
    { kategorie: 'rechenart', gen: genRechenzeichenNameFrage },
    { kategorie: 'fachbegriff', gen: genFachbegriffFrage },
    { kategorie: 'fachbegriff', gen: genFachbegriffFrage },
    { kategorie: 'fachbegriff', gen: genFachbegriffFrage },
    { kategorie: 'fachbegriff', gen: genFachbegriffFrage }
  ];

  function genFachbegriffeUebung(modus, anzahl) {
    const kategorien = FACHBEGRIFFE_MODI[modus].kategorien;
    const pool = FACHBEGRIFFE_BEREICHE.filter(b => kategorien.includes(b.kategorie));
    const fragen = [];
    let letzte = null;
    while (fragen.length < anzahl) {
      const b = pool[rnd(0, pool.length - 1)];
      if (b.gen === letzte && Math.random() < 0.8) continue; // gleiche Aufgabenart nicht ständig hintereinander
      letzte = b.gen;
      fragen.push(erzeugeFrage(b.kategorie, b.gen));
    }
    return fragen;
  }

  // ferien=true: Tagesziel im Ferientraining (nur der heute noch fehlende Rest,
  // zaehlt + hakt ab); sonst freies Ueben wie bisher.
  function starteFachbegriffeUebung(modus, ferien) {
    const cfg = {
      titel: ferien ? 'Rechenarten & Fachbegriffe' : FACHBEGRIFFE_MODI[modus].titel,
      wiederholeFalsche: true,
      pensumFach: 'mathe',
      ferienItem: ferien ? 'mathe_rechenarten' : undefined
    };
    const starter = () => ferien
      ? App.starteFerienQuiz('mathe', n => genFachbegriffeUebung(modus, n), cfg)
      : App.startQuizSession('mathe', genFachbegriffeUebung(modus, 10), cfg);
    App.setLastStarter(starter);
    starter();
  }

  function renderFachbegriffeMenu() {
    const kachel = (icon, titel, onclick) =>
      `<div class="sub-card" onclick="${onclick}"><span class="sub-icon">${Icons.svg(icon)}</span><span class="sub-label">${titel}</span></div>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Rechenarten & Fachbegriffe</div>
      <div class="lese-text">Schau dir erst die Begriffe an, dann kannst du üben.</div>
      <div class="sub-grid">
        ${kachel('lesen', 'Begriffe ansehen', 'Mathe.zeigeFachbegriffe()')}
        ${kachel('wortarten', 'Rechenarten üben', "Mathe.starteFachbegriffeUebung('rechenarten')")}
        ${kachel('wortarten', 'Fachbegriffe üben', "Mathe.starteFachbegriffeUebung('fachbegriffe')")}
        ${kachel('tagesaufgabe', 'Alles gemischt üben', "Mathe.starteFachbegriffeUebung('gemischt')")}
      </div>
    `);
  }

  // Begriffs-Uebersicht - die Beispielergebnisse werden wie bei zeigeRechen-
  // regeln() aus echter Rechnung berechnet (nie von Hand eingetippt), damit
  // kein Beispiel falsch sein kann.
  function zeigeFachbegriffe() {
    const karte = (titel, inhalt) => `<div class="regel-karte" style="margin-bottom:16px;"><strong>${titel}</strong><div style="margin-top:8px;line-height:1.7;">${inhalt}</div></div>`;
    const BEISPIELE = { '+': [34, 15], '−': [49, 15], '·': [6, 7], ':': [42, 6] };
    const zeile = (zeichen) => {
      const [a, b] = BEISPIELE[zeichen];
      const ergebnis = zeichen === '+' ? a + b : zeichen === '−' ? a - b : zeichen === '·' ? a * b : a / b;
      return karte(`${RECHENARTEN_INFO[zeichen].name} (${zeichen})`, hilfeFachbegriff(a, b, zeichen, ergebnis));
    };
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderFachbegriffeMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Rechenarten & ihre Fachbegriffe</div>
      ${zeile('+')}${zeile('−')}${zeile('·')}${zeile(':')}
      <div class="lese-text">Merke dir: Bei <strong>Plus</strong> und <strong>Mal</strong> heißen beide Zahlen GLEICH (Summand/Faktor). Bei <strong>Minus</strong> und <strong>Geteilt</strong> hat jede Zahl einen EIGENEN Namen!</div>
      <div class="weiter-row"><span class="btn-primary" onclick="Mathe.starteFachbegriffeUebung('gemischt')">Jetzt üben ➜</span></div>
    `);
  }

  // ============================================================
  // Ferien-Training (11.10.2026) - Uli-Wunsch: EINE Kategorie mit allem, was
  // Max ueber die Ferien ueben soll. Quelle: vier Heftseiten (Fotos) -
  //  - "Die Zahlen bis 10 000" (Wuerfel/Platten/Stangen, Zerlegen als
  //    Additionsaufgabe, Stellenwerttafel T/H/Z/E, Plaettchen-Tafel)
  //  - "Zahlenstrahl" (Abstand der kleinen Striche, Zahlen ablesen,
  //    Nachbartausender/-hunderter/-zehner, Vorgaenger/Nachfolger, Zahlwoerter)
  //  - Zweitversuch "Test Rechenregeln" (die Aufgaben des letzten
  //    Vorbereitungsblatts 1:1 + Varianten)
  // Die Generatoren heissen genFerien*, damit der Schwierigkeits-Audit sie
  // mit der Zahlengrenze 10 000 (statt 1000) prueft - Zahlen bis 9999 sind
  // hier ausdruecklich Lernstoff.
  // ============================================================
  const STELLEN = ['T', 'H', 'Z', 'E'];
  const STELLEN_NAMEN = ['Tausender', 'Hunderter', 'Zehner', 'Einer'];

  // Vierstellige Zahl mit 0 als Ziffer-Anteil moeglich (z.B. 2078, 9502).
  function ferienZahl(mitNull) {
    const t = rnd(1, 9);
    const ziffern = [t];
    for (let i = 0; i < 3; i++) ziffern.push(mitNull && Math.random() < 0.3 ? 0 : rnd(0, 9));
    return ziffern;
  }
  function ziffernZuZahl(z) { return z[0] * 1000 + z[1] * 100 + z[2] * 10 + z[3]; }
  function formatZahl(n) { return String(n); }

  // ---- Vorgaenger/Nachfolger, Nachbarzehner/-hunderter/-tausender ----
  const NACHBAR_ARTEN = [
    { name: 'Nachbartausender', schritt: 1000, wort: 'Tausender' },
    { name: 'Nachbarhunderter', schritt: 100, wort: 'Hunderter' },
    { name: 'Nachbarzehner', schritt: 10, wort: 'Zehner' }
  ];

  function genFerienNachbarFrage() {
    if (Math.random() < 0.25) {
      const n = rnd(1001, 9998);
      const nachfolger = Math.random() < 0.5;
      return {
        typ: 'numeric',
        frage: `Wie heißt der ${nachfolger ? 'Nachfolger' : 'Vorgänger'} von ${n}?`,
        antwort: nachfolger ? n + 1 : n - 1,
        hilfe: `Der <strong>Vorgänger</strong> ist die Zahl direkt davor (−1), der <strong>Nachfolger</strong> die Zahl direkt danach (+1).<br>Beispiel: Vorgänger von 5 347 = 5 346, Nachfolger von 5 347 = 5 348.`
      };
    }
    const art = NACHBAR_ARTEN[rnd(0, 2)];
    let n;
    do { n = rnd(2001, 7998); } while (n % art.schritt === 0);
    const unten = Math.floor(n / art.schritt) * art.schritt;
    const oben = unten + art.schritt;
    const nachUnten = Math.random() < 0.5;
    const bsp = art.schritt === 1000 ? 6784 : art.schritt === 100 ? 4569 : 5347;
    const bspUnten = Math.floor(bsp / art.schritt) * art.schritt;
    return {
      typ: 'numeric',
      frage: `Wie heißt der ${art.name} von ${n} – der ${nachUnten ? 'kleinere' : 'größere'}?`,
      antwort: nachUnten ? unten : oben,
      hilfe: `Der ${art.name} sind die zwei vollen ${art.wort}, zwischen denen die Zahl liegt: einer davor, einer danach.<br>` +
        `Beispiel: ${bsp} liegt zwischen <strong>${bspUnten}</strong> und <strong>${bspUnten + art.schritt}</strong>.`
    };
  }

  // ---- Wie heissen die Zahlen? (Tausenderwuerfel/Hunderterplatten/Zehnerstangen/Einer) ----
  // Als SVG im Stil des Schulbuchs (Dienes-Material): Tausender = grosser Wuerfel mit Gitter, Hunderter = Platte
  // mit 10x10-Gitter, Zehner = Stange mit 10 Abschnitten, Einer = kleiner Wuerfel. Neu 20.10.2026 (Heftseite
  // "Die Zahlen bis 10 000", Aufgabe 1) - vorher nur einfache farbige Kaestchen.
  function svgDienes(z) {
    const holz = '#d9b57a', kante = '#8a6428', hell = '#ecd3a1', dunkel = '#b98f4e';
    let s = '<svg viewBox="0 0 1000 250" style="width:100%;max-width:880px;display:block;margin:8px auto;" xmlns="http://www.w3.org/2000/svg">';
    const gitter = (x, y, w, h, n) => {
      let g = '';
      for (let i = 1; i < n; i++) {
        g += `<line x1="${x + i * w / n}" y1="${y}" x2="${x + i * w / n}" y2="${y + h}" stroke="${kante}" stroke-width="0.5" opacity="0.6"/>`;
        g += `<line x1="${x}" y1="${y + i * h / n}" x2="${x + w}" y2="${y + i * h / n}" stroke="${kante}" stroke-width="0.5" opacity="0.6"/>`;
      }
      return g;
    };
    // Tausender: Wuerfel (Vorder-, Ober- und Seitenflaeche)
    for (let i = 0; i < z[0]; i++) {
      const x = 12 + (i % 5) * 60, y = 14 + Math.floor(i / 5) * 78, w = 44, d = 14;
      s += `<polygon points="${x},${y + d} ${x + d},${y} ${x + w + d},${y} ${x + w},${y + d}" fill="${hell}" stroke="${kante}" stroke-width="1"/>`;
      s += `<polygon points="${x + w},${y + d} ${x + w + d},${y} ${x + w + d},${y + w} ${x + w},${y + w + d}" fill="${dunkel}" stroke="${kante}" stroke-width="1"/>`;
      s += `<rect x="${x}" y="${y + d}" width="${w}" height="${w}" fill="${holz}" stroke="${kante}" stroke-width="1"/>` + gitter(x, y + d, w, w, 10);
    }
    // Hunderter: Platten
    for (let i = 0; i < z[1]; i++) {
      const x = 320 + (i % 5) * 46, y = 20 + Math.floor(i / 5) * 64, w = 38, d = 6;
      s += `<polygon points="${x},${y + d} ${x + d},${y} ${x + w + d},${y} ${x + w},${y + d}" fill="${hell}" stroke="${kante}" stroke-width="1"/>`;
      s += `<polygon points="${x + w},${y + d} ${x + w + d},${y} ${x + w + d},${y + w - 2} ${x + w},${y + w + d - 2}" fill="${dunkel}" stroke="${kante}" stroke-width="1"/>`;
      s += `<rect x="${x}" y="${y + d}" width="${w}" height="${w - 2}" fill="${holz}" stroke="${kante}" stroke-width="1"/>` + gitter(x, y + d, w, w - 2, 10);
    }
    // Zehner: Stangen
    for (let i = 0; i < z[2]; i++) {
      const x = 575 + i * 32 + (i >= 5 ? 16 : 0), y = 20, w = 22, h = 150;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${holz}" stroke="${kante}" stroke-width="1"/>`;
      for (let k = 1; k < 10; k++) s += `<line x1="${x}" y1="${y + k * h / 10}" x2="${x + w}" y2="${y + k * h / 10}" stroke="${kante}" stroke-width="1" opacity="0.8"/>`;
    }
    // Einer: kleine Wuerfel
    for (let i = 0; i < z[3]; i++) {
      const x = 880 + (i % 3) * 36, y = 24 + Math.floor(i / 3) * 36;
      s += `<rect x="${x}" y="${y}" width="26" height="26" fill="${holz}" stroke="${kante}" stroke-width="1"/>`;
    }
    return s + '</svg>';
  }

  function genFerienWuerfelFrage() {
    const z = ferienZahl(true).map((a, i) => i === 0 ? a : Math.min(a, 9));
    const n = ziffernZuZahl(z);
    const teile = z.map((a, i) => a > 0 ? `${a} ${STELLEN_NAMEN[i]}` : null).filter(Boolean).join(', ');
    return {
      typ: 'numeric',
      verlaufText: `Zahl aus Würfeln lesen: ${teile}`,
      frage: `Wie heißt die Zahl?${svgDienes(z)}<span style="font-size:0.8em">Große Würfel = Tausender · Platten = Hunderter · Stangen = Zehner · kleine Würfel = Einer</span>`,
      antwort: n,
      hilfe: `Zähle jede Sorte einzeln: ${teile}.<br>Was fehlt, ist eine 0 an dieser Stelle.<br><strong>${z.join(' ')} → ${formatZahl(n)}</strong>`
    };
  }

  // ---- Zahl als Additionsaufgabe (Zerlegen) - Max tippt die fehlende Stelle ----
  function genFerienZerlegenFrage() {
    const z = ferienZahl(true);
    const n = ziffernZuZahl(z);
    const teile = z.map((a, i) => a * [1000, 100, 10, 1][i]);
    if (Math.random() < 0.5) {
      const luecke = rnd(1, 3);
      const anzeige = teile.map((t, i) => i === luecke ? '▢' : t).join(' + ');
      return {
        typ: 'numeric',
        frage: `Schreibe als Additionsaufgabe:<br><strong>${formatZahl(n)} = ${anzeige}</strong><br>Welche Zahl gehört in das Kästchen?`,
        antwort: teile[luecke],
        hilfe: `Zerlege ${n} nach Stellen: ${teile.join(' + ')} = ${n}.<br>Steht an einer Stelle eine 0, schreibst du 0 (z. B. 2078 = 2000 + 0 + 70 + 8).`
      };
    }
    return {
      typ: 'numeric',
      frage: `Welche Zahl ist es?<br><strong>${teile.join(' + ')} = ?</strong>`,
      antwort: n,
      hilfe: `Addiere: ${teile.join(' + ')} = ${n}.<br>Die Ziffern stehen von links nach rechts für T, H, Z, E.`
    };
  }

  // ---- Stellenwerttafel: "5T 3H 4Z 9E" -> 5349, auch durcheinander/mit fehlender Stelle ----
  function genFerienStellenwertFrage() {
    const z = ferienZahl(true);
    const n = ziffernZuZahl(z);
    let reihenfolge = [0, 1, 2, 3];
    if (Math.random() < 0.5) reihenfolge = shuffle(reihenfolge);
    const teile = reihenfolge.filter(i => z[i] !== 0).map(i => `${z[i]}${STELLEN[i]}`);
    return {
      typ: 'numeric',
      frage: `Trage in die Stellenwerttafel ein und schreibe die Zahl auf:<br><strong>${teile.join(' ')}</strong>`,
      antwort: n,
      hilfe: `Die Stellenwerttafel: <strong>T H Z E</strong> (Tausender, Hunderter, Zehner, Einer). Ordne jede Ziffer an ihren Platz – egal, in welcher Reihenfolge sie genannt wird.<br>Was nicht genannt wird, ist eine <strong>0</strong>.<br><strong>${z.join(' ')} → ${formatZahl(n)}</strong>`
    };
  }

  // ---- Plaettchen-Tafel: Punkte pro Spalte -> Zahl (auch "ein Plaettchen mehr") ----
  function htmlPlaettchenTafel(z) {
    const kopf = STELLEN.map(s => `<th style="padding:4px 14px;background:#ecd9c4;border:1px solid #999;">${s}</th>`).join('');
    const zellen = z.map(a => `<td style="padding:6px 14px;border:1px solid #999;min-width:64px;height:30px;letter-spacing:2px;">${'●'.repeat(a)}</td>`).join('');
    return `<table style="margin:10px auto;border-collapse:collapse;text-align:center;"><tr>${kopf}</tr><tr>${zellen}</tr></table>`;
  }

  function genFerienPlaettchenFrage() {
    const z = ferienZahl(true).map((a, i) => Math.min(a, 8));
    const mehr = Math.random() < 0.4;
    const n = ziffernZuZahl(z);
    return {
      typ: 'numeric',
      verlaufText: `Plättchen-Tafel (T H Z E = ${z.join(' ')})${mehr ? ': Zahl mit je einem Plättchen mehr' : ': Zahl lesen'}`,
      frage: mehr
        ? `Wie heißt die Zahl, wenn in jeder Spalte ein Plättchen dazu kommt?${htmlPlaettchenTafel(z)}`
        : `Wie heißt die Zahl?${htmlPlaettchenTafel(z)}`,
      antwort: mehr ? n + 1111 : n,
      hilfe: `Zähle die Plättchen in jeder Spalte: ${z.map((a, i) => `${a} ${STELLEN_NAMEN[i]}`).join(', ')} → <strong>${formatZahl(n)}</strong>.` +
        (mehr ? `<br>Ein Plättchen mehr pro Spalte heißt: jede Ziffer +1, also 1 111 dazu.` : '<br>Eine leere Spalte ist eine 0.')
    };
  }

  // ---- Zahlenstrahl (SVG) ----
  // Kleine Striche im festen Abstand "schritt", jeder 10. Strich ist ein
  // grosser mit Beschriftung (wie im Heft). Der erste und letzte grosse
  // Strich sind immer beschriftet.
  function svgZahlenstrahl(start, schritt, grosse, markiert) {
    const striche = grosse * 10;
    const breite = 560, x0 = 20, dx = breite / striche;
    let svg = `<svg viewBox="0 0 600 100" style="width:100%;max-width:640px;display:block;margin:8px auto;" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<line x1="${x0}" y1="50" x2="${x0 + breite + 10}" y2="50" stroke="#E9ECF5" stroke-width="2"/>`;
    svg += `<polygon points="${x0 + breite + 18},50 ${x0 + breite + 8},45 ${x0 + breite + 8},55" fill="#E9ECF5"/>`;
    for (let i = 0; i <= striche; i++) {
      const x = x0 + i * dx;
      const gross = i % 10 === 0;
      svg += `<line x1="${x}" y1="${gross ? 38 : 43}" x2="${x}" y2="${gross ? 62 : 57}" stroke="#E9ECF5" stroke-width="${gross ? 2.5 : 1.2}"/>`;
      if (gross) svg += `<text x="${x}" y="82" text-anchor="middle" font-size="15" fill="#E9ECF5">${start + i * schritt}</text>`;
    }
    if (markiert !== undefined) {
      const x = x0 + markiert * dx;
      svg += `<line x1="${x}" y1="12" x2="${x}" y2="38" stroke="#FF6B6B" stroke-width="2.5"/>`;
      svg += `<polygon points="${x},40 ${x - 6},30 ${x + 6},30" fill="#FF6B6B"/>`;
      svg += `<text x="${x}" y="10" text-anchor="middle" font-size="16" font-weight="bold" fill="#FF6B6B">?</text>`;
    }
    return svg + `</svg>`;
  }

  const ZAHLENSTRAHL_SCHRITTE = [1, 10, 100];

  function genFerienZahlenstrahlFrage() {
    const schritt = ZAHLENSTRAHL_SCHRITTE[rnd(0, 2)];
    const grosse = rnd(3, 5);
    const spanne = schritt * 10;
    // Start auf einem vollen Vielfachen der grossen Spanne, Strahl bleibt unter 10 000
    const start = rnd(Math.ceil(1000 / spanne), Math.floor((9999 - grosse * spanne) / spanne)) * spanne;
    const hilfeAbstand = `Zähle die kleinen Striche zwischen zwei beschrifteten großen Strichen: Es sind immer 10 Abschnitte.<br>` +
      `Von ${start} bis ${start + spanne} sind es ${spanne}, also ist <strong>jeder Abschnitt ${schritt}</strong> (${spanne} : 10 = ${schritt}).`;
    if (Math.random() < 0.3) {
      return {
        typ: 'numeric',
        verlaufText: `Zahlenstrahl ${start}–${start + grosse * spanne}: Abstand der kleinen Striche`,
        frage: `Ergänze den Satz: Der Abstand zwischen den kleinen Strichen ist immer ▢.${svgZahlenstrahl(start, schritt, grosse)}`,
        antwort: schritt,
        hilfe: hilfeAbstand
      };
    }
    let pos;
    do { pos = rnd(1, grosse * 10 - 1); } while (pos % 10 === 0);
    const ziel = start + pos * schritt;
    return {
      typ: 'numeric',
      verlaufText: `Zahlenstrahl ${start}–${start + grosse * spanne} (Schritt ${schritt}): Zahl am roten Pfeil`,
      frage: `Welche Zahl gehört zum roten Pfeil?${svgZahlenstrahl(start, schritt, grosse, pos)}`,
      antwort: ziel,
      hilfe: hilfeAbstand + `<br>Der Pfeil ist ${pos % 10} Abschnitte hinter ${start + Math.floor(pos / 10) * spanne}: ${start + Math.floor(pos / 10) * spanne} + ${pos % 10} · ${schritt} = <strong>${ziel}</strong>.`
    };
  }

  // ---- Zahlwoerter ----
  const ZW_EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
  const ZW_ZEHN = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  const ZW_ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

  function zahlwortBis99(n) {
    if (n === 0) return '';
    if (n < 10) return n === 1 ? 'eins' : ZW_EINER[n];
    if (n < 20) return ZW_ZEHN[n - 10];
    const e = n % 10, z = Math.floor(n / 10);
    return e === 0 ? ZW_ZEHNER[z] : `${ZW_EINER[e]}und${ZW_ZEHNER[z]}`;
  }

  function zahlwort(n) {
    const t = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), rest = n % 100;
    let w = `${ZW_EINER[t]}tausend`;
    if (h > 0) w += `${ZW_EINER[h]}hundert`;
    if (rest > 0) w += rest === 1 ? 'eins' : zahlwortBis99(rest);
    return w;
  }

  function genFerienZahlwortFrage() {
    const z = ferienZahl(true);
    const n = ziffernZuZahl(z);
    const hilfe = `Schreibe stückweise: ${z[0]} Tausender, ${z[1]} Hunderter und der Rest.<br>` +
      `<strong>${zahlwort(n)} = ${formatZahl(n)}</strong>`;
    if (Math.random() < 0.6) {
      return {
        typ: 'numeric',
        frage: `Schreibe die Zahl auf:<br><strong style="overflow-wrap:anywhere;">${zahlwort(n)}</strong>`,
        antwort: n,
        hilfe: `Tausender – Hunderter – (Einer und Zehner, die Einer werden zuerst gesprochen!).<br>` + hilfe
      };
    }
    // "Male passend an": das richtige Zahlwort zu einer Zahl finden
    const falsche = new Set();
    let versuche = 0;
    while (falsche.size < 2 && versuche++ < 50) {
      const zz = shuffle(z.slice());
      const m = ziffernZuZahl(zz);
      if (zz[0] !== 0 && m !== n && m > 999) falsche.add(m);
    }
    while (falsche.size < 2) falsche.add(n + (falsche.size + 1) * 11);
    const optionenZahlen = shuffle([n, ...falsche]);
    return {
      typ: 'mc',
      frage: `Welches Zahlwort passt zu <strong>${formatZahl(n)}</strong>?`,
      optionen: optionenZahlen.map(zahlwort),
      richtigIndex: optionenZahlen.indexOf(n),
      hilfe: `Sprich die Zahl stückweise: ${z[0]} Tausender, ${z[1]} Hunderter, dann Zehner und Einer.<br><strong>${formatZahl(n)} = ${zahlwort(n)}</strong>`
    };
  }

  // ---- "Schreibe als Additionsaufgabe" (Heftseite Aufgabe 2/4, 20.10.2026): die ganze Zerlegung waehlen ----
  // Die Zahl steht als Ziffernreihe ("3 1 5 6"), als Stellenwert-Kuerzel ("7Z 2T 8E", durcheinander, 0 fehlt)
  // oder als Zahl; Max waehlt die passende Additionsaufgabe. Falsche Zerlegungen sind typische Fehler:
  // zwei Stellen vertauscht, eine Stelle verrutscht.
  function genFerienAdditionWaehlenFrage() {
    const z = ferienZahl(true);
    const n = ziffernZuZahl(z);
    const werte = [1000, 100, 10, 1];
    const richtig = z.map((a, i) => a * werte[i]);
    const text = arr => arr.join(' + ');
    const falsche = new Set();
    // 1) zwei benachbarte Ziffern vertauscht (Stellenwerte stimmen nicht)
    for (let i = 1; i < 3 && falsche.size < 2; i++) {
      if (z[i] !== z[i + 1]) { const t = richtig.slice(); t[i] = z[i + 1] * werte[i]; t[i + 1] = z[i] * werte[i + 1]; falsche.add(text(t)); }
    }
    // 2) eine Stelle um eine Stelle verrutscht (Zehner als Hunderter ...)
    const i2 = rnd(1, 3);
    const t2 = richtig.slice();
    t2[i2] = i2 === 3 ? z[3] * 10 : z[i2] * werte[i2 - 1];
    falsche.add(text(t2));
    // 3) die 0-Stelle weggelassen bzw. eine Stelle fehlt (nur wenn es eine Null gibt), sonst Tausender falsch
    const t3 = richtig.slice(); t3[0] = z[0] * 100; falsche.add(text(t3));
    falsche.delete(text(richtig));
    const optionen = shuffle([text(richtig), ...[...falsche].slice(0, 2)]);
    const art = rnd(0, 2);
    const bezeichnung = art === 0 ? `<strong>${z.join(' ')}</strong>` :
      art === 1 ? `<strong>${shuffle([0, 1, 2, 3]).filter(i => z[i] !== 0).map(i => `${z[i]}${STELLEN[i]}`).join(' ')}</strong> (T = Tausender, H = Hunderter, Z = Zehner, E = Einer)` :
        `<strong>${formatZahl(n)}</strong>`;
    return {
      typ: 'mc',
      verlaufText: `Additionsaufgabe zu ${formatZahl(n)} wählen`,
      frage: `Welche Additionsaufgabe gehört zur Zahl ${bezeichnung}?`,
      optionen,
      richtigIndex: optionen.indexOf(text(richtig)),
      hilfe: `Zerlege nach Stellen: jede Ziffer mal ihr Stellenwert.<br><strong>${formatZahl(n)} = ${text(richtig)}</strong><br>Steht an einer Stelle eine 0, schreibst du 0 (z. B. 2078 = 2000 + 0 + 70 + 8).`
    };
  }

  // ---- Nachbartausender/-hunderter/-zehner als Tabelle (Heftseite Zahlenstrahl, Aufgabe 2): beide Nachbarn ----
  function genFerienNachbarPaarFrage() {
    const art = NACHBAR_ARTEN[rnd(0, 2)];
    let n;
    do { n = rnd(2001, 7998); } while (n % art.schritt === 0);
    const unten = Math.floor(n / art.schritt) * art.schritt;
    const oben = unten + art.schritt;
    const paar = (a, b) => `${a} und ${b}`;
    const falsche = new Set([
      paar(unten - art.schritt, unten),          // beide zu klein
      paar(oben, oben + art.schritt),            // beide zu gross
      paar(unten, oben + art.schritt)            // Abstand falsch
    ]);
    falsche.delete(paar(unten, oben));
    const optionen = shuffle([paar(unten, oben), ...[...falsche].slice(0, 2)]);
    return {
      typ: 'mc',
      verlaufText: `${art.name} von ${n} (beide)`,
      frage: `Tabelle: <strong>${art.name} | Zahl | ${art.name}</strong><br>▢ &nbsp;|&nbsp; <strong>${n}</strong> &nbsp;|&nbsp; ▢<br>Welche beiden Zahlen gehören in die Lücken?`,
      optionen,
      richtigIndex: optionen.indexOf(paar(unten, oben)),
      hilfe: `Die ${art.name} sind die zwei vollen ${art.wort}, zwischen denen ${n} liegt: einer davor, einer danach.<br><strong>${unten} &lt; ${n} &lt; ${oben}</strong>`
    };
  }

  // ---- Zahlenstrahl mit ZWEI Pfeilen: einer ist gegeben, der andere gesucht (Heftseite: mehrere Zahlen ermitteln) ----
  function svgZahlenstrahlZwei(start, schritt, grosse, posA, posB) {
    let svg = svgZahlenstrahl(start, schritt, grosse);
    const striche = grosse * 10, breite = 560, x0 = 20, dx = breite / striche;
    const marker = (pos, farbe, beschriftung) => {
      const x = x0 + pos * dx;
      return `<line x1="${x}" y1="12" x2="${x}" y2="38" stroke="${farbe}" stroke-width="2.5"/>` +
        `<polygon points="${x},40 ${x - 6},30 ${x + 6},30" fill="${farbe}"/>` +
        `<text x="${x}" y="10" text-anchor="middle" font-size="15" font-weight="bold" fill="${farbe}">${beschriftung}</text>`;
    };
    return svg.replace('</svg>', marker(posA, '#5EE59B', 'A') + marker(posB, '#d33', 'B') + '</svg>');
  }

  function genFerienZahlenstrahlZweiFrage() {
    const schritt = ZAHLENSTRAHL_SCHRITTE[rnd(0, 2)];
    const grosse = rnd(3, 5);
    const spanne = schritt * 10;
    const start = rnd(Math.ceil(1000 / spanne), Math.floor((9999 - grosse * spanne) / spanne)) * spanne;
    let a, b;
    do { a = rnd(1, grosse * 10 - 1); b = rnd(1, grosse * 10 - 1); } while (a % 10 === 0 || b % 10 === 0 || a === b || Math.abs(a - b) < 2);
    const zielA = start + a * schritt, zielB = start + b * schritt;
    return {
      typ: 'numeric',
      verlaufText: `Zahlenstrahl ${start}–${start + grosse * spanne} (Schritt ${schritt}): A = ${zielA}, B gesucht`,
      frage: `Pfeil A zeigt auf <strong>${zielA}</strong>. Welche Zahl gehört zu Pfeil B?${svgZahlenstrahlZwei(start, schritt, grosse, a, b)}`,
      antwort: zielB,
      hilfe: `Der Abstand der kleinen Striche ist <strong>${schritt}</strong> (zwischen zwei großen Strichen sind es ${spanne}, also ${spanne} : 10).<br>` +
        `B liegt ${Math.abs(b - a)} Striche ${b > a ? 'rechts' : 'links'} von A: ${zielA} ${b > a ? '+' : '−'} ${Math.abs(b - a)} · ${schritt} = <strong>${zielB}</strong>.`
    };
  }

  // ---- Das Test-Blatt (Zweitversuch "Test Rechenregeln", 05.10.2026) ----
  // Die Rechnungen stehen 1:1 so auf dem Blatt; die Ergebnisse berechnet
  // werteAus() - nie von Hand eingetippt (die Ergebnisse auf Max' Blatt sind
  // teilweise fehlerhaft und duerfen nicht uebernommen werden).
  const TESTBLATT_AUSDRUECKE = [
    '88 + 540 : 9', '(17 + 70) · 7', '220 · 4 − 80', '640 : (15 − 7)',
    '270 : 3 + 69', '480 : (127 − 47)', '700 − 60 · 7', '42 · (180 − 174)',
    '12 + 5 · 5 − 2 · 4 + 8 · 9 − 10', '(390 + 150) : (35 + 55) − 12 : 3'
  ];

  const TESTBLATT_TEXTE = [
    { satz: 'Addiere 200 zum Produkt aus 60 und 8.', ausdruck: '200 + 60 · 8', form: '„Produkt aus 60 und 8“ = 60 · 8, dazu kommt 200: 200 + 60 · 8' },
    { satz: 'Dividiere 7 von der Summe aus 400 und 90.', ausdruck: '(400 + 90) : 7', form: '„Summe aus 400 und 90“ = 400 + 90 (kommt in eine Klammer), das wird durch 7 geteilt: (400 + 90) : 7' }
  ];

  function genFerienTestblattFrage() {
    if (Math.random() < 0.3) {
      const t = TESTBLATT_TEXTE[waehleOhneWiederholung('ferien-testtext', TESTBLATT_TEXTE.length, 1)];
      const wert = werteAus(tokenisiere(t.ausdruck));
      return {
        typ: 'numeric',
        frage: `Schreibe als Rechenaufgabe und rechne aus:<br><strong>${t.satz}</strong>`,
        antwort: wert,
        hilfe: `<strong>Tipp:</strong> ${t.form}<br>Rechenweg:<br>${rechenwegKette(t.ausdruck)}`
      };
    }
    const idx = waehleOhneWiederholung('ferien-testblatt', TESTBLATT_AUSDRUECKE.length, 4);
    const text = TESTBLATT_AUSDRUECKE[idx];
    const wert = werteAus(tokenisiere(text));
    const bsp = baueAusdruck(RG_MAKER, 'klammern', text);
    return {
      typ: 'numeric',
      frage: `Berechne. Schreibe dir eine Nebenrechnung auf!<br><strong>${text} = ?</strong>`,
      antwort: wert,
      hilfe: hilfeRechenweg(bsp.text)
    };
  }

  // ---- "Bilde die Aufgabe" (Sachaufgabe -> Rechnung) ----
  function genFerienBildeAufgabeFrage() {
    const a = rnd(3, 9), b = rnd(6, 15), s1 = rnd(6, 10), s2 = rnd(6, 10), c = rnd(8, 20);
    const richtig = `${a} · ${s1} + ${b} · ${s2} + ${c}`;
    const optionen = shuffle([
      richtig,
      `(${a} + ${b}) · ${s1} + ${c}`,
      `${a} · ${s1} + ${b} + ${s2} + ${c}`
    ]);
    return {
      typ: 'mc',
      frage: `Bilde die Aufgabe (du musst nicht ausrechnen). Für die Klassenfeier bestellt die Klasse ${a} Salamipizzen mit ${s1} Stücken und ${b} Schinkenpizzen mit ${s2} Stücken. Lena bringt noch ${c} Stücke Käsepizza mit. Wie viele Stücke sind es insgesamt?`,
      optionen,
      richtigIndex: optionen.indexOf(richtig),
      hilfe: `Jede Pizzasorte einzeln: ${a} Pizzen mit je ${s1} Stücken = ${a} · ${s1}. ${b} Pizzen mit je ${s2} Stücken = ${b} · ${s2}. Dazu kommen ${c} Stücke: <strong>${richtig}</strong>.<br>Punkt vor Strich: Die Mal-Rechnungen werden zuerst gerechnet, dann addiert.`
    };
  }

  const FERIEN_BEREICHE = [
    { kategorie: 'ferienzahlen', gen: genFerienNachbarFrage },
    { kategorie: 'ferienzahlen', gen: genFerienNachbarFrage },
    { kategorie: 'ferienzahlen', gen: genFerienWuerfelFrage },
    { kategorie: 'ferienzahlen', gen: genFerienWuerfelFrage },
    { kategorie: 'ferienzahlen', gen: genFerienAdditionWaehlenFrage },
    { kategorie: 'ferienzahlen', gen: genFerienNachbarPaarFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZahlenstrahlZweiFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZerlegenFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZerlegenFrage },
    { kategorie: 'ferienzahlen', gen: genFerienStellenwertFrage },
    { kategorie: 'ferienzahlen', gen: genFerienStellenwertFrage },
    { kategorie: 'ferienzahlen', gen: genFerienPlaettchenFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZahlenstrahlFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZahlenstrahlFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZahlenstrahlFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZahlwortFrage },
    { kategorie: 'ferienzahlen', gen: genFerienZahlwortFrage },
    { kategorie: 'ferientest', gen: genFerienTestblattFrage },
    { kategorie: 'ferientest', gen: genFerienTestblattFrage },
    { kategorie: 'ferientest', gen: genFerienTestblattFrage },
    { kategorie: 'ferientest', gen: genFerienBildeAufgabeFrage },
    { kategorie: 'ferientest', gen: genWortAusdruckFrage },
    { kategorie: 'ferientest', gen: genRechenregelnGemischtFrage },
    { kategorie: 'ferientest', gen: genRechenregelnGemischtFrage }
  ];


  function genFerienUebung(anzahl) {
    const fragen = [];
    let letzte = null;
    while (fragen.length < anzahl) {
      const b = FERIEN_BEREICHE[rnd(0, FERIEN_BEREICHE.length - 1)];
      if (b.gen === letzte && Math.random() < 0.8) continue;
      letzte = b.gen;
      fragen.push(erzeugeFrage(b.kategorie, b.gen));
    }
    return fragen;
  }

  function starteFerienTraining() {
    // Nur den heute noch FEHLENDEN Rest abfragen (siehe Ferientraining.restAnzahl)
    const starter = () => App.starteFerienQuiz('mathe', n => genFerienUebung(n), {
      titel: 'Mathe: Zahlen bis 10 000',
      wiederholeFalsche: true,
      pensumFach: 'mathe',
      ferienItem: 'mathe_tag'
    });
    App.setLastStarter(starter);
    starter();
  }

  // ============================================================
  // Test „Zahlen bis 1 000 000“ (Mo 23.11.2026, 3. Stunde; Vorbereitung Buch S. 22–29, Arbeitsheft S. 6–15,
  // Fotos 20.11.2026): Stellenwerte HT ZT T H Z E, Zahlwörter, vergleichen, ordnen, Vorgänger/Nachfolger,
  // Nachbarzahlen (NZ … NHT), Zahlenstrahl, Zählen in Schritten (vor- UND rückwärts), Ergänzen, Runden.
  // Im Heft fielen auf: rückwärts wie vorwärts gezählt (AH S. 10), Zehntausenderschritte mit krummem Start
  // (AH S. 14), Runden (AH S. 13) - diese Arten kommen öfter dran (MIO_BASISGEWICHT).
  // Generatoren heißen genMio*: der Schwierigkeits-Audit prüft sie mit der Grenze 1 000 000.
  // Papa 20.11.: „Zahlenstrahle sollten aber sichtbar sein. mache alles nicht zu klein.“ -> große Zahlen
  // (.mio-zahl), großer Zahlenstrahl (.mio-strahl), große Antwortknöpfe (grosseOptionen, typ 'ordnen').
  // ============================================================
  const NNBSP = ' ';
  // Wie im Buch: Dreiergruppen mit schmalem Leerzeichen (357 269)
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP); }
  const gross = s => `<span class="mio-zahl">${s}</span>`;
  const MIO_STELLEN = ['HT', 'ZT', 'T', 'H', 'Z', 'E'];
  const MIO_NAMEN = ['Hunderttausender', 'Zehntausender', 'Tausender', 'Hunderter', 'Zehner', 'Einer'];
  const MIO_WERTE = [100000, 10000, 1000, 100, 10, 1];

  function mioZiffern(n) { return String(n).padStart(6, '0').split('').map(Number); }
  function ausZiffern(z) { return z.reduce((s, a, i) => s + a * MIO_WERTE[i], 0); }
  // Sechsstellige Zahl, mit Nullen (wie 705 026), wenn mitNull
  function mioZahl(mitNull) {
    const z = [rnd(1, 9)];
    for (let i = 1; i < 6; i++) z.push(mitNull && Math.random() < 0.25 ? 0 : rnd(0, 9));
    return ausZiffern(z);
  }
  function gewichtetWaehlen(liste) {
    let ziel = Math.random() * liste.reduce((s, x) => s + x.gewicht, 0);
    for (const x of liste) { ziel -= x.gewicht; if (ziel <= 0) return x; }
    return liste[liste.length - 1];
  }

  function mioTafel(z) {
    const kopf = MIO_STELLEN.map(s => `<th>${s}</th>`).join('');
    const zellen = z.map(a => `<td>${a}</td>`).join('');
    return `<table class="mio-tafel"><tr>${kopf}</tr><tr>${zellen}</tr></table>`;
  }

  // ---- Stellenwerttafel: „2 HT 3 ZT 8 T 4 H 1 Z 2 E“ (auch durcheinander, 0-Stellen fehlen) -> Zahl ----
  function genMioStellenwertFrage() {
    const n = mioZahl(true), z = mioZiffern(n);
    const durcheinander = Math.random() < 0.5;
    const idx = durcheinander ? shuffle([0, 1, 2, 3, 4, 5]) : [0, 1, 2, 3, 4, 5];
    const nullZeigen = !durcheinander && Math.random() < 0.5;   // wie im Buch: „7 HT 1 ZT 0 T 5 H 0 Z 1 E“
    const teile = idx.filter(i => z[i] !== 0 || nullZeigen).map(i => `${z[i]}${NNBSP}${MIO_STELLEN[i]}`);
    return {
      typ: 'numeric',
      frage: `Trage in die Stellenwerttafel ein. Wie heißt die Zahl?<br>${gross(teile.join(' &nbsp; '))}`,
      antwort: n,
      hilfe: `Stellenwerttafel: <strong>HT ZT T H Z E</strong>. Jede Ziffer kommt an ihren Platz – egal, in welcher Reihenfolge sie genannt wird. Was nicht genannt wird, ist eine <strong>0</strong>.${mioTafel(z)}<strong>${fmt(n)}</strong>`
    };
  }

  // ---- Zahl als Additionsaufgabe (Zerlegen) ----
  function genMioZerlegenFrage() {
    const n = mioZahl(true), z = mioZiffern(n);
    const teile = z.map((a, i) => a * MIO_WERTE[i]);
    const voll = teile.filter(t => t > 0);
    const plus = arr => arr.map(fmt).join(' + ');
    const hilfe = `Zerlege nach Stellen – jede Ziffer mal ihr Stellenwert:${mioTafel(z)}<strong>${fmt(n)} = ${plus(voll)}</strong><br>Steht an einer Stelle eine 0, fällt dieser Teil weg.`;
    const kandidaten = teile.map((t, i) => i).filter(i => i > 0 && teile[i] > 0);
    if (Math.random() < 0.5 && kandidaten.length) {
      const l = kandidaten[rnd(0, kandidaten.length - 1)];
      const anzeige = teile.map((t, i) => i === l ? '▢' : t > 0 ? fmt(t) : null).filter(Boolean).join(' + ');
      return { typ: 'numeric', frage: `Welche Zahl gehört in das Kästchen?<br>${gross(`${fmt(n)} = ${anzeige}`)}`, antwort: teile[l], hilfe };
    }
    return { typ: 'numeric', frage: `Welche Zahl ist es?<br>${gross(`${plus(voll)} = ?`)}`, antwort: n, hilfe };
  }

  // ---- Zahlwort -> Zahl (bis 999 999) ----
  function zahlwortBis999(n, amEnde) {
    const h = Math.floor(n / 100), r = n % 100;
    let w = h ? `${ZW_EINER[h]}hundert` : '';
    if (r === 1) w += amEnde ? 'eins' : 'ein';
    else if (r > 1) w += zahlwortBis99(r);
    return w;
  }
  function zahlwortMio(n) {
    if (n === 1000000) return 'eine Million';
    const t = Math.floor(n / 1000), rest = n % 1000;
    return (t ? zahlwortBis999(t, false) + 'tausend' : '') + (rest ? zahlwortBis999(rest, true) : '');
  }
  function genMioZahlwortFrage() {
    const n = Math.random() < 0.3 ? rnd(10000, 99999) : mioZahl(true);
    const t = Math.floor(n / 1000), rest = n % 1000;
    return {
      typ: 'numeric',
      verlaufText: `Zahlwort: ${zahlwortMio(n)}`,
      frage: `Schreibe die Zahl mit Ziffern:<br><span class="mio-wort">${zahlwortMio(n).replace(/(tausend|hundert)(?!$)/g, '$1<wbr>')}</span>`,
      antwort: n,
      hilfe: `Teile das Wort beim „tausend“: <strong>${zahlwortBis999(t, false)}</strong> | tausend | <strong>${rest ? zahlwortBis999(rest, true) : '(nichts mehr)'}</strong><br>` +
        `Vor „tausend“ steht ${t}, danach kommen immer genau drei Stellen: ${String(rest).padStart(3, '0')}.<br>` +
        `Fehlt hinten etwas, sind es Nullen (dreihunderttausendvierzig = 300${NNBSP}040).<br>${gross(fmt(n))}`
    };
  }

  // ---- Vergleichen <, >, = ----
  function hilfeVergleich(a, b) {
    const la = String(a).length, lb = String(b).length;
    const zeichen = a < b ? '<' : a > b ? '>' : '=';
    let grund;
    if (la !== lb) grund = `${fmt(la > lb ? a : b)} hat ${Math.max(la, lb)} Stellen, ${fmt(la > lb ? b : a)} nur ${Math.min(la, lb)}. Mehr Stellen heißt: größere Zahl.`;
    else if (a === b) grund = 'Alle Ziffern sind gleich.';
    else {
      const za = mioZiffern(a), zb = mioZiffern(b);
      const k = za.findIndex((x, i) => x !== zb[i]);
      grund = `Von links sind die Ziffern gleich bis zu den <strong>${MIO_NAMEN[k]}n</strong>: ${za[k]} ${za[k] < zb[k] ? '<' : '>'} ${zb[k]}. Die Stellen danach zählen nicht mehr.`;
    }
    return `Vergleiche schrittweise von links: erst die Anzahl der Stellen, dann HT, ZT, T, H, Z, E.<br>${grund}<br>${gross(`${fmt(a)} ${zeichen} ${fmt(b)}`)}`;
  }
  // Zwei ähnliche Zahlen: gleich, verschieden lang oder gleicher Anfang mit Unterschied an einer Stelle
  function mioPaar() {
    const art = Math.random();
    const a = Math.random() < 0.25 ? rnd(10000, 99999) : mioZahl(true);
    if (art < 0.1) return [a, a];
    if (art < 0.25) return shuffle([mioZahl(true), rnd(10000, 99999)]);
    const z = mioZiffern(a), z2 = z.slice();
    const k = rnd(String(a).length === 5 ? 2 : 1, 5);
    do { z2[k] = rnd(0, 9); } while (z2[k] === z[k]);
    for (let i = k + 1; i < 6; i++) z2[i] = rnd(0, 9);
    return shuffle([a, ausZiffern(z2)]);
  }
  function genMioVergleichFrage() {
    const optionen = ['<', '>', '='];
    if (Math.random() < 0.2) {
      // wie im Heft „4 576 ◯ 4 000 + 90“: rechts zwei Stellenwerte als Summe
      // links eine sechsstellige Zahl, rechts derselbe Hunderttausender (oder einer daneben) plus ein kleinerer Stellenwert
      const a = mioZahl(true), z = mioZiffern(a);
      const ht = Math.min(9, Math.max(1, z[0] + (Math.random() < 0.35 ? rnd(-1, 1) : 0)));
      const p1 = ht * 100000, p2 = rnd(1, 9) * MIO_WERTE[rnd(1, 5)];
      const b = p1 + p2, rechts = Math.random() < 0.5 ? `${fmt(p1)} + ${fmt(p2)}` : `${fmt(p2)} + ${fmt(p1)}`;
      const zeichen = a < b ? '<' : a > b ? '>' : '=';
      return {
        typ: 'mc', grosseOptionen: true,
        frage: `Vergleiche: Welches Zeichen gehört in den Kreis?<br>${gross(`${fmt(a)} &nbsp;◯&nbsp; ${rechts}`)}`,
        optionen, richtigIndex: optionen.indexOf(zeichen),
        hilfe: `Rechne zuerst die rechte Seite aus: ${rechts} = ${fmt(b)}.<br>` + hilfeVergleich(a, b)
      };
    }
    const [a, b] = mioPaar();
    const zeichen = a < b ? '<' : a > b ? '>' : '=';
    return {
      typ: 'mc', grosseOptionen: true,
      frage: `Vergleiche: Welches Zeichen gehört in den Kreis?<br>${gross(`${fmt(a)} &nbsp;◯&nbsp; ${fmt(b)}`)}`,
      optionen, richtigIndex: optionen.indexOf(zeichen),
      hilfe: hilfeVergleich(a, b)
    };
  }

  // ---- Ordnen: Karten der Reihe nach antippen (typ 'ordnen', siehe App.renderOrdnen) ----
  function genMioOrdnenFrage() {
    const anzahl = rnd(4, 5);
    const basis = mioZiffern(mioZahl(false));
    const zahlen = new Set();
    let versuche = 0;
    while (zahlen.size < anzahl && versuche++ < 200) {
      if (Math.random() < 0.15) { zahlen.add(rnd(10000, 99999)); continue; }
      const z = basis.slice();
      const k = rnd(1, 4);
      z[k] = rnd(0, 9);
      for (let i = k + 1; i < 6; i++) z[i] = rnd(0, 9);
      zahlen.add(ausZiffern(z));
    }
    const liste = shuffle([...zahlen]);
    const aufsteigend = Math.random() < 0.5;
    const sortiert = liste.slice().sort((p, q) => aufsteigend ? p - q : q - p);
    const zeichen = aufsteigend ? '<' : '>';
    const text = sortiert.map(fmt).join(` ${zeichen} `);
    return {
      typ: 'ordnen',
      frage: `Ordne die Zahlen. Beginne mit der <strong>${aufsteigend ? 'kleinsten' : 'größten'}</strong> Zahl.<br><span class="mio-klein">Tippe die Zahlen der Reihe nach an. Nochmal tippen nimmt eine Zahl zurück.</span>`,
      karten: liste.map(fmt),
      reihenfolge: sortiert.map(x => liste.indexOf(x)),
      zeichen,
      antwort: text,
      verlaufText: `Ordnen (${aufsteigend ? 'kleinste' : 'größte'} zuerst): ${liste.map(fmt).join(', ')}`,
      hilfe: `Vergleiche schrittweise von links: erst die Anzahl der Stellen, dann HT, ZT, T … Wo sich zwei Zahlen zuerst unterscheiden, entscheidet diese Stelle.<br>${gross(text)}`
    };
  }

  // ---- Vorgänger / Nachfolger (auch an den Übergängen: 400 000 -> 399 999) ----
  function genMioVorNachFrage() {
    const nachfolger = Math.random() < 0.5;
    let n;
    if (Math.random() < 0.45) {
      const rund = rnd(1, 99) * [1000, 10000][rnd(0, 1)];
      n = Math.min(nachfolger ? rund - 1 : rund, 999999);
    } else n = mioZahl(true);
    if (n < 1000) n = 1000;
    return {
      typ: 'numeric',
      frage: `Wie heißt der <strong>${nachfolger ? 'Nachfolger' : 'Vorgänger'}</strong> von ${gross(fmt(n))}?`,
      antwort: nachfolger ? n + 1 : n - 1,
      hilfe: `Der <strong>Vorgänger</strong> ist die Zahl direkt davor (1 weniger), der <strong>Nachfolger</strong> die Zahl direkt danach (1 mehr).<br>` +
        `Vorsicht bei Nullen: Vorgänger von 400${NNBSP}000 ist 399${NNBSP}999, Nachfolger von 89${NNBSP}999 ist 90${NNBSP}000.<br>` +
        `${gross(`${fmt(n - 1)} ← ${fmt(n)} → ${fmt(n + 1)}`)}`
    };
  }

  // ---- Nachbarzahlen NZ, NH, NT, NZT, NHT ----
  const MIO_NACHBARN = [
    { kurz: 'NZ', name: 'Nachbarzehner', schritt: 10, wort: 'Zehner' },
    { kurz: 'NH', name: 'Nachbarhunderter', schritt: 100, wort: 'Hunderter' },
    { kurz: 'NT', name: 'Nachbartausender', schritt: 1000, wort: 'Tausender' },
    { kurz: 'NZT', name: 'Nachbarzehntausender', schritt: 10000, wort: 'Zehntausender' },
    { kurz: 'NHT', name: 'Nachbarhunderttausender', schritt: 100000, wort: 'Hunderttausender' }
  ];
  function genMioNachbarFrage() {
    const art = MIO_NACHBARN[rnd(0, 4)];
    let n;
    do { n = Math.random() < 0.2 && art.schritt <= 10000 ? rnd(10001, 99999) : mioZahl(true); } while (n % art.schritt === 0);
    const unten = Math.floor(n / art.schritt) * art.schritt, oben = unten + art.schritt;
    const klein = Math.random() < 0.5;
    return {
      typ: 'numeric',
      frage: `Wie heißt der <strong>${klein ? 'kleinere' : 'größere'} ${art.name}</strong> (${art.kurz}) von ${gross(fmt(n))}?`,
      antwort: klein ? unten : oben,
      hilfe: `Die ${art.name} sind die zwei vollen ${art.wort}, zwischen denen die Zahl liegt – einer davor, einer danach.<br>` +
        `Kleinerer: alle Stellen rechts von den ${art.wort}n werden 0. Größerer: dann noch ${fmt(art.schritt)} dazu.<br>` +
        `<table class="mio-tafel"><tr><th>${art.kurz}</th><th>Zahl</th><th>${art.kurz}</th></tr><tr><td>${fmt(unten)}</td><td>${fmt(n)}</td><td>${fmt(oben)}</td></tr></table>`
    };
  }

  // ---- Zahlenstrahl (groß!) ----
  // 10 kleine Abschnitte zwischen zwei beschrifteten Strichen, der 5. Strich etwas länger (wie im Heft).
  function svgMioStrahl(start, schritt, grosse, marker) {
    // viewBox so schmal, dass die Beschriftung in der Frage-Karte (~700 px) etwa 26 px groß erscheint
    const striche = grosse * 10, x0 = 64, breite = 614, dx = breite / striche, farbe = '#E9ECF5', y = 98;
    let s = `<svg viewBox="0 0 760 172" class="mio-strahl" xmlns="http://www.w3.org/2000/svg">`;
    s += `<line x1="${x0 - 16}" y1="${y}" x2="${x0 + breite + 28}" y2="${y}" stroke="${farbe}" stroke-width="3.5"/>`;
    s += `<polygon points="${x0 + breite + 46},${y} ${x0 + breite + 26},${y - 11} ${x0 + breite + 26},${y + 11}" fill="${farbe}"/>`;
    for (let i = 0; i <= striche; i++) {
      const x = x0 + i * dx, g = i % 10 === 0, m = i % 5 === 0;
      const h = g ? 24 : m ? 16 : 10;
      s += `<line x1="${x}" y1="${y - h}" x2="${x}" y2="${y + h}" stroke="${farbe}" stroke-width="${g ? 4 : m ? 3 : 2.2}"/>`;
      if (g) s += `<text x="${x}" y="160" text-anchor="middle" font-size="28" font-weight="700" fill="${farbe}">${fmt(start + i * schritt)}</text>`;
    }
    (marker || []).forEach(mk => {
      const x = x0 + mk.pos * dx;
      s += `<line x1="${x}" y1="34" x2="${x}" y2="66" stroke="${mk.farbe}" stroke-width="4"/>` +
        `<polygon points="${x},${y - 20} ${x - 11},${y - 38} ${x + 11},${y - 38}" fill="${mk.farbe}"/>` +
        `<text x="${x}" y="28" text-anchor="middle" font-size="30" font-weight="800" fill="${mk.farbe}">${mk.text}</text>`;
    });
    return s + '</svg>';
  }
  function genMioZahlenstrahlFrage() {
    const schritt = [1, 10, 100, 1000, 10000][rnd(0, 4)];
    const grosse = rnd(2, 3), spanne = schritt * 10;   // höchstens 30 kleine Striche: gut zählbar
    const start = rnd(schritt === 10000 ? 0 : Math.ceil(10000 / spanne), Math.floor((1000000 - grosse * spanne) / spanne)) * spanne;
    const abstand = `Von ${fmt(start)} bis ${fmt(start + spanne)} sind es ${fmt(spanne)}. Dazwischen liegen 10 kleine Abschnitte, also ist <strong>jeder Abschnitt ${fmt(schritt)}</strong>.<br>Der etwas längere Strich in der Mitte ist ${fmt(start + 5 * schritt)}.`;
    const bereich = `${fmt(start)}–${fmt(start + grosse * spanne)}`;
    if (Math.random() < 0.25) {
      return {
        typ: 'numeric',
        verlaufText: `Zahlenstrahl ${bereich}: Abstand der kleinen Striche`,
        frage: `Wie groß ist der Abstand zwischen den kleinen Strichen?${svgMioStrahl(start, schritt, grosse)}`,
        antwort: schritt,
        hilfe: abstand
      };
    }
    let pos;
    do { pos = rnd(1, grosse * 10 - 1); } while (pos % 10 === 0);
    const basis = start + Math.floor(pos / 10) * spanne, k = pos % 10, ziel = start + pos * schritt;
    return {
      typ: 'numeric',
      verlaufText: `Zahlenstrahl ${bereich} (Abstand ${fmt(schritt)}): Zahl am Pfeil`,
      frage: `Welche Zahl gehört zum Pfeil?${svgMioStrahl(start, schritt, grosse, [{ pos, text: '?', farbe: '#FF6B6B' }])}`,
      antwort: ziel,
      hilfe: abstand + `<br>Der Pfeil steht ${k} Abschnitte hinter ${fmt(basis)}: ${fmt(basis)} + ${fmt(k * schritt)} = <strong>${fmt(ziel)}</strong>.`
    };
  }

  // ---- Zählen in Schritten, vorwärts UND rückwärts (Heft: rückwärts wurde vorwärts gezählt) ----
  const MIO_SCHRITTE = [
    { w: 100, name: 'Hunderterschritten', stelle: 'Hunderter' },
    { w: 1000, name: 'Tausenderschritten', stelle: 'Tausender' },
    { w: 10000, name: 'Zehntausenderschritten', stelle: 'Zehntausender' },
    { w: 100000, name: 'Hunderttausenderschritten', stelle: 'Hunderttausender' }
  ];
  function genMioSchritteFrage() {
    const s = MIO_SCHRITTE[rnd(0, 3)];
    const rueck = Math.random() < 0.55;
    let start;
    do {
      start = mioZahl(true);
      if (s.w >= 1000 && Math.random() < 0.6) start = Math.floor(start / 100) * 100;   // wie 906 200 im Heft
    } while (rueck ? start - 4 * s.w < 1000 : start + 4 * s.w > 1000000);
    const d = rueck ? -s.w : s.w;
    const gezeigt = Math.random() < 0.5 ? [start] : [start, start + d, start + 2 * d];
    const antwort = gezeigt[gezeigt.length - 1] + d;
    return {
      typ: 'numeric',
      frage: `Zähle <strong>${rueck ? 'rückwärts' : 'vorwärts'}</strong> in ${s.name}. Welche Zahl kommt als Nächstes?<br>${gross(gezeigt.map(fmt).join(', ') + ', ▢')}`,
      antwort,
      hilfe: (rueck
        ? `<strong>Rückwärts</strong> heißt: jedes Mal ${fmt(s.w)} <strong>weniger</strong> (−).`
        : `<strong>Vorwärts</strong> heißt: jedes Mal ${fmt(s.w)} <strong>mehr</strong> (+).`) +
        `<br>Schau auf die ${s.stelle}stelle – meistens ändert sich nur sie, alle anderen Ziffern bleiben gleich.<br>${gross([...gezeigt, antwort].map(fmt).join(', '))}`
    };
  }

  // ---- Ergänzen zum nächsten Tausender / Zehntausender / Hunderttausender ----
  function genMioErgaenzenFrage() {
    const z = [
      { w: 1000, name: 'Tausender' }, { w: 10000, name: 'Zehntausender' }, { w: 100000, name: 'Hunderttausender' }
    ][rnd(0, 2)];
    let n;
    do { n = Math.floor(mioZahl(true) / (z.w / 100)) * (z.w / 100); } while (n % z.w === 0);
    const ziel = Math.ceil(n / z.w) * z.w;
    return {
      typ: 'numeric',
      frage: `Ergänze zum nächsten ${z.name}.<br>${gross(`${fmt(n)} + ▢ = ${fmt(ziel)}`)}`,
      antwort: ziel - n,
      hilfe: `Wie viel fehlt von ${fmt(n)} bis ${fmt(ziel)}? Rechne in Schritten: erst bis zur nächsten vollen kleineren Stelle, dann weiter bis ${fmt(ziel)}.<br>` +
        `${gross(`${fmt(n)} + ${fmt(ziel - n)} = ${fmt(ziel)}`)}`
    };
  }

  // ---- Runden auf Vielfache von 10 … 100 000 ----
  const MIO_RUNDEN = [
    { w: 10, text: '10', achte: 'Einerstelle', gewicht: 1 },
    { w: 100, text: '100', achte: 'Zehnerstelle', gewicht: 3 },
    { w: 1000, text: `1${NNBSP}000`, achte: 'Hunderterstelle', gewicht: 3 },
    { w: 10000, text: `10${NNBSP}000`, achte: 'Tausenderstelle', gewicht: 3 },
    { w: 100000, text: `100${NNBSP}000`, achte: 'Zehntausenderstelle', gewicht: 2 }
  ];
  // Zahl mit Punkt unter der Rundungsstelle und Strich unter der Stelle rechts daneben (Buch S. 26)
  function mioMarkiert(n, stellenwert) {
    const s = String(n), L = s.length;
    let out = '';
    for (let i = 0; i < L; i++) {
      const wert = Math.pow(10, L - 1 - i);
      if (i > 0 && (L - i) % 3 === 0) out += NNBSP;
      out += wert === stellenwert ? `<span class="mio-punkt">${s[i]}</span>`
        : wert === stellenwert / 10 ? `<span class="mio-strich">${s[i]}</span>` : s[i];
    }
    return out;
  }
  function genMioRundenFrage() {
    const r = gewichtetWaehlen(MIO_RUNDEN);
    const stelle = MIO_WERTE.indexOf(r.w), dahinter = stelle + 1;
    let z, n;
    do {   // keine Zahl, die schon rund ist (470 510 auf Zehner)
      z = mioZiffern(r.w <= 10000 && Math.random() < 0.3 ? rnd(10000, 99999) : mioZahl(true));
      const fall = Math.random();
      if (fall < 0.25) z[dahinter] = Math.random() < 0.5 ? 4 : 5;                     // genau an der Grenze
      else if (fall < 0.4 && stelle > 0) {                                               // Übertrag: 96 641 ≈ 100 000
        z[stelle] = 9; z[dahinter] = rnd(5, 9);
        if (stelle > 1 && Math.random() < 0.5) z[stelle - 1] = 9;
      }
      n = ausZiffern(z);
    } while (n % r.w === 0 || n < 10000);
    const ergebnis = Math.round(n / r.w) * r.w, d = z[dahinter];
    return {
      typ: 'numeric',
      frage: `Runde auf Vielfache von ${r.text}.<br>${gross(`${fmt(n)} ≈ ▢`)}`,
      antwort: ergebnis,
      hilfe: `Punkt unter die Stelle, auf die du rundest. Dann entscheidet die Stelle rechts daneben – die <strong>${r.achte}</strong> (unterstrichen):<br>${gross(mioMarkiert(n, r.w))}<br>` +
        `Dort steht eine <strong>${d}</strong> → ${d < 5 ? '<strong>abrunden</strong> (bei 0, 1, 2, 3, 4)' : '<strong>aufrunden</strong> (bei 5, 6, 7, 8, 9)'}. Alle Stellen danach werden 0.<br>` +
        `${gross(`${fmt(n)} ≈ ${fmt(ergebnis)}`)}`
    };
  }

  // ---- Zahlenrätsel, Ziffernkarten, Bündeln ----
  function genMioRaetselFrage() {
    const arten = [
      () => ({ f: 'Wie heißt die <strong>kleinste fünfstellige</strong> Zahl?', a: 10000, h: `Fünf Stellen, vorne eine 1, dann nur Nullen: <strong>10${NNBSP}000</strong>.` }),
      () => ({ f: 'Wie heißt die <strong>größte fünfstellige</strong> Zahl?', a: 99999, h: `Fünf Stellen, überall die größte Ziffer 9: <strong>99${NNBSP}999</strong>.` }),
      () => ({ f: 'Wie heißt die <strong>kleinste sechsstellige</strong> Zahl?', a: 100000, h: `Sechs Stellen, vorne eine 1, dann nur Nullen: <strong>100${NNBSP}000</strong>.` }),
      () => ({ f: 'Wie heißt die <strong>größte sechsstellige</strong> Zahl?', a: 999999, h: `Sechs Stellen, überall eine 9: <strong>999${NNBSP}999</strong>.` }),
      () => ({ f: 'Meine Zahl ist der <strong>Vorgänger der größten fünfstelligen</strong> Zahl.', a: 99998, h: `Die größte fünfstellige Zahl ist 99${NNBSP}999. Ihr Vorgänger ist 1 weniger: <strong>99${NNBSP}998</strong>.` }),
      () => ({ f: 'Meine Zahl ist der <strong>Nachfolger der größten sechsstelligen</strong> Zahl.', a: 1000000, h: `999${NNBSP}999 und 1 mehr: <strong>1${NNBSP}000${NNBSP}000</strong> – eine Million.` }),
      () => {
        const a = Math.random() < 0.5 ? 0 : rnd(1, 4) * 100000;
        const b = a + (a === 0 ? rnd(1, 4) * 20000 : rnd(1, 2) * 200000);
        const m = (a + b) / 2;
        return { f: `Meine Zahl liegt <strong>genau in der Mitte</strong> zwischen ${fmt(a)} und ${fmt(b)}.`, a: m, h: `Der Abstand von ${fmt(a)} bis ${fmt(b)} ist ${fmt(b - a)}. Die Hälfte davon ist ${fmt((b - a) / 2)}.<br>${fmt(a)} + ${fmt((b - a) / 2)} = <strong>${fmt(m)}</strong>` };
      },
      () => {
        const ziffern = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
        const klein = Math.random() < 0.5;
        const a = Number(ziffern.slice().sort((p, q) => klein ? p - q : q - p).join(''));
        return {
          f: `Lege mit diesen Ziffernkarten die <strong>${klein ? 'kleinstmögliche' : 'größtmögliche'}</strong> Zahl:<br>${gross(ziffern.map(x => `<span class="mio-karte">${x}</span>`).join(''))}`,
          a, h: `Für die ${klein ? 'kleinste' : 'größte'} Zahl kommt die ${klein ? 'kleinste' : 'größte'} Ziffer nach vorne, dann immer die nächst${klein ? 'größere' : 'kleinere'}.<br><strong>${fmt(a)}</strong>`
        };
      },
      () => {
        const b = [
          { g: 'HT', k: 'ZT', gn: 'Hunderttausender', kn: 'Zehntausender' },
          { g: 'ZT', k: 'T', gn: 'Zehntausender', kn: 'Tausender' },
          { g: 'T', k: 'H', gn: 'Tausender', kn: 'Hunderter' }
        ][rnd(0, 2)];
        const k = rnd(1, 9);
        return { f: `Bündeln: Wie viele ${b.kn} sind es?<br>${gross(`${k} ${b.g} = ▢ ${b.k}`)}`, a: k * 10, h: `1 ${b.gn} = 10 ${b.kn}. Also: ${k} ${b.gn} = ${k * 10} ${b.kn}.` };
      },
      () => {
        const k = rnd(2, 10);
        return { f: `Eine Platte besteht aus 100${NNBSP}000 Würfeln. Wie viele Würfel sind es bei <strong>${k} Platten</strong>?`, a: k * 100000, h: `Jede Platte ist ein Hunderttausender. ${k} Hunderttausender sind <strong>${fmt(k * 100000)}</strong>.${k === 10 ? ' 10 Hunderttausender sind eine Million!' : ''}` };
      }
    ];
    const r = arten[waehleOhneWiederholung('mio-raetsel', arten.length, 4)]();
    return { typ: 'numeric', frage: r.f, antwort: r.a, hilfe: r.h };
  }

  const MIO_BEREICHE = [
    { kategorie: 'mio_runden', gen: genMioRundenFrage },
    { kategorie: 'mio_ordnen', gen: genMioOrdnenFrage },
    { kategorie: 'mio_vergleich', gen: genMioVergleichFrage },
    { kategorie: 'mio_strahl', gen: genMioZahlenstrahlFrage },
    { kategorie: 'mio_nachbar', gen: genMioNachbarFrage },
    { kategorie: 'mio_vornach', gen: genMioVorNachFrage },
    { kategorie: 'mio_schritte', gen: genMioSchritteFrage },
    { kategorie: 'mio_stellen', gen: genMioStellenwertFrage },
    { kategorie: 'mio_stellen', gen: genMioZerlegenFrage },
    { kategorie: 'mio_stellen', gen: genMioZahlwortFrage },
    { kategorie: 'mio_ergaenzen', gen: genMioErgaenzenFrage },
    { kategorie: 'mio_raetsel', gen: genMioRaetselFrage }
  ];
  // Schwerpunkte aus dem Heft (Runden, rückwärts zählen, Zahlenstrahl, Nachbarzahlen) öfter
  const MIO_BASISGEWICHT = {
    mio_runden: 3, mio_ordnen: 1.5, mio_vergleich: 1.5, mio_strahl: 2, mio_nachbar: 2, mio_vornach: 1,
    mio_schritte: 2, mio_stellen: 1.5, mio_ergaenzen: 1, mio_raetsel: 0.7
  };

  // Eine 10er-Runde: 7 verschiedene Arten (nach Gewicht gezogen) + 3 weitere nach Gewicht - so kommen die
  // Schwerpunkte und Arten, in denen Fehler passieren, öfter dran (gewichtFuerStat wie bei den Gemischten
  // Aufgaben), und trotzdem ist jede Runde bunt gemischt.
  function genMioUebung(anzahl) {
    const stats = Storage.getMatheKategorienStats();
    const proKat = {};
    MIO_BEREICHE.forEach(b => (proKat[b.kategorie] = proKat[b.kategorie] || []).push(b.gen));
    const kats = Object.keys(proKat);
    const gewicht = k => gewichtFuerStat(stats[k]) * (MIO_BASISGEWICHT[k] || 1);
    const ziehen = () => {
      let ziel = Math.random() * kats.reduce((s, k) => s + gewicht(k), 0);
      for (const k of kats) { ziel -= gewicht(k); if (ziel <= 0) return k; }
      return kats[kats.length - 1];
    };
    const auswahl = [];
    const rest = kats.slice();
    const verschieden = Math.min(rest.length, Math.max(1, anzahl - 3));
    while (auswahl.length < verschieden) {
      let ziel = Math.random() * rest.reduce((s, k) => s + gewicht(k), 0);
      let i = rest.findIndex(k => (ziel -= gewicht(k)) <= 0);
      if (i < 0) i = rest.length - 1;
      auswahl.push(rest.splice(i, 1)[0]);
    }
    while (auswahl.length < anzahl) auswahl.push(ziehen());
    shuffle(auswahl);
    for (let i = 1; i < auswahl.length; i++) {
      if (auswahl[i] !== auswahl[i - 1]) continue;
      const j = auswahl.findIndex((k, x) => x > i && k !== auswahl[i] && k !== auswahl[i - 1]);
      if (j > 0) [auswahl[i], auswahl[j]] = [auswahl[j], auswahl[i]];
    }
    // Hilfe in größerer Schrift (.mio-hilfe) – gilt auch für die neue Version einer falsch gelösten Aufgabe
    const mitGrosserHilfe = gen => () => { const f = gen(); f.hilfe = `<div class="mio-hilfe">${f.hilfe}</div>`; return f; };
    return auswahl.map(k => { const gens = proKat[k]; return erzeugeFrage(k, mitGrosserHilfe(gens[rnd(0, gens.length - 1)])); });
  }

  const AKTIVITAET_MIO = 'mathe-mio';
  function starteMioTraining() {
    const starter = () => {
      const anzahl = Storage.getTagesPensumAnzahl('mathe');
      const offen = Storage.getOffeneSession(AKTIVITAET_MIO);
      const config = { titel: 'Zahlen bis 1 000 000', wiederholeFalsche: true, aktivitaet: AKTIVITAET_MIO, pensumFach: 'mathe', ferienItem: 'mathe_mio' };
      if (offen && offen.index > 0 && offen.index < anzahl) {
        Object.assign(config, {
          anzeigeOffset: offen.index, startRichtigCount: offen.richtigCount,
          startSessionSterne: offen.sessionSterne, startVerlauf: offen.verlauf || []
        });
        App.startQuizSession('mathe', genMioUebung(anzahl - offen.index), config);
      } else {
        App.startQuizSession('mathe', genMioUebung(anzahl), config);
      }
    };
    App.setLastStarter(starter);
    starter();
  }

  // Lernseite: alles, was im Test drankommt, mit echt berechneten Beispielen
  function zeigeMioRegeln() {
    const karte = (titel, inhalt) => `<div class="regel-karte mio-regel"><strong>${titel}</strong><div>${inhalt}</div></div>`;
    const bsp = 348411, z = mioZiffern(bsp);
    const nachbarZeilen = MIO_NACHBARN.map(a => {
      const u = Math.floor(bsp / a.schritt) * a.schritt;
      return `<tr><td>${fmt(u)}</td><td>${a.kurz}</td><td>${fmt(u + a.schritt)}</td></tr>`;
    }).join('');
    const rundBsp = [[234529, 100], [96641, 1000], [76366, 10000], [356271, 100000]]
      .map(([n, w]) => `${mioMarkiert(n, w)} ≈ ${fmt(Math.round(n / w) * w)} <span class="mio-klein">(auf ${fmt(w)})</span>`).join('<br>');
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">So geht's: Zahlen bis 1 000 000</div>
      ${karte('Stellenwerttafel', `${mioTafel(z)}${gross(`${fmt(bsp)} = ${z.map((a, i) => a * MIO_WERTE[i]).filter(Boolean).map(fmt).join(' + ')}`)}<br>
        10 Einer = 1 Zehner, 10 Zehner = 1 Hunderter, 10 Hunderter = 1 Tausender, 10 Tausender = 1 Zehntausender,
        10 Zehntausender = 1 Hunderttausender, <strong>10 Hunderttausender = 1 Million (1${NNBSP}000${NNBSP}000)</strong>.`)}
      ${karte('Vorgänger und Nachfolger', `Vorgänger = 1 weniger, Nachfolger = 1 mehr.<br>${gross(`399${NNBSP}999 ← 400${NNBSP}000 → 400${NNBSP}001`)}`)}
      ${karte(`Nachbarzahlen von ${fmt(bsp)}`, `Die vollen Zehner, Hunderter … direkt davor und danach:
        <table class="mio-tafel"><tr><th>davor</th><th></th><th>danach</th></tr>${nachbarZeilen}</table>`)}
      ${karte('Vergleichen und ordnen', `Erst die Stellen zählen: Mehr Stellen = größere Zahl.<br>Gleich viele Stellen: von links Ziffer für Ziffer vergleichen. Die erste Stelle, an der sie sich unterscheiden, entscheidet.<br>
        ${gross(`461${NNBSP}0<u>2</u>8 &lt; 461${NNBSP}0<u>3</u>5`)} <span class="mio-klein">(bei den Zehnern: 2 &lt; 3)</span>`)}
      ${karte('Zahlenstrahl', `Zwischen zwei beschrifteten Strichen liegen 10 kleine Abschnitte. Hier: von 520${NNBSP}000 bis 530${NNBSP}000 sind es 10${NNBSP}000, also ist jeder Abschnitt <strong>1${NNBSP}000</strong>. Der Pfeil A zeigt auf 534${NNBSP}000.
        ${svgMioStrahl(520000, 1000, 3, [{ pos: 14, text: 'A', farbe: '#5EE59B' }])}`)}
      ${karte('Zählen in Schritten', `<strong>Vorwärts</strong> = jedes Mal mehr (+), <strong>rückwärts</strong> = jedes Mal weniger (−).<br>
        ${gross(`745${NNBSP}300, 744${NNBSP}300, 743${NNBSP}300, …`)} <span class="mio-klein">(rückwärts in Tausenderschritten)</span>`)}
      ${karte('Runden', `Bei <strong>0, 1, 2, 3, 4</strong> wird <strong>abgerundet</strong>. Bei <strong>5, 6, 7, 8, 9</strong> wird <strong>aufgerundet</strong>.<br>
        Punkt unter die Stelle, auf die du rundest. Die Stelle rechts daneben (unterstrichen) entscheidet. Alles danach wird 0.<br>${gross(rundBsp)}`)}
      <div class="weiter-row"><span class="btn-primary" onclick="Mathe.starteMioTraining()">Jetzt üben ➜</span></div>
    `);
  }

  // ============================================================
  // Schriftlich rechnen mit Zettel (12.12.2026) – Papa: „max sollte bei mathe schriftliches addieren und
  // subtrahieren üben. du gibst ihm die aufgaben und er rechnet sie auf einem zettel. ansonsten auch ein paar
  // aufgaben wie auf dem lernzettel“ (Arbeitsblatt 05.12.). Die Aufgabe steht groß nebeneinander, Max schreibt
  // sie selbst untereinander auf Papier und tippt nur das Ergebnis ein. Hilfe (2. Versuch): eine ANDERE Aufgabe
  // derselben Art, untereinander vorgerechnet (Subtraktion im Ergänzungsverfahren wie im Heft).
  // Bewusst NICHT dabei (Prüfung des Arbeitsblatts, da konnte Max einiges nicht lösen): zwei Zahlen auf einmal
  // abziehen (900 − 245 − 318), Mal über das Einmaleins hinaus ((48 + 6) · 7 = 54 · 7), Geteilt mit Ergebnis
  // über 10 (144 Bäume in 8er-Reihen = 144 : 8).
  // ============================================================
  function zahlMitStellen(stellen) { return rnd(10 ** (stellen - 1), 10 ** stellen - 1); }
  // meist 4- und 5-stellig, ab und zu 6-stellig (Zahlenraum bis 1 000 000 aus dem November)
  function zettelStellen() { const r = Math.random(); return r < 0.4 ? 4 : r < 0.8 ? 5 : 6; }
  function zifferAn(n, i) { return Math.floor(n / 10 ** i) % 10; }

  // Wie viele Spalten bekommen beim Addieren einen Übertrag? (beliebig viele Zahlen)
  function uebertragsSpalten(zahlen) {
    const breite = Math.max(...zahlen.map(z => String(z).length));
    let u = 0, n = 0;
    for (let i = 0; i < breite; i++) {
      u = Math.floor((zahlen.reduce((s, z) => s + zifferAn(z, i), 0) + u) / 10);
      if (u) n++;
    }
    return n;
  }
  // Wie oft merkt man sich beim Ergänzen (a − b) eine 1?
  function merkSpalten(a, b) {
    let m = 0, n = 0;
    for (let i = 0; i < String(a).length; i++) {
      m = zifferAn(a, i) < zifferAn(b, i) + m ? 1 : 0;
      if (m) n++;
    }
    return n;
  }

  // Immer mindestens zwei Überträge – sonst ist es keine echte Übung fürs Untereinanderschreiben.
  function zettelZweiSummanden() {
    for (;;) {
      const s = zettelStellen();
      const a = zahlMitStellen(s), b = zahlMitStellen(Math.random() < 0.6 ? s : s - 1);
      if (a + b < 1000000 && uebertragsSpalten([a, b]) >= 2) return shuffle([a, b]);
    }
  }
  // wie auf dem Arbeitsblatt (345 + 218 + 127, 1 264 + 538 + 2 107): drei Zahlen, unterschiedlich lang
  function zettelDreiSummanden() {
    for (;;) {
      const z = [zahlMitStellen(rnd(3, 4)), zahlMitStellen(3), zahlMitStellen(rnd(3, 4))];
      if (z[0] + z[1] + z[2] < 10000 && uebertragsSpalten(z) >= 2) return shuffle(z);
    }
  }
  function zettelMinus() {
    for (;;) {
      const s = zettelStellen();
      const a = zahlMitStellen(s), b = zahlMitStellen(Math.random() < 0.6 ? s : s - 1);
      if (b < a && a - b >= 100 && merkSpalten(a, b) >= 2) return [a, b];
    }
  }

  // Addition mit beliebig vielen Zahlen untereinander (der Übertrag kann bei drei Zahlen auch +2 sein)
  function htmlSpaltenAdditionMehrere(zahlen) {
    const summe = zahlen.reduce((s, z) => s + z, 0);
    const breite = String(summe).length;
    const spaltenStil = `grid-template-columns: 26px repeat(${breite}, 1fr);`;
    const hinweis = Array(breite).fill('');
    let u = 0;
    for (let i = 0; i < breite; i++) {
      u = Math.floor((zahlen.reduce((s, z) => s + zifferAn(z, i), 0) + u) / 10);
      if (u && i < breite - 1) hinweis[breite - 2 - i] = '+' + u;
    }
    const zelle = (inhalt, klasse) => `<div class="${klasse}">${inhalt}</div>`;
    const zeile = (zeichen, ziffern, klasse) =>
      `<div class="sr-zeile" style="${spaltenStil}">${zelle(zeichen, 'sr-zeichen')}${ziffern.map(d => zelle(d, klasse)).join('')}</div>`;
    let html = hinweis.some(h => h) ? zeile('', hinweis, 'sr-hinweis') : '';
    zahlen.forEach((z, k) => { html += zeile(k === zahlen.length - 1 ? '+' : '', spalteZiffern(z, breite), 'sr-ziffer'); });
    return htmlSpaltenRahmen(breite, html, summe);
  }

  function zettelFrage(rechnung) {
    return `<div class="zettel-aufgabe">${rechnung}</div>` +
      '<div class="zettel-hinweis">Schreib die Zahlen untereinander auf deinen Zettel und rechne schriftlich. Tipp dann das Ergebnis ein.</div>';
  }

  function genZettelAdditionFrage() {
    const drei = Math.random() < 0.25;
    const z = drei ? zettelDreiSummanden() : zettelZweiSummanden();
    const bsp = drei ? zettelDreiSummanden() : zettelZweiSummanden();
    return {
      typ: 'numeric',
      frage: zettelFrage(z.map(fmt).join(' + ')),
      antwort: z.reduce((s, x) => s + x, 0),
      hilfe: `<strong>So geht es – an einer anderen Aufgabe:</strong> ${bsp.map(fmt).join(' + ')}` +
        htmlSpaltenAdditionMehrere(bsp) +
        'Die Einer genau unter die Einer schreiben. Dann von rechts nach links Spalte für Spalte addieren. ' +
        'Kommt 10 oder mehr heraus, schreibst du nur die Einer hin und nimmst den Rest klein in die nächste Spalte mit.'
    };
  }

  function genZettelSubtraktionFrage() {
    const [a, b] = zettelMinus();
    const [a2, b2] = zettelMinus();
    return {
      typ: 'numeric',
      frage: zettelFrage(`${fmt(a)} − ${fmt(b)}`),
      antwort: a - b,
      hilfe: `<strong>So geht es – an einer anderen Aufgabe:</strong> ${fmt(a2)} − ${fmt(b2)}` +
        htmlSpaltenRechnung(a2, b2, '−', a2 - b2) +
        'Die kleinere Zahl genau darunter schreiben. Von rechts nach links ergänzen: von der unteren Ziffer bis zur oberen. ' +
        'Geht das nicht, ergänzt du bis zur oberen Ziffer plus 10 und merkst dir 1 – die kommt in der nächsten Spalte zur unteren Ziffer dazu.'
    };
  }

  // ---- Aufgaben wie auf dem Arbeitsblatt 05.12. (nur die, die Max lösen kann) ----
  // Nr. 4 „Die Summe von 156 und 278 ist …“ – Fachbegriff verstehen UND ausrechnen
  function genFachbegriffRechnenFrage() {
    const art = rnd(0, 3);
    const hilfe = '<strong>Summe</strong> = Ergebnis beim Plus, <strong>Differenz</strong> = Ergebnis beim Minus,<br>' +
      '<strong>Produkt</strong> = Ergebnis beim Mal, <strong>Quotient</strong> = Ergebnis beim Geteilt.<br>' +
      'Beispiel: Der Quotient von 56 und 7 ist 8, denn 56 : 7 = 8.';
    if (art === 0) { const a = rnd(120, 480), b = rnd(110, 480); return { typ: 'numeric', frage: `Die <strong>Summe</strong> von ${a} und ${b} ist …`, antwort: a + b, hilfe }; }
    if (art === 1) { const a = rnd(45, 99), b = rnd(12, a - 15); return { typ: 'numeric', frage: `Die <strong>Differenz</strong> von ${a} und ${b} ist …`, antwort: a - b, hilfe }; }
    const x = rnd(3, 9), y = rnd(3, 9);
    if (art === 2) return { typ: 'numeric', frage: `Das <strong>Produkt</strong> von ${x} und ${y} ist …`, antwort: x * y, hilfe };
    return { typ: 'numeric', frage: `Der <strong>Quotient</strong> von ${x * y} und ${y} ist …`, antwort: x, hilfe };
  }

  // Nr. 5 Textaufgaben vom Weihnachtsmarkt – alles im Einmaleins, Ergebnis unter 50 €
  const MARKT_WAREN = [
    { name: 'Becher Kinderpunsch', preis: [2, 3] }, { name: 'Lebkuchenherzen', preis: [2, 4] },
    { name: 'Tüten gebrannte Mandeln', preis: [3, 5] }, { name: 'Crêpes', preis: [3, 4] },
    { name: 'Bratwürste', preis: [3, 4] }, { name: 'Christbaumkugeln', preis: [2, 5] }
  ];
  function marktEinkauf() {
    for (;;) {
      const [w1, w2] = shuffle(MARKT_WAREN.slice()).slice(0, 2);
      const n1 = rnd(2, 5), n2 = rnd(2, 5), p1 = rnd(...w1.preis), p2 = rnd(...w2.preis);
      const summe = n1 * p1 + n2 * p2;
      const schein = summe < 20 ? 20 : 50;
      if (summe < 50 && schein - summe >= 2) return { w1, w2, n1, n2, p1, p2, summe, schein };
    }
  }
  function genMarktRueckgeldFrage() {
    const e = marktEinkauf(), b = marktEinkauf();
    return {
      typ: 'numeric',
      frage: `Weihnachtsmarkt: Du kaufst ${e.n1} ${e.w1.name} zu je ${e.p1} € und ${e.n2} ${e.w2.name} zu je ${e.p2} €. ` +
        `Du bezahlst mit einem ${e.schein}-€-Schein. Wie viel Euro bekommst du zurück?`,
      antwort: e.schein - e.summe,
      hilfe: `<strong>Beispiel:</strong> ${b.n1} ${b.w1.name} zu je ${b.p1} € und ${b.n2} ${b.w2.name} zu je ${b.p2} €, bezahlt mit ${b.schein} €.<br>` +
        `1. Erst jede Ware: ${b.n1} · ${b.p1} € = ${b.n1 * b.p1} € und ${b.n2} · ${b.p2} € = ${b.n2 * b.p2} €.<br>` +
        `2. Zusammen: ${b.n1 * b.p1} € + ${b.n2 * b.p2} € = ${b.summe} €.<br>` +
        `3. Rückgeld: ${b.schein} € − ${b.summe} € = <strong>${b.schein - b.summe} €</strong>.`
    };
  }
  function genMarktReihenFrage() {
    const r = rnd(3, 9), k = rnd(3, 9), r2 = rnd(3, 9), k2 = rnd(3, 9);
    if (Math.random() < 0.5) {
      return {
        typ: 'numeric',
        frage: `Ein Händler hat ${r * k} Weihnachtsbäume. Er stellt sie in Reihen zu je ${k} Bäumen auf. Wie viele Reihen werden es?`,
        antwort: r,
        hilfe: `<strong>Beispiel:</strong> ${r2 * k2} Bäume, je ${k2} in einer Reihe.<br>Wie oft passt ${k2} in ${r2 * k2}? ${r2 * k2} : ${k2} = <strong>${r2}</strong> Reihen.`
      };
    }
    return {
      typ: 'numeric',
      frage: `Auf dem Weihnachtsmarkt stehen ${r} Reihen mit je ${k} Buden. Wie viele Buden sind es zusammen?`,
      antwort: r * k,
      hilfe: `<strong>Beispiel:</strong> ${r2} Reihen mit je ${k2} Buden: ${r2} · ${k2} = <strong>${r2 * k2}</strong> Buden.`
    };
  }

  const ZETTEL_BEREICHE = [
    { kategorie: 'zettel_plus', gen: genZettelAdditionFrage },
    { kategorie: 'zettel_minus', gen: genZettelSubtraktionFrage }
  ];
  // „ein paar Aufgaben wie auf dem Lernzettel“: Nr. 1 Punkt vor Strich/Klammern, Nr. 3 Nachbarzahlen + Runden,
  // Nr. 4 Fachbegriffe, Nr. 5 Weihnachtsmarkt (Nr. 2 = die Zettel-Aufgaben selbst)
  const ARBEITSBLATT_BEREICHE = [
    { kategorie: 'punktstrich', gen: genPunktVorStrichFrage },
    { kategorie: 'klammern', gen: genKlammernFrage },
    { kategorie: 'mio_vornach', gen: genMioVorNachFrage },
    { kategorie: 'mio_runden', gen: genMioRundenFrage },
    { kategorie: 'fachbegriff_rechnen', gen: genFachbegriffRechnenFrage },
    { kategorie: 'markt', gen: genMarktRueckgeldFrage },
    { kategorie: 'markt', gen: genMarktReihenFrage }
  ];

  // Eine Runde: 6 von 10 auf dem Zettel (Plus und Minus abwechselnd), dazu verschiedene Arbeitsblatt-Arten –
  // verteilt, damit nicht alle Zettel-Aufgaben am Stück kommen (Z A Z Z A Z Z A Z A).
  function genZettelUebung(anzahl) {
    const stats = Storage.getMatheKategorienStats();
    const zettel = Math.max(1, Math.round(anzahl * 0.6));
    const blatt = anzahl - zettel;
    const plusZuerst = Math.random() < 0.5;
    const zettelFragen = Array.from({ length: zettel }, (_, i) =>
      ZETTEL_BEREICHE[(i + (plusZuerst ? 0 : 1)) % 2]);
    const proKat = {};
    ARBEITSBLATT_BEREICHE.forEach(b => (proKat[b.kategorie] = proKat[b.kategorie] || []).push(b.gen));
    const rest = Object.keys(proKat);
    const blattFragen = [];
    while (blattFragen.length < blatt) {
      if (!rest.length) rest.push(...Object.keys(proKat));
      let ziel = Math.random() * rest.reduce((s, k) => s + gewichtFuerStat(stats[k]), 0);
      let i = rest.findIndex(k => (ziel -= gewichtFuerStat(stats[k])) <= 0);
      if (i < 0) i = rest.length - 1;
      const k = rest.splice(i, 1)[0];
      blattFragen.push({ kategorie: k, gen: proKat[k][rnd(0, proKat[k].length - 1)] });
    }
    const folge = [];
    for (let i = 0; i < anzahl; i++) {
      const brauchtBlatt = blattFragen.length && (i % 3 === 1 || anzahl - i <= blattFragen.length);
      folge.push(brauchtBlatt || !zettelFragen.length ? blattFragen.shift() : zettelFragen.shift());
    }
    const mitGrosserHilfe = gen => () => { const f = gen(); f.hilfe = `<div class="mio-hilfe">${f.hilfe}</div>`; return f; };
    return folge.map(b => erzeugeFrage(b.kategorie, mitGrosserHilfe(b.gen)));
  }

  const AKTIVITAET_ZETTEL = 'mathe-zettel';
  function starteZettelTraining() {
    const starter = () => {
      const anzahl = Storage.getTagesPensumAnzahl('mathe');
      const offen = Storage.getOffeneSession(AKTIVITAET_ZETTEL);
      const config = { titel: 'Schriftlich rechnen', wiederholeFalsche: true, aktivitaet: AKTIVITAET_ZETTEL, pensumFach: 'mathe', ferienItem: 'mathe_zettel' };
      if (offen && offen.index > 0 && offen.index < anzahl) {
        Object.assign(config, {
          anzeigeOffset: offen.index, startRichtigCount: offen.richtigCount,
          startSessionSterne: offen.sessionSterne, startVerlauf: offen.verlauf || []
        });
        App.startQuizSession('mathe', genZettelUebung(anzahl - offen.index), config);
      } else {
        App.startQuizSession('mathe', genZettelUebung(anzahl), config);
      }
    };
    App.setLastStarter(starter);
    starter();
  }

  // Lernseite „So geht’s“: beide Rechenwege untereinander, mit echt berechneten Beispielen
  function zeigeZettelRegeln() {
    const karte = (titel, inhalt) => `<div class="regel-karte mio-regel"><strong>${titel}</strong><div>${inhalt}</div></div>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">So geht’s: schriftlich rechnen</div>
      ${karte('Plus untereinander', `Einer unter Einer, Zehner unter Zehner … Dann von rechts nach links addieren. Ab 10 schreibst du nur die Einer hin, der Rest wandert klein in die nächste Spalte.
        <div class="mio-hilfe">${htmlSpaltenAdditionMehrere([46385, 27948])}</div>`)}
      ${karte('Drei Zahlen untereinander', `Genauso – nur steht jetzt manchmal eine 2 als Übertrag da.
        <div class="mio-hilfe">${htmlSpaltenAdditionMehrere([1264, 538, 2107])}</div>`)}
      ${karte('Minus untereinander (ergänzen)', `Von rechts nach links: von der unteren Ziffer bis zur oberen ergänzen. Geht das nicht, ergänzt du bis zur oberen Ziffer plus 10 und merkst dir 1. Die 1 kommt in der nächsten Spalte zur unteren Ziffer dazu.
        <div class="mio-hilfe">${htmlSpaltenRechnung(73402, 28657, '−', 73402 - 28657)}</div>`)}
      <div class="weiter-row"><span class="btn-primary" onclick="Mathe.starteZettelTraining()">Jetzt üben ➜</span></div>
    `);
  }

  // ============================================================
  // Schriftlich subtrahieren – Aufgabe für jeden Tag (22.12.2026). Papa: „Das sind neue Matheaufgaben, die soll Max
  // jetzt jeden Tag lernen müssen. Also mach es ihm zum Task. Achte bitte darauf, dass der Zahlenbereich ihn nicht
  // überfordert, also so ist wie in den Aufgaben. … ersetze die anderen normalen Matheaufgaben“ und „die Matheaufgaben
  // sollten so sein, dass er Nebenrechnungen nebenher auf einem Blatt machen soll“.
  // Quelle (7 Fotos): Schülerbuch S. 45–47, Arbeitsheft „Schriftliches Subtrahieren“, „Subtrahieren mit zwei
  // Subtrahenden“ (S. 28) und „Addieren und Subtrahieren“. Max rechnet jede Aufgabe auf seinem Blatt und tippt nur das
  // Ergebnis ein. Zahlenraum wie im Buch: Minuend 4- bis 6-stellig (bis 999 999), Subtrahenden 2- bis 6-stellig,
  // Ergebnis nie negativ. Arten: ein Subtrahend (oft mit Quersumme zur Kontrolle), zwei Subtrahenden (Klara schrittweise
  // oder Leo in einer Aufgabe), Fehler finden und berichtigen, fehlende Ziffer, Textaufgaben (Minuend/Subtrahend/
  // Differenz, „subtrahiere … von …“, „um … kleiner als …“, Lager), Rückgeld mit Euro und Cent, Rechenketten.
  // Jede Frage trägt f.pruef – tests/pruefe_matheaufgaben_schwierigkeit.js rechnet damit rückwärts nach.
  // ============================================================
  const BLATT_HINWEIS = 'Rechne auf deinem Blatt. Tipp dann nur das Ergebnis ein.';
  const NBSP = '\u00a0';
  function quersumme(n) { return String(n).split('').reduce((s, d) => s + Number(d), 0); }
  function quersummeText(n) { return `Quersumme von ${fmt(n)}: ${String(n).split('').join(' + ')} = <strong>${quersumme(n)}</strong>`; }
  // { wert: gewicht } -> zufälliger wert (als Zahl, wenn der Schlüssel eine Zahl ist)
  function waehleNach(gewichte) {
    const eintraege = Object.entries(gewichte);
    let ziel = Math.random() * eintraege.reduce((s, [, g]) => s + g, 0);
    let w = eintraege[eintraege.length - 1][0];
    for (const [k, g] of eintraege) { if ((ziel -= g) <= 0) { w = k; break; } }
    return /^\d+$/.test(w) ? Number(w) : w;
  }

  // Ergänzen wie Leo und wie Max im Heft: je Spalte die unteren Ziffern plus Merkzahl zusammenzählen und bis zur oberen
  // Ziffer ergänzen. Reicht das nicht, bis zur oberen Ziffer + 10 (bei zwei Subtrahenden manchmal + 20) – die 1 (2)
  // kommt als Merkzahl in die nächste Spalte. merk[i] = Merkzahl, die in Spalte i dazukommt (i = 0: Einer).
  function minusMerkzahlen(a, subs) {
    const breite = String(a).length;
    const merk = Array(breite + 1).fill(0);
    for (let i = 0; i < breite; i++) {
      const unten = subs.reduce((s, b) => s + zifferAn(b, i), 0) + merk[i];
      const oben = zifferAn(a, i);
      merk[i + 1] = oben >= unten ? 0 : Math.ceil((unten - oben) / 10);
    }
    return merk;
  }
  function anzahlMerk(a, subs) { return minusMerkzahlen(a, subs).filter(Boolean).length; }

  // Untereinander wie im Heft: Minuend, Subtrahenden, darunter klein die Merkzahlen (opt.merk), Strich, Ergebnis.
  // opt.zellen[k] ersetzt die Zellen der k-ten Zeile (0 = Minuend, letzte = Ergebnis), z. B. mit einem Kästchen.
  function minusGitter(a, subs, ergebnis, opt) {
    opt = opt || {};
    const breite = Math.max(...[a].concat(subs, [ergebnis]).map(x => String(x).length));
    const stil = `grid-template-columns: 26px repeat(${breite}, 1fr);`;
    const zeile = (zeichen, zellen, klasse) => `<div class="sr-zeile" style="${stil}"><div class="sr-zeichen">${zeichen}</div>` +
      zellen.map(c => `<div class="${klasse}">${c}</div>`).join('') + '</div>';
    const zellen = (n, k) => (opt.zellen && opt.zellen[k]) || spalteZiffern(n, breite);
    let html = zeile('', zellen(a, 0), 'sr-ziffer');
    subs.forEach((b, k) => { html += zeile('−', zellen(b, k + 1), 'sr-ziffer'); });
    if (opt.merk) {
      const merk = minusMerkzahlen(a, subs);
      html += zeile('', Array.from({ length: breite }, (_, j) => merk[breite - 1 - j] || ''), 'sr-hinweis sr-merk');
    }
    html += '<div class="sr-strich" style="margin-left:26px;"></div>';
    html += zeile('', zellen(ergebnis, subs.length + 1), 'sr-ziffer sr-ergebnis');
    return `<div class="sr-rechnung">${html}</div>`;
  }

  // Die Spalten von rechts in Worten, so wie Leo es im Buch sagt: „5 + 4 = 9, bis 16 fehlen 7, ich schreibe 7, merke 1.“
  // Erklärt wird bis zu der Spalte, in der die erste Merkzahl dazukommt (höchstens die vier rechten Spalten).
  const SPALTEN_NAMEN = ['Einer', 'Zehner', 'Hunderter', 'Tausender', 'Zehntausender', 'Hunderttausender'];
  function ergaenzenErklaerung(a, subs) {
    const merk = minusMerkzahlen(a, subs);
    const ersteMerk = merk.findIndex((m, i) => i > 0 && m > 0);
    const bis = Math.min(String(a).length - 1, 3, ersteMerk > 0 ? ersteMerk : 1);
    const saetze = [];
    for (let i = 0; i <= bis; i++) {
      const teile = subs.filter(b => String(b).length > i).map(b => zifferAn(b, i)).concat(merk[i] ? [merk[i]] : []);
      const unten = teile.reduce((s, x) => s + x, 0), ziel = zifferAn(a, i) + 10 * merk[i + 1];
      const anfang = teile.length > 1 ? `${teile.join(' + ')} = ${unten}, bis ${ziel}` : `von ${unten} bis ${ziel}`;
      saetze.push(`<strong>${SPALTEN_NAMEN[i]}:</strong> ${anfang} fehlen ${ziel - unten}. ` +
        `Ich schreibe ${ziel - unten}${merk[i + 1] ? `, merke ${merk[i + 1]}` : ''}.`);
    }
    return `<div class="minus-schritte">${saetze.join('<br>')}<br>So geht es Spalte für Spalte weiter bis ganz links.</div>`;
  }

  function blattFrage(rechnung, zusatz) {
    return `<div class="zettel-aufgabe">${rechnung}</div>` + (zusatz ? `<div class="minus-kontrolle">${zusatz}</div>` : '') +
      `<div class="zettel-hinweis">${BLATT_HINWEIS}</div>`;
  }

  // ---- Zahlen wie im Buch ----
  // Minuend meist 5- oder 6-stellig, ab und zu 4-stellig
  function minusStellen() { return waehleNach({ 4: 2, 5: 3.5, 6: 4.5 }); }
  // Subtrahend gleich lang bis 3 Stellen kürzer (632 894 − 291 475, 149 635 − 7 638, 96 405 − 897, 7 423 − 96)
  function subtrahendStellen(s, mindestens) { return Math.max(mindestens || 2, s - waehleNach({ 0: 4, 1: 3, 2: 1.5, 3: 1.5 })); }
  // ab und zu Nullen im Minuenden (945 600, 76 008, 610 000 im Buch)
  function mitNullen(n) {
    const z = String(n).split('');
    for (let k = rnd(1, 2); k > 0; k--) z[rnd(1, z.length - 1)] = '0';
    return Number(z.join(''));
  }
  // Hunderterzahl mit `stellen` Stellen (3 400, 11 500, 20 100)
  function hunderterZahl(stellen) { return rnd(10 ** (stellen - 3), 10 ** (stellen - 2) - 1) * 100; }

  // Ein Subtrahend, mindestens zwei Spalten mit Merkzahl – sonst übt es das Untereinanderrechnen nicht.
  function minusEinfachZahlen(stellen) {
    for (;;) {
      const s = stellen || minusStellen();
      let a = zahlMitStellen(s);
      if (Math.random() < 0.25) a = mitNullen(a);
      const b = zahlMitStellen(subtrahendStellen(s));
      if (b < a && a - b >= 100 && anzahlMerk(a, [b]) >= 2) return [a, b];
    }
  }
  // Zwei Subtrahenden wie auf AH S. 28 / SB S. 47: beide groß (612 854 − 182 421 − 203 456), beide klein
  // (680 854 − 4 182 − 6 543) oder gemischt (866 654 − 804 − 793 560); ab und zu oben eine glatte Zahl (10 000).
  function minusZweiZahlen(stellen) {
    for (;;) {
      const s = stellen || minusStellen();
      const a = Math.random() < 0.12 ? rnd(1, 9) * 10 ** (s - 1) : zahlMitStellen(s);
      const b = zahlMitStellen(subtrahendStellen(s, 3)), c = zahlMitStellen(subtrahendStellen(s, 3));
      if (a - b - c >= 100 && anzahlMerk(a, [b, c]) >= 2) return [a, b, c];
    }
  }

  // ---- 1. Ein Subtrahend, oft mit Quersumme zur Kontrolle (SB S. 45/46, AH „Schriftliches Subtrahieren“) ----
  function genMinusEinfachFrage() {
    const [a, b] = minusEinfachZahlen(), [a2, b2] = minusEinfachZahlen();
    const d = a - b, mitQs = Math.random() < 0.5;
    return {
      typ: 'numeric',
      frage: blattFrage(`${fmt(a)} − ${fmt(b)}`, mitQs ? `Kontrolle: Die Quersumme vom Ergebnis ist <strong>${quersumme(d)}</strong>.` : ''),
      antwort: d,
      pruef: { rechnung: `${a} − ${b}`, wert: d },
      hilfe: `<strong>So geht es – an einer anderen Aufgabe:</strong> ${fmt(a2)} − ${fmt(b2)}` +
        minusGitter(a2, [b2], a2 - b2, { merk: true }) + ergaenzenErklaerung(a2, [b2]) +
        (mitQs ? `<br>Kontrolle: ${quersummeText(a2 - b2)}` : '')
    };
  }

  // ---- 2. Zwei Subtrahenden (AH S. 28, SB S. 47 Klara/Lisa/Leo) ----
  function genMinusZweiFrage() {
    const [a, b, c] = minusZweiZahlen(), [a2, b2, c2] = minusZweiZahlen();
    const d = a - b - c;
    return {
      typ: 'numeric',
      frage: blattFrage(`${fmt(a)} − ${fmt(b)} − ${fmt(c)}`, 'Zwei Zahlen abziehen: Schritt für Schritt oder in einer Aufgabe.'),
      antwort: d,
      pruef: { rechnung: `${a} − ${b} − ${c}`, wert: d },
      hilfe: `<strong>In einer Aufgabe wie Leo – an einer anderen Aufgabe:</strong> ${fmt(a2)} − ${fmt(b2)} − ${fmt(c2)}` +
        minusGitter(a2, [b2, c2], a2 - b2 - c2, { merk: true }) + ergaenzenErklaerung(a2, [b2, c2]) +
        `<br><strong>Oder Schritt für Schritt wie Klara:</strong> ${fmt(a2)} − ${fmt(b2)} = ${fmt(a2 - b2)}, ` +
        `dann ${fmt(a2 - b2)} − ${fmt(c2)} = ${fmt(a2 - b2 - c2)}.`
    };
  }

  // ---- 3. Textaufgaben (SB S. 45 Nr. 4, S. 46 Nr. 1, S. 47 Nr. 1, AH S. 28 Nr. 4) ----
  const MINUS_TEXTE = [
    () => { const [a, b] = minusEinfachZahlen(rnd(5, 6)); return { a, subs: [b],
      text: `Subtrahiere ${fmt(b)} von ${fmt(a)}.${Math.random() < 0.5 ? ' Wie heißt die Differenz?' : ''}`,
      tipp: `„Subtrahiere ${fmt(b)} von ${fmt(a)}“ heißt: ${fmt(a)} − ${fmt(b)}. Die Zahl nach „von“ steht oben.` }; },
    () => { const [a, b] = minusEinfachZahlen(rnd(5, 6)); return { a, subs: [b],
      text: `Der Minuend heißt ${fmt(a)}, der Subtrahend ${fmt(b)}. Berechne die Differenz.`,
      tipp: 'Minuend − Subtrahend = Differenz. Der Minuend steht oben.' }; },
    () => { for (;;) { const a = zahlMitStellen(5), b = hunderterZahl(rnd(4, 5)); if (a - b >= 1000) return { a, subs: [b],
      text: `Die Zahl ist um ${fmt(b)} kleiner als ${fmt(a)}. Wie heißt die Zahl?`,
      tipp: `„Um ${fmt(b)} kleiner als ${fmt(a)}“ heißt: ${fmt(a)} − ${fmt(b)}.` }; } },
    () => { for (;;) { const a = zahlMitStellen(4), b = zahlMitStellen(3), c = zahlMitStellen(3);
      if (a - b - c >= 100 && anzahlMerk(a, [b, c]) >= 2) return { a, subs: [b, c],
        text: `Der Minuend ist ${fmt(a)}, die Subtrahenden sind ${fmt(b)} und ${fmt(c)}. Berechne die Differenz.`,
        tipp: 'Minuend − 1. Subtrahend − 2. Subtrahend = Differenz.' }; } },
    () => { for (;;) { const a = [10000, 20000, 50000][rnd(0, 2)], b = zahlMitStellen(4), c = zahlMitStellen(4);
      if (a - b - c >= 100) return { a, subs: [b, c],
        text: `Subtrahiere ${fmt(b)} und ${fmt(c)} von ${fmt(a)}.`,
        tipp: `Das heißt: ${fmt(a)} − ${fmt(b)} − ${fmt(c)}. Die Zahl nach „von“ steht oben.` }; } },
    () => { const [a, b, c] = minusZweiZahlen(rnd(4, 5)); return { a, subs: [b, c],
      text: `Im Großhandel lagern ${fmt(a)} Lernspiele. ${fmt(b)} Spiele werden an Geschäfte geliefert und ${fmt(c)} Spiele online verkauft. Wie viele Spiele sind noch im Lager?`,
      tipp: 'Aus dem Lager geht zweimal etwas weg: Lager − an Geschäfte − online.' }; },
    () => { for (;;) {
      const tische = Math.random() < 0.5;
      const a = tische ? zahlMitStellen(5) : hunderterZahl(5), b = tische ? zahlMitStellen(4) : hunderterZahl(rnd(4, 5));
      if (a - b >= 1000 && anzahlMerk(a, [b]) >= 1) return { a, subs: [b],
        text: `In einem Lager stehen ${fmt(a)} ${tische ? 'Schultische' : 'Stühle'}. Ein Möbelhaus kauft ${fmt(b)} ${tische ? 'Tische' : 'Stühle'}. Wie viele ${tische ? 'Tische' : 'Stühle'} bleiben im Lager?`,
        tipp: 'Was das Möbelhaus kauft, geht vom Lager weg: Lager − gekauft.' }; } },
    // „Berechne den Unterschied“ (AH Nr. 3: Umfang Erde/Mond) – echte Zahlen, gerundet wie im Buch
    () => { const [satz, a, b] = [
        [x => `Der Umfang der Erde beträgt etwa ${x(40075)} km, der Umfang des Mondes etwa ${x(10920)} km.`, 40075, 10920],
        [x => `Der Mount Everest ist ${x(8849)} m hoch, die Zugspitze ${x(2962)} m.`, 8849, 2962],
        [x => `Die Donau ist etwa ${x(2857)} km lang, der Rhein etwa ${x(1233)} km.`, 2857, 1233]
      ][rnd(0, 2)];
      return { a, subs: [b], text: `${satz(fmt)} Berechne den Unterschied.`,
        tipp: '„Unterschied“ heißt: größere Zahl − kleinere Zahl. Die größere Zahl steht oben.' }; },
    () => { const [a, b] = minusEinfachZahlen(rnd(5, 6)); const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
      return { a, subs: [b], text: `Wie groß ist der Unterschied zwischen ${fmt(x)} und ${fmt(y)}?`,
        tipp: '„Unterschied“ heißt: größere Zahl − kleinere Zahl. Die größere Zahl schreibst du oben hin – egal, welche zuerst genannt wird.' }; }
  ];
  function genMinusTextFrage() {
    const t = MINUS_TEXTE[rnd(0, MINUS_TEXTE.length - 1)]();
    const d = t.subs.reduce((r, b) => r - b, t.a);
    return {
      typ: 'numeric',
      frage: `<div class="minus-text">${t.text}</div><div class="zettel-hinweis">${BLATT_HINWEIS}</div>`,
      verlaufText: t.text,
      antwort: d,
      pruef: { rechnung: [t.a].concat(t.subs).join(' − '), wert: d },
      hilfe: `${t.tipp}<br>Die Rechnung: <strong>${[t.a].concat(t.subs).map(fmt).join(' − ')} = ?</strong><br>Schreib sie untereinander auf dein Blatt und rechne.`
    };
  }

  // ---- 4. Fehler finden und berichtigen (AH „Markiere die Fehler und berichtige“, SB S. 46 Nr. 5) ----
  // Mila hat gerechnet – meist mit einem typischen Fehler: Merkzahl vergessen, in einer Spalte die kleinere von der
  // größeren Ziffer abgezogen oder sich in einer Spalte um 1 verrechnet. Etwa jede vierte stimmt.
  function rechneMitFehler(a, b, spalte, art) {
    let merk = 0, erg = 0;
    for (let i = 0; i < String(a).length; i++) {
      const o = zifferAn(a, i), u = zifferAn(b, i) + (i === spalte && art === 'vergessen' ? 0 : merk);
      let z;
      if (i === spalte && art === 'umgedreht' && o < u) { z = u - o; merk = 0; }
      else { z = o >= u ? o - u : o + 10 - u; merk = o >= u ? 0 : 1; }
      if (i === spalte && art === 'verrechnet') z = (z + (Math.random() < 0.5 ? 1 : 9)) % 10;
      if (z > 9) return null;
      erg += z * 10 ** i;
    }
    return merk ? null : erg;
  }
  function genMinusFehlerFrage() {
    for (;;) {
      const [a, b] = minusEinfachZahlen();
      const d = a - b;
      let gezeigt = d;
      if (Math.random() >= 0.25) {
        const merk = minusMerkzahlen(a, [b]);
        const art = waehleNach({ vergessen: 2, umgedreht: 1.5, verrechnet: 1 });
        const spalten = [...Array(String(a).length).keys()].filter(i =>
          art === 'vergessen' ? merk[i] > 0 : art === 'umgedreht' ? zifferAn(a, i) < zifferAn(b, i) + merk[i] : true);
        if (!spalten.length) continue;
        gezeigt = rechneMitFehler(a, b, spalten[rnd(0, spalten.length - 1)], art);
        if (gezeigt === null || gezeigt === d || String(gezeigt).length !== String(d).length) continue;
      }
      const [a2, b2] = minusEinfachZahlen();
      return {
        typ: 'numeric',
        frage: '<div class="minus-text"><strong>Fehler gesucht!</strong> So hat Mila gerechnet. Rechne auf deinem Blatt nach.</div>' +
          `<div class="minus-gitter">${minusGitter(a, [b], gezeigt)}</div>` +
          '<div class="zettel-hinweis">Tipp das richtige Ergebnis ein – auch wenn Mila richtig gerechnet hat.</div>',
        verlaufText: `Fehler suchen: ${fmt(a)} − ${fmt(b)} = ${fmt(gezeigt)} (${gezeigt === d ? 'stimmt' : 'falsch'})`,
        antwort: d,
        pruef: { rechnung: `${a} − ${b}`, wert: d, gezeigt },
        hilfe: 'Prüfe Spalte für Spalte von rechts – hat Mila die Merkzahl mitgerechnet? ' +
          'Oder mach die Probe mit Plus: Ergebnis + untere Zahl muss die obere Zahl geben.<br>' +
          `<strong>Beispiel:</strong> ${fmt(a2)} − ${fmt(b2)} = ${fmt(a2 - b2)}, denn ${fmt(a2 - b2)} + ${fmt(b2)} = ${fmt(a2)}.` +
          minusGitter(a2, [b2], a2 - b2, { merk: true })
      };
    }
  }

  // ---- 5. Fehlende Ziffer (SB S. 46 Nr. 6) – hier immer genau EIN Kästchen, Max tippt die Ziffer ----
  function genMinusLueckeFrage() {
    const [a, b] = minusEinfachZahlen();
    const c = a - b, zahlen = [a, b, c];
    const zeile = rnd(0, 2), s = String(zahlen[zeile]), pos = rnd(0, s.length - 1);
    const breite = String(a).length;
    const zellen = zahlen.map(n => spalteZiffern(n, breite));
    zellen[zeile][breite - s.length + pos] = '<span class="sr-luecke"></span>';
    const muster = zahlen.map((n, k) => k === zeile ? s.slice(0, pos) + '▢' + s.slice(pos + 1) : String(n));
    const [a2, b2] = minusEinfachZahlen();
    const tipp = [
      `Die Ziffer fehlt <strong>oben</strong>. Mach die Probe mit Plus: untere Zahl + Ergebnis = obere Zahl. Beispiel: ${fmt(b2)} + ${fmt(a2 - b2)} = ${fmt(a2)}.`,
      `Die Ziffer fehlt <strong>in der Mitte</strong>. Rechne: obere Zahl − Ergebnis = untere Zahl. Beispiel: ${fmt(a2)} − ${fmt(a2 - b2)} = ${fmt(b2)}.`,
      `Die Ziffer fehlt <strong>im Ergebnis</strong>. Rechne die Aufgabe ganz normal untereinander – dann siehst du die Ziffer. Beispiel: ${fmt(a2)} − ${fmt(b2)} = ${fmt(a2 - b2)}.`
    ][zeile];
    return {
      typ: 'numeric',
      frage: '<div class="minus-text"><strong>Finde die fehlende Ziffer.</strong> Welche Ziffer gehört in das Kästchen?</div>' +
        `<div class="minus-gitter">${minusGitter(a, [b], c, { zellen })}</div>` +
        '<div class="zettel-hinweis">Rechne auf deinem Blatt. Tipp dann nur die eine Ziffer ein.</div>',
      verlaufText: `Fehlende Ziffer: ${muster[0]} − ${muster[1]} = ${muster[2]}`,
      antwort: Number(s[pos]),
      pruef: { gleichung: `${muster[0]} − ${muster[1]} = ${muster[2]}` },
      hilfe: tipp
    };
  }

  // ---- 6. Rückgeld mit Euro und Cent (AH „Addieren und Subtrahieren“ Nr. 2: Leo, Anna, Max, Lisa) ----
  // Preise wie im Heft (2,05 €, 32,95 €, 120,50 €), immer auf 5 Cent; bezahlt wird mit dem nächsten passenden Betrag.
  // Max tippt das Rückgeld mit Komma ein (Komma-Taste nur bei diesen Aufgaben, f.komma; antwort in Cent).
  const GELD_LAEDEN = [
    { waren: [['einen Bleistift', 85, 245], ['einen Spitzer', 150, 395], ['ein Heft', 95, 190], ['ein Lineal', 120, 280],
      ['einen Kleber', 125, 295], ['einen Radiergummi', 60, 150]], zahlungen: [5, 10, 20], bisZu: 3 },
    { waren: [['einen Pullover', 1995, 3995], ['eine Hose', 1295, 3495], ['ein T-Shirt', 795, 1595], ['eine Mütze', 595, 1295]],
      zahlungen: [50, 100], bisZu: 2 },
    { waren: [['einen Rucksack', 3950, 12050], ['ein Buch', 795, 1680], ['einen Fußball', 1495, 2995], ['eine Federmappe', 1250, 2450]],
      zahlungen: [50, 100, 150, 200], bisZu: 2 }
  ];
  const GELD_KINDER = ['Leo', 'Anna', 'Lisa', 'Max', 'Klara', 'Amir'];
  function euro(cent) { return `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, '0')}${NBSP}€`; }
  function geldEinkauf() {
    for (;;) {
      const laden = GELD_LAEDEN[rnd(0, GELD_LAEDEN.length - 1)];
      const waren = shuffle(laden.waren.slice()).slice(0, rnd(1, laden.bisZu))
        .map(([name, min, max]) => ({ name, preis: Math.round(rnd(min, max) / 5) * 5 }));
      const summe = waren.reduce((s, w) => s + w.preis, 0);
      const zahlung = (laden.zahlungen.find(z => z * 100 - summe >= 5) || 0) * 100;
      if (zahlung) return { kind: GELD_KINDER[rnd(0, GELD_KINDER.length - 1)], waren, summe, zahlung, rueck: zahlung - summe };
    }
  }
  function warenText(waren) {
    const teile = waren.map(w => `${w.name} für ${euro(w.preis)}`);
    return teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile[teile.length - 1]}` : teile[0];
  }
  function genMinusGeldFrage() {
    const e = geldEinkauf(), b = geldEinkauf();
    const schritte = b.waren.length > 1
      ? `1. Erst zusammenrechnen: ${b.waren.map(w => euro(w.preis)).join(' + ')} = ${euro(b.summe)}.<br>2. Dann abziehen: `
      : 'Rechne: ';
    return {
      typ: 'numeric',
      komma: true,
      frage: `<div class="minus-text">${e.kind} kauft ${warenText(e.waren)}. ${e.kind} bezahlt mit ${e.zahlung / 100}${NBSP}€. ` +
        `Wie viel Geld bekommt ${e.kind} zurück?</div>` +
        '<div class="zettel-hinweis">Rechne auf deinem Blatt – Komma unter Komma. Tipp das Ergebnis mit Komma ein, zum Beispiel 4,05.</div>',
      verlaufText: `Rückgeld: ${e.kind} kauft ${warenText(e.waren)}, bezahlt mit ${e.zahlung / 100} €`,
      antwort: e.rueck,
      antwortText: euro(e.rueck),
      pruef: { rechnung: [e.zahlung].concat(e.waren.map(w => w.preis)).join(' − '), wert: e.rueck },
      hilfe: `<strong>Beispiel:</strong> ${b.kind} kauft ${warenText(b.waren)}. ${b.kind} bezahlt mit ${b.zahlung / 100}${NBSP}€.<br>` +
        `${schritte}${b.zahlung / 100},00${NBSP}€ − ${euro(b.summe)} = <strong>${euro(b.rueck)}</strong> zurück.<br>` +
        'Schreib Komma unter Komma und rechne wie ohne Komma.'
    };
  }

  // ---- 7. Rechenkette (AH „Addieren und Subtrahieren“ Nr. 1: 140 331 → +194 025 → … , 823 696 → −382 109 → …) ----
  function minusKette() {
    for (;;) {
      const ops = [['−', '−'], ['+', '−'], ['−', '+'], ['+', '+']][waehleNach({ 0: 4, 1: 2.5, 2: 2, 3: 1.5 })];
      const start = zahlMitStellen(6), schritte = ops.map(() => zahlMitStellen(rnd(5, 6)));
      let w = start, ok = true;
      const werte = ops.map((o, i) => {
        const vorher = w;
        w = o === '+' ? w + schritte[i] : w - schritte[i];
        if (w < 1000 || w > 999999) ok = false;
        else if (o === '+' ? uebertragsSpalten([vorher, schritte[i]]) < 1 : anzahlMerk(vorher, [schritte[i]]) < 1) ok = false;
        return w;
      });
      if (ok) return { start, ops, schritte, werte };
    }
  }
  function ketteHtml(k) {
    return `<div class="minus-kette"><span class="mk-zahl">${fmt(k.start)}</span>` + k.ops.map((o, i) =>
      `<span class="mk-pfeil">${o}${NBSP}${fmt(k.schritte[i])}${NBSP}→</span><span class="mk-box${i === k.ops.length - 1 ? ' mk-ziel' : ''}">${i === k.ops.length - 1 ? '?' : ''}</span>`).join('') + '</div>';
  }
  function genMinusKetteFrage() {
    const k = minusKette(), b = minusKette();
    const rechnung = [k.start].concat(...k.ops.map((o, i) => [o, k.schritte[i]]));
    return {
      typ: 'numeric',
      frage: '<div class="minus-text"><strong>Rechenkette:</strong> Rechne Schritt für Schritt. Welche Zahl kommt ans Ende?</div>' +
        ketteHtml(k) + `<div class="zettel-hinweis">${BLATT_HINWEIS}</div>`,
      verlaufText: `Rechenkette: ${rechnung.map(x => typeof x === 'number' ? fmt(x) : x).join(' ')}`,
      antwort: k.werte[k.werte.length - 1],
      pruef: { rechnung: rechnung.join(' '), wert: k.werte[k.werte.length - 1] },
      hilfe: `<strong>Beispiel:</strong>${ketteHtml(b)}` +
        `1. ${fmt(b.start)} ${b.ops[0]} ${fmt(b.schritte[0])} = ${fmt(b.werte[0])} – das kommt ins erste Kästchen.<br>` +
        `2. Mit diesem Ergebnis weiter: ${fmt(b.werte[0])} ${b.ops[1]} ${fmt(b.schritte[1])} = <strong>${fmt(b.werte[1])}</strong>.<br>` +
        'Jeden Schritt untereinander auf dein Blatt schreiben.'
    };
  }

  // ---- 8. Preise zusammenrechnen (AH „Addieren und Subtrahieren“ Nr. 2a: „Wie viel müssen die Kinder bezahlen?“) ----
  function geldEinkaufMehrere() { for (;;) { const e = geldEinkauf(); if (e.waren.length >= 2) return e; } }
  function genMinusBezahlenFrage() {
    const e = geldEinkaufMehrere(), b = geldEinkaufMehrere();
    return {
      typ: 'numeric',
      komma: true,
      frage: `<div class="minus-text">${e.kind} kauft ${warenText(e.waren)}. Wie viel muss ${e.kind} bezahlen?</div>` +
        '<div class="zettel-hinweis">Rechne auf deinem Blatt – Komma unter Komma. Tipp das Ergebnis mit Komma ein, zum Beispiel 4,05.</div>',
      verlaufText: `Bezahlen: ${e.kind} kauft ${warenText(e.waren)}`,
      antwort: e.summe,
      antwortText: euro(e.summe),
      pruef: { rechnung: e.waren.map(w => w.preis).join(' + '), wert: e.summe },
      hilfe: `<strong>Beispiel:</strong> ${b.kind} kauft ${warenText(b.waren)}.<br>` +
        `Alle Preise untereinander schreiben, Komma unter Komma, dann addieren: ${b.waren.map(w => euro(w.preis)).join(' + ')} = <strong>${euro(b.summe)}</strong>.<br>` +
        'Kommt in einer Spalte 10 oder mehr heraus, schreibst du die Einer hin und nimmst 1 in die nächste Spalte mit.'
    };
  }
  // ---- 9. Größte minus kleinste Zahl (Buch S. 45 Nr. 5 „Würfel … bilde fünfstellige Zahlen und subtrahiere“,
  // S. 46 Nr. 4 Zahlenkarten 0–9: „Wer erreicht das größte Ergebnis?“) ----
  function wuerfelAufgabe() {
    for (;;) {
      const wuerfel = Math.random() < 0.5;
      const z = wuerfel ? Array.from({ length: 5 }, () => rnd(1, 6)) : shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
      const ab = z.slice().sort((p, q) => q - p), auf = z.slice().sort((p, q) => p - q);
      if (auf[0] === 0) auf.unshift(auf.splice(auf.findIndex(x => x > 0), 1)[0]);   // die 0 darf nicht vorn stehen
      const gross = Number(ab.join('')), klein = Number(auf.join(''));
      if (gross - klein >= 1000) return { wuerfel, z, gross, klein, mitNull: z.includes(0) };
    }
  }
  function genMinusWuerfelFrage() {
    const w = wuerfelAufgabe(), b = wuerfelAufgabe();
    const kind = GELD_KINDER[rnd(0, GELD_KINDER.length - 1)];
    const liste = z => `${z.slice(0, -1).join(', ')} und ${z[z.length - 1]}`;
    const einleitung = w.wuerfel ? `${kind} würfelt mit fünf Würfeln: <strong>${liste(w.z)}</strong>.`
      : `${kind} zieht fünf Zahlenkarten: <strong>${liste(w.z)}</strong>.`;
    return {
      typ: 'numeric',
      frage: `<div class="minus-text">${einleitung} Bilde daraus die größte und die kleinste fünfstellige Zahl. ` +
        'Subtrahiere die kleinste von der größten.</div>' + `<div class="zettel-hinweis">${BLATT_HINWEIS}</div>`,
      verlaufText: `Größte − kleinste Zahl aus ${w.z.join(', ')}: ${fmt(w.gross)} − ${fmt(w.klein)}`,
      antwort: w.gross - w.klein,
      pruef: { rechnung: `${w.gross} − ${w.klein}`, wert: w.gross - w.klein },
      hilfe: `<strong>Beispiel</strong> mit ${liste(b.z)}:<br>` +
        `Größte Zahl: die großen Ziffern nach vorn → <strong>${fmt(b.gross)}</strong>.<br>` +
        `Kleinste Zahl: die kleinen Ziffern nach vorn → <strong>${fmt(b.klein)}</strong>${b.mitNull ? ' (die 0 darf nicht ganz vorn stehen, sonst wäre es keine fünfstellige Zahl)' : ''}.<br>` +
        `Dann untereinander rechnen: ${fmt(b.gross)} − ${fmt(b.klein)} = <strong>${fmt(b.gross - b.klein)}</strong>.` +
        (w.mitNull ? '<br>Achtung: Bei deiner Aufgabe ist eine 0 dabei.' : '')
    };
  }
  // ---- Eine Runde: jede Art einmal, der Rest nach Gewicht (Schwerpunkt ein und zwei Subtrahenden; was Max oft
  // falsch macht, kommt öfter dran). Erst eine einfache Aufgabe zum Warmwerden, gleiche Arten nicht direkt hintereinander. ----
  const MINUS_ARTEN = [
    { kategorie: 'minus_einfach', gen: genMinusEinfachFrage, extra: 3 },
    { kategorie: 'minus_zwei', gen: genMinusZweiFrage, extra: 4 },
    { kategorie: 'minus_text', gen: genMinusTextFrage, extra: 1 },
    { kategorie: 'minus_fehler', gen: genMinusFehlerFrage, extra: 1 },
    { kategorie: 'minus_luecke', gen: genMinusLueckeFrage, extra: 0.7 },
    { kategorie: 'minus_geld', gen: genMinusGeldFrage, extra: 1 },
    { kategorie: 'minus_kette', gen: genMinusKetteFrage, extra: 0.5 },
    { kategorie: 'minus_bezahlen', gen: genMinusBezahlenFrage, extra: 0.7 },
    { kategorie: 'minus_wuerfel', gen: genMinusWuerfelFrage, extra: 0.5 }
  ];
  function minusRundenArten(anzahl) {
    const stats = Storage.getMatheKategorienStats();
    const mitGewicht = MINUS_ARTEN.map(a => Object.assign({}, a, { gewicht: a.extra * gewichtFuerStat(stats[a.kategorie]) }));
    let arten;
    if (anzahl >= MINUS_ARTEN.length) {
      arten = MINUS_ARTEN.slice();
      while (arten.length < anzahl) arten.push(gewichtetWaehlen(mitGewicht));
    } else {
      const rest = mitGewicht.slice();
      arten = [];
      while (arten.length < anzahl) { const x = gewichtetWaehlen(rest); arten.push(x); rest.splice(rest.indexOf(x), 1); }
    }
    const basis = arten.map(a => MINUS_ARTEN.find(m => m.kategorie === a.kategorie));
    let beste = null;
    for (let versuch = 0; versuch < 80; versuch++) {
      const folge = shuffle(basis.slice());
      const erste = folge.findIndex(a => a.kategorie === 'minus_einfach');
      if (erste > 0) folge.unshift(folge.splice(erste, 1)[0]);
      const doppelt = folge.filter((a, i) => i && a.kategorie === folge[i - 1].kategorie).length;
      if (!beste || doppelt < beste.doppelt) beste = { folge, doppelt };
      if (!doppelt) break;
    }
    return beste.folge;
  }
  // 22.12.2026, Papa: „in mathe soll er aber nicht nur schriftlich subtrahieren“, „bei mathe sollst du auch die alten
  // rausnehmen“ und „ich habe dir doch bilder geschickt. solche aufgaben soll max bekommen“ – die Runde besteht nur aus den
  // Aufgabenarten der Buch- und Arbeitsheftseiten (MINUS_ARTEN, jede einmal, Rest nach Gewicht), nichts aus früheren Runden.
  function genMinusUebung(anzahl) {
    const mitGrosserHilfe = (kategorie, gen) => () => { const f = gen(); f.hilfe = `<div class="mio-hilfe">${f.hilfe}</div>`; f.kategorie = kategorie; return f; };
    return minusRundenArten(anzahl).map(a => erzeugeFrage(a.kategorie, mitGrosserHilfe(a.kategorie, a.gen)));
  }

  const AKTIVITAET_MINUS = 'mathe-minus';
  function starteMinusTraining() {
    const starter = () => {
      const anzahl = Storage.getTagesPensumAnzahl('mathe');
      const offen = Storage.getOffeneSession(AKTIVITAET_MINUS);
      const config = { titel: 'Mathe: Aufgaben für heute', wiederholeFalsche: true, aktivitaet: AKTIVITAET_MINUS, pensumFach: 'mathe', ferienItem: 'mathe_minus' };
      if (offen && offen.index > 0 && offen.index < anzahl) {
        Object.assign(config, {
          anzeigeOffset: offen.index, startRichtigCount: offen.richtigCount,
          startSessionSterne: offen.sessionSterne, startVerlauf: offen.verlauf || []
        });
        App.startQuizSession('mathe', genMinusUebung(anzahl - offen.index), config);
      } else {
        App.startQuizSession('mathe', genMinusUebung(anzahl), config);
      }
    };
    App.setLastStarter(starter);
    starter();
  }

  // Lernseite „So geht’s“: alles aus den Buchseiten, die Beispiele werden echt ausgerechnet
  function zeigeMinusRegeln() {
    const karte = (titel, inhalt) => `<div class="regel-karte mio-regel"><strong>${titel}</strong><div>${inhalt}</div></div>`;
    const gross = t => `<span class="mio-zahl">${t}</span>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Mathe.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">So geht’s: schriftlich subtrahieren</div>
      ${karte('Untereinander schreiben und ergänzen', `Einer unter Einer, Zehner unter Zehner … Dann von rechts nach links: von der unteren Ziffer bis zur oberen ergänzen. Geht das nicht, ergänzt du bis zur oberen Ziffer + 10 und merkst dir 1. Die 1 schreibst du klein in die nächste Spalte – sie wird dort unten dazugezählt.
        <div class="mio-hilfe">${minusGitter(632894, [291475], 632894 - 291475, { merk: true })}${ergaenzenErklaerung(632894, [291475])}</div>`)}
      ${karte('Zwei Zahlen abziehen', `<strong>Schritt für Schritt (Klara):</strong> erst ${fmt(9486)} − ${fmt(4154)} = ${fmt(9486 - 4154)}, dann ${fmt(9486 - 4154)} − ${fmt(3235)} = ${fmt(9486 - 4154 - 3235)}.<br>
        <strong>In einer Aufgabe (Leo):</strong> die beiden unteren Ziffern zusammenzählen und bis zur oberen ergänzen. Manchmal musst du dir auch 2 merken.
        <div class="mio-hilfe">${minusGitter(9486, [4154, 3235], 9486 - 4154 - 3235, { merk: true })}${ergaenzenErklaerung(9486, [4154, 3235])}</div>`)}
      ${karte('Kontrolle mit der Quersumme', `Zähl alle Ziffern vom Ergebnis zusammen. Steht die Quersumme bei der Aufgabe und deine passt nicht, hast du dich verrechnet.<br>
        ${gross(quersummeText(632894 - 291475))}`)}
      ${karte('Probe mit Plus', `Ergebnis + untere Zahl = obere Zahl. Damit findest du Fehler und fehlende Ziffern.<br>
        ${gross(`${fmt(632894 - 291475)} + ${fmt(291475)} = ${fmt(632894)}`)}`)}
      ${karte('Fachwörter', `<strong>Minuend − Subtrahend = Differenz.</strong> Der Minuend steht oben.<br>
        „Subtrahiere 40${NNBSP}389 von 312${NNBSP}633“ heißt: ${gross(`312${NNBSP}633 − 40${NNBSP}389`)}<br>
        „Die Zahl ist um 3${NNBSP}400 kleiner als 18${NNBSP}633“ heißt: ${gross(`18${NNBSP}633 − 3${NNBSP}400`)}<br>
        Nicht lösbar ist zum Beispiel 26${NNBSP}313 − 45${NNBSP}260: Die untere Zahl ist größer als die obere.`)}
      ${karte('Mit Geld', `Erst alles zusammenrechnen, dann vom bezahlten Geld abziehen. Komma unter Komma!<br>
        ${gross(`2,05${NBSP}€ + 1,10${NBSP}€ + 2,85${NBSP}€ = 6,00${NBSP}€`)}<br>${gross(`10,00${NBSP}€ − 6,00${NBSP}€ = 4,00${NBSP}€`)}`)}
      ${karte('Unterschied', `„Berechne den Unterschied“ heißt: größere Zahl − kleinere Zahl. Die größere Zahl steht oben – egal, welche zuerst genannt wird.<br>
        ${gross(`${fmt(40075)} km − ${fmt(10920)} km = ${fmt(40075 - 10920)} km`)}`)}
      ${karte('Größte und kleinste Zahl', `Aus den Ziffern 3, 5, 1, 6 und 2: Für die größte Zahl kommen die großen Ziffern nach vorn, für die kleinste die kleinen. Eine 0 darf nie ganz vorn stehen.<br>
        ${gross(`${fmt(65321)} − ${fmt(12356)} = ${fmt(65321 - 12356)}`)}`)}
      <div class="weiter-row minus-weiter"><span class="btn-primary" onclick="Mathe.starteMinusTraining()">Jetzt üben ➜</span></div>
    `);
  }

  // ---- Tagespensum: Mix aus allen Aufgabenbereichen, keine Sparten-Auswahl durch
  // Max. Pro Bereich merkt sich Storage.getMatheKategorienStats(), wie oft er dort
  // falsch lag (gleiches Karteikarten-Prinzip wie bei den Malfolgen) - dadurch
  // bekommt Max in kuenftigen Tagesaufgaben automatisch mehr Aufgaben aus seinen
  // Schwaeche-Bereichen, ohne dass er selbst etwas auswaehlen muss. Innerhalb eines
  // Bereichs mit mehreren Generatoren (z. B. "schriftlich") wird gleichverteilt
  // zufaellig einer davon benutzt - nur der Bereich selbst wird gewichtet. ----
  // 12.09.2026: Mathearbeit "Dividieren mit Rest"/"10er/100er" (02.09.2026) ist
  // laengst vorbei - alle damals pausierten Themenbereiche wieder eingekommentiert
  // (frueherer ACHTUNG-Kommentar hier war der Reminder dafuer).
  const AUFGABEN_BEREICHE = [
    { kategorie: 'schriftlich', gen: genAddSubFrage },
    { kategorie: 'schriftlich', gen: genAddSubFrage },
    { kategorie: 'schriftlich', gen: genAddSubFrage },
    { kategorie: 'schriftlich', gen: genSubtraktionOhneUebertrag },
    { kategorie: 'schriftlich', gen: genSubtraktionOhneUebertrag },
    { kategorie: 'schriftlich', gen: genSubtraktionMitUebertrag },
    { kategorie: 'schriftlich', gen: genSubtraktionMitUebertrag },
    { kategorie: 'schriftlich', gen: genFehlendeZifferAddition },
    { kategorie: 'schriftlich', gen: genFehlendeZifferSubtraktion },
    { kategorie: 'schriftlich', gen: genStimmtDasFrage },
    { kategorie: 'schriftlich', gen: genSachaufgabeSubtraktion },
    { kategorie: 'schriftlich', gen: genEinkaufSumme },
    { kategorie: 'zehnhundert', gen: genZehnerzahlenFrage },
    { kategorie: 'zehnhundert', gen: genVergleichRechnungFrage },
    { kategorie: 'zehnhundert', gen: genZahlZerlegenFrage },
    { kategorie: 'divisionrest', gen: genDivisionRestErgebnisFrage },
    { kategorie: 'divisionrest', gen: genDivisionRestErgebnisFrage },
    { kategorie: 'divisionrest', gen: genDivisionRestRestFrage },
    { kategorie: 'divisionrest', gen: genDivisionRestRestFrage },
    { kategorie: 'teilervielfache', gen: genVielfachesFrage },
    { kategorie: 'teilervielfache', gen: genTeilerFrage },
    { kategorie: 'teilervielfache', gen: genGemeinsamesVielfachesFrage },
    { kategorie: 'teilervielfache', gen: genTeilerRaetselFrage },
    { kategorie: 'diagramme', gen: genDiagrammFrage },
    { kategorie: 'diagramme', gen: genStreifentabelleFrage },
    { kategorie: 'aufgabenfamilien', gen: genAufgabenfamilieFrage },
    { kategorie: 'multdivrund', gen: genRundeZehnerMalFrage },
    { kategorie: 'multdivrund', gen: genRundeZehnerMalFrage },
    { kategorie: 'multdivrund', gen: genFehlenderFaktorFrage },
    { kategorie: 'multdivrund', gen: genFehlenderFaktorFrage },
    { kategorie: 'multdivrund', gen: genFehlenderTeilerDividendFrage },
    { kategorie: 'multdivrund', gen: genFehlenderTeilerDividendFrage },
    { kategorie: 'multdivrund', gen: genMalGeteiltKetteFrage },
    { kategorie: 'multdivrund', gen: genDoppeltHaelfteFrage },
    { kategorie: 'rechenvorteile', gen: genRechenvorteilFrage },
    { kategorie: 'rechenvorteile', gen: genZahlenfolgeFrage },
    { kategorie: 'rechenvorteile', gen: genVergleichAddSubFrage },
    // Neu am 12.09.2026 aus aktuellem Schulstoff (Foto "Setze das richtige
    // Zeichen ein"/Blumenketten) - Schwerpunkt-Thema laut Uli, deshalb mehrfach
    // gelistet (siehe auch KATEGORIE_BASISGEWICHT oben fuer die Gewichtung).
    { kategorie: 'rechenzeichen', gen: genRechenzeichenFrage },
    { kategorie: 'rechenzeichen', gen: genRechenzeichenFrage },
    { kategorie: 'rechenketten', gen: genRechenketteFrage },
    { kategorie: 'rechenketten', gen: genRechenketteFrage },
    // Neu am 24.09.2026 (Mathearbeit "Punkt vor Strich & Klammern", eigener
    // Bereich im Mathe-Menue, siehe RECHENREGELN_BEREICHE) - zusaetzlich
    // dauerhaft im gemeinsamen Pool, siehe KATEGORIE_BASISGEWICHT.
    ...RECHENREGELN_BEREICHE,
    // Neu am 03.10.2026 (Rechenarten & Fachbegriffe, eigener Bereich im
    // Mathe-Menue, siehe FACHBEGRIFFE_BEREICHE) - zusaetzlich im gemeinsamen
    // Pool, normale Gewichtung (kein Schwerpunkt-Grund wie bei den anderen
    // Foto-Stoff-Themen, daher kein Eintrag in KATEGORIE_BASISGEWICHT).
    ...FACHBEGRIFFE_BEREICHE,
    // Neu am 11.10.2026 (Ferien-Training, eigene Kachel, siehe FERIEN_BEREICHE) -
    // Foto-Stoff = Schwerpunkt, siehe KATEGORIE_BASISGEWICHT.
    ...FERIEN_BEREICHE
  ];

  // Basis-Multiplikator pro Kategorie (vor der Fehler-Gewichtung aus
  // gewichtFuerStat) - "schriftlich" (Plus/Minus untereinander u.a., siehe
  // AUFGABEN_BEREICHE) bewusst hoeher, auf Ulis Wunsch, dass Max vermehrt
  // schriftlich rechnen uebt statt nur gleichverteilt ueber alle Bereiche.
  // multdivrund/zehnhundert/divisionrest waren fuer die Mathearbeit vom
  // 02.09.2026 befristet hoeher gewichtet - 12.09.2026 wieder auf normal (1)
  // zurueckgesetzt, "schriftlich" bleibt wie geplant dauerhaft erhoeht.
  // rechenzeichen/rechenketten (12.09.2026) sind aktueller Schulstoff, kein
  // Klassenarbeits-Termin diesmal - deshalb dauerhaft hoeher gewichtet (kein
  // Revert-Datum noetig), aber alle anderen Themen bleiben normal waehlbar.
  // punktstrich/klammern/rechenregeln (24.09.2026) waren bis zur Mathearbeit (Zweitversuch
  // 05.10.2026) je 1.5 - Vorbereitung ist vorbei, seit 11.10.2026 wieder normal (1).
  // ferienzahlen/ferientest (11.10.2026): Ferien-Stoff aus den Heftfotos, Schwerpunkt.
  const KATEGORIE_BASISGEWICHT = { schriftlich: 1.3, rechenzeichen: 2, rechenketten: 2, ferienzahlen: 2, ferientest: 1.5 };

  function waehleKategorieGewichtet(bereicheProKategorie, stats) {
    const kategorien = Object.keys(bereicheProKategorie);
    const gewicht = k => gewichtFuerStat(stats[k]) * (KATEGORIE_BASISGEWICHT[k] || 1);
    const gesamtgewicht = kategorien.reduce((s, k) => s + gewicht(k), 0);
    let ziel = Math.random() * gesamtgewicht;
    for (const k of kategorien) {
      ziel -= gewicht(k);
      if (ziel <= 0) return k;
    }
    return kategorien[kategorien.length - 1];
  }

  // Erzeugt eine Frage aus einem bestimmten Generator UND merkt sich, wie sie
  // bei Bedarf spaeter mit NEUEN Zahlen desselben Typs neu erzeugt werden kann
  // (f.neueVersion) - genutzt von app.js, wenn eine falsch beantwortete Frage
  // dank wiederholeFalsche ein paar Fragen spaeter noch einmal drankommt: Max
  // soll dieselbe Art Aufgabe nochmal ueben, nicht wortwoertlich dieselben
  // Zahlen auswendig lernen (siehe Karteikarten-Prinzip, aber mit variablem Inhalt).
  function erzeugeFrage(kategorie, gen) {
    const frage = gen();
    frage.aufAntwort = (korrekt) => Storage.meldeMatheKategorieErgebnis(kategorie, korrekt && frage._vorfrageRichtig !== false);
    frage.neueVersion = () => erzeugeFrage(kategorie, gen);
    return frage;
  }

  function genTagesaufgabe(anzahl) {
    const stats = Storage.getMatheKategorienStats();
    const bereicheProKategorie = {};
    AUFGABEN_BEREICHE.forEach(b => {
      (bereicheProKategorie[b.kategorie] = bereicheProKategorie[b.kategorie] || []).push(b.gen);
    });

    const fragen = [];
    while (fragen.length < anzahl) {
      const kategorie = waehleKategorieGewichtet(bereicheProKategorie, stats);
      const generatoren = bereicheProKategorie[kategorie];
      const gen = generatoren[rnd(0, generatoren.length - 1)];
      fragen.push(erzeugeFrage(kategorie, gen));
    }
    return fragen;
  }

  // aktivitaet-Schluessel fuer Storage.getOffeneSession/setOffeneSession -
  // ermoeglicht das Fortsetzen einer unterbrochenen Aufgabenfolge am selben
  // Tag (siehe App.startQuizSession), statt sie bei jedem Neuaufruf zu
  // verwerfen (z.B. wenn Max zwischendurch etwas anderes macht wie lesen).
  const AKTIVITAET_GEMISCHT = 'mathe-gemischt';

  function starteTagesaufgabe() {
    const starter = () => {
      // Von Uli im Eltern-Bereich einstellbar (Tagesplan-Regeln, siehe
      // Storage.getTagesPensumAnzahl) - ohne Regel Standard 20, egal ob der
      // Einstieg ueber den Tagesplan-Chip oder das Mathe-Menue erfolgt.
      const ANZAHL_GEMISCHT = Storage.getTagesPensumAnzahl('mathe');
      const offen = Storage.getOffeneSession(AKTIVITAET_GEMISCHT);
      const config = {
        titel: 'Gemischte Aufgaben',
        // Karteikarten-Prinzip wie bei den Malfolgen: eine falsch beantwortete
        // Aufgabe (1. Versuch nicht sauber richtig) kommt ein paar Fragen
        // spaeter noch einmal dran - dank f.neueVersion() mit neuen Zahlen,
        // nicht identisch wiederholt.
        wiederholeFalsche: true,
        aktivitaet: AKTIVITAET_GEMISCHT,
        pensumFach: 'mathe'
      };
      if (offen && offen.index > 0 && offen.index < ANZAHL_GEMISCHT) {
        // Fortsetzen: nur die NOCH FEHLENDEN Fragen neu erzeugen, Zaehler
        // (richtig/Sterne) und Frage-Nummerierung setzen dort fort, wo Max
        // aufgehoert hat.
        config.anzeigeOffset = offen.index;
        config.startRichtigCount = offen.richtigCount;
        config.startSessionSterne = offen.sessionSterne;
        config.startVerlauf = offen.verlauf || [];
        App.startQuizSession('mathe', genTagesaufgabe(ANZAHL_GEMISCHT - offen.index), config);
      } else {
        App.startQuizSession('mathe', genTagesaufgabe(ANZAHL_GEMISCHT), config);
      }
    };
    App.setLastStarter(starter); starter();
  }

  return {
    renderMenu, starteTagesaufgabe, renderReihenwahl, speichereMalfolgenReihen,
    starteMalfolgenKarten, malfolgenAnzahl: anzahlMalfolgen, karteUmdrehen, bewerteMalfolgenKarte, renderMalfolgenUebersicht,
    renderRechenregelnMenu, zeigeRechenregeln, starteRechenregelnUebung,
    renderFachbegriffeMenu, zeigeFachbegriffe, starteFachbegriffeUebung, starteFerienTraining, malfolgenText, aufbauInfo,
    starteMioTraining, zeigeMioRegeln, kategorieText, starteZettelTraining, zeigeZettelRegeln,
    starteMinusTraining, zeigeMinusRegeln,
    malfolgenKopien, ziehMalfolgenFakten   // für tests/pruefe_lernstand.js (Stapellänge)
  };
})();
