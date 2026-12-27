// Abschreiben (22.12.2026, Papa: „… nicht ausschließlich im Tablet schreiben … eine Abschreibübung pro Tag, selber einen
// kleinen Text abzuschreiben“). Jeden Tag ein kurzer Text, den Max mit der Hand auf ein Blatt schreibt – Abschnitt für
// Abschnitt wie in der Schule: lesen, merken, verdecken, aus dem Kopf aufschreiben, Wort für Wort vergleichen.
// Nachschauen ist erlaubt (wird nur gezählt). Auf dem Tablet wird nichts getippt.
// Texte 1 und 2 aus dem Sprachbuch (S. 49 „Zum Üben“, S. 48), die übrigen mit den Wörtern aus Buch und Arbeitsheft
// (V/v, Sp/sp, St/st, pf, -ung, weil/denn/damit, Aufzählungen mit Komma). Reihenfolge: ab 22.12.2026 jeden Tag der
// nächste Text, danach von vorn. merk = Wörter, die beim Abschreiben unterstrichen sind (Lernwörter).
const Abschreiben = (function () {
  const ITEM = 'deutsch_abschreiben';
  const STERNE = 10;
  const START_TAG = Date.UTC(2026, 11, 22) / 86400000;
  const TEXTE = [
    { titel: 'Ein Spaziergang im Winter', quelle: 'Sprachbuch S. 49', teile: [
      'Wir wollen zum Stadion.', 'Dazu nehmen wir den Weg durch den Park, damit wir uns nicht verlaufen.', 'Vorsicht! Es ist glatt!',
      'Zwei Radfahrer streiten sich. Wer hatte Vorfahrt?', 'Vielleicht war die Fahrbahn verschmutzt? Oder war es zu glatt?',
      'Wir können nicht helfen. Schnell steuern wir auf das Stadion zu.', 'Gleich startet das Spiel. Unser Verein wird bestimmt gewinnen.'],
      merk: ['Stadion', 'verlaufen', 'Vorsicht', 'streiten', 'Vorfahrt', 'Vielleicht', 'verschmutzt', 'steuern', 'startet', 'Spiel', 'Verein', 'bestimmt'] },
    { titel: 'Ein winterlicher Spaziergang', quelle: 'Sprachbuch S. 48', teile: [
      'Kaspar geht mit seinem Großvater im Wald spazieren.', 'Zwei Elstern streiten sich hoch oben in den Ästen.', '„Ob wir Spuren entdecken?“, fragt Opa.',
      '„Ja, zum Beispiel von einem Yeti“, antwortet Kaspar ernst.', '„Vielleicht sehen wir auch schon die ersten Knospen?“, fragt er listig.',
      'Plötzlich knistert etwas im Dickicht.', 'Beide starren stumm dorthin.', 'Doch dann hören sie fröhliche Stimmen.',
      'Die Idee, im Wald spazieren zu gehen, hatten wohl auch andere Leute.'],
      merk: ['spazieren', 'Elstern', 'streiten', 'Ästen', 'Spuren', 'Beispiel', 'ernst', 'Vielleicht', 'Knospen', 'listig', 'knistert', 'starren', 'stumm', 'Stimmen'] },
    { titel: 'Der erste Schnee', teile: [
      'Heute Morgen war alles weiß.', 'Vielleicht können wir am Nachmittag Schlitten fahren.', 'Ich ziehe meinen Pullover, die Mütze und die Handschuhe an.',
      'Vorsicht, der Weg ist sehr glatt!', 'Papa streut Salz, damit niemand ausrutscht.', 'Im Schnee entdecken wir viele Spuren.'],
      merk: ['weiß', 'Vielleicht', 'Pullover', 'Vorsicht', 'glatt', 'streut', 'damit', 'viele', 'Spuren'] },
    { titel: 'Im Stadion', teile: [
      'Am Samstag gehen wir ins Stadion.', 'Unser Verein spielt gegen den Tabellenersten.', 'Viele Fans singen laut, denn sie wollen ihre Mannschaft anfeuern.',
      'Das Spiel startet pünktlich.', 'Kurz vor dem Ende schießt unser Stürmer ein Tor.', 'Alle jubeln, klatschen und springen vor Freude.'],
      merk: ['Stadion', 'Verein', 'spielt', 'Viele', 'denn', 'Spiel', 'startet', 'Stürmer', 'springen', 'vor'] },
    { titel: 'Advent bei Oma', teile: [
      'Im Advent besuchen wir Oma.', 'Sie hat Plätzchen, Lebkuchen und Makronen gebacken.', 'Auf dem Tisch steht eine Vase mit Tannenzweigen.',
      'Wir zünden alle vier Kerzen an, denn bald ist Weihnachten.', 'Oma erzählt uns eine spannende Geschichte.', 'Vielleicht schneit es heute Nacht.'],
      merk: ['Advent', 'Plätzchen', 'steht', 'Vase', 'vier', 'denn', 'spannende', 'Geschichte', 'Vielleicht'] },
    { titel: 'Die Elster', teile: [
      'Im Garten sitzt eine Elster auf einem Ast.', 'Ihre Federn sind schwarz und weiß.', 'Die Elster ist ein schlauer Vogel.',
      'Sie baut ihr Nest hoch oben im Baum.', 'Plötzlich fliegt sie davon, denn eine Katze schleicht heran.', 'Vorsichtig schaut sie von einem Dach herunter.'],
      merk: ['Elster', 'Ast', 'Vogel', 'Nest', 'Plötzlich', 'denn', 'Vorsichtig'] },
    { titel: 'Die Schlittenfahrt', teile: [
      'Leo, Klara und Amir fahren mit dem Schlitten.', 'Der Hügel ist steil.', 'Unten wartet eine gefährliche Kurve.', 'Leo ruft: „Vorsicht!“',
      'Klara bremst, damit sie nicht in den Busch fährt.', 'Alle lachen laut und ziehen die Schlitten wieder hinauf.'],
      merk: ['Schlitten', 'steil', 'gefährliche', 'Kurve', 'Vorsicht', 'damit'] },
    { titel: 'Ein Geschenk verpacken', teile: [
      'Ich will meinem Opa ein Buch schenken.', 'Für die Verpackung brauche ich Papier, Schnur und Klebeband.', 'Zuerst lege ich das Buch auf das bunte Papier.',
      'Dann verpacke ich es vorsichtig.', 'Bevor ich die Schleife binde, schreibe ich eine Karte.', 'Opa wird sich bestimmt freuen.'],
      merk: ['Verpackung', 'Zuerst', 'verpacke', 'vorsichtig', 'Bevor', 'bestimmt'] },
    { titel: 'Spuren im Schnee', teile: [
      'Kaspar und Opa gehen im Winterwald spazieren.', 'Unter ihren Stiefeln knirscht der Schnee.', 'An einem Strauch entdecken sie die ersten Knospen.',
      'Plötzlich flüstert Opa: „Sieh mal, eine Spur!“', 'Vielleicht war hier ein Fuchs.', 'Leise gehen sie weiter, damit sie das Tier nicht stören.'],
      merk: ['spazieren', 'Stiefeln', 'Strauch', 'Knospen', 'Spur', 'Vielleicht', 'Fuchs', 'damit', 'stören'] },
    { titel: 'Wer hat Vorfahrt?', teile: [
      'Zwei Radfahrer kommen an eine Kreuzung.', 'Wer hat Vorfahrt?', 'Der eine fährt einfach los, denn er hat es eilig.', 'Der andere muss stark bremsen.',
      'Beide erschrecken und streiten sich.', 'Im Straßenverkehr muss man immer vorsichtig sein.'],
      merk: ['Kreuzung', 'Vorfahrt', 'denn', 'stark', 'streiten', 'Straßenverkehr', 'vorsichtig'] },
    { titel: 'Am Ofen', teile: [
      'Draußen ist es kalt und windig.', 'Im Ofen brennt ein Feuer.', 'Das Holz knistert leise.', 'Wir verbrauchen viel Holz, weil der Winter lang ist.',
      'Papa holt neue Scheite aus dem Schuppen.', 'Ich sitze auf dem Sofa, trinke Tee und lese ein Buch.'],
      merk: ['Ofen', 'knistert', 'verbrauchen', 'viel', 'weil', 'Scheite'] },
    { titel: 'Der neue Pullover', teile: [
      'Oma strickt mir einen Pullover.', 'Er wird violett, blau und grün.', 'Jeden Abend strickt sie ein Stück weiter.',
      'Ich muss den Pullover oft anprobieren, damit er gut passt.', 'Am Wochenende ist er fertig.', 'Er ist weich, warm und kratzt kein bisschen.'],
      merk: ['strickt', 'Pullover', 'violett', 'Stück', 'damit'] },
    { titel: 'Im Skilager', teile: [
      'Die Klasse 4a fährt ins Skilager.', 'Der Skilehrer zeigt allen die ersten Schritte.', 'Viele Kinder stehen zum ersten Mal auf Skiern.',
      'Am Anfang fallen sie oft in den Schnee.', 'Schon nach zwei Tagen fahren viele sicher.', 'Am Abend spielen sie Billard, Kicker oder Karten.'],
      merk: ['Skilager', 'Schritte', 'Viele', 'stehen', 'viele', 'spielen'] },
    { titel: 'Obst im Winter', teile: [
      'Im Sommer essen wir gern Pfirsiche, Pflaumen und Kirschen.', 'Im Winter gibt es Äpfel, Birnen und Orangen.', 'Mama schneidet einen Apfel in kleine Stücke.',
      'Ich esse alle Stücke auf, denn ich habe Hunger.', 'Danach putze ich mir die Zähne, weil ich gesund bleiben will.'],
      merk: ['Pfirsiche', 'Pflaumen', 'Äpfel', 'Apfel', 'Stücke', 'denn', 'weil'] },
    { titel: 'Auf dem Eis', teile: [
      'Unser Sportverein macht einen Ausflug.', 'Wir fahren mit dem Bus zur Eishalle.', 'Dort leihen wir Schlittschuhe, Helme und Handschuhe aus.',
      'Am Anfang ist das Eis sehr glatt.', 'Ich halte mich am Rand fest, damit ich nicht falle.', 'Am Ende können alle schon ein bisschen fahren.'],
      merk: ['Sportverein', 'Schlittschuhe', 'glatt', 'damit'] }
  ];

  function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function tagNummer() {
    const [j, m, t] = Storage.getHeutigesDatum().split('-').map(Number);
    return Math.floor(Date.UTC(j, m - 1, t) / 86400000);
  }
  function textIndexHeute() { return (((tagNummer() - START_TAG) % TEXTE.length) + TEXTE.length) % TEXTE.length; }
  function textHeute() { return TEXTE[textIndexHeute()]; }
  function anzahlAbschnitte() { try { return textHeute().teile.length; } catch (e) { return 6; } }
  function titelHeute() { try { return textHeute().titel; } catch (e) { return ''; } }

  // Lernwörter im Satz unterstreichen (ganzes Wort, Groß/klein genau wie in merk)
  function mitMerkwoertern(satz, merk) {
    let html = esc(satz);
    merk.forEach(w => { html = html.replace(new RegExp(`(^|[^\\wäöüÄÖÜß])(${w})(?=[^\\wäöüÄÖÜß]|$)`, 'g'), '$1<span class="ab-merk">$2</span>'); });
    return html;
  }

  // Zurückblättern (27.12.2026, Papa: „Max kann … nicht zurückblättern“): frühere Abschnitte nur ansehen. Der Stand der
  // Übung bleibt dabei stehen, nichts zählt doppelt, und der gerade verdeckte Abschnitt ist nicht zu sehen.
  let blick = null;   // Nummer des angesehenen früheren Abschnitts oder null
  let s = null;   // { textIdx, index, phase: 'zeigen'|'schreiben'|'pruefen', nachgeschaut, fehler, verlauf }
  function speichern() { Storage.setOffeneSession(ITEM, { textIdx: s.textIdx, index: s.index, phase: s.phase, nachgeschaut: s.nachgeschaut, fehler: s.fehler, verlauf: s.verlauf }); }

  /** Startseite der Übung: der ganze Text von heute und so geht's. Angefangene Übung von heute geht weiter. */
  function starte() {
    App.setLastStarter(starte);
    const offen = Storage.getOffeneSession(ITEM);
    if (offen && offen.textIdx === textIndexHeute() && offen.index >= 0 && offen.index < textHeute().teile.length && (offen.index > 0 || offen.phase !== 'zeigen')) {
      s = { textIdx: offen.textIdx, index: offen.index, phase: offen.phase || 'zeigen', nachgeschaut: offen.nachgeschaut || 0, fehler: offen.fehler || 0, verlauf: offen.verlauf || [] };
      zeichne();
      return;
    }
    s = null;
    const t = textHeute();
    const fertig = Storage.getFerienErledigt(ITEM);
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Abschreiben: ${esc(t.titel)}</div>
      ${fertig ? '<div class="schreib-fertig">✅ Heute hast du schon abgeschrieben. Super! Du darfst den Text trotzdem noch einmal üben.</div>' : ''}
      <div class="ab-karte">
        <div class="ab-text">${t.teile.map(x => mitMerkwoertern(x, t.merk)).join(' ')}</div>
        ${t.quelle ? `<div class="ab-quelle">${esc(t.quelle)}</div>` : ''}
      </div>
      <div class="ab-schritte">
        <div class="ab-schritte-kopf">✎ Blatt und Stift bereitlegen. So schreibst du ab:</div>
        <ol>
          <li><strong>Lesen:</strong> Lies einen Abschnitt genau. Die unterstrichenen Wörter sind Lernwörter.</li>
          <li><strong>Merken:</strong> Präge dir den Abschnitt ein, dann verdeckt das Tablet ihn.</li>
          <li><strong>Schreiben:</strong> Schreib ihn aus dem Kopf auf dein Blatt – so schön du kannst.</li>
          <li><strong>Prüfen:</strong> Vergleiche Wort für Wort und verbessere Fehler.</li>
        </ol>
      </div>
      <div class="weiter-row ab-weiter"><span class="btn-primary" onclick="Abschreiben.los()">Los geht’s ✎</span></div>
    `);
  }

  function los() {
    s = { textIdx: textIndexHeute(), index: 0, phase: 'zeigen', nachgeschaut: 0, fehler: 0, verlauf: [] };
    speichern();
    zeichne();
  }

  function zeichneBlick() {
    const t = TEXTE[s.textIdx];
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Abschreiben.blaettern(0)">${Icons.svg('zurueck')} Zurück zu Abschnitt ${s.index + 1}</span></div>
      <div class="progress-row"><span>Abschnitt ${blick + 1} / ${t.teile.length}</span><span>SCHON GESCHRIEBEN</span></div>
      <div class="ab-karte ab-gross"><div class="ab-satz">${mitMerkwoertern(t.teile[blick], t.merk)}</div></div>
      <div class="ab-hinweis">Das ist ein früherer Abschnitt. Du kannst ihn noch einmal mit deinem Blatt vergleichen.</div>
      <div class="weiter-row ab-weiter">
        ${blick > 0 ? '<span class="btn-primary ab-nochmal" id="ab-zurueck" onclick="Abschreiben.blaettern(-1)">‹ Zurückblättern</span>' : ''}
        <span class="btn-primary" id="ab-vor" onclick="Abschreiben.blaettern(1)">${blick + 1 < s.index ? 'Vorblättern ›' : `Weiter mit Abschnitt ${s.index + 1} ›`}</span>
      </div>`);
  }
  /** -1 = einen Abschnitt zurück, 1 = einen vor, 0 = gleich zum aktuellen Abschnitt. */
  function blaettern(richtung) {
    if (!s) return;
    const ziel = richtung === 0 ? s.index : (blick === null ? s.index : blick) + richtung;
    if (ziel < 0) return;
    blick = ziel < s.index ? ziel : null;
    if (blick === null) zeichne(); else zeichneBlick();
  }

  function zeichne() {
    blick = null;
    const t = TEXTE[s.textIdx];
    const satz = t.teile[s.index];
    const kopf = `
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="progress-row"><span>Abschnitt ${s.index + 1} / ${t.teile.length}</span><span>ABSCHREIBEN</span></div>`;
    const zurueck = s.index > 0 ? `
        <div class="weiter-row ab-weiter ab-blaettern"><span class="btn-primary ab-nochmal" id="ab-zurueck" onclick="Abschreiben.blaettern(-1)">‹ Zurückblättern</span></div>` : '';
    if (s.phase === 'zeigen') {
      App.render(`${kopf}
        <div class="ab-karte ab-gross"><div class="ab-satz">${mitMerkwoertern(satz, t.merk)}</div></div>
        <div class="ab-hinweis">Lies genau und merk dir den Abschnitt. Achte auf die unterstrichenen Wörter, die Satzzeichen und die großen Anfangsbuchstaben.</div>
        <div class="weiter-row ab-weiter"><span class="btn-primary" id="ab-weiter" onclick="Abschreiben.weiter()">Gemerkt – verdecken</span></div>${zurueck}`);
    } else if (s.phase === 'schreiben') {
      App.render(`${kopf}
        <div class="ab-karte ab-gross ab-verdeckt"><div class="ab-stift">✎</div><div class="ab-satz">Schreib den Abschnitt jetzt aus dem Kopf auf dein Blatt.</div></div>
        <div class="weiter-row ab-weiter">
          <span class="btn-primary ab-nochmal" onclick="Abschreiben.nochmal()">Nochmal ansehen</span>
          <span class="btn-primary" id="ab-weiter" onclick="Abschreiben.weiter()">Fertig geschrieben</span>
        </div>${zurueck}`);
    } else {
      App.render(`${kopf}
        <div class="ab-karte ab-gross"><div class="ab-satz">${mitMerkwoertern(satz, t.merk)}</div></div>
        <div class="ab-hinweis">Vergleiche jetzt Wort für Wort mit deinem Blatt. Hast du einen Fehler gefunden? Streich ihn durch und schreib das Wort richtig darüber.</div>
        <div class="weiter-row ab-weiter">
          <span class="btn-primary ab-nochmal" onclick="Abschreiben.pruefen(false)">Fehler verbessert</span>
          <span class="btn-primary" id="ab-weiter" onclick="Abschreiben.pruefen(true)">Alles richtig ✓</span>
        </div>${zurueck}`);
    }
  }

  function weiter() {
    if (!s) return;
    s.phase = s.phase === 'zeigen' ? 'schreiben' : 'pruefen';
    speichern();
    zeichne();
  }
  function nochmal() {
    if (!s) return;
    s.nachgeschaut++;
    s.phase = 'zeigen';
    speichern();
    zeichne();
  }
  function pruefen(allesRichtig) {
    if (!s || s.phase !== 'pruefen') return;
    const t = TEXTE[s.textIdx];
    if (!allesRichtig) s.fehler++;
    s.verlauf.push({ frage: 'Abschreiben: ' + t.teile[s.index], ergebnis: allesRichtig ? 'richtig' : 'falsch' });
    if (s.textIdx === textIndexHeute() && !Storage.getFerienErledigt(ITEM)) Ferientraining.melde(ITEM, allesRichtig);
    s.index++;
    s.phase = 'zeigen';
    if (s.index >= t.teile.length) { ende(); return; }
    speichern();
    zeichne();
  }

  function ende() {
    const t = TEXTE[s.textIdx];
    const ersteHeute = !Storage.getFerienErledigt(ITEM);
    const sterne = ersteHeute ? STERNE : 0;
    Storage.loescheOffeneSession(ITEM);
    if (sterne) { Storage.addSterne(sterne); App.updateTopbar(); }
    Ferientraining.abschluss(ITEM);
    const zusammen = `${t.teile.length} Abschnitte abgeschrieben · ${s.nachgeschaut}× nachgeschaut · ${s.fehler} ${s.fehler === 1 ? 'Abschnitt' : 'Abschnitte'} mit Fehler (selbst verbessert)`;
    App.render(`
      <div class="result-card">
        <div class="result-emoji">✍️</div>
        <div class="result-title">Text abgeschrieben!</div>
        <div class="result-sterne">${sterne ? `Du hast ${sterne} ⭐ verdient` : 'Gut geübt!'}</div>
        <div class="lese-text">${esc(t.titel)}: ${s.nachgeschaut ? `${s.nachgeschaut}× nachgeschaut` : 'ohne Nachschauen'}, ${s.fehler ? `${s.fehler}× Fehler gefunden und verbessert` : 'keine Fehler gefunden'}. Zeig dein Blatt Papa oder Mama.</div>
        <div class="btn-primary" onclick="App.gotoHome()">Zum Tagesplan</div>
      </div>`);
    try { FernSync.meldeLernsetErledigt('Abschreiben: ' + t.titel, zusammen, sterne, 'deutsch', s.verlauf); } catch (e) { /* optional */ }
    s = null;
  }

  return { starte, los, weiter, nochmal, pruefen, blaettern, anzahlAbschnitte, titelHeute, _texte: TEXTE, _mitMerkwoertern: mitMerkwoertern };
})();
