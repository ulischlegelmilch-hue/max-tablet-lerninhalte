const Deutsch = (function () {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function pickN(arr, n) { return shuffle(arr).slice(0, n); }
  // Wie pickN, aber mit Gedaechtnis: was zuletzt dran war, kommt erst wieder, wenn der Rest des Topfes dran war (Uli 23.10.2026:
  // "es kommen immer dieselben dran"). keyFn liefert den Schluessel (z.B. das Wort); gleiche Schluessel zaehlen als dasselbe Wort.
  function pickRot(topf, arr, keyFn, n) {
    n = n || 1;
    const nachKey = new Map();
    arr.forEach(x => { const k = keyFn(x); if (!nachKey.has(k)) nachKey.set(k, x); });
    const keys = Storage.rotationOrdnen(topf, [...nachKey.keys()]).slice(0, n);
    keys.forEach(k => Storage.rotationMelde(topf, k));
    return keys.map(k => nachKey.get(k));
  }

  // 13.09.2026 Uli-Wunsch: "innerhalb des Deutschordners sollte es keine
  // Themenbereiche geben, ich möchte da nur eine Kategorie" - die bisherigen
  // getrennten Kacheln Rechtschreibung/Wortarten erkennen/Schularbeit üben
  // sind deshalb zu EINER Kachel "Gemischte Aufgaben üben" verschmolzen (siehe
  // DEUTSCH_UEBEN_BEREICHE/starteDeutschUeben unten - mischt alle drei Themen
  // plus die neuen Briefe-Themen in einem gemeinsamen Pool). "Lesen &
  // Verstehen" bleibt bewusst als EIGENE Kachel bestehen: es ist strukturell
  // etwas anderes (ein Lesetext mit mehreren Fragen zusammen statt einzelner
  // Quiz-Fragen) und laesst sich nicht einfach in denselben Frage-Pool mischen.
  // 22.12.2026, Papa: „lasse aber dafür die alten Deutschaufgaben weg“ – die alten Runden (Fälle-Lernseite, Gemischte
  // Aufgaben) sind nur ausgeblendet, der Code bleibt. true = wieder anzeigen. Die Grundbegriffe bleiben.
  // Danach, Papa: „ja nimm raus“ – auch „Lesen & Verstehen“ (8 Texte, Niveau 3. Klasse) ist ausgeblendet.
  const ALTE_DEUTSCH_AUFGABEN_ZEIGEN = false;
  function renderMenu() {
    const alte = ALTE_DEUTSCH_AUFGABEN_ZEIGEN ? [
      { icon: 'wortarten', titel: 'Das musst du wissen: Fälle & mehr', onclick: 'Deutsch.zeigeFaelleLernen()' },
      { icon: 'tagesaufgabe', titel: 'Gemischte Aufgaben üben', onclick: 'Deutsch.starteDeutschUeben()' },
      { icon: 'lesen', titel: 'Lesen & Verstehen', onclick: 'Deutsch.starteLesen()' }
    ] : [];
    App.render(App.subMenuHtml('Deutsch – was übst du?', [
      // 22.12.2026: Tagesplan-Punkte zuerst (Aufgaben aus Buch S. 48/49 + AH, Wortarten-Karten, Abschreiben)
      { icon: 'tagesaufgabe', titel: 'Deutsch – deine Aufgaben für heute', onclick: 'Deutsch.startePflicht()' },
      ...(typeof Wortarten !== 'undefined' ? [{ icon: 'wortarten', titel: 'Wortarten-Karten', onclick: 'Wortarten.starte()' }] : []),
      ...(typeof Abschreiben !== 'undefined' ? [{ icon: 'rechtschreibung', titel: 'Abschreiben', onclick: 'Abschreiben.starte()' }] : []),
      { icon: 'lesen', titel: 'So geht’s: Rechtschreibung & Grammatik', onclick: 'Deutsch.zeigeWinterRegeln()' },
      ...(typeof Grundbegriffe !== 'undefined' ? [Grundbegriffe.menueEintrag('deutsch')] : []),
      ...alte
    ]));
  }

  // Jede Aufgabe: Satz mit Lücke (___), Optionen, Index der richtigen Antwort
  const rechtschreibBank = [
    { satz: 'Ich glaube, ___ er heute kommt.', optionen: ['das', 'dass'], richtig: 1 },
    { satz: 'Das ist ___ Buch, das ich meine.', optionen: ['das', 'dass'], richtig: 0 },
    { satz: 'Der ___ bellt laut im Garten.', optionen: ['hund', 'Hund'], richtig: 1 },
    { satz: 'Wir gehen heute in die ___.', optionen: ['schule', 'Schule'], richtig: 1 },
    { satz: 'Die Straße ist sehr ___.', optionen: ['breit', 'braid'], richtig: 0 },
    { satz: 'Er isst einen ___ Apfel.', optionen: ['grosen', 'großen'], richtig: 1 },
    { satz: 'Sie ___ jeden Tag zur Schule.', optionen: ['läuft', 'laüft'], richtig: 0 },
    { satz: 'Der ___ fliegt hoch am Himmel.', optionen: ['Vogel', 'Fogel'], richtig: 0 },
    { satz: 'Wir haben ___ Kinder in der Klasse.', optionen: ['fiele', 'viele'], richtig: 1 },
    { satz: 'Das Wasser im See ist ___ kalt.', optionen: ['ziemlich', 'ziehmlich'], richtig: 0 },
    { satz: 'Die Katze sitzt auf dem ___.', optionen: ['Tisch', 'Disch'], richtig: 0 },
    { satz: 'Er hat ein neues ___ bekommen.', optionen: ['Fahrad', 'Fahrrad'], richtig: 1 },
    { satz: 'Im Winter ist es oft ___.', optionen: ['kalt', 'kald'], richtig: 0 },
    { satz: 'Die Sonne ___ am Morgen auf.', optionen: ['geht', 'geth'], richtig: 0 },
    { satz: 'Wir ___ heute im Garten.', optionen: ['spielen', 'spilen'], richtig: 0 },
    { satz: 'Das Kind ___ sehr müde.', optionen: ['ist', 'ihst'], richtig: 0 },
    { satz: 'Er kauft ein ___ Brot.', optionen: ['frisches', 'frischess'], richtig: 0 },
    { satz: 'Meine Schwester ___ gern Musik.', optionen: ['hört', 'hörd'], richtig: 0 },
    { satz: 'Der ___ ist heute sehr blau.', optionen: ['Himel', 'Himmel'], richtig: 1 },
    { satz: 'Sie ___ einen Brief an die Oma.', optionen: ['schreibt', 'schreipt'], richtig: 0 },
    { satz: 'Wir fahren mit dem ___ in den Urlaub.', optionen: ['Auto', 'Autoh'], richtig: 0 },
    { satz: 'Der Ball ist ganz ___.', optionen: ['rund', 'rundt'], richtig: 0 },
    { satz: 'Die Blume wächst im ___.', optionen: ['Garten', 'Gardten'], richtig: 0 },
    { satz: 'Ich habe ___ Hunger.', optionen: ['grosen', 'großen'], richtig: 1 },
    { satz: 'Er ___ das Fenster.', optionen: ['öffnet', 'öfnet'], richtig: 0 },
    { satz: 'Das Eis ___ in der Sonne.', optionen: ['schmilzt', 'schmiltzt'], richtig: 0 },
    { satz: 'Wir treffen ___ am Nachmittag.', optionen: ['uns', 'unss'], richtig: 0 },
    { satz: 'Die Vögel ___ im Frühling zurück.', optionen: ['kommen', 'komen'], richtig: 0 },
    { satz: 'Er trägt eine warme ___.', optionen: ['Jacke', 'Jake'], richtig: 0 },
    { satz: 'Das Baby ___ ganz friedlich.', optionen: ['schläft', 'schlaft'], richtig: 0 },
    { satz: 'Die Prüfung war ziemlich ___.', optionen: ['schwer', 'schwär'], richtig: 0 },
    { satz: 'Ich ___ mir die Zähne jeden Abend.', optionen: ['putze', 'putse'], richtig: 0 },
    { satz: 'Der Zug fährt ___ pünktlich ab.', optionen: ['imer', 'immer'], richtig: 1 },
    { satz: 'Wir ___ ein tolles Fußballspiel gesehen.', optionen: ['haben', 'habn'], richtig: 0 },
    { satz: 'Die ___ scheint heute den ganzen Tag.', optionen: ['Sonne', 'Sone'], richtig: 0 }
  ];

  function genRechtschreibung(anzahl) {
    return pickN(rechtschreibBank, anzahl).map(item => ({
      typ: 'mc',
      frage: item.satz,
      optionen: item.optionen,
      richtigIndex: item.richtig
    }));
  }

  // Einzelfrage-Wrapper fuer den gemeinsamen Deutsch-Pool (DEUTSCH_UEBEN_BEREICHE
  // unten) - genRechtschreibung(anzahl) liefert normalerweise ein ganzes Array,
  // der Pool braucht aber pro Aufruf genau EINE Frage wie alle anderen gen-Funktionen.
  function genRechtschreibFrage() {
    return genRechtschreibung(1)[0];
  }

  // Lesetexte mit je 2 Verständnisfragen
  const leseBank = [
    {
      text: 'Lena und ihr Bruder Paul gehen jeden Samstag mit ihrem Hund Rocko in den Park. Dort spielen sie mit einem Ball und Rocko rennt fröhlich hinterher. Danach kaufen sie sich ein Eis am Kiosk.',
      fragen: [
        { frage: 'Wie heißt der Hund?', optionen: ['Rocko', 'Bello', 'Max'], richtig: 0 },
        { frage: 'Was kaufen sie am Kiosk?', optionen: ['Ein Buch', 'Ein Eis', 'Einen Ball'], richtig: 1 }
      ]
    },
    {
      text: 'In der Schule hat die Klasse 3b ein Aquarium mit bunten Fischen. Jeden Montag darf ein Kind die Fische füttern. Diese Woche ist Mia an der Reihe. Sie freut sich sehr darüber.',
      fragen: [
        { frage: 'Was steht in der Klasse?', optionen: ['Ein Aquarium', 'Ein Käfig', 'Ein Terrarium'], richtig: 0 },
        { frage: 'Wer darf diese Woche füttern?', optionen: ['Paul', 'Mia', 'Lena'], richtig: 1 }
      ]
    },
    {
      text: 'Im Herbst fallen die Blätter von den Bäumen. Die Kinder sammeln bunte Blätter und Kastanien auf dem Schulweg. Aus den Kastanien basteln sie später lustige Figuren.',
      fragen: [
        { frage: 'In welcher Jahreszeit spielt die Geschichte?', optionen: ['Sommer', 'Herbst', 'Winter'], richtig: 1 },
        { frage: 'Was sammeln die Kinder außer Blättern?', optionen: ['Kastanien', 'Steine', 'Muscheln'], richtig: 0 }
      ]
    },
    {
      text: 'Am Wochenende fährt Familie Berger an den See. Der Vater grillt Würstchen, während die Kinder im Wasser planschen. Am Abend sind alle müde, aber glücklich nach Hause.',
      fragen: [
        { frage: 'Wohin fährt die Familie?', optionen: ['An den See', 'In die Berge', 'In den Zoo'], richtig: 0 },
        { frage: 'Was macht der Vater?', optionen: ['Er schwimmt', 'Er grillt', 'Er liest'], richtig: 1 }
      ]
    },
    {
      text: 'Ein Igel lebt oft im Garten unter Laubhaufen. Im Winter hält er einen langen Winterschlaf. Erst wenn es wieder wärmer wird, wacht er auf und sucht nach Futter.',
      fragen: [
        { frage: 'Wo lebt der Igel oft?', optionen: ['Im Baum', 'Unter Laubhaufen', 'Im Fluss'], richtig: 1 },
        { frage: 'Was macht der Igel im Winter?', optionen: ['Er wandert', 'Er hält Winterschlaf', 'Er baut ein Nest'], richtig: 1 }
      ]
    },
    {
      text: 'Tom möchte Feuerwehrmann werden, wenn er groß ist. Deshalb besucht seine Klasse die Feuerwache in der Stadt. Dort darf er sogar in einem echten Feuerwehrauto sitzen.',
      fragen: [
        { frage: 'Was möchte Tom werden?', optionen: ['Feuerwehrmann', 'Arzt', 'Lehrer'], richtig: 0 },
        { frage: 'Was besucht die Klasse?', optionen: ['Die Feuerwache', 'Das Rathaus', 'Den Bahnhof'], richtig: 0 }
      ]
    },
    {
      text: 'Die Bäckerei in der Hauptstraße öffnet schon um sechs Uhr morgens. Der Duft von frischen Brötchen zieht durch die ganze Straße. Viele Leute kaufen dort ihr Frühstück.',
      fragen: [
        { frage: 'Wann öffnet die Bäckerei?', optionen: ['Um sechs Uhr', 'Um acht Uhr', 'Um zehn Uhr'], richtig: 0 },
        { frage: 'Was riecht man in der Straße?', optionen: ['Blumen', 'Frische Brötchen', 'Regen'], richtig: 1 }
      ]
    },
    {
      text: 'Im Zoo gibt es seit letzter Woche zwei kleine Löwenbabys. Viele Besucher kommen extra, um sie zu sehen. Die kleinen Löwen spielen den ganzen Tag miteinander.',
      fragen: [
        { frage: 'Welche Tiere sind neu im Zoo?', optionen: ['Löwenbabys', 'Elefanten', 'Affen'], richtig: 0 },
        { frage: 'Was machen die kleinen Löwen?', optionen: ['Sie schlafen nur', 'Sie spielen', 'Sie fressen Fisch'], richtig: 1 }
      ]
    }
  ];

  function genLesen(anzahlTexte) {
    const texte = pickN(leseBank, anzahlTexte);
    const fragen = [];
    texte.forEach(t => {
      t.fragen.forEach((f, idx) => {
        fragen.push({
          typ: 'mc',
          lesetext: idx === 0 ? t.text : null,
          frage: f.frage,
          optionen: f.optionen,
          richtigIndex: f.richtig
        });
      });
    });
    return fragen;
  }

  // Jeder Eintrag ein einfacher Satz (3./4.-Klasse-Niveau) mit genau EINEM
  // markierten Nomen/Verb/Adjektiv - bewusst nur je eins pro Wortart pro Satz
  // (auch wenn ein Satz z.B. mehrere Nomen enthaelt, siehe "Die Vögel singen
  // fröhlich im Baum" mit sowohl "Vögel" als auch "Baum"), damit die 3
  // Antwort-Optionen einer Frage immer eindeutig genau EIN richtiges Wort
  // haben. Die nicht markierten weiteren Nomen im Satz tauchen dadurch nie
  // als Ablenker-Option auf - das waere sonst verwirrend/unfair.
  const wortartenBank = [
    { satz: 'Der kleine Hund bellt laut.', nomen: 'Hund', verb: 'bellt', adjektiv: 'kleine' },
    { satz: 'Die Sonne scheint hell am Himmel.', nomen: 'Sonne', verb: 'scheint', adjektiv: 'hell' },
    { satz: 'Mein Bruder isst einen roten Apfel.', nomen: 'Apfel', verb: 'isst', adjektiv: 'roten' },
    { satz: 'Die Katze schläft auf dem weichen Kissen.', nomen: 'Kissen', verb: 'schläft', adjektiv: 'weichen' },
    { satz: 'Der Junge malt ein buntes Bild.', nomen: 'Bild', verb: 'malt', adjektiv: 'buntes' },
    { satz: 'Im Winter fällt oft weißer Schnee.', nomen: 'Schnee', verb: 'fällt', adjektiv: 'weißer' },
    { satz: 'Die Kinder spielen fröhlich im Garten.', nomen: 'Garten', verb: 'spielen', adjektiv: 'fröhlich' },
    { satz: 'Der alte Baum steht im Wald.', nomen: 'Baum', verb: 'steht', adjektiv: 'alte' },
    { satz: 'Sie backt einen leckeren Kuchen.', nomen: 'Kuchen', verb: 'backt', adjektiv: 'leckeren' },
    { satz: 'Der schnelle Zug fährt in den Bahnhof ein.', nomen: 'Zug', verb: 'fährt', adjektiv: 'schnelle' },
    { satz: 'Das kleine Baby schläft ruhig.', nomen: 'Baby', verb: 'schläft', adjektiv: 'kleine' },
    { satz: 'Der Bauer pflückt reife Äpfel.', nomen: 'Äpfel', verb: 'pflückt', adjektiv: 'reife' },
    { satz: 'Die Vögel singen fröhlich im Baum.', nomen: 'Baum', verb: 'singen', adjektiv: 'fröhlich' },
    { satz: 'Ein starker Wind weht über das Feld.', nomen: 'Wind', verb: 'weht', adjektiv: 'starker' },
    { satz: 'Die freundliche Frau hilft dem Kind.', nomen: 'Frau', verb: 'hilft', adjektiv: 'freundliche' },
    { satz: 'Der müde Wanderer sucht ein Hotel.', nomen: 'Wanderer', verb: 'sucht', adjektiv: 'müde' },
    { satz: 'Im Sommer blühen bunte Blumen.', nomen: 'Blumen', verb: 'blühen', adjektiv: 'bunte' },
    { satz: 'Der Lehrer erklärt eine schwierige Aufgabe.', nomen: 'Aufgabe', verb: 'erklärt', adjektiv: 'schwierige' },
    { satz: 'Die Feuerwehr löscht das brennende Haus.', nomen: 'Haus', verb: 'löscht', adjektiv: 'brennende' },
    { satz: 'Am Abend liest die Mutter eine spannende Geschichte.', nomen: 'Geschichte', verb: 'liest', adjektiv: 'spannende' }
  ];

  const WORTARTEN_LABEL = { nomen: 'Nomen (Namenwort)', verb: 'Verb (Tuwort)', adjektiv: 'Adjektiv (Wiewort)' };

  // Hilfe-Texte (2. Versuch, siehe app.js verarbeiteQuizAntwort/zeigeHilfe) -
  // bewusst ein FESTES, von der jeweiligen Frage UNABHAENGIGES Beispiel pro
  // Wortart (nicht der gerade gefragte Satz selbst), damit Max die Regel an
  // einem zweiten Fall nachvollziehen kann statt nur die Loesung vorgesagt
  // zu bekommen.
  const HILFE_WORTARTEN = {
    nomen: '<strong>Nomen (Namenwort):</strong> bezeichnet eine Person, ein Tier oder eine Sache. Du kannst fast immer "der/die/das" davorsetzen, und es wird großgeschrieben. <strong>Beispiel:</strong> Die kleine Maus läuft schnell. → <strong>Maus</strong> ist das Nomen.',
    verb: '<strong>Verb (Tuwort):</strong> sagt, was jemand tut oder was passiert. Du kannst es umstellen: ich …, du …, er/sie/es … . <strong>Beispiel:</strong> Die kleine Maus läuft schnell. → <strong>läuft</strong> ist das Verb.',
    adjektiv: '<strong>Adjektiv (Wiewort):</strong> beschreibt, wie etwas ist. Du kannst fragen: "Wie ist es?". <strong>Beispiel:</strong> Die kleine Maus läuft schnell. → <strong>kleine</strong> ist das Adjektiv.'
  };

  function genWortarten(anzahl) {
    const kombis = [];
    wortartenBank.forEach(eintrag => {
      ['nomen', 'verb', 'adjektiv'].forEach(wortart => kombis.push({ eintrag, wortart }));
    });
    return pickN(kombis, anzahl).map(({ eintrag, wortart }) => {
      const optionenWorte = shuffle([eintrag.nomen, eintrag.verb, eintrag.adjektiv]);
      return {
        typ: 'mc',
        frage: `„${eintrag.satz}“<br>Welches Wort ist ein <strong>${WORTARTEN_LABEL[wortart]}</strong>?`,
        optionen: optionenWorte,
        richtigIndex: optionenWorte.indexOf(eintrag[wortart]),
        hilfe: HILFE_WORTARTEN[wortart]
      };
    });
  }

  // Einzelfrage-Wrapper fuer den gemeinsamen Deutsch-Pool (DEUTSCH_UEBEN_BEREICHE
  // unten), gleiche Begruendung wie bei genRechtschreibFrage oben. Testet eine
  // andere Blickrichtung als genWortartFreitext (dort: "welche Wortart hat DIESES
  // Wort", hier: "welches Wort IST die genannte Wortart") - beide bleiben deshalb
  // nebeneinander im Pool fuer mehr Abwechslung.
  function genWortartenSucheFrage() {
    return genWortarten(1)[0];
  }

  // ===========================================================================
  // Schularbeit-Vorbereitung 02.09.2026 (Arbeit war am 08.09.2026): Wortarten,
  // Verben-Grundform, Praesens/Praeteritum/Perfekt, Woerter mit ch - seit
  // 13.09.2026 Teil von DEUTSCH_UEBEN_BEREICHE/starteDeutschUeben() weiter
  // unten (siehe dortiger Kommentar). Uli-Wunsch: "er sollte Arten dieser
  // Aufgaben loesen, aber kein Multiple Choice" - alle Generatoren hier nutzen
  // typ:'text' (freie Eingabe mit nativer Tastatur, siehe app.js
  // renderTextEingabe). AUSNAHME: genWortartFreitext nutzt seit 02.09.2026
  // (Uli-Folgewunsch) bewusst typ:'mc' mit den immer gleichen 3 Kategorien
  // als Antwortfelder - siehe Begruendung direkt bei der Funktion.
  // ===========================================================================

  // Wortart bestimmen: Uli-Feedback 02.09.2026 "umständlich, die Wortart zu
  // schreiben - wäre es nicht einfacher, verschiedene Antwortfelder zu
  // geben?" - bewusste AUSNAHME vom "kein Multiple Choice"-Prinzip oben, weil
  // die Kategorien (Nomen/Verb/Adjektiv) immer dieselben 3 sind und Max sie
  // laengst auswendig kennt - Antippen statt Tippen testet hier exakt dasselbe
  // Wissen (welche Wortart ist das Wort?), spart aber unnoetiges Eintippen.
  // Bei allen ANDEREN Generatoren (Verbformen, ch-Woerter) bleibt es bei
  // Freitext, da dort die moeglichen Antworten NICHT auf 3 feste Woerter
  // begrenzt sind und Multiple Choice das Raten erleichtern wuerde.
  function genWortartFreitext() {
    const eintrag = pickN(wortartenBank, 1)[0];
    const wortart = pickN(['nomen', 'verb', 'adjektiv'], 1)[0];
    const antwort = wortart === 'nomen' ? 'Nomen' : wortart === 'verb' ? 'Verb' : 'Adjektiv';
    const optionen = shuffle(['Nomen', 'Verb', 'Adjektiv']);
    return {
      typ: 'mc',
      frage: `„${eintrag.satz}“<br>Welche Wortart hat das Wort <strong>${eintrag[wortart]}</strong>?`,
      optionen,
      richtigIndex: optionen.indexOf(antwort),
      hilfe: HILFE_WORTARTEN[wortart]
    };
  }

  // Verben mit Grundform + Praesens/Praeteritum/Perfekt fuer zwei Personen
  // (er/sie/es und wir - bewusst nicht alle 6 Personen, siehe Projektnotiz:
  // damit jede Form von Hand gegen die Hausaufgaben-Fotos und die deutsche
  // Standard-Konjugation gegengeprueft werden kann statt eine Konjugations-
  // Automatik zu bauen, die grammatisch falsche Formen erzeugen koennte).
  // Bewusst eine Mischung aus regelmaessigen (-te/-t, z.B. "leuchten") und
  // unregelmaessigen/starken Verben (z.B. "gehen", "sprechen") sowie
  // haben- UND sein-Perfekt, da genau das der Kern der Arbeit ist.
  const verbFormenBank = [
    { grundform: 'gehen', formen: { er: { praesens: 'geht', praeteritum: 'ging', perfekt: 'ist gegangen' }, wir: { praesens: 'gehen', praeteritum: 'gingen', perfekt: 'sind gegangen' } } },
    { grundform: 'renovieren', formen: { er: { praesens: 'renoviert', praeteritum: 'renovierte', perfekt: 'hat renoviert' }, wir: { praesens: 'renovieren', praeteritum: 'renovierten', perfekt: 'haben renoviert' } } },
    { grundform: 'unterstützen', formen: { er: { praesens: 'unterstützt', praeteritum: 'unterstützte', perfekt: 'hat unterstützt' }, wir: { praesens: 'unterstützen', praeteritum: 'unterstützten', perfekt: 'haben unterstützt' } } },
    { grundform: 'helfen', formen: { er: { praesens: 'hilft', praeteritum: 'half', perfekt: 'hat geholfen' }, wir: { praesens: 'helfen', praeteritum: 'halfen', perfekt: 'haben geholfen' } } },
    { grundform: 'staunen', formen: { er: { praesens: 'staunt', praeteritum: 'staunte', perfekt: 'hat gestaunt' }, wir: { praesens: 'staunen', praeteritum: 'staunten', perfekt: 'haben gestaunt' } } },
    { grundform: 'sein', formen: { er: { praesens: 'ist', praeteritum: 'war', perfekt: 'ist gewesen' }, wir: { praesens: 'sind', praeteritum: 'waren', perfekt: 'sind gewesen' } } },
    { grundform: 'hängen', formen: { er: { praesens: 'hängt', praeteritum: 'hing', perfekt: 'hat gehangen' }, wir: { praesens: 'hängen', praeteritum: 'hingen', perfekt: 'haben gehangen' } } },
    { grundform: 'haben', formen: { er: { praesens: 'hat', praeteritum: 'hatte', perfekt: 'hat gehabt' }, wir: { praesens: 'haben', praeteritum: 'hatten', perfekt: 'haben gehabt' } } },
    { grundform: 'stehen', formen: { er: { praesens: 'steht', praeteritum: 'stand', perfekt: 'hat gestanden' }, wir: { praesens: 'stehen', praeteritum: 'standen', perfekt: 'haben gestanden' } } },
    { grundform: 'erhalten', formen: { er: { praesens: 'erhält', praeteritum: 'erhielt', perfekt: 'hat erhalten' }, wir: { praesens: 'erhalten', praeteritum: 'erhielten', perfekt: 'haben erhalten' } } },
    { grundform: 'gestalten', formen: { er: { praesens: 'gestaltet', praeteritum: 'gestaltete', perfekt: 'hat gestaltet' }, wir: { praesens: 'gestalten', praeteritum: 'gestalteten', perfekt: 'haben gestaltet' } } },
    { grundform: 'leuchten', formen: { er: { praesens: 'leuchtet', praeteritum: 'leuchtete', perfekt: 'hat geleuchtet' }, wir: { praesens: 'leuchten', praeteritum: 'leuchteten', perfekt: 'haben geleuchtet' } } },
    { grundform: 'sprechen', formen: { er: { praesens: 'spricht', praeteritum: 'sprach', perfekt: 'hat gesprochen' }, wir: { praesens: 'sprechen', praeteritum: 'sprachen', perfekt: 'haben gesprochen' } } },
    { grundform: 'wechseln', formen: { er: { praesens: 'wechselt', praeteritum: 'wechselte', perfekt: 'hat gewechselt' }, wir: { praesens: 'wechseln', praeteritum: 'wechselten', perfekt: 'haben gewechselt' } } },
    { grundform: 'zeichnen', formen: { er: { praesens: 'zeichnet', praeteritum: 'zeichnete', perfekt: 'hat gezeichnet' }, wir: { praesens: 'zeichnen', praeteritum: 'zeichneten', perfekt: 'haben gezeichnet' } } },
    { grundform: 'wachsen', formen: { er: { praesens: 'wächst', praeteritum: 'wuchs', perfekt: 'ist gewachsen' }, wir: { praesens: 'wachsen', praeteritum: 'wuchsen', perfekt: 'sind gewachsen' } } },
    { grundform: 'kriechen', formen: { er: { praesens: 'kriecht', praeteritum: 'kroch', perfekt: 'ist gekrochen' }, wir: { praesens: 'kriechen', praeteritum: 'krochen', perfekt: 'sind gekrochen' } } },
    { grundform: 'klingeln', formen: { er: { praesens: 'klingelt', praeteritum: 'klingelte', perfekt: 'hat geklingelt' }, wir: { praesens: 'klingeln', praeteritum: 'klingelten', perfekt: 'haben geklingelt' } } },
    { grundform: 'springen', formen: { er: { praesens: 'springt', praeteritum: 'sprang', perfekt: 'ist gesprungen' }, wir: { praesens: 'springen', praeteritum: 'sprangen', perfekt: 'sind gesprungen' } } },
    { grundform: 'bringen', formen: { er: { praesens: 'bringt', praeteritum: 'brachte', perfekt: 'hat gebracht' }, wir: { praesens: 'bringen', praeteritum: 'brachten', perfekt: 'haben gebracht' } } },
    { grundform: 'warten', formen: { er: { praesens: 'wartet', praeteritum: 'wartete', perfekt: 'hat gewartet' }, wir: { praesens: 'warten', praeteritum: 'warteten', perfekt: 'haben gewartet' } } },
    { grundform: 'begrüßen', formen: { er: { praesens: 'begrüßt', praeteritum: 'begrüßte', perfekt: 'hat begrüßt' }, wir: { praesens: 'begrüßen', praeteritum: 'begrüßten', perfekt: 'haben begrüßt' } } },
    { grundform: 'zeigen', formen: { er: { praesens: 'zeigt', praeteritum: 'zeigte', perfekt: 'hat gezeigt' }, wir: { praesens: 'zeigen', praeteritum: 'zeigten', perfekt: 'haben gezeigt' } } },
    { grundform: 'wünschen', formen: { er: { praesens: 'wünscht', praeteritum: 'wünschte', perfekt: 'hat gewünscht' }, wir: { praesens: 'wünschen', praeteritum: 'wünschten', perfekt: 'haben gewünscht' } } },
    // 22.12.2026: Verben aus SB S. 48 (Zeitformen-Tabelle) und AH „Verben in verschiedenen Zeitformen“
    { grundform: 'streiten', formen: { er: { praesens: 'streitet', praeteritum: 'stritt', perfekt: 'hat gestritten' }, wir: { praesens: 'streiten', praeteritum: 'stritten', perfekt: 'haben gestritten' } } },
    { grundform: 'fahren', formen: { er: { praesens: 'fährt', praeteritum: 'fuhr', perfekt: 'ist gefahren' }, wir: { praesens: 'fahren', praeteritum: 'fuhren', perfekt: 'sind gefahren' } } },
    { grundform: 'gewinnen', formen: { er: { praesens: 'gewinnt', praeteritum: 'gewann', perfekt: 'hat gewonnen' }, wir: { praesens: 'gewinnen', praeteritum: 'gewannen', perfekt: 'haben gewonnen' } } },
    { grundform: 'fallen', formen: { er: { praesens: 'fällt', praeteritum: 'fiel', perfekt: 'ist gefallen' }, wir: { praesens: 'fallen', praeteritum: 'fielen', perfekt: 'sind gefallen' } } },
    { grundform: 'üben', formen: { er: { praesens: 'übt', praeteritum: 'übte', perfekt: 'hat geübt' }, wir: { praesens: 'üben', praeteritum: 'übten', perfekt: 'haben geübt' } } },
    { grundform: 'verpacken', formen: { er: { praesens: 'verpackt', praeteritum: 'verpackte', perfekt: 'hat verpackt' }, wir: { praesens: 'verpacken', praeteritum: 'verpackten', perfekt: 'haben verpackt' } } },
    { grundform: 'spazieren', formen: { er: { praesens: 'spaziert', praeteritum: 'spazierte', perfekt: 'ist spaziert' }, wir: { praesens: 'spazieren', praeteritum: 'spazierten', perfekt: 'sind spaziert' } } },
    { grundform: 'starren', formen: { er: { praesens: 'starrt', praeteritum: 'starrte', perfekt: 'hat gestarrt' }, wir: { praesens: 'starren', praeteritum: 'starrten', perfekt: 'haben gestarrt' } } }
  ];

  const ZEITFORM_LABEL = { praesens: 'Präsens (Gegenwart)', praeteritum: 'Präteritum (1. Vergangenheit)', perfekt: 'Perfekt (2. Vergangenheit)' };
  const PERSON_LABEL = { er: 'er/sie/es', wir: 'wir' };
  const ZEITFORMEN = ['praesens', 'praeteritum', 'perfekt'];
  const PERSONEN = ['er', 'wir'];

  function genVerbGrundformFreitext() {
    const eintrag = pickN(verbFormenBank, 1)[0];
    const person = pickN(PERSONEN, 1)[0];
    const zeitform = pickN(ZEITFORMEN, 1)[0];
    const form = eintrag.formen[person][zeitform];
    const hilfeEintrag = pickN(verbFormenBank.filter(v => v !== eintrag), 1)[0];
    const hilfeForm = hilfeEintrag.formen[person][zeitform];
    return {
      typ: 'text',
      frage: `Wie heißt die Grundform (der Infinitiv) dieses Verbs?<br><strong>${PERSON_LABEL[person]} ${form}</strong>`,
      antwort: eintrag.grundform,
      hilfe: `<strong>Grundform finden:</strong> „${PERSON_LABEL[person]} ${hilfeForm}“ → die Grundform ist <strong>${hilfeEintrag.grundform}</strong> (frage dich: was tut er/sie/es bzw. was tun wir? → „…en“).`
    };
  }

  function genVerbZeitformFreitext() {
    const eintrag = pickN(verbFormenBank, 1)[0];
    const person = pickN(PERSONEN, 1)[0];
    const zeitform = pickN(ZEITFORMEN, 1)[0];
    const antwort = eintrag.formen[person][zeitform];
    const hilfeEintrag = pickN(verbFormenBank.filter(v => v !== eintrag), 1)[0];
    const hilfeForm = hilfeEintrag.formen[person][zeitform];
    return {
      typ: 'text',
      frage: `Schreibe die richtige Form von <strong>„${eintrag.grundform}“</strong> im <strong>${ZEITFORM_LABEL[zeitform]}</strong>:<br>${PERSON_LABEL[person]} ___`,
      antwort,
      hilfe: `<strong>${ZEITFORM_LABEL[zeitform]}</strong> von „${hilfeEintrag.grundform}“: ${PERSON_LABEL[person]} <strong>${hilfeForm}</strong>.`
    };
  }

  // Luecken-Saetze zu Woertern mit "ch" (Verben/Substantive/Adjektive aus den
  // Hausaufgaben-Fotos). Jeder Satz bewusst so formuliert, dass genau EIN
  // Wort eindeutig richtig ist (kein "koennte auch X sein").
  const chWoerterBank = [
    { satz: 'Der Radfahrer muss immer auf den Verkehr ___.', antwort: 'achten' },
    { satz: 'Wir wollen bei unserem Ausflug die alte Burg ___.', antwort: 'besichtigen' },
    { satz: 'Sie blieb stehen, um das Bild in Ruhe zu ___.', antwort: 'betrachten' },
    { satz: 'Der Wächter muss die ganze Nacht ___.', antwort: 'wachen' },
    { satz: 'Die Blumen im Garten ___ herrlich.', antwort: 'riechen' },
    { satz: 'Die Kinder ___ laut über den Witz.', antwort: 'lachen' },
    { satz: 'Mama will heute Abend Nudeln ___.', antwort: 'kochen' },
    { satz: 'Bitte ___ mir das Salz!', antwort: 'reichen' },
    { satz: 'Im Sommer möchte ich im See ___.', antwort: 'tauchen' },
    { satz: 'Wir ___ noch mehr Zeit für diese Aufgabe.', antwort: 'brauchen' },
    { satz: 'Der trockene Ast könnte bei dem Sturm leicht ___.', antwort: 'brechen' },
    { satz: 'Die wütende Katze fängt an zu ___.', antwort: 'fauchen' },
    { satz: 'Im Winter kann man auf die kalten Hände ___.', antwort: 'hauchen' },
    { satz: 'Die Hausaufgaben muss Max noch heute ___.', antwort: 'machen' },
    { satz: 'Max möchte ein Bild vom Wald ___.', antwort: 'zeichnen' },
    { satz: 'In der ersten Stunde haben wir das ___ Mathe.', antwort: 'Fach' },
    { satz: 'Der Fußballplatz hat eine große grüne ___.', antwort: 'Fläche' },
    { satz: 'Im alten Pullover war ein kleines ___.', antwort: 'Loch' },
    { satz: 'Unser ___ hat einen freundlichen Hund.', antwort: 'Nachbar' },
    { satz: 'Am Montag beginnt eine neue ___.', antwort: 'Woche' },
    { satz: 'Bei Regen bleiben wir unter dem ___ trocken.', antwort: 'Dach' },
    { satz: 'Im Herbst fliegt dieser Vogel rufend in einer V-Formation nach Süden: der ___.', antwort: 'Kranich' },
    { satz: 'Die Aufgabe war nicht schwer, sondern ganz ___.', antwort: 'einfach' },
    { satz: 'Pünktlichkeit ist mir sehr ___.', antwort: 'wichtig' },
    { satz: 'Die Kinder ___ im Wald nach bunten Pilzen.', antwort: 'suchen' }
  ];

  function genWoerterMitChFreitext() {
    const eintrag = pickN(chWoerterBank, 1)[0];
    const hilfeEintrag = pickN(chWoerterBank.filter(w => w !== eintrag), 1)[0];
    return {
      typ: 'text',
      frage: `Ergänze das fehlende Wort mit „ch“:<br>${eintrag.satz}`,
      antwort: eintrag.antwort,
      hilfe: `<strong>Beispiel:</strong> ${hilfeEintrag.satz.replace('___', hilfeEintrag.antwort)}`
    };
  }

  // Pool fuer starteDeutschUeben() (frueher starteSchularbeitUeben) - bewusst
  // OHNE Mathes Stats-Gewichtung (KATEGORIE_BASISGEWICHT/gewichtFuerStat,
  // siehe mathe.js): reine
  // Gleichverteilung reicht fuer dieses kurzfristige Feature.
  // ---- Anredepronomen Sie/Ihre/Ihnen (gross) vs. sie/ihre (klein) - Foto
  // "Briefe schreiben"/"Eine E-Mail schreiben", 12.09.2026, kein Klassenarbeits-
  // Termin diesmal, sondern aktueller Schulstoff. Saetze bewusst NICHT 1:1 aus
  // dem (teils schwer lesbaren, handschriftlich ueberklebten) Foto abgetippt,
  // sondern von den eindeutig gedruckten Vorbildern abgeleitet (MERKE-DIR-Kasten
  // "Wir bitten Sie um Ihre Hilfe. Ich wünsche Ihnen ein schönes Wochenende!"
  // sowie Max' eigene, bereits korrekt bewertete E-Mail-Luecken) - jeder Satz
  // hat dadurch eine sicher belegte, eindeutige Loesung.
  // f.grossKleinPruefen:true (siehe genAnredepronomenFrage) macht die Pruefung
  // in app.js case-sensitiv - hier IST die Gross-/Kleinschreibung die Aufgabe.
  const anredepronomenBank = [
    { satz: 'Wir bitten ___ um Ihre Hilfe.', antwort: 'Sie' },
    { satz: 'Wir bitten Sie um ___ Hilfe.', antwort: 'Ihre' },
    { satz: 'Ich wünsche ___ ein schönes Wochenende!', antwort: 'Ihnen' },
    { satz: 'Liebe Frau Müller, wir haben eine Frage an ___.', antwort: 'Sie' },
    { satz: 'Kommen ___ gut nach Hause, Herr Holz!', antwort: 'Sie' },
    { satz: 'Vielen Dank für ___ schnelle Antwort, Frau Müller.', antwort: 'Ihre' },
    { satz: 'Wir schreiben ___, weil wir eine Bitte haben.', antwort: 'Ihnen' },
    { satz: 'Viele Grüße, ___ Klasse 4a', antwort: 'Ihre' },
    { satz: 'Die Eltern haben ___ Unterstützung zugesagt.', antwort: 'ihre' },
    { satz: 'Die Schüler haben ___ Bücher mitgebracht.', antwort: 'ihre' },
    { satz: 'Max und Lena haben ___ Hausaufgaben schon fertig.', antwort: 'ihre' },
    { satz: 'Die Kinder haben ___ Spielzeug aufgeräumt.', antwort: 'ihre' }
  ];

  function genAnredepronomenFrage() {
    const eintrag = pickN(anredepronomenBank, 1)[0];
    const istGewoehnlichesPronomen = eintrag.antwort === eintrag.antwort.toLowerCase();
    return {
      typ: 'text',
      grossKleinPruefen: true,
      frage: `Setze das richtige Wort ein (auf Groß-/Kleinschreibung achten!):<br>${eintrag.satz}`,
      antwort: eintrag.antwort,
      hilfe: istGewoehnlichesPronomen
        ? `Hier ist von ANDEREN Leuten die Rede (nicht von der Person, die den Brief bekommt) - ein ganz normales Wort für "sie", deshalb klein: „${eintrag.antwort}"`
        : `Das ist ein ANREDEPRONOMEN - es spricht die Person direkt an, die den Brief/die Karte bekommt. Auf Karten und Briefen wird das IMMER großgeschrieben: „${eintrag.antwort}"`
    };
  }

  // ---- Persönlicher oder förmlicher Brief? (Foto "Persönlicher und förmlicher
  // Brief", 12.09.2026) - genau 2 feste Kategorien, deshalb bewusst typ:'mc'
  // statt Freitext (gleiche Ausnahme wie genWortartFreitext oben). Phrasen +
  // Zuordnung 1:1 von Max' eigenem, bereits korrigiertem Arbeitsblatt uebernommen
  // (gruen=persönlich/rot=förmlich markiert), keine eigene Einschaetzung noetig.
  const briefStilBank = [
    { phrase: 'Mit freundlichen Grüßen', stil: 'förmlich' },
    { phrase: 'Hey Madeleine!', stil: 'persönlich' },
    { phrase: 'Hallo Timo, ...', stil: 'persönlich' },
    { phrase: 'Ich freue mich auf deine Antwort.', stil: 'persönlich' },
    { phrase: 'Wie geht es dir?', stil: 'persönlich' },
    { phrase: 'Sehr geehrte Damen und Herren, ...', stil: 'förmlich' },
    { phrase: 'Hochachtungsvoll', stil: 'förmlich' },
    { phrase: 'Ich hoffe, es geht dir gut.', stil: 'persönlich' },
    { phrase: 'Ich schreibe Ihnen, weil ...', stil: 'förmlich' },
    { phrase: 'Hiermit möchte ich meinen Handyvertrag kündigen.', stil: 'förmlich' },
    { phrase: 'Liebe Sophie, ...', stil: 'persönlich' },
    { phrase: 'Ich habe mich sehr über deinen Brief gefreut!', stil: 'persönlich' },
    { phrase: 'Bitte senden Sie mir eine schriftliche Bestätigung zu.', stil: 'förmlich' },
    { phrase: 'Ich kann leider nicht zu deiner Geburtstagsparty kommen.', stil: 'persönlich' },
    { phrase: 'Sehr geehrte Frau Müller, ...', stil: 'förmlich' },
    { phrase: 'Ich wünsche dir einen schönen Tag.', stil: 'persönlich' },
    { phrase: 'Auf eine Einladung zu einem persönlichen Gespräch freue ich mich.', stil: 'förmlich' },
    { phrase: 'Melde dich bitte bei mir, falls du nicht kommen kannst.', stil: 'persönlich' },
    { phrase: 'Ich bitte Sie, mein Fehlen zu entschuldigen.', stil: 'förmlich' },
    { phrase: 'Bis bald!', stil: 'persönlich' }
  ];

  function genBriefStilFrage() {
    const eintrag = pickN(briefStilBank, 1)[0];
    const optionen = ['persönlich', 'förmlich'];
    return {
      typ: 'mc',
      frage: `Ist das persönlich oder förmlich?<br>„${eintrag.phrase}"`,
      optionen,
      richtigIndex: optionen.indexOf(eintrag.stil),
      hilfe: eintrag.stil === 'förmlich'
        ? `Das klingt höflich-distanziert und nutzt "Sie/Ihnen" oder feste Floskeln - typisch für einen Brief an Fremde/Aemter/Firmen: <strong>förmlich</strong>.`
        : `Das klingt wie zu einem Freund/einer Freundin gesprochen (Anrede mit "du") - typisch für persönliche Briefe/Nachrichten: <strong>persönlich</strong>.`
    };
  }

  // ============================================================
  // Die vier Faelle (11.10.2026, Fotos der Arbeitsblaetter "Der 1.-4. Fall",
  // Hundethema; Test "vier Faelle" am Do 29.10.2026 laut Uli-Kalender).
  // Die Saetze stammen von den Arbeitsblaettern; der Fall jedes Satzteils ist von
  // der Grammatik abgeleitet, NICHT von Max' Markierungen/Haekchen auf den Fotos
  // uebernommen. Nur eindeutige Satzteile sind markiert (Praepositionalgruppen wie
  // "mit dem Wohnmobil" bewusst nicht), damit jede Aufgabe genau eine Loesung hat.
  // Kuerzel: N = Nominativ, G = Genitiv, D = Dativ, A = Akkusativ.
  // ============================================================
  const FAELLE = {
    N: { nummer: 1, name: 'Nominativ', frage: 'Wer oder was?' },
    G: { nummer: 2, name: 'Genitiv', frage: 'Wessen?' },
    D: { nummer: 3, name: 'Dativ', frage: 'Wem?' },
    A: { nummer: 4, name: 'Akkusativ', frage: 'Wen oder was?' }
  };
  const FALL_KEYS = ['N', 'G', 'D', 'A'];
  const FALL_MERKKASTEN = '<strong>Merke dir die vier Fälle:</strong><br>1. Fall <strong>Nominativ</strong> – Wer oder was?<br>2. Fall <strong>Genitiv</strong> – Wessen?<br>3. Fall <strong>Dativ</strong> – Wem?<br>4. Fall <strong>Akkusativ</strong> – Wen oder was?';

  const FAELLE_SAETZE = [
    // Arbeitsblatt 2 (Nominativ)
    { s: 'Der Dalmatiner hat weißes Fell mit schwarzen Punkten.', p: [['Der Dalmatiner', 'N'], ['weißes Fell', 'A']] },
    { s: 'In Norwegen ziehen Huskies oft einen Schlitten.', p: [['Huskies', 'N'], ['einen Schlitten', 'A']] },
    { s: 'Seit 5 Jahren gehört der Dackel zur Familie.', p: [['der Dackel', 'N']] },
    { s: 'Das Körbchen des Hundes steht vor dem Kamin.', p: [['Das Körbchen', 'N'], ['des Hundes', 'G']] },
    { s: 'Im Park wirft der Junge seinem Hund die Frisbee zu.', p: [['der Junge', 'N'], ['seinem Hund', 'D'], ['die Frisbee', 'A']] },
    { s: 'Die Lehrerin erklärt den Kindern die Hunderegeln.', p: [['Die Lehrerin', 'N'], ['den Kindern', 'D'], ['die Hunderegeln', 'A']] },
    { s: 'Jeden Abend liest Lena ihrem Hund eine Geschichte vor.', p: [['Lena', 'N'], ['ihrem Hund', 'D'], ['eine Geschichte', 'A']] },
    { s: 'Der Polizeihund fängt den Dieb.', p: [['Der Polizeihund', 'N'], ['den Dieb', 'A']] },
    { s: 'In den Ferien fährt die Familie mit dem Wohnmobil nach Italien.', p: [['die Familie', 'N']] },
    { s: 'Am Morgen bringt der Labrador seinem Herrchen die Zeitung.', p: [['der Labrador', 'N'], ['seinem Herrchen', 'D'], ['die Zeitung', 'A']] },
    { s: 'Im Kunstunterricht basteln die Kinder verschiedene Hundespielzeuge.', p: [['die Kinder', 'N'], ['verschiedene Hundespielzeuge', 'A']] },
    { s: 'Das Fell des Hundes ist weiß.', p: [['Das Fell', 'N'], ['des Hundes', 'G']] },
    { s: 'Im Sommer schläft der Hund gerne unter dem Apfelbaum.', p: [['der Hund', 'N']] },
    { s: 'Der Junge gibt dem Hund ein Leckerli.', p: [['Der Junge', 'N'], ['dem Hund', 'D'], ['ein Leckerli', 'A']] },
    { s: 'Samstags muss der Welpe zur Hundeschule.', p: [['der Welpe', 'N']] },
    { s: 'Der Hundenapf ist schon wieder leer.', p: [['Der Hundenapf', 'N']] },
    { s: 'Vor großen, schwarzen Hunden hat das Mädchen Angst.', p: [['das Mädchen', 'N']] },
    { s: 'Meine Großeltern passen heute auf Felix auf.', p: [['Meine Großeltern', 'N'], ['Felix', 'A']] },
    { s: 'Zum Geburtstag bekommt der Hund ein neues Halsband.', p: [['der Hund', 'N'], ['ein neues Halsband', 'A']] },
    { s: 'Der Kater faucht den Hund böse an.', p: [['Der Kater', 'N'], ['den Hund', 'A']] },
    // Arbeitsblatt 4 (Genitiv)
    { s: 'Das Halsband des Hundes ist blau.', p: [['Das Halsband', 'N'], ['des Hundes', 'G']] },
    { s: 'Schnee bedeckt die Gipfel der Berge.', p: [['Schnee', 'N'], ['die Gipfel', 'A'], ['der Berge', 'G']] },
    { s: 'Die Augen der Kinder strahlen vor Freude.', p: [['Die Augen', 'N'], ['der Kinder', 'G']] },
    { s: 'Die Regeln des Spiels sind wirklich einfach.', p: [['Die Regeln', 'N'], ['des Spiels', 'G']] },
    { s: 'Die Hundefriseurin schneidet das Fell des Hundes kurz.', p: [['Die Hundefriseurin', 'N'], ['das Fell', 'A'], ['des Hundes', 'G']] },
    { s: 'Das Mädchen mistet den Stall des Pferdes aus.', p: [['Das Mädchen', 'N'], ['den Stall', 'A'], ['des Pferdes', 'G']] },
    { s: 'Die Pfoten der Hunde sind nass vom Regen.', p: [['Die Pfoten', 'N'], ['der Hunde', 'G']] },
    { s: 'Der Hund klaut die Kekse der Kinder.', p: [['Der Hund', 'N'], ['die Kekse', 'A'], ['der Kinder', 'G']] },
    { s: 'In den Ferien verschlafen wir die Hälfte des Tages.', p: [['die Hälfte', 'A'], ['des Tages', 'G']] },
    { s: 'Am Morgen bringt der Labrador die Socken des Herrchens.', p: [['der Labrador', 'N'], ['die Socken', 'A'], ['des Herrchens', 'G']] },
    { s: 'Im Sportunterricht erklärt der Lehrer die Aufgaben der Stationen.', p: [['der Lehrer', 'N'], ['die Aufgaben', 'A'], ['der Stationen', 'G']] },
    { s: 'Der Knochen des Hundes ist im Garten versteckt.', p: [['Der Knochen', 'N'], ['des Hundes', 'G']] },
    { s: 'Im Sommer liebt der Hund die Kälte der Fliesen.', p: [['der Hund', 'N'], ['die Kälte', 'A'], ['der Fliesen', 'G']] },
    { s: 'Die Hunde des Nachbarn bellen am Zaun.', p: [['Die Hunde', 'N'], ['des Nachbarn', 'G']] },
    { s: 'Lisa findet Mamas Kette sehr schön.', p: [['Lisa', 'N'], ['Mamas', 'G']] },
    { s: 'Das Haus der Familie wird von ihrem Schäferhund bewacht.', p: [['Das Haus', 'N'], ['der Familie', 'G']] },
    { s: 'Tom passt heute auf den Hund seines Freundes auf.', p: [['Tom', 'N'], ['den Hund', 'A'], ['seines Freundes', 'G']] },
    { s: 'Majas Geschirr wird langsam zu klein.', p: [['Majas', 'G'], ['Geschirr', 'N']] },
    { s: 'Opas Hund macht komische Geräusche.', p: [['Opas', 'G'], ['Hund', 'N'], ['komische Geräusche', 'A']] },
    { s: 'Der Dalmatiner frisst manchmal das Futter der Katze.', p: [['Der Dalmatiner', 'N'], ['das Futter', 'A'], ['der Katze', 'G']] },
    // Arbeitsblatt 6 (Dativ)
    { s: 'Der Tierarzt gibt dem Hund eine Spritze.', p: [['Der Tierarzt', 'N'], ['dem Hund', 'D'], ['eine Spritze', 'A']] },
    { s: 'Papa schenkt Mama eine Schachtel Pralinen.', p: [['Papa', 'N'], ['Mama', 'D'], ['eine Schachtel Pralinen', 'A']] },
    { s: 'Der Jäger gibt dem Jagdhund ein Kommando.', p: [['Der Jäger', 'N'], ['dem Jagdhund', 'D'], ['ein Kommando', 'A']] },
    { s: 'Dem Chihuahua ist es im Winter zu kalt.', p: [['Dem Chihuahua', 'D']] },
    { s: 'Der Hund klaut der Katze ihr Spielzeug.', p: [['Der Hund', 'N'], ['der Katze', 'D'], ['ihr Spielzeug', 'A']] },
    { s: 'Zum Abschied bellt der Hund den Kindern hinterher.', p: [['der Hund', 'N'], ['den Kindern', 'D']] },
    { s: 'Das Mädchen schenkt den Hunden im Tierheim ihre Kuscheltiere.', p: [['Das Mädchen', 'N'], ['den Hunden', 'D'], ['ihre Kuscheltiere', 'A']] },
    { s: 'Der Hund leckt dem Baby einmal durchs Gesicht.', p: [['Der Hund', 'N'], ['dem Baby', 'D']] },
    { s: 'An Weihnachten backen wir dem Weihnachtsmann Kekse.', p: [['dem Weihnachtsmann', 'D'], ['Kekse', 'A']] },
    { s: 'Die Kinder bauen den Vögeln ein Häuschen.', p: [['Die Kinder', 'N'], ['den Vögeln', 'D'], ['ein Häuschen', 'A']] },
    { s: 'Im Deutschunterricht erklärt der Lehrer dem Schüler die Aufgabe.', p: [['der Lehrer', 'N'], ['dem Schüler', 'D'], ['die Aufgabe', 'A']] },
    { s: 'Ich rufe dem Postboten noch schnell hinterher.', p: [['dem Postboten', 'D']] },
    { s: 'Mila schreibt Oma eine Postkarte aus dem Urlaub.', p: [['Mila', 'N'], ['Oma', 'D'], ['eine Postkarte', 'A']] },
    { s: 'Der Junge gibt dem Pudel einen Kuss.', p: [['Der Junge', 'N'], ['dem Pudel', 'D'], ['einen Kuss', 'A']] },
    { s: 'Mama gibt Papa ein Kuchenstück.', p: [['Mama', 'N'], ['Papa', 'D'], ['ein Kuchenstück', 'A']] },
    { s: 'Die Fee erfüllt der Prinzessin einen Wunsch.', p: [['Die Fee', 'N'], ['der Prinzessin', 'D'], ['einen Wunsch', 'A']] },
    { s: 'Tom vertraut dem Hund seinen Fußball an.', p: [['Tom', 'N'], ['dem Hund', 'D'], ['seinen Fußball', 'A']] },
    { s: 'Der Opa sitzt neben dem Dackel auf dem Sofa.', p: [['Der Opa', 'N']] },
    { s: 'Lisa bringt dem Pferd ein neues Kunststück bei.', p: [['Lisa', 'N'], ['dem Pferd', 'D'], ['ein neues Kunststück', 'A']] },
    { s: 'Die Schwester leiht dem Bruder eine Schere.', p: [['Die Schwester', 'N'], ['dem Bruder', 'D'], ['eine Schere', 'A']] },
    // Arbeitsblatt 8 (Akkusativ)
    { s: 'Der Hund bekommt heute eine Wurmkur.', p: [['Der Hund', 'N'], ['eine Wurmkur', 'A']] },
    { s: 'Papa gibt Mama einen Kuss.', p: [['Papa', 'N'], ['Mama', 'D'], ['einen Kuss', 'A']] },
    { s: 'Der Husky zieht den Schlitten durch den Schnee.', p: [['Der Husky', 'N'], ['den Schlitten', 'A']] },
    { s: 'Der Hund frisst gerne Käse.', p: [['Der Hund', 'N'], ['Käse', 'A']] },
    { s: 'Der Junge schießt den Ball zu seinem Hund.', p: [['Der Junge', 'N'], ['den Ball', 'A']] },
    { s: 'Die Lehrerin zeigt den Kindern einen Film.', p: [['Die Lehrerin', 'N'], ['den Kindern', 'D'], ['einen Film', 'A']] },
    { s: 'Das Mädchen malt ein Kaninchen auf das Bild.', p: [['Das Mädchen', 'N'], ['ein Kaninchen', 'A']] },
    { s: 'Der Mann kauft seinem Hund ein Würstchen.', p: [['Der Mann', 'N'], ['seinem Hund', 'D'], ['ein Würstchen', 'A']] },
    { s: 'Heute gibt es die Leckerlis im Sonderangebot.', p: [['die Leckerlis', 'A']] },
    { s: 'Felix bastelt ein Geschenk für seinen Hund.', p: [['Felix', 'N'], ['ein Geschenk', 'A']] },
    { s: 'Die Katze fängt auf der Wiese eine Maus.', p: [['Die Katze', 'N'], ['eine Maus', 'A']] },
    { s: 'Der Hund sucht den Ball unter der Hecke.', p: [['Der Hund', 'N'], ['den Ball', 'A']] },
    { s: 'Esma schreibt ihrer Tante einen Brief.', p: [['Esma', 'N'], ['ihrer Tante', 'D'], ['einen Brief', 'A']] },
    { s: 'Die Hausaufgaben hat das Mädchen leider vergessen.', p: [['Die Hausaufgaben', 'A'], ['das Mädchen', 'N']] },
    { s: 'Die Schwester klaut ihrem Bruder das Handy.', p: [['Die Schwester', 'N'], ['ihrem Bruder', 'D'], ['das Handy', 'A']] },
    { s: 'Meine Mutter kauft sich ein Buch in der Buchhandlung.', p: [['Meine Mutter', 'N'], ['ein Buch', 'A']] },
    { s: 'Die Katze leckt sich das Fell sauber.', p: [['Die Katze', 'N'], ['das Fell', 'A']] },
    { s: 'Opa verkauft das Auto an den Nachbarn.', p: [['Opa', 'N'], ['das Auto', 'A']] },
    { s: 'Paul bringt dem Hund einen Trick bei.', p: [['Paul', 'N'], ['dem Hund', 'D'], ['einen Trick', 'A']] },
    { s: 'Maja bekommt zum Geburtstag ein Halsband.', p: [['Maja', 'N'], ['ein Halsband', 'A']] },
    // Arbeitsblatt g ("Verbinde mit dem richtigen Napf")
    { s: 'Der Hund träumt von einer Salami.', p: [['Der Hund', 'N']] },
    { s: 'Im Sommer geht der Labrador gerne schwimmen.', p: [['der Labrador', 'N']] },
    { s: 'Timo wirft den Ball.', p: [['Timo', 'N'], ['den Ball', 'A']] },
    { s: 'Das Halsband des Dalmatiners ist rot.', p: [['Das Halsband', 'N'], ['des Dalmatiners', 'G']] },
    { s: 'Heute juckt dem Hund das Fell.', p: [['dem Hund', 'D'], ['das Fell', 'N']] },
    { s: 'Karim bringt dem Schulhund einen Trick bei.', p: [['Karim', 'N'], ['dem Schulhund', 'D'], ['einen Trick', 'A']] },
    { s: 'Der Tierarzt gibt dem Hund eine Impfung.', p: [['Der Tierarzt', 'N'], ['dem Hund', 'D'], ['eine Impfung', 'A']] },
    { s: 'Hunde hören besser als Menschen.', p: [['Hunde', 'N']] },
    { s: 'Das Fell des Hundes ist braun.', p: [['Das Fell', 'N'], ['des Hundes', 'G']] },
    { s: 'Den Kindern gefiel der neue Hundefilm.', p: [['Den Kindern', 'D'], ['der neue Hundefilm', 'N']] },
    { s: 'Der Junge gibt dem Hund ein Stück Käse.', p: [['Der Junge', 'N'], ['dem Hund', 'D'], ['ein Stück Käse', 'A']] },
    { s: 'Maja gibt das Pfötchen.', p: [['Maja', 'N'], ['das Pfötchen', 'A']] },
    { s: 'Der Hund versteckt die Schuhe des Vaters.', p: [['Der Hund', 'N'], ['die Schuhe', 'A'], ['des Vaters', 'G']] },
    // Arbeitsblaetter 1/3/5/7 ("Erfrage den ...")
    { s: 'Buddy ist ein Dalmatiner.', p: [['Buddy', 'N']] },
    { s: 'Gestern vergrub der Hund seinen Knochen im Garten.', p: [['der Hund', 'N'], ['seinen Knochen', 'A']] },
    { s: 'Im Park spielt die Hündin mit ihrem Tennisball.', p: [['die Hündin', 'N']] },
    { s: 'Die Hundeleine ist aus Leder.', p: [['Die Hundeleine', 'N']] },
    { s: 'Der Vater hat dem Hund eine Hundehütte gebaut.', p: [['Der Vater', 'N'], ['dem Hund', 'D'], ['eine Hundehütte', 'A']] },
    { s: 'Der Ball des Dackels ist gelb.', p: [['Der Ball', 'N'], ['des Dackels', 'G']] },
    { s: 'Im Herbst verfärben sich die Blätter der Bäume.', p: [['die Blätter', 'N'], ['der Bäume', 'G']] },
    { s: 'Max genießt die Strahlen der Sonne auf seinem Fell.', p: [['Max', 'N'], ['die Strahlen', 'A'], ['der Sonne', 'G']] },
    { s: 'Der Schwanz des Hundes wedelt vor Freude.', p: [['Der Schwanz', 'N'], ['des Hundes', 'G']] },
    { s: 'Der Hund klaut das Spielzeug der Katze.', p: [['Der Hund', 'N'], ['das Spielzeug', 'A'], ['der Katze', 'G']] },
    { s: 'Ich gebe dem Hund ein Stück Schinken.', p: [['dem Hund', 'D'], ['ein Stück Schinken', 'A']] },
    { s: 'Der Apfel schmeckt dem Pferd sehr gut.', p: [['Der Apfel', 'N'], ['dem Pferd', 'D']] },
    { s: 'Klara krault dem Kätzchen die Ohren.', p: [['Klara', 'N'], ['dem Kätzchen', 'D'], ['die Ohren', 'A']] },
    { s: 'Der Polizeihund hilft dem Polizisten den Dieb zu fangen.', p: [['Der Polizeihund', 'N'], ['dem Polizisten', 'D'], ['den Dieb', 'A']] },
    { s: 'Der Hund klaut Mama die Hausschuhe.', p: [['Der Hund', 'N'], ['Mama', 'D'], ['die Hausschuhe', 'A']] },
    { s: 'Ich liebe den Hund sehr.', p: [['den Hund', 'A']] },
    { s: 'Oma backt eine Geburtstagstorte für mich.', p: [['Oma', 'N'], ['eine Geburtstagstorte', 'A']] },
    { s: 'Pelle versteckt den Knochen in der Mülltonne.', p: [['Pelle', 'N'], ['den Knochen', 'A']] },
    { s: 'Das Mädchen streichelt das Pferd am Hals.', p: [['Das Mädchen', 'N'], ['das Pferd', 'A']] },
    { s: 'Der Hund zieht heute einen Regenmantel an.', p: [['Der Hund', 'N'], ['einen Regenmantel', 'A']] }
  ];

  // Satz mit hervorgehobenem Satzteil (unterstrichen wie auf dem Arbeitsblatt)
  function satzMitMarkierung(satz, phrase) {
    const i = satz.indexOf(phrase);
    return satz.slice(0, i) + '<u><strong>' + phrase + '</strong></u>' + satz.slice(i + phrase.length);
  }

  function fallOptionen() { return FALL_KEYS.map(k => FAELLE[k].name); }

  // ---- Stufen (Uli 19.10.2026): Max soll die Fragewoerter SELBST abrufen, keine Dauerhilfe.
  // Stufe 1 (Serie des Falls < 3): Zwischenschritt "Welche Frage passt?" vor der Aufgabe.
  // Stufe 2 (3 in Folge auf Anhieb inkl. Zwischenschritt): nur die Aufgabe. Nach einem Fehler
  // gilt wieder Stufe 1. Nach einem falschen 1. Versuch kommt eine Rueckfrage statt der Loesung.
  const FALL_STUFE_SERIE = 3;
  function fallStufe(fall) { return Storage.getFaelleSerie()[fall] >= FALL_STUFE_SERIE ? 2 : 1; }
  function fragewortVorfrage(fall, text) {
    return { frage: text, optionen: FALL_KEYS.map(k => FAELLE[k].frage), richtigIndex: FALL_KEYS.indexOf(fall) };
  }
  function mitFallStufe(f, fall, vorfrageText) {
    f.fall = fall;
    f.stufe = fallStufe(fall);
    if (f.stufe === 1) f.vorfrage = fragewortVorfrage(fall, vorfrageText);
    f.aufAntwort = ok => Storage.meldeFallErgebnis(fall, ok && f._vorfrageRichtig !== false);
    return f;
  }

  // ---- 1) "In welchem Fall steht der unterstrichene Satzteil?" (Napf-Blatt) ----
  // Fall zuerst gleichverteilt wuerfeln, damit Genitiv/Dativ (seltener) nicht untergehen.
  function genFallBestimmenFrage() {
    const fall = FALL_KEYS[Math.floor(Math.random() * 4)];
    const saetze = FAELLE_SAETZE.filter(e => e.p.some(([, f]) => f === fall));
    const e = pickN(saetze, 1)[0];
    const phrase = pickN(e.p.filter(([, f]) => f === fall), 1)[0][0];
    const optionen = fallOptionen();
    return mitFallStufe({
      typ: 'mc',
      frage: `In welchem Fall steht der unterstrichene Satzteil?<br>${satzMitMarkierung(e.s, phrase)}`,
      verlaufText: `Fall bestimmen: „${phrase}“ in „${e.s}“`.slice(0, 190),
      optionen,
      richtigIndex: FALL_KEYS.indexOf(fall),
      rueckfrage: `Stelle die Frage zum Satzteil „${phrase}“: Wer oder was? · Wessen? · Wem? · Wen oder was? – welche passt?`,
      hilfe: `${FALL_MERKKASTEN}<br><br>Frage nach dem Satzteil: Passt <strong>${FAELLE[fall].frage}</strong> dazu? Hier: „${phrase}“ → <strong>${FAELLE[fall].name}</strong> (${FAELLE[fall].nummer}. Fall).`
    }, fall, `Mit welcher Frage findest du den Fall von „${phrase}“ heraus?`);
  }

  // ---- 2) "Welcher Satzteil steht im Dativ?" (Unterstreiche-Blaetter) ----
  function genSatzteilImFallFrage() {
    for (let versuch = 0; versuch < 200; versuch++) {
      const fall = FALL_KEYS[Math.floor(Math.random() * 4)];
      const e = pickN(FAELLE_SAETZE, 1)[0];
      const ziel = e.p.filter(([, f]) => f === fall);
      const andere = e.p.filter(([, f]) => f !== fall);
      if (ziel.length !== 1 || andere.length < 1) continue;
      const phrasen = shuffle([ziel[0][0], ...pickN(andere, 2).map(([t]) => t)]);
      return mitFallStufe({
        typ: 'mc',
        frage: `Welcher Satzteil steht im <strong>${FAELLE[fall].name}</strong> (${FAELLE[fall].nummer}. Fall)?<br>${e.s}`,
        verlaufText: `Welcher Satzteil im ${FAELLE[fall].name}? „${e.s}“`.slice(0, 190),
        optionen: phrasen,
        richtigIndex: phrasen.indexOf(ziel[0][0]),
        rueckfrage: `Überlege: Mit welcher Frage fragst du nach dem ${FAELLE[fall].name}? Probiere die Frage im Satz aus.`,
        hilfe: `${FALL_MERKKASTEN}<br><br>Der ${FAELLE[fall].name} antwortet auf die Frage <strong>${FAELLE[fall].frage}</strong>. Hier passt: <strong>${ziel[0][0]}</strong>.`
      }, fall, `Mit welcher Frage fragst du nach dem <strong>${FAELLE[fall].name}</strong>?`);
    }
    return genFallBestimmenFrage();
  }

  // ---- 3) Mit welchem Fragewort fragst du nach einem Satzteil? ("Erfrage den ...") ----
  function genFragewortFuerSatzteilFrage() {
    const fall = FALL_KEYS[Math.floor(Math.random() * 4)];
    const saetze = FAELLE_SAETZE.filter(e => e.p.some(([, f]) => f === fall));
    const e = pickN(saetze, 1)[0];
    const phrase = pickN(e.p.filter(([, f]) => f === fall), 1)[0][0];
    const optionen = FALL_KEYS.map(k => FAELLE[k].frage);
    return {
      typ: 'mc',
      frage: `Mit welchem Fragewort erfragst du den unterstrichenen Satzteil?<br>${satzMitMarkierung(e.s, phrase)}`,
      verlaufText: `Fragewort für „${phrase}“ in „${e.s}“`.slice(0, 190),
      optionen,
      richtigIndex: FALL_KEYS.indexOf(fall),
      hilfe: `${FALL_MERKKASTEN}<br><br>„${phrase}“ steht im <strong>${FAELLE[fall].name}</strong> – man fragt: <strong>${FAELLE[fall].frage}</strong>`
    };
  }

  // ---- 4) Fall-Wissen: Nummer, Name, Fragewort ----
  function genFallWissenFrage() {
    const k = FALL_KEYS[Math.floor(Math.random() * 4)];
    const art = Math.floor(Math.random() * 3);
    const hilfe = FALL_MERKKASTEN;
    if (art === 0) {
      return { typ: 'mc', frage: `Wie heißt der <strong>${FAELLE[k].nummer}. Fall</strong>?`, optionen: fallOptionen(), richtigIndex: FALL_KEYS.indexOf(k), hilfe };
    }
    if (art === 1) {
      return { typ: 'mc', frage: `Mit welchem Fragewort fragst du nach dem <strong>${FAELLE[k].name}</strong>?`, optionen: FALL_KEYS.map(x => FAELLE[x].frage), richtigIndex: FALL_KEYS.indexOf(k), hilfe };
    }
    return { typ: 'mc', frage: `Welcher Fall gehört zur Frage <strong>„${FAELLE[k].frage}“</strong>?`, optionen: fallOptionen(), richtigIndex: FALL_KEYS.indexOf(k), hilfe };
  }

  // ---- 5) Tabelle ausfuellen (Arbeitsblatt 10): Wortform in einem anderen Fall schreiben ----
  // Formen: [Nominativ, Genitiv, Dativ, Akkusativ], mehrere erlaubte Schreibweisen als Array.
  const FORMEN = [
    { n: 'Hund', f: ['der Hund', ['des Hundes', 'des Hunds'], 'dem Hund', 'den Hund'] },
    { n: 'Ball', f: ['der Ball', ['des Balls', 'des Balles'], 'dem Ball', 'den Ball'] },
    { n: 'Baum', f: ['der Baum', ['des Baumes', 'des Baums'], 'dem Baum', 'den Baum'] },
    { n: 'Wald', f: ['der Wald', ['des Waldes', 'des Walds'], 'dem Wald', 'den Wald'] },
    { n: 'Knochen', f: ['der Knochen', 'des Knochens', 'dem Knochen', 'den Knochen'] },
    { n: 'Napf', f: ['der Napf', ['des Napfes', 'des Napfs'], 'dem Napf', 'den Napf'] },
    { n: 'Garten', f: ['der Garten', 'des Gartens', 'dem Garten', 'den Garten'] },
    { n: 'Pferd', f: ['das Pferd', ['des Pferdes', 'des Pferds'], 'dem Pferd', 'das Pferd'] },
    { n: 'Fell', f: ['das Fell', ['des Fells', 'des Felles'], 'dem Fell', 'das Fell'] },
    { n: 'Fenster', f: ['das Fenster', 'des Fensters', 'dem Fenster', 'das Fenster'] },
    { n: 'Haus', f: ['das Haus', 'des Hauses', 'dem Haus', 'das Haus'] },
    { n: 'Spiel', f: ['das Spiel', ['des Spiels', 'des Spieles'], 'dem Spiel', 'das Spiel'] },
    { n: 'Katze', f: ['die Katze', 'der Katze', 'der Katze', 'die Katze'] },
    { n: 'Blume', f: ['die Blume', 'der Blume', 'der Blume', 'die Blume'] },
    { n: 'Pfote', f: ['die Pfote', 'der Pfote', 'der Pfote', 'die Pfote'] },
    { n: 'Sonne', f: ['die Sonne', 'der Sonne', 'der Sonne', 'die Sonne'] },
    { n: 'Leine', f: ['die Leine', 'der Leine', 'der Leine', 'die Leine'] },
    { n: 'Spur', f: ['die Spur', 'der Spur', 'der Spur', 'die Spur'] },
    { n: 'Kinder', f: ['die Kinder', 'der Kinder', 'den Kindern', 'die Kinder'] },
    { n: 'Sterne', f: ['die Sterne', 'der Sterne', 'den Sternen', 'die Sterne'] },
    { n: 'Eltern', f: ['die Eltern', 'der Eltern', 'den Eltern', 'die Eltern'] }
  ];
  const erlaubt = (x) => (Array.isArray(x) ? x : [x]);

  function genFormInFallFrage() {
    const w = pickRot('formen', FORMEN, x => x.n)[0];
    for (let versuch = 0; versuch < 50; versuch++) {
      const von = FALL_KEYS[Math.floor(Math.random() * 4)];
      const nach = FALL_KEYS[Math.floor(Math.random() * 4)];
      const vonText = erlaubt(w.f[FALL_KEYS.indexOf(von)])[0];
      const nachListe = erlaubt(w.f[FALL_KEYS.indexOf(nach)]);
      if (von === nach || vonText === nachListe[0]) continue; // Formen sind gleich -> keine sinnvolle Aufgabe
      const zeile = FALL_KEYS.map((k, i) => `${FAELLE[k].name}: ${erlaubt(w.f[i])[0]}`).join('<br>');
      return {
        typ: 'text',
        frage: `Schreibe im <strong>${FAELLE[nach].name}</strong>:<br>„${vonText}“ (${FAELLE[von].name})`,
        verlaufText: `Tabelle: „${vonText}“ (${FAELLE[von].name}) → ${FAELLE[nach].name}`,
        antwort: nachListe[0],
        antwortAlternativen: nachListe.slice(1),
        hilfe: `So sieht die Tabelle für <strong>${w.n}</strong> aus:<br>${zeile}`
      };
    }
    return genFallWissenFrage();
  }

  // ---- Buchseite "Satzglieder" (SF S.17/18): Frage beantworten / Substantiv mit Artikel in den
  // passenden Fall setzen. f = Satzteil mit Artikel (mehrere Schreibweisen als Array). ----
  const SATZGLIEDER = [
    // 28.10.2026 (Uli: "zu viele Fragen mit Eichhörnchen"): jedes Substantiv nur einmal, Auswahl rotiert (genSatzgliedFrage)
    { aufg: 'Setze das Substantiv <strong>Eichhörnchen</strong> mit dem Artikel ein:', s: 'Die Kinder beobachten ___.', fall: 'A', f: ['das Eichhörnchen'] },
    { aufg: 'Setze das Substantiv <strong>Rennauto</strong> mit dem Artikel ein:', s: '___ rast über die Rennstrecke.', fall: 'N', f: ['das Rennauto'] },
    { aufg: 'Setze das Substantiv <strong>Rennfahrer</strong> mit dem Artikel ein:', s: 'Der Helm ___ glänzt in der Sonne.', fall: 'G', f: ['des Rennfahrers'] },
    { aufg: 'Setze das Substantiv <strong>Trainer</strong> mit dem Artikel ein:', s: 'Die Spieler hören ___ genau zu.', fall: 'D', f: ['dem Trainer'] },
    { aufg: 'Setze das Substantiv <strong>Fußball</strong> mit dem Artikel ein:', s: 'Der Torwart fängt ___.', fall: 'A', f: ['den Fußball'] },
    { aufg: 'Setze das Substantiv <strong>Ball</strong> mit dem Artikel ein:', s: '___ fliegt über das Tor.', fall: 'N', f: ['der Ball'] },
    { aufg: 'Setze das Substantiv <strong>Lehrerin</strong> mit dem Artikel ein:', s: 'Die Tasche ___ steht auf dem Tisch.', fall: 'G', f: ['der Lehrerin'] },
    { aufg: 'Setze das Substantiv <strong>Feuerwehrmann</strong> mit dem Artikel ein:', s: 'Die Kinder winken ___.', fall: 'D', f: ['dem Feuerwehrmann'] },
    { aufg: 'Setze das Substantiv <strong>Kuchen</strong> mit dem Artikel ein:', s: 'Mama backt ___.', fall: 'A', f: ['den Kuchen'] },
    { aufg: 'Setze das Substantiv <strong>Oma</strong> mit dem Artikel ein:', s: '___ erzählt eine spannende Geschichte.', fall: 'N', f: ['die Oma'] },
    { aufg: 'Setze das Substantiv <strong>Zug</strong> mit dem Artikel ein:', s: 'Die Türen ___ öffnen sich.', fall: 'G', f: ['des Zuges', 'des Zugs'] },
    { aufg: 'Setze das Substantiv <strong>Schwester</strong> mit dem Artikel ein:', s: 'Ich helfe ___ bei den Hausaufgaben.', fall: 'D', f: ['der Schwester'] },
    { aufg: 'Setze das Substantiv <strong>Motorrad</strong> mit dem Artikel ein:', s: 'Papa repariert ___.', fall: 'A', f: ['das Motorrad'] },
    { aufg: 'Setze das Substantiv <strong>Buch</strong> mit dem Artikel ein:', s: '___ liegt auf dem Schreibtisch.', fall: 'N', f: ['das Buch'] },
    { aufg: 'Setze das Substantiv <strong>Pferd</strong> mit dem Artikel ein:', s: 'Die Mähne ___ ist lang.', fall: 'G', f: ['des Pferdes', 'des Pferds'] },
    { aufg: 'Setze das Substantiv <strong>Baum</strong> mit dem Artikel ein:', s: 'Der Gärtner gibt ___ Wasser.', fall: 'D', f: ['dem Baum'] },
    { aufg: 'Setze das Substantiv <strong>Katze</strong> mit dem Artikel ein:', s: 'Oma füttert ___.', fall: 'A', f: ['die Katze'] },
    { aufg: 'Setze das Substantiv <strong>Kinder</strong> mit dem Artikel ein:', s: 'Der Lehrer erklärt ___ die Aufgabe.', fall: 'D', f: ['den Kindern'] },
    { q: 'Mit wem ist das Muli verwandt?', n: 'der Esel', s: 'Das Muli ist mit ___ verwandt.', fall: 'D', f: ['dem Esel'] },
    { q: 'Wessen Backen sind prall gefüllt?', n: 'der Hamster', s: 'Die Backen ___ sind prall gefüllt.', fall: 'G', f: ['des Hamsters'] },
    { q: 'Wen frisst der Kuckuck?', n: 'die Raupe', s: 'Der Kuckuck frisst ___.', fall: 'A', f: ['die Raupe'] },
    { q: 'Wem schmeckt der Klee besonders gut?', n: 'der Hase', s: 'Klee schmeckt ___ besonders gut.', fall: 'D', f: ['dem Hasen'] },
    { q: 'Wessen Schwanz ist lang und buschig?', n: 'der Fuchs', s: 'Der Schwanz ___ ist lang und buschig.', fall: 'G', f: ['des Fuchses'] },
    { q: 'Wen beobachtet der Förster beim Fressen?', n: 'das Wildschwein', s: 'Der Förster beobachtet ___ beim Fressen.', fall: 'A', f: ['das Wildschwein'] },
    // weitere Aufgaben im gleichen Stil
    { q: 'Wessen Fell ist braun?', n: 'der Bär', s: 'Das Fell ___ ist braun.', fall: 'G', f: ['des Bären'] },
    { q: 'Wem gibt der Förster Futter?', n: 'das Reh', s: 'Der Förster gibt ___ Futter.', fall: 'D', f: ['dem Reh'] },
    { q: 'Wen jagt der Fuchs?', n: 'der Hase', s: 'Der Fuchs jagt ___.', fall: 'A', f: ['den Hasen'] },
    { q: 'Wessen Nest ist hoch oben im Baum?', n: 'der Storch', s: 'Das Nest ___ ist hoch oben im Baum.', fall: 'G', f: ['des Storches', 'des Storchs'] },
    { q: 'Wer schläft den ganzen Winter?', n: 'der Igel', s: '___ schläft den ganzen Winter.', fall: 'N', f: ['der Igel'] },
    { q: 'Wem folgt der kleine Welpe?', n: 'der Hund', s: 'Der kleine Welpe folgt ___.', fall: 'D', f: ['dem Hund'] },
    { q: 'Wen sieht der Wolf im Wald?', n: 'der Förster', s: 'Der Wolf sieht ___ im Wald.', fall: 'A', f: ['den Förster'] },
    { q: 'Wessen Fell ist weich?', n: 'der Hase', s: 'Das Fell ___ ist weich.', fall: 'G', f: ['des Hasen'] }
  ];

  function genSatzgliedFrage() {
    const e = pickRot('satzglied', SATZGLIEDER, x => x.s)[0];
    const bsp = pickN(SATZGLIEDER.filter(x => x !== e && x.fall === e.fall), 1)[0] || pickN(SATZGLIEDER, 1)[0];
    // Das einzusetzende Wort immer nennen (Uli 28.10.2026: sonst "keinerlei Bezug zu dem Wort, was da rein muss")
    const kopf = e.aufg || `Setze <strong>${e.n}</strong> im richtigen Fall ein. Die Frage hilft dir:<br><em>${e.q}</em>`;
    const satzMitLuecke = e.s;
    return {
      typ: 'text',
      frage: `${kopf}<br>${satzMitLuecke}`,
      verlaufText: `${(e.q || 'Substantiv einsetzen')}: ${satzMitLuecke}`.slice(0, 190),
      antwort: e.f[0],
      antwortAlternativen: e.f.slice(1),
      hilfe: `${FALL_MERKKASTEN}<br><br>Hier fragt man <strong>${FAELLE[e.fall].frage}</strong> – das ist der <strong>${FAELLE[e.fall].name}</strong>.` +
        (bsp && bsp.q ? `<br>Beispiel: ${bsp.q} – ${bsp.s.replace('___', '<strong>' + bsp.f[0] + '</strong>')}` : '')
    };
  }

  const FAELLE_BEREICHE = [
    { kategorie: 'faelle', gen: genSatzgliedFrage },
    { kategorie: 'faelle', gen: genSatzgliedFrage },
    { kategorie: 'faelle', gen: genFallBestimmenFrage },
    { kategorie: 'faelle', gen: genFallBestimmenFrage },
    { kategorie: 'faelle', gen: genSatzteilImFallFrage },
    { kategorie: 'faelle', gen: genSatzteilImFallFrage },
    { kategorie: 'faelle', gen: genFragewortFuerSatzteilFrage },
    { kategorie: 'faelle', gen: genFormInFallFrage },
    { kategorie: 'faelle', gen: genFormInFallFrage },
    { kategorie: 'faelle', gen: genFallWissenFrage }
  ];

  // ============================================================
  // Zusammengesetzte Adjektive + Woerter mit doppelten Mitlauten (11.10.2026) -
  // zweiter und dritter Teil von Ulis Kalender-Notiz zum Test am 29.10.2026
  // ("Test vier Faelle ... zusammengesetzte Adjektive und Woerter mit doppelten
  // Mitlauten mitlernen"). Es gab dazu keine Fotos des Stoffs - die Beispiele sind
  // gaengige Schulwoerter, nur sicher richtig geschriebene Formen.
  // ============================================================
  // so ... wie ... -> zusammengesetztes Adjektiv (Nomen + Adjektiv)
  const ADJ_SOWIE = [
    // Arbeitsbuch "Zusammengesetzte Adjektive" (SF S.19), Aufgaben 1-3 + Sternchenaufgabe
    { satz: 'so grün wie das Gras', a: 'grasgrün', alt: ['grasgruen'] },
    { satz: 'so süß wie Honig', a: 'honigsüß', alt: ['honigsuess'] },
    { satz: 'so blau wie der Himmel', a: 'himmelblau' },
    { satz: 'so schwarz wie der Rabe', a: 'rabenschwarz' },
    { satz: 'so still wie ein Mäuschen', a: 'mäuschenstill', alt: ['maeuschenstill'] },
    { satz: 'so rot wie das Feuer', a: 'feuerrot' },
    { satz: 'so gelb wie die Sonne', a: 'sonnengelb' },
    { satz: 'so klar wie Glas', a: 'glasklar' },
    { satz: 'so grün wie die Tanne', a: 'tannengrün', alt: ['tannengruen'] },
    { satz: 'so rot wie Wein', a: 'weinrot' },
    { satz: 'so grün wie Salbei', a: 'salbeigrün', alt: ['salbeigruen'] },
    { satz: 'so schnell wie ein Blitz', a: 'blitzschnell' },
    { satz: 'so leicht wie eine Feder', a: 'federleicht' },
    { satz: 'so kalt wie Eis', a: 'eiskalt' },
    { satz: 'so hart wie Stein', a: 'steinhart' },
    { satz: 'so weich wie Butter', a: 'butterweich' },
    { satz: 'so süß wie Zucker', a: 'zuckersüß', alt: ['zuckersuess'] },
    { satz: 'so schwarz wie Pech', a: 'pechschwarz' },
    { satz: 'so weiß wie Schnee', a: 'schneeweiß', alt: ['schneeweiss'] },
    { satz: 'so rot wie Blut', a: 'blutrot' },
    { satz: 'so hoch wie ein Haus', a: 'haushoch' },
    { satz: 'so müde wie ein Hund', a: 'hundemüde', alt: ['hundemuede'] },
    { satz: 'so stark wie ein Bär', a: 'bärenstark', alt: ['baerenstark'] },
    { satz: 'so flink wie ein Wiesel', a: 'wieselflink' },
    { satz: 'so glatt wie Eis', a: 'eisglatt' },
    { satz: 'so klar wie Kristall', a: 'kristallklar' },
    // 23.10.2026: mehr Woerter, damit nicht immer dieselben drankommen
    { satz: 'so rot wie eine Tomate', a: 'tomatenrot' },
    { satz: 'so rot wie ein Rubin', a: 'rubinrot' },
    { satz: 'so gelb wie eine Zitrone', a: 'zitronengelb' },
    { satz: 'so weiß wie Milch', a: 'milchweiß', alt: ['milchweiss'] },
    { satz: 'so schwer wie Blei', a: 'bleischwer' },
    { satz: 'so trocken wie Staub', a: 'staubtrocken' },
    { satz: 'so nass wie ein Pudel', a: 'pudelnass' },
    { satz: 'so stark wie ein Löwe', a: 'löwenstark', alt: ['loewenstark'] },
    { satz: 'so scharf wie ein Messer', a: 'messerscharf' },
    { satz: 'so gerade wie eine Kerze', a: 'kerzengerade' },
    { satz: 'so neu wie ein Nagel', a: 'nagelneu' },
    { satz: 'so heiß wie das Feuer', a: 'feuerheiß', alt: ['feuerheiss'] },
    { satz: 'so alt wie Stein', a: 'steinalt' },
    // 24.10.2026: Buchseite "Leuchtender Herbst" (AH S.12/13) - Uebungsmaterial der Lehrerin fuer die LK
    { satz: 'so grün wie Moos', a: 'moosgrün', alt: ['moosgruen'] },
    { satz: 'so gelb wie Stroh', a: 'strohgelb' },
    { satz: 'so grün wie ein Frosch', a: 'froschgrün', alt: ['froschgruen'] },
    { satz: 'so rot wie eine Kirsche', a: 'kirschrot' },
    { satz: 'so rot wie Kupfer', a: 'kupferrot' },
    { satz: 'so rot wie Rost', a: 'rostrot' },
    { satz: 'so gelb wie Gold', a: 'goldgelb' },
    { satz: 'so blau wie das Meer', a: 'meerblau' },
    { satz: 'so grau wie eine Maus', a: 'mausgrau' }
  ];
  // Adjektiv + Adjektiv
  const ADJ_ADJ = [
    // Buch SF S.19, Aufgabe 3 (Adjektiv und Adjektiv)
    { t: ['nass', 'kalt'], a: 'nasskalt' }, { t: ['gelb', 'grün'], a: 'gelbgrün', alt: ['gelbgruen'] },
    { t: ['süß', 'sauer'], a: 'süßsauer', alt: ['suesssauer', 'süsssauer'] }, { t: ['hell', 'wach'], a: 'hellwach' },
    { t: ['bitter', 'böse'], a: 'bitterböse', alt: ['bitterboese'] },
    { t: ['hell', 'blau'], a: 'hellblau' }, { t: ['dunkel', 'grün'], a: 'dunkelgrün', alt: ['dunkelgruen'] },
    { t: ['dunkel', 'rot'], a: 'dunkelrot' }, { t: ['hell', 'gelb'], a: 'hellgelb' },
    { t: ['blau', 'grün'], a: 'blaugrün', alt: ['blaugruen'] }, { t: ['rot', 'braun'], a: 'rotbraun' },
    { t: ['schwarz', 'weiß'], a: 'schwarzweiß', alt: ['schwarzweiss'] }, { t: ['dunkel', 'blau'], a: 'dunkelblau' },
    { t: ['hell', 'grün'], a: 'hellgrün', alt: ['hellgruen'] }, { t: ['grau', 'blau'], a: 'graublau' },
    { t: ['hell', 'rot'], a: 'hellrot' }, { t: ['dunkel', 'braun'], a: 'dunkelbraun' }, { t: ['hell', 'braun'], a: 'hellbraun' },
    { t: ['hell', 'grau'], a: 'hellgrau' }, { t: ['dunkel', 'grau'], a: 'dunkelgrau' }, { t: ['bitter', 'süß'], a: 'bittersüß', alt: ['bittersuess', 'bittersüss'] },
    { t: ['feucht', 'warm'], a: 'feuchtwarm' }, { t: ['grün', 'gelb'], a: 'grüngelb', alt: ['gruengelb'] }, { t: ['blau', 'grau'], a: 'blaugrau' }
  ];
  const ADJ_HILFE = '<strong>Merke:</strong> Zusammengesetzte Adjektive schreibt man <strong>zusammen</strong> und <strong>klein</strong>. Das letzte Wort sagt, wie etwas ist, das erste Wort sagt genauer, wie sehr oder woran man es erkennt (<em>eiskalt</em> = kalt wie Eis).';

  function genAdjSoWieFrage() {
    const e = pickRot('adjwort', ADJ_SOWIE, x => x.a)[0];
    const bsp = pickN(ADJ_SOWIE.filter(x => x.a !== e.a), 1)[0];
    return {
      typ: 'text',
      frage: `Bilde ein zusammengesetztes Adjektiv:<br><strong>${e.satz}</strong> = ?`,
      antwort: e.a,
      antwortAlternativen: e.alt || [],
      hilfe: `${ADJ_HILFE}<br>Beispiel: ${bsp.satz} = <strong>${bsp.a}</strong>`
    };
  }

  function genAdjAdjFrage() {
    const e = pickRot('adjwort', ADJ_ADJ, x => x.a)[0];
    const bsp = pickN(ADJ_ADJ.filter(x => x.a !== e.a), 1)[0];
    return {
      typ: 'text',
      frage: `Schreibe als ein Wort:<br><strong>${e.t[0]} + ${e.t[1]}</strong> = ?`,
      antwort: e.a,
      antwortAlternativen: e.alt || [],
      hilfe: `${ADJ_HILFE}<br>Beispiel: ${bsp.t[0]} + ${bsp.t[1]} = <strong>${bsp.a}</strong>`
    };
  }

  // Buch SF S.19, Aufgabe 3: "Ordne die Adjektive richtig zu" - genau 2 feste Kategorien (MC)
  const ADJ_ARTEN = [
    ['sonnengelb', 'Sonne + gelb', 'sub'], ['windstill', 'Wind + still', 'sub'], ['federleicht', 'Feder + leicht', 'sub'],
    ['blitzschnell', 'Blitz + schnell', 'sub'], ['glasklar', 'Glas + klar', 'sub'], ['rabenschwarz', 'Rabe + schwarz', 'sub'],
    ['feuerrot', 'Feuer + rot', 'sub'], ['himmelblau', 'Himmel + blau', 'sub'],
    ['nasskalt', 'nass + kalt', 'adj'], ['gelbgrün', 'gelb + grün', 'adj'], ['süßsauer', 'süß + sauer', 'adj'],
    ['hellwach', 'hell + wach', 'adj'], ['bitterböse', 'bitter + böse', 'adj'], ['hellblau', 'hell + blau', 'adj'],
    ['dunkelgrün', 'dunkel + grün', 'adj'],
    ['zitronengelb', 'Zitrone + gelb', 'sub'], ['steinhart', 'Stein + hart', 'sub'], ['butterweich', 'Butter + weich', 'sub'],
    ['bärenstark', 'Bär + stark', 'sub'], ['eiskalt', 'Eis + kalt', 'sub'], ['schneeweiß', 'Schnee + weiß', 'sub'],
    ['hellrot', 'hell + rot', 'adj'], ['dunkelbraun', 'dunkel + braun', 'adj'], ['bittersüß', 'bitter + süß', 'adj'], ['hellgrau', 'hell + grau', 'adj']
  ];
  function genAdjArtFrage() {
    const [wort, teile, art] = pickRot('adjwort', ADJ_ARTEN, x => x[0])[0];
    const optionen = ['Substantiv + Adjektiv', 'Adjektiv + Adjektiv'];
    return {
      typ: 'mc',
      frage: `Woraus ist das Wort zusammengesetzt?<br><strong>${wort}</strong>`,
      optionen,
      richtigIndex: art === 'sub' ? 0 : 1,
      hilfe: `${ADJ_HILFE}<br>Untersuche das Wort genau: ${wort} = <strong>${teile}</strong>. Ist der erste Teil ein Ding/Tier (Substantiv) oder wieder ein Adjektiv?`
    };
  }

  // "Erklaere, was sie bedeuten" (Aufgabe 2): grasgruen = gruen wie das Gras
  function genAdjBedeutungFrage() {
    const e = pickRot('adjwort', ADJ_SOWIE, x => x.a)[0];
    const bedeutung = x => x.satz.replace(/^so /, '');
    // "<Adjektiv> wie <Nomen mit Artikel>" zerlegen, damit die falschen Antworten NICHT offensichtlich falsch sind: gleiches Adjektiv mit
    // anderem Nomen (rot wie Blut statt rot wie das Feuer) und gleiches Nomen mit anderem Adjektiv (heiß wie das Feuer)
    const teile = x => { const m = /^so (\S+) wie (.+)$/.exec(x.satz); return { adj: m[1], nomen: m[2] }; };
    const te = teile(e), andere = ADJ_SOWIE.filter(x => x.a !== e.a);
    const gleichesAdj = andere.filter(x => teile(x).adj === te.adj && teile(x).nomen !== te.nomen);
    const gleichesNomen = andere.filter(x => teile(x).nomen === te.nomen && teile(x).adj !== te.adj);
    const adjsAndere = [...new Set(andere.map(x => teile(x).adj).filter(a => a !== te.adj))];
    const nomenAndere = [...new Set(andere.map(x => teile(x).nomen).filter(n => n !== te.nomen))];
    const falsche = [];
    const nimm = t => { if (t && t !== bedeutung(e) && falsche.indexOf(t) < 0) falsche.push(t); };
    // 1) gleiches Adjektiv, anderes Nomen (aus echten Woertern, sonst gebaut)
    nimm(gleichesAdj.length ? bedeutung(pickN(gleichesAdj, 1)[0]) : `${te.adj} wie ${pickN(nomenAndere, 1)[0]}`);
    // 2) gleiches Nomen, anderes Adjektiv
    nimm(gleichesNomen.length ? bedeutung(pickN(gleichesNomen, 1)[0]) : `${pickN(adjsAndere, 1)[0]} wie ${te.nomen}`);
    // 3) auffuellen, falls etwas doppelt war
    let guard = 0;
    while (falsche.length < 2 && guard++ < 20) nimm(`${pickN(adjsAndere, 1)[0]} wie ${pickN(nomenAndere, 1)[0]}`);
    const optionen = shuffle([bedeutung(e), ...falsche.slice(0, 2)]);
    return {
      typ: 'mc',
      frage: `Was bedeutet <strong>${e.a}</strong>?`,
      optionen,
      richtigIndex: optionen.indexOf(bedeutung(e)),
      hilfe: `${ADJ_HILFE}<br>Zerlege das Wort: ${e.a} = <strong>${bedeutung(e)}</strong>.`
    };
  }

  function genAdjSchreibweiseFrage() {
    const e = pickRot('adjwort', [...ADJ_SOWIE.map(x => x.a), ...ADJ_ADJ.map(x => x.a)], x => x)[0];
    const getrennt = e.replace(/^(.{3,6}?)(blau|grün|rot|gelb|braun|weiß|kalt|schnell|leicht|hart|weich|süß|schwarz|hoch|müde|stark|flink|glatt|klar)$/, '$1 $2');
    const gross = e.charAt(0).toUpperCase() + e.slice(1);
    const optionen = shuffle([e, getrennt === e ? e.slice(0, 4) + ' ' + e.slice(4) : getrennt, gross]);
    return {
      typ: 'mc',
      frage: 'Welche Schreibweise ist richtig?',
      optionen,
      richtigIndex: optionen.indexOf(e),
      hilfe: ADJ_HILFE
    };
  }

  // Woerter mit doppelten Mitlauten: Doppelmitlaut + Beispielsatz
  const DOPPEL_WOERTER = [
    ['Ball', 'll', 'Wir spielen im Garten mit dem Ball.'], ['Brille', 'll', 'Opa liest die Zeitung mit seiner Brille.'],
    ['Welle', 'll', 'Die Welle rollt an den Strand.'], ['Wolle', 'll', 'Aus Wolle strickt Oma einen Schal.'],
    ['Stall', 'll', 'Das Pferd steht im Stall.'], ['Rolle', 'll', 'Im Theaterstück spielt Max die Rolle des Königs.'],
    ['Sommer', 'mm', 'Im Sommer gehen wir schwimmen.'], ['Hammer', 'mm', 'Papa schlägt den Nagel mit dem Hammer in die Wand.'],
    ['Himmel', 'mm', 'Am Himmel scheint die Sonne.'], ['Zimmer', 'mm', 'Mein Zimmer ist aufgeräumt.'],
    ['Lamm', 'mm', 'Das kleine Lamm blökt auf der Wiese.'], ['Kamm', 'mm', 'Ich kämme mir die Haare mit dem Kamm.'],
    ['Tanne', 'nn', 'Im Wald wächst eine hohe Tanne.'], ['Sonne', 'nn', 'Die Sonne scheint hell.'],
    ['Kanne', 'nn', 'Mama gießt den Tee aus der Kanne.'], ['Spinne', 'nn', 'Die Spinne baut ein Netz.'],
    ['Tonne', 'nn', 'Der Müll kommt in die Tonne.'], ['Mann', 'nn', 'Der Mann liest die Zeitung.'],
    ['Suppe', 'pp', 'Zum Mittagessen gibt es Suppe.'], ['Puppe', 'pp', 'Maja spielt mit ihrer Puppe.'],
    ['Treppe', 'pp', 'Wir gehen die Treppe hinauf.'], ['Mappe', 'pp', 'Die Hefte stecken in der Mappe.'],
    ['Klappe', 'pp', 'Mach bitte die Klappe zu.'], ['Lippe', 'pp', 'Ich beiße mir auf die Lippe.'],
    ['Herr', 'rr', 'Herr Müller ist unser Nachbar.'], ['Geschirr', 'rr', 'Nach dem Essen spülen wir das Geschirr.'],
    ['Tasse', 'ss', 'Papa trinkt Kaffee aus einer Tasse.'], ['Wasser', 'ss', 'Ich trinke ein Glas Wasser.'],
    ['Messer', 'ss', 'Mit dem Messer schneide ich das Brot.'], ['Kasse', 'ss', 'Im Supermarkt bezahlen wir an der Kasse.'],
    ['Fluss', 'ss', 'Die Brücke führt über den Fluss.'], ['Kuss', 'ss', 'Mama gibt mir einen Kuss.'],
    ['Bett', 'tt', 'Abends gehe ich ins Bett.'], ['Blatt', 'tt', 'Im Herbst fällt jedes Blatt vom Baum.'],
    ['Butter', 'tt', 'Ich esse Brot mit Butter.'], ['Mutter', 'tt', 'Meine Mutter kocht das Abendessen.'],
    ['Zettel', 'tt', 'Auf dem Zettel steht die Einkaufsliste.'], ['Kette', 'tt', 'Sie trägt eine goldene Kette.'],
    ['Mitte', 'tt', 'Der Tisch steht in der Mitte des Raumes.'], ['Bitte', 'tt', 'Ich habe eine Bitte an dich.'],
    ['Schatten', 'tt', 'Im Sommer sitzen wir im Schatten.'], ['Koffer', 'ff', 'Ich packe meinen Koffer für den Urlaub.'],
    ['Löffel', 'ff', 'Die Suppe esse ich mit dem Löffel.'], ['Affe', 'ff', 'Im Zoo klettert der Affe auf den Baum.'],
    ['Schiff', 'ff', 'Das große Schiff fährt über das Meer.'], ['Stoff', 'ff', 'Aus buntem Stoff näht Oma ein Kleid.'],
    ['Kaffee', 'ff', 'Papa trinkt jeden Morgen Kaffee.'], ['Krabbe', 'bb', 'Die Krabbe läuft seitwärts über den Sand.'],
    ['Ebbe', 'bb', 'Bei Ebbe ist das Wasser weit draußen.'], ['Robbe', 'bb', 'Die Robbe liegt am Strand.'],
    // 23.10.2026: mehr Woerter, damit nicht immer dieselben drankommen
    ['Pfanne', 'nn', 'Mama brät die Eier in der Pfanne.'], ['Wanne', 'nn', 'Abends sitze ich in der Wanne.'],
    ['Kinn', 'nn', 'Der Opa streicht sich über das Kinn.'], ['Rennen', 'nn', 'Max gewinnt das Rennen.'],
    ['Teller', 'll', 'Auf dem Teller liegt ein Brot.'], ['Keller', 'll', 'Die Kartoffeln liegen im Keller.'],
    ['Quelle', 'll', 'Das Wasser sprudelt aus der Quelle.'], ['Müll', 'll', 'Den Müll bringen wir zur Tonne.'],
    ['Schloss', 'ss', 'Das alte Schloss steht auf dem Berg.'], ['Nuss', 'ss', 'Das Eichhörnchen knackt eine Nuss.'],
    ['Kissen', 'ss', 'Auf dem Sofa liegt ein weiches Kissen.'], ['Sessel', 'ss', 'Opa sitzt im Sessel.'],
    ['Pfeffer', 'ff', 'Ich streue Pfeffer auf die Suppe.'], ['Waffel', 'ff', 'Zum Nachtisch gibt es eine Waffel.'],
    ['Flamme', 'mm', 'Die Flamme der Kerze flackert.'], ['Trommel', 'mm', 'Der Junge schlägt die Trommel.'],
    ['Klammer', 'mm', 'Die Wäsche hängt mit einer Klammer an der Leine.'], ['Stamm', 'mm', 'Der Stamm der Eiche ist dick.'],
    ['Schlitten', 'tt', 'Im Winter fahren wir mit dem Schlitten.'], ['Gitter', 'tt', 'Der Tiger sitzt hinter dem Gitter.'],
    ['Futter', 'tt', 'Der Hund bekommt sein Futter.'], ['Gewitter', 'tt', 'Nach dem Gewitter kommt die Sonne.'],
    ['Sattel', 'tt', 'Ich sitze fest im Sattel.'], ['Ritter', 'tt', 'Der Ritter reitet auf seinem Pferd.'],
    ['Karre', 'rr', 'Opa schiebt die Karre in den Garten.'], ['Narr', 'rr', 'Der Narr macht Späße am Hof des Königs.'],
    ['Bagger', 'gg', 'Der Bagger gräbt ein tiefes Loch.'], ['Flagge', 'gg', 'Die Flagge weht im Wind.'],
    ['Roggen', 'gg', 'Aus Roggen backt der Bäcker dunkles Brot.'], ['Widder', 'dd', 'Der Widder steht auf der Weide.'],
    ['Paddel', 'dd', 'Mit dem Paddel lenken wir das Boot.'], ['Pappe', 'pp', 'Aus Pappe bastle ich ein Haus.'],
    ['Mittag', 'tt', 'Zu Mittag gibt es Nudeln.'], ['Hummel', 'mm', 'Die Hummel brummt über die Blume.'],
    // 24.10.2026: Woerterleiste + Tabelle aus dem Buch (Blaue Seiten S.22, Arbeitsheft S.14) - Uebungsmaterial der Lehrerin fuer die LK
    ['beginnen', 'nn', 'Wir beginnen mit dem Unterricht.'], ['besser', 'ss', 'Heute geht es mir besser.'],
    ['Fell', 'll', 'Das Fell des Hundes ist weiß.'], ['Gott', 'tt', 'In der Kirche beten wir zu Gott.'],
    ['herstellen', 'll', 'Die Firma will Spielzeug herstellen.'], ['interessant', 'ss', 'Das Buch ist sehr interessant.'],
    ['Kompass', 'ss', 'Der Kompass zeigt nach Norden.'], ['Programm', 'mm', 'Das Programm beginnt um acht Uhr.'],
    ['schaffen', 'ff', 'Das schaffen wir zusammen.'], ['hoffentlich', 'ff', 'Morgen scheint hoffentlich die Sonne.'],
    ['offen', 'ff', 'Die Tür steht offen.'], ['vollständig', 'll', 'Der Satz ist vollständig.'],
    ['Schall', 'll', 'Der Schall breitet sich in der Luft aus.'], ['still', 'll', 'In der Bibliothek ist es still.'],
    ['Sammlung', 'mm', 'Ich habe eine Sammlung von Steinen.'], ['bestimmt', 'mm', 'Das weiß ich ganz bestimmt.'],
    ['nummerieren', 'mm', 'Wir müssen die Seiten nummerieren.'], ['dünn', 'nn', 'Die Scheibe Brot ist sehr dünn.'],
    ['donnern', 'nn', 'Bei Gewitter hört man es donnern.'], ['brennen', 'nn', 'Die Kerze soll brennen.'],
    ['klettern', 'tt', 'Affen klettern auf hohe Bäume.'], ['fett', 'tt', 'Die Wurst ist sehr fett.'],
    ['schütteln', 'tt', 'Vor dem Trinken muss man die Flasche schütteln.'], ['passen', 'ss', 'Die Schuhe passen gut.'],
    ['Schlüssel', 'ss', 'Ich suche meinen Schlüssel.'], ['Nässe', 'ss', 'Der Regenschirm schützt vor Nässe.'],
    ['Wetter', 'tt', 'Heute ist das Wetter schön.'],
    // 28.10.2026 (Deutsch-Arbeit: doppelte Mitlaute "auch am Ende"): mehr Woerter mit Doppel-Mitlaut am Wortende
    ['schnell', 'll', 'Der Rennwagen fährt schnell.'], ['hell', 'll', 'Die Lampe ist hell.'],
    ['toll', 'll', 'Das Spiel war toll.'], ['voll', 'll', 'Der Eimer ist voll.'],
    ['Griff', 'ff', 'Der Griff der Tasse ist heiß.'], ['Fass', 'ss', 'Im Keller steht ein Fass.'],
    ['dann', 'nn', 'Erst essen wir, dann spielen wir.'], ['Sinn', 'nn', 'Das ergibt keinen Sinn.'],
    ['Schritt', 'tt', 'Ein Schritt nach vorn.'], ['satt', 'tt', 'Nach dem Essen bin ich satt.'],
    ['glatt', 'tt', 'Das Eis ist glatt.'], ['nett', 'tt', 'Unser Nachbar ist nett.']
  ];
  const DOPPEL_HILFE = '<strong>Merke:</strong> Nach einem <strong>kurzen Selbstlaut</strong> (a, e, i, o, u) steht oft ein <strong>doppelter Mitlaut</strong>. Sprich das Wort in Silben: Der Mitlaut steht an der Silbengrenze zweimal.';

  function silben(wort, dbl) { return wort.replace(dbl, dbl[0] + '-' + dbl[1]); }

  // 24.10.2026 (Uli: "es ist ja immer das mit dem doppelten Mitlaut - zu einfach"): Haelfte der Aufgaben nutzt Woerter mit NUR EINEM
  // Mitlaut (langer Selbstlaut), das falsche Wort hat dann den zu Unrecht verdoppelten Buchstaben. [Wort, Buchstabe (kommt genau 1x vor), Satz]
  const EINFACH_WOERTER = [
    ['Hase', 's', 'Der Hase hoppelt über die Wiese.'], ['Nase', 's', 'Ich putze mir die Nase.'],
    ['Rose', 's', 'Die Rose duftet herrlich.'], ['Hose', 's', 'Meine neue Hose ist blau.'],
    ['Wiese', 's', 'Die Kühe stehen auf der Wiese.'], ['Besen', 's', 'Mit dem Besen kehre ich den Hof.'],
    ['Esel', 's', 'Der Esel trägt den Sack.'], ['Biene', 'n', 'Die Biene sammelt Honig.'],
    ['Kino', 'n', 'Wir gehen heute ins Kino.'], ['Ofen', 'f', 'Im Ofen backt der Kuchen.'],
    ['Hafen', 'f', 'Das Schiff liegt im Hafen.'], ['Käfer', 'f', 'Der Käfer krabbelt über das Blatt.'],
    ['Tafel', 'f', 'Der Lehrer schreibt an die Tafel.'], ['Igel', 'g', 'Der Igel schläft im Laub.'],
    ['Vogel', 'g', 'Der Vogel singt im Baum.'], ['Wagen', 'g', 'Der Wagen fährt auf der Straße.'],
    ['Kugel', 'g', 'Die Kugel rollt über den Tisch.'], ['Tiger', 'g', 'Der Tiger lebt im Zoo.'],
    ['Name', 'm', 'Mein Name steht auf dem Heft.'], ['Kamel', 'm', 'Das Kamel trägt einen Höcker.'],
    ['Dame', 'm', 'Die Dame wartet an der Haltestelle.'], ['Schule', 'l', 'Morgens gehe ich in die Schule.'],
    ['Nebel', 'b', 'Im Herbst liegt Nebel über dem Feld.'], ['Rabe', 'b', 'Der Rabe sitzt auf dem Dach.'],
    ['Lupe', 'p', 'Mit der Lupe sehe ich den Käfer genau.'], ['Seife', 'f', 'Ich wasche mir die Hände mit Seife.'],
    ['Wolke', 'l', 'Eine dunkle Wolke zieht auf.'], ['Hupe', 'p', 'Das Auto betätigt die Hupe.'],
    // 28.10.2026 (Deutsch-Arbeit "auch am Ende"): EIN Mitlaut am Wortende nach langem Selbstlaut
    ['Tal', 'l', 'Wir wandern durch das Tal.'], ['Schal', 'l', 'Im Winter trage ich einen Schal.'],
    ['Ziel', 'l', 'Max läuft als Erster ins Ziel.'], ['Hof', 'f', 'Die Hühner laufen über den Hof.'],
    ['Schaf', 'f', 'Das Schaf frisst Gras.'], ['Brief', 'f', 'Ich schreibe Oma einen Brief.'],
    ['Ton', 'n', 'Die Flöte spielt einen hohen Ton.'], ['Plan', 'n', 'Wir haben einen guten Plan.'],
    ['Kran', 'n', 'Der Kran hebt die schwere Last.'], ['Schwan', 'n', 'Der Schwan schwimmt auf dem See.'],
    ['Gras', 's', 'Die Kuh frisst das grüne Gras.'], ['Glas', 's', 'Ich trinke ein Glas Milch.'],
    ['Hut', 't', 'Opa trägt einen Hut.'], ['Brot', 't', 'Zum Frühstück esse ich ein Brot.'],
    ['Mut', 't', 'Der Ritter hat viel Mut.'], ['Tor', 'r', 'Max schießt ein Tor.'],
    ['Bär', 'r', 'Der Bär sucht Honig.'], ['Tag', 'g', 'Heute ist ein schöner Tag.'],
    ['Zug', 'g', 'Der Zug fährt pünktlich ab.'], ['Weg', 'g', 'Der Weg führt in den Wald.']
  ];
  const DOPPEL_HILFE_EINFACH = '<strong>Merke:</strong> Nach einem <strong>langen Selbstlaut</strong> steht nur <strong>ein</strong> Mitlaut. Sprich das Wort in Silben: Ha-se, Bie-ne – hier wird der Selbstlaut lang gesprochen.';

  // Zieht ein Wort: ca. die Haelfte mit doppeltem, die andere Haelfte mit einfachem Mitlaut
  function ziehDoppelWort() {
    if (Math.random() < 0.5) {
      const [wort, dbl, satz] = pickRot('einfach', EINFACH_WOERTER, x => x[0])[0];
      return { wort, doppelt: false, buch: dbl, richtig: wort, falsch: wort.replace(dbl, dbl + dbl), luecke: wort.replace(dbl, '__'), antwort: dbl, satz };
    }
    const [wort, dbl, satz] = pickRot('doppel', DOPPEL_WOERTER, x => x[0])[0];
    return { wort, doppelt: true, buch: dbl, richtig: wort, falsch: wort.replace(dbl, dbl[0]), luecke: wort.replace(dbl, '__'), antwort: dbl, satz };
  }
  function doppelHilfe(w) {
    return w.doppelt ? `${DOPPEL_HILFE}<br>Das Wort heißt <strong>${w.wort}</strong> (${silben(w.wort, w.buch)}).`
      : `${DOPPEL_HILFE_EINFACH}<br>Das Wort heißt <strong>${w.wort}</strong> – nur ein <strong>${w.buch}</strong>.`;
  }

  function genDoppelLueckeFrage() {
    const w = ziehDoppelWort();
    return {
      typ: 'text',
      frage: `Welche Buchstaben fehlen? (ein Mitlaut oder zwei gleiche)<br>${w.satz.replace(w.wort, w.luecke)}`,
      verlaufText: `Mitlaut ergänzen: ${w.luecke}`,
      antwort: w.antwort,
      hilfe: doppelHilfe(w)
    };
  }

  function genDoppelWahlFrage() {
    const w = ziehDoppelWort();
    const optionen = shuffle([w.richtig, w.falsch]);
    return {
      typ: 'mc',
      frage: 'Welches Wort ist richtig geschrieben?',
      optionen,
      richtigIndex: optionen.indexOf(w.richtig),
      hilfe: doppelHilfe(w)
    };
  }

  // 28.10.2026 (Uli, Arbeitsblatt "Woerter mit doppelten Mitlauten", Aufgabe 2): In einer Reihe ist ein Wort falsch
  // geschrieben - finden und berichtigen. Woerter vom Blatt + weitere; Fehler wie in der Schule: Mitlaut nur einmal
  // (der Kus) oder h statt Doppelmitlaut (Prograhm). [richtig, falsch]
  const DOPPEL_FEHLER = [
    ['schaffen', 'schafen'], ['der Stoff', 'der Stof'], ['hoffentlich', 'hofentlich'], ['vollständig', 'volständig'],
    ['die Quelle', 'die Quele'], ['die Sammlung', 'die Samlung'], ['das Programm', 'das Prograhm'], ['bestimmt', 'bestimt'],
    ['nummerieren', 'numerieren'], ['dünn', 'dün'], ['donnern', 'donern'], ['beginnen', 'begihnen'], ['brennen', 'brenen'],
    ['klettern', 'kletern'], ['fett', 'fet'], ['schütteln', 'schüteln'], ['der Schatten', 'der Schaten'], ['passen', 'pasen'],
    ['der Kuss', 'der Kus'], ['der Schlüssel', 'der Schlüsel'], ['die Nässe', 'die Näse'], ['der Koffer', 'der Kofer'],
    ['der Löffel', 'der Löfel'], ['die Mutter', 'die Muter'], ['das Wasser', 'das Waser'], ['die Tasse', 'die Tase'],
    ['die Sonne', 'die Sohne'], ['kommen', 'kohmen'], ['die Suppe', 'die Supe'], ['der Teller', 'der Teler'],
    ['das Zimmer', 'das Zimer'], ['der Himmel', 'der Himel'], ['die Brille', 'die Brile'], ['der Kamm', 'der Kahm'],
    ['die Nuss', 'die Nus'], ['das Schiff', 'das Schif'], ['rollen', 'rolen'], ['das Gewitter', 'das Gewiter'],
    ['wissen', 'wisen'], ['essen', 'esen'], ['die Kette', 'die Kete'], ['der Mittag', 'der Mitag'], ['der Teppich', 'der Tepich'],
    ['das Geschirr', 'das Geschir'], ['das Blatt', 'das Blat'], ['die Pfanne', 'die Pfane'], ['die Treppe', 'die Trepe'],
    ['schwimmen', 'schwimen'], ['die Wolle', 'die Wole'], ['das Futter', 'das Futer'], ['still', 'stil']
  ];
  // langer Selbstlaut = nur EIN Mitlaut; als Fehler zu Unrecht verdoppelt (keine echten Woerter als Fehlerform)
  const EINFACH_FEHLER = [
    ['der Besen', 'der Bessen'], ['der Tiger', 'der Tigger'], ['die Hose', 'die Hosse'], ['der Esel', 'der Essel'],
    ['der Igel', 'der Iggel'], ['das Brot', 'das Brott'], ['der Plan', 'der Plann'], ['die Biene', 'die Bienne'],
    ['die Schule', 'die Schulle'], ['lesen', 'lessen'], ['malen', 'mallen'], ['der Hase', 'der Hasse']
  ];
  // Fehlerformen, die es als richtige Woerter gibt (Ofen, Stil, Schal ...), duerfen nicht als "richtig" in der Reihe stehen
  const NUR_RICHTIG = ['die Nase', 'der Ofen', 'die Blume', 'der Regen', 'der Name', 'holen', 'der Hut', 'das Tor', 'der Bär',
    'der Tag', 'der Weg', 'der Brief', 'das Schaf', 'der Hof', 'das Ziel'];
  const ohneArtikel = w => w.replace(/^(der|die|das) /, '');

  function doppelFehlerReihe() {
    const ausDoppel = Math.random() < 0.8;
    const [richtig, falsch] = pickRot(ausDoppel ? 'doppelfehler' : 'einfachfehler', ausDoppel ? DOPPEL_FEHLER : EINFACH_FEHLER, x => x[0])[0];
    // drei richtige Woerter: gemischt aus Doppel- und Einfach-Woertern, damit nicht jedes Wort verdoppelt ist
    const topf = DOPPEL_FEHLER.map(x => x[0]).concat(EINFACH_FEHLER.map(x => x[0]), NUR_RICHTIG).filter(w => w !== richtig);
    const reihe = shuffle(pickN(topf, 3).concat([falsch]));
    const regel = ausDoppel
      ? `Nach dem <strong>kurzen</strong> Selbstlaut kommt ein <strong>doppelter Mitlaut</strong> (kein h!).`
      : `Der Selbstlaut wird <strong>lang</strong> gesprochen – deshalb nur <strong>ein</strong> Mitlaut.`;
    return { richtig, falsch, reihe, hilfe: `<strong>Falsch war:</strong> <s>${falsch}</s> → richtig: <strong>${richtig}</strong>.<br>${regel}` };
  }
  // Reihe wie die Tabelle auf dem Arbeitsblatt; bricht auf schmalen Bildschirmen um
  const reiheHtml = reihe => `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px;">${reihe.map(w =>
    `<span style="border:2px solid currentColor;border-radius:6px;padding:8px 12px;white-space:nowrap;">${w}</span>`).join('')}</div>`;

  function genDoppelBerichtigenFrage() {
    const r = doppelFehlerReihe();
    const ohne = ohneArtikel(r.richtig);
    return {
      typ: 'text',
      frage: `Ein Wort ist <strong>falsch</strong> geschrieben. Schreibe es <strong>richtig</strong>!${reiheHtml(r.reihe)}`,
      verlaufText: `Berichtigen: ${r.reihe.join(' · ')}`,
      antwort: ohne,
      antwortAlternativen: [r.richtig],
      grossKleinPruefen: true,
      hilfe: r.hilfe
    };
  }

  function genDoppelFehlerFindenFrage() {
    const r = doppelFehlerReihe();
    return {
      typ: 'mc',
      frage: 'Welches Wort ist <strong>falsch</strong> geschrieben?',
      optionen: r.reihe,
      richtigIndex: r.reihe.indexOf(r.falsch),
      hilfe: r.hilfe
    };
  }

  const ADJ_BEREICHE = [
    { kategorie: 'zusadjektive', gen: genAdjSoWieFrage },
    { kategorie: 'zusadjektive', gen: genAdjSoWieFrage },
    { kategorie: 'zusadjektive', gen: genAdjAdjFrage },
    { kategorie: 'zusadjektive', gen: genAdjSchreibweiseFrage },
    { kategorie: 'zusadjektive', gen: genAdjArtFrage },
    { kategorie: 'zusadjektive', gen: genAdjBedeutungFrage }
  ];
  const DOPPEL_BEREICHE = [
    { kategorie: 'doppelmitlaute', gen: genDoppelWahlFrage },
    { kategorie: 'doppelmitlaute', gen: genDoppelWahlFrage },
    { kategorie: 'doppelmitlaute', gen: genDoppelLueckeFrage },
    { kategorie: 'doppelmitlaute', gen: genDoppelLueckeFrage },
    { kategorie: 'doppelmitlaute', gen: genDoppelBerichtigenFrage },
    { kategorie: 'doppelmitlaute', gen: genDoppelBerichtigenFrage },
    { kategorie: 'doppelmitlaute', gen: genDoppelFehlerFindenFrage }
  ];

  // Tagesaufgaben Deutsch im Ferientraining: Faelle (50 %), zusammengesetzte Adjektive
  // (25 %), doppelte Mitlaute (25 %); falsch beantwortete Aufgaben kommen mit neuem
  // Satz derselben Art spaeter noch einmal (neueVersion).
  const DEUTSCH_FERIEN_BEREICHE = [...FAELLE_BEREICHE, ...ADJ_BEREICHE, ...DOPPEL_BEREICHE];
  function genFaelleAufgabe() {
    const b = pickN(DEUTSCH_FERIEN_BEREICHE, 1)[0];
    const f = b.gen();
    f.neueVersion = () => genFaelleAufgabe();
    return f;
  }

  // ---- Lernseite "Das musst du wissen" (Uli 11.10.2026: "Er muss auch lernen, was Genitiv
  // usw. ist") - erklaert die vier Faelle, zusammengesetzte Adjektive und doppelte Mitlaute,
  // am Ende der Knopf zum Ueben. Farben wie beim Unterstreichen in der Schule:
  // Nominativ blau, Genitiv gelb, Dativ gruen, Akkusativ lila. ----
  const FALL_FARBE = {
    N: { fill: '#D3E5F8', rand: '#2F6FE0' }, G: { fill: '#FBEFB8', rand: '#C79A00' },
    D: { fill: '#D6EEDB', rand: '#2E7D46' }, A: { fill: '#E7DAF3', rand: '#7B3FA0' }
  };
  const FALL_ERKLAERUNG = {
    N: { art: 'der · die · das', satz: '<mark class="fm-N">Der Hund</mark> bellt.', frage: 'Wer bellt? <strong>Der Hund.</strong>', tipp: 'Das ist der „Wer-Fall“: Wer oder was macht etwas?' },
    G: { art: 'des · der · des', satz: 'Das Halsband <mark class="fm-G">des Hundes</mark> ist rot.', frage: 'Wessen Halsband ist rot? <strong>Das Halsband des Hundes.</strong>', tipp: 'Zeigt, wem etwas gehört. Bei Wörtern mit <em>der</em> und <em>das</em> bekommt das Nomen oft ein <strong>-s</strong> oder <strong>-es</strong>: <em>des Hund<strong>es</strong></em>, <em>des Spiel<strong>s</strong></em>.' },
    D: { art: 'dem · der · dem', satz: 'Ich gebe <mark class="fm-D">dem Hund</mark> einen Knochen.', frage: 'Wem gebe ich einen Knochen? <strong>Dem Hund.</strong>', tipp: 'Der „Wem-Fall“: Wem gibst, schenkst oder hilfst du? In der Mehrzahl kommt oft ein -n dazu: <em>den Kinder<strong>n</strong></em>.' },
    A: { art: 'den · die · das', satz: 'Ich sehe <mark class="fm-A">den Hund</mark>.', frage: 'Wen sehe ich? <strong>Den Hund.</strong>', tipp: 'Der „Wen-Fall“: Wen oder was sieht, hört oder holt jemand? Nur bei <em>der</em> ändert sich der Artikel: der → <strong>den</strong>.' }
  };

  // ---- Deutsch-Arbeit (28.10.2026): zwei eigene Tagesrunden statt der Ferien-Mischung ----
  // ACHTUNG 29.10.2026 (Deutsch-Arbeit): nach der Arbeit im Tagesplan (ferientraining.js PLAN) wieder zuruecksetzen.
  // Vier Faelle mit Schwerpunkt "Woerter in die vier Faelle setzen" (Tabelle + Substantiv mit Artikel einsetzen).
  const FAELLE_ARBEIT_BEREICHE = [
    { kategorie: 'faelle', gen: genFormInFallFrage }, { kategorie: 'faelle', gen: genFormInFallFrage }, { kategorie: 'faelle', gen: genFormInFallFrage },
    { kategorie: 'faelle', gen: genSatzgliedFrage }, { kategorie: 'faelle', gen: genSatzgliedFrage },
    { kategorie: 'faelle', gen: genSatzteilImFallFrage }, { kategorie: 'faelle', gen: genFallBestimmenFrage },
    { kategorie: 'faelle', gen: genFragewortFuerSatzteilFrage }, { kategorie: 'faelle', gen: genFallWissenFrage }
  ];
  function arbeitsAufgabe(bereiche) {
    const f = pickN(bereiche, 1)[0].gen();
    f.neueVersion = () => arbeitsAufgabe(bereiche);
    return f;
  }
  function starteArbeitsRunde(item, titel, bereiche) {
    App.starteFerienQuiz('deutsch', anzahl => {
      const fragen = [];
      for (let i = 0; i < anzahl; i++) fragen.push(arbeitsAufgabe(bereiche));
      return fragen;
    }, { titel, wiederholeFalsche: true, pensumFach: 'deutsch', ferienItem: item });
  }
  function starteDoppelTraining() { starteArbeitsRunde('deutsch_doppel', 'Doppelte Mitlaute', DOPPEL_BEREICHE); }
  function starteFaelleTraining() { starteArbeitsRunde('deutsch_faelle', 'Die vier Fälle', FAELLE_ARBEIT_BEREICHE); }

  function zeigeFaelleLernen() {
    const kasten = k => {
      const f = FAELLE[k], e = FALL_ERKLAERUNG[k], c = FALL_FARBE[k];
      return `<div class="fall-karte" style="border-left:6px solid ${c.rand};background:${c.fill}33;">
        <div class="fall-kopf"><span class="fall-nr" style="background:${c.rand}">${f.nummer}</span><strong>${f.nummer}. Fall – ${f.name}</strong></div>
        <div class="fall-frage">Frage: <strong>${f.frage}</strong></div>
        <div>Artikel: ${e.art}</div>
        <div class="fall-bsp">${e.satz}<br><span class="fall-sub">${e.frage}</span></div>
        <div class="fall-tipp">${e.tipp}</div>
      </div>`;
    };
    const zeile = (k, w) => `<tr><th style="background:${FALL_FARBE[k].fill};">${FAELLE[k].name}</th>${w.map(x => `<td>${x}</td>`).join('')}</tr>`;
    const tabelle = `<table class="fall-tabelle">
      <tr><th></th><th>der Hund</th><th>die Katze</th><th>das Pferd</th><th>die Kinder</th></tr>
      ${zeile('N', ['der Hund', 'die Katze', 'das Pferd', 'die Kinder'])}
      ${zeile('G', ['des Hundes', 'der Katze', 'des Pferdes', 'der Kinder'])}
      ${zeile('D', ['dem Hund', 'der Katze', 'dem Pferd', 'den Kindern'])}
      ${zeile('A', ['den Hund', 'die Katze', 'das Pferd', 'die Kinder'])}
    </table>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Das musst du wissen</div>
      <div class="lese-text">Jedes Nomen steht in einem von <strong>vier Fällen</strong>. Den Fall findest du mit einer Frage. Beim Unterstreichen nimmst du diese Farben: <mark class="fm-N">blau</mark> <mark class="fm-G">gelb</mark> <mark class="fm-D">grün</mark> <mark class="fm-A">lila</mark>.</div>
      <div class="regel-karte" style="margin-bottom:16px;"><strong>Die vier Fälle und ihre Fragen:</strong><div style="margin-top:8px;line-height:1.8;">
        1. <mark class="fm-N">Nominativ</mark> – Wer oder was?<br>2. <mark class="fm-G">Genitiv</mark> – Wessen?<br>3. <mark class="fm-D">Dativ</mark> – Wem?<br>4. <mark class="fm-A">Akkusativ</mark> – Wen oder was?</div></div>
      ${kasten('N')}${kasten('G')}${kasten('D')}${kasten('A')}
      <div class="regel-karte" style="margin-bottom:16px;"><strong>Alle Artikel auf einen Blick:</strong><div style="margin-top:8px;overflow-x:auto;">${tabelle}</div></div>
      <div class="regel-karte" style="margin-bottom:16px;"><strong>So findest du den Fall:</strong><div style="margin-top:8px;line-height:1.7;">
        1. Lies den Satz und suche das Nomen mit seinem Artikel.<br>
        2. Stelle die Frage: <em>Wer oder was?</em> – <em>Wessen?</em> – <em>Wem?</em> – <em>Wen oder was?</em><br>
        3. Die Frage, auf die das Nomen die Antwort ist, verrät den Fall.</div></div>
      <div class="regel-karte" style="margin-bottom:16px;"><strong>Zusammengesetzte Adjektive</strong><div style="margin-top:8px;line-height:1.7;">
        Zwei Wörter werden zu <strong>einem</strong> Adjektiv. Man schreibt sie <strong>zusammen</strong> und <strong>klein</strong>.<br>
        <em>Substantiv + Adjektiv:</em> Gras + grün = <strong>grasgrün</strong> (grün wie das Gras), Feuer + rot = <strong>feuerrot</strong>.<br>
        <em>Adjektiv + Adjektiv:</em> hell + blau = <strong>hellblau</strong>, süß + sauer = <strong>süßsauer</strong>.</div></div>
      <div class="regel-karte" style="margin-bottom:16px;"><strong>Wörter mit doppelten Mitlauten</strong><div style="margin-top:8px;line-height:1.7;">
        Nach einem <strong>kurzen Selbstlaut</strong> (a, e, i, o, u) steht oft ein <strong>doppelter Mitlaut</strong>. Sprich das Wort in Silben und achte darauf, wo die Silben sich trennen:<br>
        Kof-<strong>f</strong>er → <strong>Koffer</strong>, Mut-<strong>t</strong>er → <strong>Mutter</strong>, Tas-<strong>s</strong>e → <strong>Tasse</strong>, Som-<strong>m</strong>er → <strong>Sommer</strong>.<br>
        Nach einem <strong>langen Selbstlaut</strong> steht nur <strong>ein</strong> Mitlaut: Ha-se → <strong>Hase</strong>, Bie-ne → <strong>Biene</strong>, Ofen, Igel. Prüfe also jedes Mal: kurz oder lang gesprochen?</div></div>
      <div class="weiter-row"><span class="btn-primary" onclick="Deutsch.starteFerienDeutsch()">Jetzt üben ➜ (10 Aufgaben)</span></div>
    `);
  }

  function starteFerienDeutsch() {
    const starter = () => {
      App.starteFerienQuiz('deutsch', anzahl => {
        const fragen = [];
        for (let i = 0; i < anzahl; i++) fragen.push(genFaelleAufgabe());
        return fragen;
      }, {
        titel: 'Deutsch: Fälle & Regeln',
        wiederholeFalsche: true,
        pensumFach: 'deutsch',
        ferienItem: 'deutsch_tag'
      });
    };
    App.setLastStarter(starter); starter();
  }

  // ===========================================================================
  // Deutsch-Pflicht (22.12.2026, Papa: „Das wären die Deutschaufgaben, die Max trainieren soll … die er wieder jeden
  // Tag einmal durchgehen soll“). Stoff aus dem Sprachbuch S. 48/49 (Wörter mit Sp/sp und St/st, Wörter mit V/v,
  // „Winterzeit“: Bindewörter) und dem Arbeitsheft (Wörter mit St/st, Sp/sp und V/v, Aufzählungen und Bindewörter,
  // Verben in verschiedenen Zeitformen, Satzglieder, Wörter mit -ung und pf, „Bist du fit?“).
  // Auf dem AH-Blatt „Verben in verschiedenen Zeitformen“ waren alle Präteritum-Lücken falsch (Präsens statt
  // Präteritum) – darum kommt das Präteritum jeden Tag dran. Alle Antworten stehen fest in den Listen (keine
  // Grammatik-Automatik); nichts aus Max' Heft als Lösung übernommen. Geprüft von tests/pruefe_deutsch_aufgaben.js.
  // ===========================================================================
  const luecke = t => t.replace('___', '<span class="dw-luecke"></span>');
  const fertigerSatz = (t, w) => t.replace('___', `<strong>${w}</strong>`);
  function mitNeuerVersion(gen) { const f = gen(); f.neueVersion = () => mitNeuerVersion(gen); return f; }

  // ---- Richtig geschrieben? [richtig, falsch, falsch] – Fehler nur an der geübten Stelle (wie AH „Streiche die
  // fehlerhaften Wörter durch“). Ergänzungen: hier nur anhängen. ----
  const SCHREIB_GRUPPEN = {
    v: {
      regel: '<strong>Merkwörter mit V/v:</strong> Meistens klingt v wie f: <em>der Vater, viel, vier</em>. In manchen Wörtern klingt es wie w: <em>die Vase, die Kurve, der Pullover</em>. Diese Wörter musst du dir merken. Wörter mit <strong>ver-</strong> und <strong>vor-</strong> schreibt man immer mit v.',
      woerter: [
        ['die Vase', 'die Pfase', 'die Wase'], ['brav', 'braf', 'braw'], ['vielleicht', 'fielleicht', 'vieleicht'],
        ['November', 'Nofember', 'Nowember'], ['vollständig', 'follständig', 'volständig'], ['der Vater', 'der Pfater', 'der Fater'],
        ['die Vorsicht', 'die Forsicht', 'die Worsicht'], ['die Vorfahrt', 'die Forfahrt', 'die Worfahrt'], ['der Verein', 'der Ferein', 'der Werein'],
        ['die Kurve', 'die Kurwe', 'die Kurfe'], ['der Pullover', 'der Pullower', 'der Pullofer'], ['das Ventil', 'das Wentil', 'das Fentil'],
        ['der Advent', 'der Adwent', 'der Adfent'], ['violett', 'wiolett', 'fiolett'], ['vierzig', 'fierzig', 'wierzig'],
        ['voraus', 'foraus', 'vorraus'], ['hervor', 'herfor', 'herwor'], ['bevor', 'befor', 'bewor'], ['verpacken', 'ferpacken', 'werpacken'],
        ['verbrennen', 'ferbrennen', 'werbrennen'], ['die Verschmutzung', 'die Ferschmutzung', 'die Werschmutzung'], ['der Vogel', 'der Fogel', 'der Wogel'],
        ['das Klavier', 'das Klawier', 'das Klafier'], ['die Violine', 'die Wioline', 'die Fioline'], ['das Verb', 'das Werb', 'das Ferb']
      ]
    },
    spst: {
      regel: '<strong>Sp/sp und St/st:</strong> Am Wortanfang sprichst du „schp“ und „scht“, du schreibst aber <strong>sp</strong> und <strong>st</strong>: <em>das Spiel, die Stimme</em>. In der Wortmitte und am Wortende sprichst und schreibst du sp und st: <em>die Knospe, der Ast</em>.',
      woerter: [
        ['das Stadion', 'das Schtadion', 'das Stadjon'], ['die Stimme', 'die Schtimme', 'die Stime'], ['stumm', 'schtumm', 'stum'],
        ['der Spaziergang', 'der Schpaziergang', 'der Spatziergang'], ['spazieren', 'schpazieren', 'spatzieren'], ['die Spur', 'die Schpur', 'die Spuhr'],
        ['das Spiel', 'das Schpiel', 'das Spil'], ['streiten', 'schtreiten', 'schdreiten'], ['der Stoff', 'der Schtoff', 'der Stof'],
        ['die Knospe', 'die Knoschpe', 'die Knosbe'], ['die Elster', 'die Elschter', 'die Elsder'], ['listig', 'lischtig', 'listich'],
        ['knistern', 'knischtern', 'knisdern'], ['der Ast', 'der Ascht', 'der Asd'], ['das Beispiel', 'das Beischpiel', 'das Beispil'],
        ['spät', 'schpät', 'spet'], ['stark', 'schtark', 'starck'], ['die Angst', 'die Angscht', 'die Ankst'], ['der Sport', 'der Schport', 'der Sbort'],
        ['starren', 'schtarren', 'sdarren']
      ]
    },
    pf: {
      regel: '<strong>pf oder f?</strong> Sprich das Wort langsam und deutlich, dann hörst du das p: <em>Pf-lau-me, Ap-fel</em>. Bei f hörst du kein p: <em>der Fisch, der Ofen</em>.',
      woerter: [
        ['die Pflaume', 'die Flaume', 'die Plaume'], ['der Pfirsich', 'der Firsich', 'der Pfirsisch'], ['das Pferd', 'das Ferd', 'das Pfert'],
        ['der Tropfen', 'der Trofen', 'der Troppen'], ['der Kopf', 'der Kof', 'der Kopp'], ['der Apfel', 'der Afel', 'der Appel'],
        ['die Pflanze', 'die Flanze', 'die Planze'], ['das Pflaster', 'das Flaster', 'das Plaster'], ['hüpfen', 'hüfen', 'hüppen'], ['der Topf', 'der Tof', 'der Topp']
      ]
    }
  };
  function genSchreibweiseFrage() {
    const gruppe = pickN(['v', 'v', 'spst', 'spst', 'pf'], 1)[0];
    const g = SCHREIB_GRUPPEN[gruppe];
    const w = pickRot('dw_schreib_' + gruppe, g.woerter, x => x[0])[0];
    const optionen = shuffle(w.slice());
    const bsp = pickN(g.woerter.filter(x => x !== w), 1)[0];
    return {
      typ: 'mc', frage: 'Welches Wort ist <strong>richtig</strong> geschrieben?', optionen, richtigIndex: optionen.indexOf(w[0]),
      verlaufText: 'Richtig geschrieben: ' + w.join(' / '),
      hilfe: `${g.regel}<br>Beispiel: richtig ist <strong>${bsp[0]}</strong>, nicht ${bsp[1]}.`
    };
  }

  // ---- Wie klingt das V? (SB S. 49 Nr. 1: die sieben Wörter, in denen V/v wie w klingt) ----
  const V_WIE_W = ['die Vase', 'das Ventil', 'das Verb', 'die Kurve', 'der Pullover', 'der Advent', 'violett', 'das Klavier', 'die Violine', 'der Vulkan', 'der November', 'das Video', 'der Vampir', 'die Olive'];
  const V_WIE_F = ['der Vater', 'der Vogel', 'viel', 'vier', 'vielleicht', 'der Verein', 'verpacken', 'die Vorfahrt', 'die Vorsicht', 'voraus', 'brav', 'bevor', 'hervor', 'voll', 'vergessen', 'das Volk'];
  const V_KLANG_OPTIONEN = ['wie f – wie bei „Vater“', 'wie w – wie bei „Vase“'];
  function genVKlangFrage() {
    const wieW = Math.random() < 0.5;
    const wort = pickRot(wieW ? 'dw_vklang_w' : 'dw_vklang_f', wieW ? V_WIE_W : V_WIE_F, x => x)[0];
    return {
      typ: 'mc', frage: `Sprich das Wort laut. Wie klingt das <strong>V/v</strong>?<br><span class="dw-wort">${wort}</span>`,
      optionen: V_KLANG_OPTIONEN.slice(), richtigIndex: wieW ? 1 : 0, verlaufText: 'Wie klingt das V in: ' + wort,
      hilfe: '<strong>V/v klingt meistens wie f:</strong> der Vater, der Vogel, viel. <strong>Wie w</strong> klingt es nur in einigen Wörtern, die aus anderen Sprachen kommen: die Vase, die Kurve, der Pullover, das Ventil, das Verb, der Advent, violett.'
    };
  }

  // ---- vor- oder ver-? (SB S. 49 Nr. 3) – jeder Satz passt nur mit einer Vorsilbe ----
  const VOR_VER = [
    ['Max darf in der Schule ein Gedicht ___tragen.', 'vor'], ['Nach dem Streit ___tragen sich die beiden wieder.', 'ver'],
    ['Im großen Wald haben wir uns ___laufen.', 'ver'], ['Wir ___packen das Geschenk in buntes Papier.', 'ver'],
    ['Das alte Auto ___braucht viel Benzin.', 'ver'], ['Im Kamin ___brennt das Holz.', 'ver'],
    ['Ohne Karte haben wir uns in der Stadt ___fahren.', 'ver'], ['Das Taxi soll direkt vor das Hotel ___fahren.', 'vor'],
    ['Opa will uns eine Geschichte ___lesen.', 'vor'], ['Kannst du mir das neue Lied ___singen?', 'vor'],
    ['Der Zauberer will uns einen Trick ___führen.', 'vor'], ['Ich habe meinen Schlüssel ___loren.', 'ver'],
    ['Pass auf, dass du die Milch nicht ___schüttest.', 'ver'], ['Papa hat mir einen Ausflug ___sprochen.', 'ver'],
    ['Nach den Ferien wird Klara in die 5. Klasse ___setzt.', 'ver'], ['Leo zeigt uns die Übung. Er will sie uns ___machen.', 'vor']
  ];
  function genVorVerFrage() {
    const e = pickRot('dw_vorver', VOR_VER, x => x[0])[0];
    const bsp = pickN(VOR_VER.filter(x => x[1] === e[1] && x !== e), 1)[0];
    return {
      typ: 'mc', frage: `Was passt: <strong>vor</strong> oder <strong>ver</strong>?<br>${luecke(e[0])}`, optionen: ['vor', 'ver'], richtigIndex: e[1] === 'vor' ? 0 : 1,
      verlaufText: 'vor oder ver: ' + e[0],
      hilfe: `Setz beide ein und lies den Satz laut: Nur eins ergibt einen Sinn. <strong>vor</strong>tragen = vor anderen sprechen, <strong>ver</strong>tragen = sich wieder gut verstehen. Beide schreibt man mit <strong>v</strong>.<br>Beispiel: ${bsp[0].replace('___', '<strong>' + bsp[1] + '</strong>')}`
    };
  }

  // ---- Substantive mit -ung (SB S. 49 Nr. 4, AH „Wörter mit -ung und pf“) ----
  const UNG = [
    ['verpacken', 'Verpackung'], ['versetzen', 'Versetzung'], ['verschmutzen', 'Verschmutzung'], ['erfinden', 'Erfindung'], ['erzählen', 'Erzählung'],
    ['erwarten', 'Erwartung'], ['verletzen', 'Verletzung'], ['erkranken', 'Erkrankung'], ['verbrennen', 'Verbrennung'], ['versenken', 'Versenkung'],
    ['wohnen', 'Wohnung'], ['zeichnen', 'Zeichnung'], ['rechnen', 'Rechnung'], ['warnen', 'Warnung'], ['landen', 'Landung'], ['üben', 'Übung'],
    ['öffnen', 'Öffnung'], ['heizen', 'Heizung'], ['kreuzen', 'Kreuzung'], ['hoffen', 'Hoffnung'], ['entdecken', 'Entdeckung'], ['bewegen', 'Bewegung'],
    ['lösen', 'Lösung'], ['prüfen', 'Prüfung'], ['erklären', 'Erklärung'], ['einladen', 'Einladung'], ['beobachten', 'Beobachtung']
  ];
  function genUngFrage() {
    const e = pickRot('dw_ung', UNG, x => x[0])[0];
    const bsp = pickN(UNG.filter(x => x !== e), 1)[0];
    return {
      typ: 'text', frage: `Bilde aus dem Verb ein Substantiv mit <strong>-ung</strong>. Schreibe es mit Artikel:<br><span class="dw-wort">${e[0]}</span>`,
      antwort: 'die ' + e[1], antwortAlternativen: ['Die ' + e[1]], grossKleinPruefen: true, verlaufText: 'Substantiv mit -ung aus: ' + e[0],
      hilfe: `Aus vielen Verben werden mit <strong>-ung</strong> Substantive. Substantive schreibt man <strong>groß</strong>, und alle Wörter mit -ung haben den Artikel <strong>die</strong>.<br>Beispiel: ${bsp[0]} → <strong>die ${bsp[1]}</strong>`
    };
  }

  // ---- F oder Pf? (AH „Wörter mit -ung und pf“ Nr. 3) – [Wort mit Lücke __, richtige Buchstaben] ----
  const PF_F = [
    ['die __laume', 'Pf'], ['der __irsich', 'Pf'], ['das __erd', 'Pf'], ['die __lanze', 'Pf'], ['das __laster', 'Pf'], ['die __anne', 'Pf'],
    ['die __ote', 'Pf'], ['die __ütze', 'Pf'], ['der __effer', 'Pf'], ['der __au', 'Pf'],
    ['der __isch', 'F'], ['die __ahne', 'F'], ['die __eder', 'F'], ['der __uchs', 'F'], ['das __enster', 'F'], ['die __arbe', 'F'],
    ['der __rosch', 'F'], ['die __lasche', 'F'], ['der __lügel', 'F'], ['das __eld', 'F'],
    ['der Tro__en', 'pf'], ['der Ko__', 'pf'], ['der A__el', 'pf'], ['der To__', 'pf'], ['der Zo__', 'pf'], ['hü__en', 'pf'], ['klo__en', 'pf'],
    ['der O__en', 'f'], ['der Ha__en', 'f'], ['der Brie__', 'f'], ['der Schla__', 'f'], ['der Ho__', 'f'], ['die Sei__e', 'f'], ['der Hu__', 'f']
  ];
  function genPfFFrage() {
    const e = pickRot('dw_pff', PF_F, x => x[0])[0];
    const gross = e[1][0] === e[1][0].toUpperCase();
    const optionen = gross ? ['F', 'Pf'] : ['f', 'pf'];
    const bsp = pickN(PF_F.filter(x => x !== e && x[1].toLowerCase() !== e[1].toLowerCase()), 1)[0];
    return {
      typ: 'mc', frage: `Was fehlt: <strong>${optionen[0]}</strong> oder <strong>${optionen[1]}</strong>?<br><span class="dw-wort">${e[0].replace('__', '<span class="dw-luecke dw-luecke-klein"></span>')}</span>`,
      optionen, richtigIndex: optionen.indexOf(e[1]), verlaufText: 'F oder Pf: ' + e[0],
      hilfe: `${SCHREIB_GRUPPEN.pf.regel}<br>Beispiel: <strong>${bsp[0].replace('__', bsp[1])}</strong>`
    };
  }

  // ---- Buchstabensalat (AH „Wörter mit St/st, Sp/sp und V/v“ Nr. 1): erster Buchstabe bleibt vorn ----
  const SPST_SALAT = ['Angst', 'streiten', 'stark', 'spielen', 'spät', 'Spaß', 'Stadion', 'Stimme', 'Stoff', 'Spur', 'Spiel', 'Knospe',
    'Elster', 'starten', 'stumm', 'Sport', 'Stern', 'Stiefel', 'Spinne', 'sparen', 'Ast', 'listig'];
  function buchstabenSalat(wort) {
    const rest = wort.slice(1).split('');
    for (let v = 0; v < 30; v++) {
      const s = wort[0] + shuffle(rest).join('');
      if (s !== wort) return s;
    }
    return wort[0] + rest.reverse().join('');
  }
  function genSpStSalatFrage() {
    const wort = pickRot('dw_salat', SPST_SALAT, x => x)[0];
    const salat = buchstabenSalat(wort);
    const anfang = wort.slice(0, /^(sp|st)/i.test(wort) ? 2 : 1);
    return {
      typ: 'text', frage: `Ordne die Buchstaben zu einem Wort mit <strong>sp</strong> oder <strong>st</strong>. Der erste Buchstabe stimmt schon:<br><span class="dw-salat">${salat.split('').join(' ')}</span>`,
      antwort: wort, verlaufText: 'Buchstabensalat: ' + salat,
      hilfe: `Das Wort hat ${wort.length} Buchstaben und fängt so an: <strong>${anfang}…</strong><br>${SCHREIB_GRUPPEN.spst.regel}`
    };
  }

  // ---- Trennen nach Sprechsilben (SB S. 48 Nr. 4: Kas-ten, hus-ten, Os-ten) ----
  const TRENNEN = ['Kas-ten', 'hus-ten', 'pus-ten', 'prus-ten', 'Os-ten', 'ros-ten', 'kos-ten', 'Kis-te', 'Fens-ter', 'Schwes-ter', 'Wes-te',
    'Mus-ter', 'Els-ter', 'Knos-pe', 'Wes-pe', 'Kas-per', 'lis-tig', 'knis-tern', 'ges-tern', 'bas-teln', 'Pflas-ter', 'flüs-tern',
    'Stim-me', 'star-ten', 'strei-ten', 'spie-len', 'Spu-ren', 'Stie-fel', 'Spin-ne', 'spa-zie-ren', 'Sta-di-on'];
  function trennVarianten(getrennt) {
    let v = [''];
    getrennt.split('-').forEach((teil, i) => {
      v = i === 0 ? [teil] : v.flatMap(a => ['-', ' -', '- ', ' - '].map(s => a + s + teil));
    });
    return v;
  }
  function genTrennenFrage() {
    const t = pickRot('dw_trennen', TRENNEN, x => x)[0];
    const mitte = /s-[tp]/i.test(t);
    const bsp = pickN(TRENNEN.filter(x => x !== t && /s-[tp]/i.test(x) === mitte), 1)[0];
    return {
      typ: 'text', frage: `Trenne das Wort nach Sprechsilben. Schreibe einen Strich <strong>-</strong> zwischen die Silben:<br><span class="dw-wort">${t.replace(/-/g, '')}</span>`,
      antwort: t, antwortAlternativen: trennVarianten(t).filter(x => x !== t), verlaufText: 'Trennen: ' + t.replace(/-/g, ''),
      hilfe: `Sprich langsam und klatsche bei jeder Silbe. <strong>st</strong> und <strong>sp</strong> in der Wortmitte werden getrennt: <em>hus-ten, Knos-pe</em>. Am Wortanfang bleiben sie zusammen: <em>Stim-me, spie-len</em>.<br>Beispiel: <strong>${bsp}</strong>`
    };
  }

  // ---- Bindewörter weil, denn, damit (SB „Winterzeit“, AH „Aufzählungen und Bindewörter“) ----
  // denn: danach Verb an 2. Stelle; weil: Grund, Verb am Ende; damit: Ziel/Zweck, Verb am Ende. „da“ (= weil) bewusst
  // nicht als Auswahl, sonst wären weil-Sätze doppelt richtig.
  const BINDEWORT = [
    ['Karam wünscht sich Schnee, ___ er möchte einen Schneemann bauen.', 'denn'], ['Wir ziehen dicke Jacken an, ___ es ist sehr kalt.', 'denn'],
    ['Tim freut sich, ___ morgen beginnen die Ferien.', 'denn'], ['Die Straße ist glatt, ___ es hat in der Nacht gefroren.', 'denn'],
    ['Karam bringt eine Möhre, ___ die Nase fehlt noch.', 'denn'], ['Lisa bleibt heute zu Hause, ___ sie hat Husten.', 'denn'],
    ['Paul wünscht sich ein Abenteuerbuch, ___ er gerne liest.', 'weil'], ['Anne rollt große Schneebälle, ___ sie einen Schneemann bauen will.', 'weil'],
    ['Die Kinder bleiben drinnen, ___ es draußen stürmt.', 'weil'], ['Lena trinkt heißen Tee, ___ ihr kalt ist.', 'weil'],
    ['Der Teich ist zugefroren, ___ es so kalt war.', 'weil'], ['Opa geht langsam, ___ der Weg sehr glatt ist.', 'weil'],
    ['Karl holt seine alte Mütze, ___ der Schneemann nicht friert.', 'damit'], ['Wir ziehen Handschuhe an, ___ unsere Finger warm bleiben.', 'damit'],
    ['Mama streut Salz auf den Weg, ___ niemand ausrutscht.', 'damit'], ['Alina übt jeden Tag Schlagzeug, ___ sie im Konzert keine Fehler macht.', 'damit'],
    ['Ich stelle mir den Wecker, ___ ich nicht verschlafe.', 'damit'], ['Wir füttern die Vögel, ___ sie im Winter nicht hungern.', 'damit']
  ];
  const BINDEWORT_REGEL = '<strong>denn</strong> – danach steht das Verb an zweiter Stelle: <em>…, denn es <u>ist</u> kalt.</em><br><strong>weil</strong> – sagt den Grund, das Verb steht am Ende: <em>…, weil es kalt <u>ist</u>.</em><br><strong>damit</strong> – sagt das Ziel (Wozu?), das Verb steht am Ende: <em>…, damit wir nicht <u>frieren</u>.</em><br>Vor weil, denn und damit steht ein <strong>Komma</strong>.';
  function genBindewortFrage() {
    const e = pickRot('dw_bindewort', BINDEWORT, x => x[0])[0];
    const optionen = ['weil', 'denn', 'damit'];
    const bsp = pickN(BINDEWORT.filter(x => x[1] === e[1] && x !== e), 1)[0];
    return {
      typ: 'mc', frage: `Welches Bindewort passt?<br>${luecke(e[0])}`, optionen, richtigIndex: optionen.indexOf(e[1]), verlaufText: 'Bindewort: ' + e[0],
      hilfe: `${BINDEWORT_REGEL}<br>Beispiel: ${fertigerSatz(bsp[0], bsp[1])}`
    };
  }

  // ---- Kommas (MERKE DIR im SB: „Bei einer Aufzählung steht zwischen Wörtern und Wortgruppen ein Komma.“ Kein Komma
  // vor und/oder) – drei Fassungen desselben Satzes, eine ist richtig ----
  const AUFZAEHLUNG = [
    { satz: 'Im Winter brauchen alle warme {L}.', w: ['Mützen', 'Jacken', 'Schals', 'Handschuhe', 'Socken'], und: 'und' },
    { satz: 'Die Kinder können im Skilager {L} ausleihen.', w: ['Schlitten', 'Skier', 'Snowboards', 'Helme'], und: 'und' },
    { satz: 'Zum Abendbrot gibt es Pizza mit {L}.', w: ['Käse', 'Salami', 'Tomaten', 'Pilzen', 'Schinken'], und: 'und' },
    { satz: 'Am Abend können die Kinder {L} spielen.', w: ['Billard', 'Skat', 'Kicker', 'Tischtennis', 'Schach'], und: 'oder' },
    { satz: 'Im Advent backen wir {L}.', w: ['Plätzchen', 'Lebkuchen', 'Makronen', 'Stollen'], und: 'und' },
    { satz: 'Im Wald leben {L}.', w: ['Rehe', 'Füchse', 'Eichhörnchen', 'Wildschweine', 'Igel'], und: 'und' },
    { satz: 'Am Weihnachtsbaum hängen {L}.', w: ['Kugeln', 'Sterne', 'Lichter', 'Engel'], und: 'und' },
    { satz: 'Zu Weihnachten wünsche ich mir {L}.', w: ['ein Buch', 'einen Ball', 'neue Stifte', 'ein Spiel'], und: 'oder' }
  ];
  const KOMMA_REGEL = '<strong>Merke:</strong> Bei einer Aufzählung steht zwischen den Wörtern und Wortgruppen ein <strong>Komma</strong>. Vor <strong>und</strong> und <strong>oder</strong> steht kein Komma. Vor <strong>weil</strong>, <strong>denn</strong> und <strong>damit</strong> steht ein Komma.';
  function kommaFassungen() {
    if (Math.random() < 0.65) {
      const a = pickRot('dw_aufzaehlung', AUFZAEHLUNG, x => x.satz)[0];
      const w = pickN(a.w, Math.random() < 0.5 ? 3 : 4);
      const letztes = w[w.length - 1], vorne = w.slice(0, -1);
      const bau = liste => a.satz.replace('{L}', liste);
      const richtig = bau(`${vorne.join(', ')} ${a.und} ${letztes}`);
      const vorUnd = bau(`${vorne.join(', ')}, ${a.und} ${letztes}`);
      const ohne = bau(vorne.length === 2 ? `${vorne.join(' ')} ${a.und} ${letztes}` : `${vorne[0]}, ${vorne.slice(1).join(' ')} ${a.und} ${letztes}`);
      return { richtig, falsch: [vorUnd, ohne], art: 'Aufzählung' };
    }
    const e = pickN(BINDEWORT, 1)[0];
    const [links, rechts] = e[0].split(', ___ ');
    return { richtig: `${links}, ${e[1]} ${rechts}`, falsch: [`${links} ${e[1]} ${rechts}`, `${links} ${e[1]}, ${rechts}`], art: 'Bindewort' };
  }
  function genKommaFrage() {
    const k = kommaFassungen();
    const optionen = shuffle([k.richtig].concat(k.falsch));
    return {
      typ: 'mc', frage: 'Welcher Satz ist <strong>richtig</strong>? Achte auf die Kommas.', optionen, richtigIndex: optionen.indexOf(k.richtig),
      optionenLang: true, verlaufText: 'Komma: ' + k.richtig, hilfe: KOMMA_REGEL
    };
  }

  // ---- Präteritum einsetzen (AH „Verben in verschiedenen Zeitformen“ Nr. 1 + SB S. 48 Text) – [Satz, Grundform, Präteritum] ----
  const PRAETERITUM = [
    ['Voller Freude ___ die Klasse 4a ins Skilager.', 'starten', 'startete'], ['Viele Schüler ___ zum ersten Mal auf Langlaufskiern.', 'stehen', 'standen'],
    ['Nach einem anstrengenden Tag ___ alle abends müde ins Bett.', 'fallen', 'fielen'], ['Der Skilehrer ___ ihnen die Laufgrundschritte.', 'zeigen', 'zeigte'],
    ['Alle ___ eifrig und hatten viel Spaß.', 'üben', 'übten'], ['Alle übten eifrig und ___ viel Spaß.', 'haben', 'hatten'],
    ['Schon nach zwei Tagen ___ viele sicher.', 'fahren', 'fuhren'], ['Am letzten Tag ___ die Schüler zum Nachtrodeln.', 'gehen', 'gingen'],
    ['Das Einzelrennen der Mädchen ___ Mia.', 'gewinnen', 'gewann'], ['Bei den Jungen ___ mit knappem Vorsprung Karl.', 'siegen', 'siegte'],
    ['Zwei Elstern ___ sich hoch oben in den Ästen.', 'streiten', 'stritten'], ['Kaspar ___ mit seinem Opa durch den Wald.', 'spazieren', 'spazierte'],
    ['Plötzlich ___ etwas im Dickicht.', 'knistern', 'knisterte'], ['Beide ___ stumm dorthin.', 'starren', 'starrten'],
    ['Dann ___ sie fröhliche Stimmen.', 'hören', 'hörten'], ['Die Kinder ___ einen großen Schneemann.', 'bauen', 'bauten'],
    ['Lisa ___ einen Schneeball.', 'werfen', 'warf'], ['Oma ___ uns eine spannende Geschichte.', 'erzählen', 'erzählte'],
    ['Nach dem Rodeln ___ wir heißen Kakao.', 'trinken', 'tranken'], ['Ich ___ meiner Oma einen Brief.', 'schreiben', 'schrieb'],
    ['Max ___ mit dem Schlitten den Berg hinunter.', 'fahren', 'fuhr'], ['Es ___ die ganze Nacht.', 'schneien', 'schneite'],
    ['Ben ___ seiner kleinen Schwester.', 'helfen', 'half'], ['Ein Vogel ___ auf den Ast.', 'fliegen', 'flog'],
    ['Die Sonne ___ hell auf den Schnee.', 'scheinen', 'schien'], ['Wir ___ das Geschenk in buntes Papier.', 'verpacken', 'verpackten'],
    ['Im Kamin ___ ein warmes Feuer.', 'brennen', 'brannte'], ['Wir ___ lange auf den Bus.', 'warten', 'warteten'],
    ['Die Mannschaft ___ das Spiel knapp.', 'verlieren', 'verlor'], ['Leo ___ sich über sein Geschenk.', 'freuen', 'freute']
  ];
  function genPraeteritumFrage() {
    const e = pickRot('dw_praeteritum', PRAETERITUM, x => x[0])[0];
    const bsp = pickN(PRAETERITUM.filter(x => x[1] !== e[1]), 1)[0];
    return {
      typ: 'text', frage: `Setze das Verb im <strong>Präteritum</strong> ein:<br>${luecke(e[0])} <em>(${e[1]})</em>`,
      antwort: e[2], verlaufText: `Präteritum (${e[1]}): ${e[0]}`,
      hilfe: `Das <strong>Präteritum</strong> ist die 1. Vergangenheit – so schreibt man Geschichten: <em>er geht → er ging, sie zeigt → sie zeigte</em>. Es ist nur ein Wort. Schau, ob einer oder mehrere etwas tun: <em>Mia gewann – die Schüler standen</em>.<br>Beispiel: ${fertigerSatz(bsp[0], bsp[2])} <em>(${bsp[1]})</em>`
    };
  }

  // ---- Zeitform erkennen (AH „Bist du fit?“ – Disko im Märchenwald) ----
  const ZEITFORM_SAETZE = [
    ['König Drosselbart hat zum Tanz in sein Schloss geladen.', 'Perfekt'], ['Alle haben die Einladungen erhalten.', 'Perfekt'],
    ['Hänsel und Gretel haben Brüderchen und Schwesterchen abgeholt.', 'Perfekt'], ['Schneewittchen bringt die sieben Zwerge mit.', 'Präsens'],
    ['Heute Abend spielen die Bremer Stadtmusikanten in der Disko.', 'Präsens'], ['Im letzten Jahr rappte und sang der gestiefelte Kater für alle.', 'Präteritum'],
    ['Die Kinder fuhren mit dem Schlitten.', 'Präteritum'], ['Es hat die ganze Nacht geschneit.', 'Perfekt'], ['Wir bauen einen Schneemann.', 'Präsens'],
    ['Oma erzählte eine Geschichte.', 'Präteritum'], ['Die Elstern streiten sich.', 'Präsens'], ['Die Elstern stritten sich.', 'Präteritum'],
    ['Die Elstern haben sich gestritten.', 'Perfekt'], ['Kaspar ist mit Opa spazieren gegangen.', 'Perfekt'], ['Plötzlich knisterte etwas im Dickicht.', 'Präteritum'],
    ['Mia gewinnt das Rennen.', 'Präsens'], ['Karl siegte mit knappem Vorsprung.', 'Präteritum'], ['Der Wetterbericht hat viel Schnee vorausgesagt.', 'Perfekt'],
    ['Viele Schüler standen zum ersten Mal auf Skiern.', 'Präteritum'], ['Der Skilehrer zeigt ihnen die ersten Schritte.', 'Präsens']
  ];
  const ZEITFORM_REGEL = '<strong>Präsens</strong> – es passiert jetzt: <em>er spielt</em>.<br><strong>Präteritum</strong> – 1. Vergangenheit, ein Wort: <em>er spielte, er ging</em>.<br><strong>Perfekt</strong> – 2. Vergangenheit, zwei Teile: <em>er hat gespielt, er ist gegangen</em>.';
  function genZeitformErkennenFrage() {
    const e = pickRot('dw_zeitform', ZEITFORM_SAETZE, x => x[0])[0];
    const optionen = ['Präsens', 'Präteritum', 'Perfekt'];
    return {
      typ: 'mc', frage: `In welcher <strong>Zeitform</strong> steht der Satz?<br><span class="dw-satz">${e[0]}</span>`, optionen, richtigIndex: optionen.indexOf(e[1]),
      verlaufText: 'Zeitform: ' + e[0], hilfe: ZEITFORM_REGEL
    };
  }

  // ---- Satzglieder (AH „Satzglieder“: Subjekt Wer? Was? – Prädikat Was tut? – Satzergänzungen Wem? Wen? Was?) ----
  // Teile [Text, Rolle]: S Subjekt, P Prädikat, D Ergänzung „Wem?“, A Ergänzung „Wen oder was?“
  const SATZGLIED_SAETZE = [
    [['Jonas', 'S'], ['schreibt', 'P'], ['dem besten Freund', 'D'], ['eine E-Mail', 'A']], [['Anna', 'S'], ['erzählt', 'P'], ['der Oma', 'D'], ['ein spannendes Erlebnis', 'A']],
    [['Der Fußball', 'S'], ['trifft', 'P'], ['den Pfosten', 'A']], [['Ayla', 'S'], ['braucht', 'P'], ['ihr Fahrrad', 'A']], [['Fabian', 'S'], ['entdeckt', 'P'], ['einen Igel', 'A']],
    [['Der Lehrer', 'S'], ['hilft', 'P'], ['den Kindern', 'D']], [['Die Schüler', 'S'], ['zeigen', 'P'], ['den Eltern', 'D'], ['ihre Bilder', 'A']],
    [['Mama', 'S'], ['backt', 'P'], ['einen Kuchen', 'A']], [['Der Hund', 'S'], ['bringt', 'P'], ['dem Jungen', 'D'], ['den Ball', 'A']],
    [['Die Kinder', 'S'], ['bauen', 'P'], ['einen Schneemann', 'A']], [['Opa', 'S'], ['schenkt', 'P'], ['seiner Enkelin', 'D'], ['ein Buch', 'A']],
    [['Kaspar', 'S'], ['sucht', 'P'], ['Spuren', 'A']], [['Lena', 'S'], ['gibt', 'P'], ['ihrer Freundin', 'D'], ['einen Stift', 'A']],
    [['Der Schnee', 'S'], ['glitzert', 'P']], [['Die Elstern', 'S'], ['streiten', 'P']], [['Der Förster', 'S'], ['beobachtet', 'P'], ['einen Fuchs', 'A']],
    [['Die Sonne', 'S'], ['wärmt', 'P'], ['die Erde', 'A']], [['Der Skilehrer', 'S'], ['hilft', 'P'], ['dem Mädchen', 'D']]
  ];
  const SATZGLIED_OPTIONEN = ['Subjekt (Wer? Was?)', 'Prädikat (Was tut …?)', 'Satzergänzung (Wem? Wen? Was?)'];
  function satzMitTeil(satz, idx) {
    return satz.map((t, i) => i === idx ? `<mark class="dw-mark">${t[0]}</mark>` : t[0]).join(' ') + '.';
  }
  function satzgliedBeispiel() {
    const s = SATZGLIED_SAETZE[0];
    return `<strong>Beispiel:</strong> ${s.map(t => t[0]).join(' ')}.<br>Wer schreibt? → <strong>Jonas</strong> (Subjekt). Was tut Jonas? → <strong>schreibt</strong> (Prädikat).<br>Wem schreibt er? → <strong>dem besten Freund</strong>. Wen oder was schreibt er? → <strong>eine E-Mail</strong> (Satzergänzungen).`;
  }
  function genSatzgliedBestimmenFrage() {
    const s = pickRot('dw_satzglied', SATZGLIED_SAETZE, x => x.map(t => t[0]).join(' '))[0];
    const idx = Math.floor(Math.random() * s.length);
    const rolle = s[idx][1];
    return {
      typ: 'mc', frage: `Welches Satzglied ist markiert?<br><span class="dw-satz">${satzMitTeil(s, idx)}</span>`, optionen: SATZGLIED_OPTIONEN.slice(),
      richtigIndex: rolle === 'S' ? 0 : rolle === 'P' ? 1 : 2, optionenLang: true, verlaufText: `Satzglied „${s[idx][0]}“ in: ${s.map(t => t[0]).join(' ')}`,
      hilfe: satzgliedBeispiel()
    };
  }
  function genErgaenzungFrage() {
    const s = pickRot('dw_ergaenzung', SATZGLIED_SAETZE.filter(x => x.some(t => t[1] === 'D' || t[1] === 'A')), x => x.map(t => t[0]).join(' '))[0];
    const kandidaten = s.map((t, i) => i).filter(i => s[i][1] === 'D' || s[i][1] === 'A');
    const idx = kandidaten[Math.floor(Math.random() * kandidaten.length)];
    const optionen = ['Wem?', 'Wen oder was?'];
    return {
      typ: 'mc', frage: `Mit welcher Frage findest du das markierte Satzglied?<br><span class="dw-satz">${satzMitTeil(s, idx)}</span>`, optionen,
      richtigIndex: s[idx][1] === 'D' ? 0 : 1, verlaufText: `Frage nach „${s[idx][0]}“ in: ${s.map(t => t[0]).join(' ')}`,
      hilfe: `Setz die Frage in den Satz ein und probiere beide aus.<br>${satzgliedBeispiel()}`
    };
  }

  // ---- Satz bilden (AH „Satzglieder“ Nr. 1): Satzglied in der richtigen Form einsetzen ----
  const SATZ_BILDEN = [
    { s: 'Franz liest ___ eine lustige Geschichte vor.', w: 'der kleine Bruder', f: ['dem kleinen Bruder', 'seinem kleinen Bruder'], frage: 'Wem?' },
    { s: 'Jonas schreibt ___ eine E-Mail.', w: 'der beste Freund', f: ['dem besten Freund', 'seinem besten Freund'], frage: 'Wem?' },
    { s: 'Anna erzählt ___ ein spannendes Erlebnis.', w: 'die Oma', f: ['der Oma', 'ihrer Oma'], frage: 'Wem?' },
    { s: 'Der Fußball trifft ___.', w: 'der Pfosten', f: ['den Pfosten'], frage: 'Wen oder was?' },
    { s: 'Der Lehrer hilft ___ bei der Arbeit.', w: 'die Kinder', f: ['den Kindern'], frage: 'Wem?' },
    { s: 'Die Schüler zeigen ___ ihre Bilder.', w: 'die Eltern', f: ['den Eltern', 'ihren Eltern'], frage: 'Wem?' },
    { s: 'Mama backt ___.', w: 'ein großer Kuchen', f: ['einen großen Kuchen'], frage: 'Wen oder was?' },
    { s: 'Opa schenkt ___ ein Buch.', w: 'das kleine Mädchen', f: ['dem kleinen Mädchen'], frage: 'Wem?' },
    { s: 'Der Förster beobachtet ___.', w: 'der schlaue Fuchs', f: ['den schlauen Fuchs'], frage: 'Wen oder was?' },
    { s: 'Die Kinder bauen ___.', w: 'ein großer Schneemann', f: ['einen großen Schneemann'], frage: 'Wen oder was?' },
    { s: 'Der Hund bringt ___ den Ball.', w: 'der Junge', f: ['dem Jungen'], frage: 'Wem?' },
    { s: 'Wir helfen ___ beim Tragen.', w: 'die alte Frau', f: ['der alten Frau'], frage: 'Wem?' }
  ];
  function genSatzBildenFrage() {
    const e = pickRot('dw_satzbilden', SATZ_BILDEN, x => x.s)[0];
    const bsp = pickN(SATZ_BILDEN.filter(x => x !== e && x.frage === e.frage), 1)[0];
    return {
      typ: 'text', frage: `Setze das Satzglied in der richtigen Form ein:<br>${luecke(e.s)} <em>(${e.w})</em>`,
      antwort: e.f[0], antwortAlternativen: e.f.slice(1), verlaufText: `Satzglied einsetzen (${e.w}): ${e.s}`,
      hilfe: `Frag nach dem Satzglied: <strong>Wem?</strong> → dem, der, den Kindern. <strong>Wen oder was?</strong> → den, die, das.<br>Hier fragst du: <strong>${e.frage}</strong><br>Beispiel: ${fertigerSatz(bsp.s, bsp.f[0])} <em>(${bsp.w})</em>`
    };
  }

  // ---- Runde: 10 Aufgaben (Deutsch-Tagespensum), jede Art höchstens zweimal, Präteritum immer dabei ----
  const DEUTSCH_PFLICHT_ARTEN = [
    { art: 'praeteritum', gen: genPraeteritumFrage, w: 3 }, { art: 'zeitform', gen: genZeitformErkennenFrage, w: 1.5 },
    { art: 'verbform', gen: genVerbZeitformFreitext, w: 0.8 }, { art: 'schreibung', gen: genSchreibweiseFrage, w: 2.5 },
    { art: 'vklang', gen: genVKlangFrage, w: 0.6 }, { art: 'vorver', gen: genVorVerFrage, w: 1 }, { art: 'ung', gen: genUngFrage, w: 1.2 },
    { art: 'pff', gen: genPfFFrage, w: 0.8 }, { art: 'salat', gen: genSpStSalatFrage, w: 1 }, { art: 'trennen', gen: genTrennenFrage, w: 1 },
    { art: 'bindewort', gen: genBindewortFrage, w: 2 }, { art: 'komma', gen: genKommaFrage, w: 2 },
    { art: 'satzglied', gen: genSatzgliedBestimmenFrage, w: 1.2 }, { art: 'ergaenzung', gen: genErgaenzungFrage, w: 1 },
    { art: 'satzbilden', gen: genSatzBildenFrage, w: 1 }
  ];
  function deutschPflichtArten(anzahl) {
    const zaehler = {};
    const liste = [DEUTSCH_PFLICHT_ARTEN[0]];
    zaehler.praeteritum = 1;
    while (liste.length < anzahl) {
      const pool = DEUTSCH_PFLICHT_ARTEN.filter(a => (zaehler[a.art] || 0) < 2 && a !== liste[liste.length - 1]);
      let ziel = Math.random() * pool.reduce((s, a) => s + a.w / (1 + (zaehler[a.art] || 0) * 2), 0);
      let a = pool.find(x => (ziel -= x.w / (1 + (zaehler[x.art] || 0) * 2)) <= 0) || pool[pool.length - 1];
      liste.push(a);
      zaehler[a.art] = (zaehler[a.art] || 0) + 1;
    }
    // Präteritum nicht immer als erste Aufgabe: mischen, ohne zwei gleiche Arten direkt hintereinander
    let gemischt = liste;
    for (let v = 0; v < 60; v++) {
      gemischt = shuffle(liste);
      if (gemischt.every((a, i) => i === 0 || a.art !== gemischt[i - 1].art)) break;
    }
    return gemischt;
  }
  function genDeutschPflicht(anzahl) {
    // Kategorie auch an der Wiederholung (neueVersion) – sonst zählt eine wiederholte Aufgabe für keine Art
    return deutschPflichtArten(anzahl).map(a => mitNeuerVersion(() => Object.assign(a.gen(), { kategorie: 'dw_' + a.art })));
  }
  // Tägliche Pflicht-Runde (Tagesplan auf der Startseite, ferientraining.js PFLICHT)
  function startePflicht() {
    const starter = () => App.starteFerienQuiz('deutsch', n => genDeutschPflicht(n), {
      titel: 'Deutsch: Aufgaben für heute', wiederholeFalsche: true, pensumFach: 'deutsch', ferienItem: 'deutsch_pflicht'
    });
    App.setLastStarter(starter); starter();
  }

  // ---- Lernseite „So geht’s“ zum Stoff ----
  function zeigeWinterRegeln() {
    const karte = (titel, inhalt) => `<div class="regel-karte dw-regel"><strong>${titel}</strong><div>${inhalt}</div></div>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Deutsch.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">So geht’s: Rechtschreibung &amp; Grammatik</div>
      ${karte('Wörter mit V/v', SCHREIB_GRUPPEN.v.regel + '<br>V/v klingt wie w in: <em>' + V_WIE_W.slice(0, 7).join(', ') + '</em>.')}
      ${karte('Wörter mit Sp/sp und St/st', SCHREIB_GRUPPEN.spst.regel)}
      ${karte('pf oder f', SCHREIB_GRUPPEN.pf.regel)}
      ${karte('Substantive mit -ung', 'verpacken → <strong>die Verpackung</strong>, versetzen → <strong>die Versetzung</strong>. Groß schreiben, Artikel immer <strong>die</strong>.')}
      ${karte('Trennen nach Sprechsilben', 'Klatsche mit: <em>Kas-ten, hus-ten, Os-ten</em>. st und sp in der Wortmitte trennst du, am Wortanfang bleiben sie zusammen: <em>Stim-me</em>.')}
      ${karte('Bindewörter: weil, denn, damit', BINDEWORT_REGEL)}
      ${karte('Komma bei Aufzählungen', KOMMA_REGEL + '<br><em>Im Winter brauchen alle warme Mützen, Jacken und Socken.</em>')}
      ${karte('Die drei Zeitformen', ZEITFORM_REGEL + '<br><em>sie streitet – sie stritt – sie hat gestritten</em>')}
      ${karte('Satzglieder', satzgliedBeispiel())}
      <div class="weiter-row dw-weiter"><span class="btn-primary" onclick="Deutsch.startePflicht()">Jetzt üben ➜</span></div>
    `);
  }

  // 13.09.2026: Alle bisher getrennten Themenbereiche (Rechtschreibung,
  // Wortarten erkennen, Schularbeit-Vorbereitung) zu EINEM gemeinsamen Pool
  // verschmolzen (siehe renderMenu oben - Uli wollte keine Themenbereiche mehr,
  // nur eine Kategorie). anredepronomen/briefstil (Foto "Briefe schreiben",
  // 12.09.2026) bleiben als Schwerpunkt mehrfach gelistet, alle aelteren Themen
  // (Rechtschreibung, Adjektive/Substantive/Verben aus wortarten/verbformen,
  // Perfekt/Praesens/Praeteritum aus verbzeitform, ch-Woerter) sind weiterhin
  // mit dabei, nur seltener.
  const DEUTSCH_UEBEN_BEREICHE = [
    { kategorie: 'rechtschreibung', gen: genRechtschreibFrage },
    { kategorie: 'wortarten', gen: genWortartFreitext },
    { kategorie: 'wortarten', gen: genWortartenSucheFrage },
    { kategorie: 'verbgrundform', gen: genVerbGrundformFreitext },
    { kategorie: 'verbzeitform', gen: genVerbZeitformFreitext },
    { kategorie: 'verbzeitform', gen: genVerbZeitformFreitext },
    { kategorie: 'chwoerter', gen: genWoerterMitChFreitext },
    { kategorie: 'anredepronomen', gen: genAnredepronomenFrage },
    { kategorie: 'anredepronomen', gen: genAnredepronomenFrage },
    { kategorie: 'anredepronomen', gen: genAnredepronomenFrage },
    { kategorie: 'briefstil', gen: genBriefStilFrage },
    { kategorie: 'briefstil', gen: genBriefStilFrage },
    { kategorie: 'briefstil', gen: genBriefStilFrage },
    // Neu 11.10.2026: Die vier Faelle (Test 29.10.) - Schwerpunkt, mehrfach gelistet
    ...FAELLE_BEREICHE, ...FAELLE_BEREICHE,
    // Ebenfalls Test 29.10.: zusammengesetzte Adjektive, Woerter mit doppelten Mitlauten
    ...ADJ_BEREICHE, ...DOPPEL_BEREICHE,
    // 22.12.2026: neuer Stoff (Buch S. 48/49, AH) – jede Art einmal, die Tagesrunde ist Deutsch.startePflicht
    ...DEUTSCH_PFLICHT_ARTEN.map(a => ({ kategorie: 'dw_' + a.art, gen: a.gen }))
  ];

  function genDeutschUebenAufgabe(anzahl) {
    const fragen = [];
    for (let i = 0; i < anzahl; i++) {
      fragen.push(pickN(DEUTSCH_UEBEN_BEREICHE, 1)[0].gen());
    }
    return fragen;
  }

  // aktivitaet-Schluessel fuer Storage.getOffeneSession/setOffeneSession -
  // ermoeglicht Fortsetzen einer unterbrochenen Aufgabenfolge am selben Tag
  // (siehe App.startQuizSession und Mathe.starteTagesaufgabe fuers Vorbild).
  // Ersetzt seit 13.09.2026 die drei fruaheren getrennten Start-Funktionen
  // starteRechtschreibung/starteWortarten/starteSchularbeitUeben (siehe
  // renderMenu oben) - ist jetzt auch die taegliche Pflicht-Kachel auf dem
  // Home-Screen (siehe TAGESPLAN_FACH_META.deutsch in app.js).
  // Freiwillige Auswahl auf der Startseite (02.11.2026): gemischte Deutsch-Aufgaben, 10 Stueck, zaehlt fuer den Punkt.
  function starteDeutschAuswahl() {
    const starter = () => App.starteFerienQuiz('deutsch', n => genDeutschUebenAufgabe(n), {
      titel: 'Deutsch: Gemischte Aufgaben', wiederholeFalsche: true, pensumFach: 'deutsch', ferienItem: 'deutsch_gemischt'
    });
    App.setLastStarter(starter); starter();
  }

  function starteDeutschUeben() {
    const AKTIVITAET = 'deutsch-ueben';
    const starter = () => {
      const ANZAHL = Storage.getTagesPensumAnzahl('deutsch');
      const offen = Storage.getOffeneSession(AKTIVITAET);
      const config = { titel: 'Gemischte Aufgaben üben', aktivitaet: AKTIVITAET, pensumFach: 'deutsch' };
      if (offen && offen.index > 0 && offen.index < ANZAHL) {
        config.anzeigeOffset = offen.index;
        config.startRichtigCount = offen.richtigCount;
        config.startSessionSterne = offen.sessionSterne;
        config.startVerlauf = offen.verlauf || [];
        App.startQuizSession('deutsch', genDeutschUebenAufgabe(ANZAHL - offen.index), config);
      } else {
        App.startQuizSession('deutsch', genDeutschUebenAufgabe(ANZAHL), config);
      }
    };
    App.setLastStarter(starter); starter();
  }

  function starteLesen() {
    const AKTIVITAET = 'deutsch-lesen';
    // 4 Texte a 2 Fragen = 8 Fragen gesamt - beim Fortsetzen wird in TEXTEN
    // (nicht Fragen) nachgezogen, dann auf die noch fehlende Fragenzahl
    // gekuerzt, da genLesen() textweise erzeugt.
    const ANZAHL_TEXTE = 4;
    const ANZAHL = ANZAHL_TEXTE * 2;
    const starter = () => {
      const offen = Storage.getOffeneSession(AKTIVITAET);
      const config = { titel: 'Lesen & Verstehen', aktivitaet: AKTIVITAET, ferienItem: 'deutsch_lesen' };
      if (offen && offen.index > 0 && offen.index < ANZAHL) {
        const fehlend = ANZAHL - offen.index;
        config.anzeigeOffset = offen.index;
        config.startRichtigCount = offen.richtigCount;
        config.startSessionSterne = offen.sessionSterne;
        config.startVerlauf = offen.verlauf || [];
        App.startQuizSession('deutsch', genLesen(Math.ceil(fehlend / 2)).slice(0, fehlend), config);
      } else {
        App.startQuizSession('deutsch', genLesen(ANZAHL_TEXTE), config);
      }
    };
    App.setLastStarter(starter); starter();
  }

  /** Stufen je Fall fuer Papas Auswertung (siehe FernSync.meldeLernsetErledigt). */
  function faelleStufen() {
    const s = Storage.getFaelleSerie();
    const out = {};
    FALL_KEYS.forEach(k => { out[k] = { name: FAELLE[k].name, serie: s[k], stufe: s[k] >= FALL_STUFE_SERIE ? 2 : 1 }; });
    return out;
  }

  return { startePflicht, zeigeWinterRegeln, _genDeutschPflicht: genDeutschPflicht, _pflichtArten: DEUTSCH_PFLICHT_ARTEN,
    _banken: { SCHREIB_GRUPPEN, V_WIE_W, V_WIE_F, VOR_VER, UNG, PF_F, SPST_SALAT, TRENNEN, BINDEWORT, AUFZAEHLUNG, PRAETERITUM, ZEITFORM_SAETZE, SATZGLIED_SAETZE, SATZ_BILDEN },
    renderMenu, starteDeutschUeben, starteDeutschAuswahl, starteLesen, starteFerienDeutsch, zeigeFaelleLernen, faelleStufen, starteDoppelTraining, starteFaelleTraining };
})();
