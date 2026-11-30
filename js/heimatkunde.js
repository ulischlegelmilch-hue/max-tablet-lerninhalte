// Heimat- und Sachkunde. Vorerst: Verkehrszeichen lernen, passend zur
// Fahrradprüfung in der 3./4. Klasse. Grafiken sind die amtlichen StVO-
// Verkehrszeichen (gemeinfrei, von Wikimedia Commons), lokal eingebunden,
// damit die App komplett offline funktioniert.
const Heimatkunde = (function () {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function pickN(arr, n) { return shuffle(arr).slice(0, n); }
  function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function img(datei) {
    return `<img class="sign-img" src="images/verkehrszeichen/${datei}" alt="Verkehrszeichen">`;
  }

  const zeichen = [
    { name: 'Stoppschild', bedeutung: 'Du musst vollständig anhalten, bevor du weiterfährst.', datei: '206_stop.svg' },
    { name: 'Vorfahrt gewähren', bedeutung: 'Du musst andere Fahrzeuge zuerst fahren lassen.', datei: '205_vorfahrt_gewaehren.svg' },
    { name: 'Vorfahrtstraße', bedeutung: 'Du hast hier Vorfahrt vor anderen.', datei: '306_vorfahrtstrasse.svg' },
    { name: 'Verbot der Einfahrt', bedeutung: 'Hier darfst du nicht hineinfahren.', datei: '267_verbot_einfahrt.svg' },
    { name: 'Achtung, Kinder', bedeutung: 'Hier spielen oder queren oft Kinder – besonders vorsichtig fahren.', datei: '136_kinder.svg' },
    { name: 'Achtung, Gefahrstelle', bedeutung: 'Sei besonders vorsichtig, es kann etwas Unerwartetes passieren.', datei: '101_gefahrstelle.svg' },
    { name: 'Fußgängerüberweg', bedeutung: 'Hier dürfen Fußgänger die Straße überqueren (Zebrastreifen).', datei: '350_fussgaengerueberweg.svg' },
    { name: 'Radweg', bedeutung: 'Hier musst du mit dem Fahrrad fahren.', datei: '237_radweg.svg' },
    { name: 'Kreisverkehr', bedeutung: 'Hier beginnt ein Kreisverkehr.', datei: '215_kreisverkehr.svg' },
    { name: 'Tempo 30', bedeutung: 'Du darfst hier höchstens 30 km/h fahren.', datei: '274_tempo30.svg' },
    { name: 'Halteverbot', bedeutung: 'Hier darfst du nicht halten oder parken.', datei: '283_halteverbot.svg' },
    { name: 'Bahnübergang', bedeutung: 'Hier kreuzt eine Bahnstrecke die Straße. Achtung, es könnte ein Zug kommen!', datei: '201_bahnuebergang.svg' },
    { name: 'Verkehrsberuhigter Bereich', bedeutung: 'Eine Spielstraße: Autos dürfen nur Schrittgeschwindigkeit fahren, du darfst sogar auf der Straße spielen.', datei: '325_verkehrsberuhigt_beginn.svg' },
    { name: 'Ende: Verkehrsberuhigter Bereich', bedeutung: 'Die Spielstraße ist hier zu Ende, jetzt gelten wieder die normalen Regeln.', datei: '325_verkehrsberuhigt_ende.svg' },
    { name: 'Einbahnstraße', bedeutung: 'Diese Straße darfst du nur in eine Richtung befahren.', datei: '220_einbahnstrasse.svg' },
    { name: 'Fußgängerzone', bedeutung: 'Hier dürfen nur Fußgänger gehen, mit dem Rad musst du absteigen und schieben.', datei: '242_fussgaengerzone.svg' },
    { name: 'Gemeinsamer Geh- und Radweg', bedeutung: 'Fußgänger und Radfahrer teilen sich hier denselben Weg - nimm Rücksicht.', datei: '240_geh_radweg.svg' },
    { name: 'Sackgasse', bedeutung: 'Diese Straße hat kein anderes Ende - hier kommst du nicht durch.', datei: '357_sackgasse.svg' },
    { name: 'Vorgeschriebene Fahrtrichtung: geradeaus', bedeutung: 'Hier darfst du nur geradeaus weiterfahren, nicht abbiegen.', datei: '209_geradeaus.svg' },
    { name: 'Vorfahrt von rechts', bedeutung: 'Achtung, hier gilt "rechts vor links" - Fahrzeuge von rechts haben Vorfahrt.', datei: '102_kreuzung_rechts.svg' }
  ];

  // Nicht alle Zeichen auf einmal abfragen (mittlerweile 20 Stück) - Standard
  // 10 pro Runde ist überschaubar für ein Kind, "Nochmal üben" mischt danach
  // neu. Von Uli im Eltern-Bereich einstellbar (Tagesplan-Regeln, siehe
  // Storage.getTagesPensumAnzahl).
  function anzahlProQuiz() { return Math.min(Storage.getTagesPensumAnzahl('heimat'), zeichen.length); }

  // 15.11.2026 (Uli: „die Fahrradausbildung kannst du streichen. auch Luther. und die Verkehrszeichen“): diese Themen
  // sind nicht mehr verlinkt, Inhalte und Statistiken bleiben im Code (starteVerkehrszeichen, Gruppen rad/luther).
  // 27.11.2026 (Uli: „Fach ist heimat und sachkunde“): das Fach ist wieder auf der Startseite, darin „Der Wald“ für die LK.
  function renderMenu() {
    App.render(App.subMenuHtml('Heimat & Sachkunde', [
      { icon: 'heimat', titel: 'Der Wald', onclick: "Heimatkunde.starteThemenwahl('wald')" }
    ]));
  }

  // ===========================================================================
  // Radfahrausbildung (24.09.2026): Max hat gerade die Radfahrausbildung
  // (Thueringen, Arbeitsheft "Die Radfahrausbildung" der Deutschen Verkehrswacht,
  // 3./4. Klasse + Sfb-Buchseite 76 "Auf dem Weg"). Karteikarten-Mechanik mit
  // Selbst-Bewertung (bewertung:true, siehe baueBewertetesKartendeck weiter
  // unten), eigene Themengruppe 'rad', ein Thema pro Heft-Doppelseite bzw.
  // Sachgebiet (Uli-Wunsch: nicht alles auf einmal).
  //
  // 27.09.2026, Uli-Wunsch: die LK-Vorbereitung "Kinderrechte & Schule" (die
  // urspruengliche Vorlage fuer diese bewertung:true-Mechanik, siehe Git-
  // Historie) ist abgeschlossen und wurde komplett entfernt (Themen
  // kinderrechte/schule/un/laender + eigener Menuepunkt). Die 1:1-Kopie im
  // Papa-Backend (backend/webapp/index.html, HSK_KARTEN_KINDERRECHTE/SCHULE/
  // UN/LAENDER) wurde im selben Zug mitentfernt.
  //
  // Inhalte sind 1:1 aus den Heftseiten S.5-21 + Sfb S.76 uebernommen. Bei den
  // Multiple-Choice-Aufgaben des Hefts ("Was ist richtig?") sind die Karten
  // aus dem Heft-/Regeltext abgeleitet, NICHT aus den (ggf. falschen) Kreuzen
  // in Max' Heft. Nicht uebernommen: reine Offene-Fragen/Diskussionen, das
  // Ei-/Melonen-Experiment, Foto-Zuordnungsaufgaben ohne Text-Kern und die
  // "Kann das passieren?"-Tabelle mit unklarer Loesung (nur eindeutige Zeilen).
  // ===========================================================================
  // Fuer Fortschritts-Uebersicht/Papa-Verlauf: Schild-Bilder aus dem Kartentext
  // durch ein Platzhalterwort ersetzen (dort wird nur Text angezeigt).
  // Zeichnungen (Geometrie-Karten, 11.11.2026) werden für Verlauf und Eltern-App ganz weggelassen – die Vorderseiten sind über ihren Wortlaut eindeutig.
  function textOhneBild(html) { return html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<img[^>]*>(<br>)?/g, '(Schild) ').replace(/\s+/g, ' ').trim(); }

  function radImg(datei) {
    return `<img class="sign-img" style="width:84px;height:84px;" src="images/verkehrszeichen/${datei}" alt="Verkehrszeichen"><br>`;
  }

  // Heft S.6/7
  const LERNKARTEN_RAD_FAHRRAD = [
    { front: 'Welche Teile muss jedes Fahrrad haben, das im Straßenverkehr fährt?', back: 'Die <strong>Bremsen</strong> für Vorder- und Hinterrad, die <strong>Beleuchtung</strong>, die <strong>Reflektoren</strong> und eine <strong>Klingel</strong>.' },
    { front: 'Welche Teile sind nützlich, aber nicht vorgeschrieben?', back: 'Schutzbleche, Kettenschutz, Flickzeug, Gepäckträger, Luftpumpe und Fahrradständer sind <strong>sehr nützlich, aber nicht vorgeschrieben</strong>.' },
    { front: 'Wann haben Sattel und Lenker die richtige Höhe?', back: 'Wenn du mit beiden <strong>Fußspitzen</strong> noch den Boden erreichst.' },
    { front: 'Wie weit dürfen Sattel und Lenker herausgezogen werden?', back: 'Nur so weit, dass die <strong>Sicherheitsmarkierung</strong> noch nicht zu sehen ist.' },
    { front: 'Was gilt für das Gepäck auf dem Gepäckträger?', back: 'Dein Fahrrad ist <strong>kein Packesel</strong> - nimm nie zu schwere Sachen auf dem Gepäckträger mit.' },
    { front: 'Wie viele Bremsen braucht dein Rad mindestens?', back: 'Mindestens <strong>zwei unabhängige Bremsen</strong>: eine für vorne, eine für hinten.' },
    { front: 'Was ist noch besser als zwei Bremsen? (2 + 1 = 3)', back: '<strong>Drei Bremsen</strong>: zwei Handbremsen (je eine für Vorder- und Hinterrad) sowie eine <strong>Rücktrittbremse</strong>.' },
    { front: 'Wie müssen die Handbremshebel eingestellt sein?', back: 'Auch bei starkem Bremsen dürfen die Bremshebel den <strong>Lenkergriff nicht berühren</strong>.' },
    { front: 'Mit welchen Bremsklötzen darfst du nie fahren?', back: 'Fahre nie mit <strong>abgenutzten Bremsklötzen</strong>!' },
    { front: 'Ein Pkw setzt vor dir rückwärts aus einer Einfahrt aus. Du musst bremsen! Was ist am sichersten?', back: 'Ich benutze <strong>alle Bremsen gleichzeitig</strong>.' }
  ];

  // Heft S.8
  const LERNKARTEN_RAD_SICHT = [
    { front: 'Welche Teile müssen bei Dunkelheit immer an deinem Fahrrad sein und funktionieren?', back: '<strong>Licht:</strong> <strong>Vorderlicht</strong> (Scheinwerfer), <strong>rotes Rücklicht</strong>, <strong>Dynamo</strong> (auch Akku oder Batterie erlaubt).<br><strong>Reflektoren:</strong> <strong>Speichenrückstrahler</strong> (je 2 Stück pro Vorder- und Hinterrad) oder Leuchtstreifen oder Speichensticks, <strong>Pedalrückstrahler</strong>, <strong>weißer Reflektor</strong> vorne, <strong>großer roter Reflektor</strong> der Kategorie „Z“ hinten.' },
    { front: 'Wie viele Speichenrückstrahler gehören an ein Rad?', back: '<strong>Je 2 Stück</strong> pro Vorder- und Hinterrad (oder Leuchtstreifen oder Speichensticks).' },
    { front: 'Der Dynamo liefert den Strom fürs Licht. Was ist außerdem erlaubt?', back: 'Auch ein <strong>Akku</strong> oder eine <strong>Batterie</strong> ist erlaubt.' },
    { front: 'Rücklicht und roter Reflektor hinten: Können sie zusammen in einem Teil sein?', back: 'Ja, Rücklicht und Reflektor können <strong>integriert</strong> sein.' },
    { front: 'Dein Vorderlicht funktioniert nicht. „Egal, einmal kann ich schon ohne Licht fahren!“ Was sagst du dazu?', back: 'Falsch! <strong>Alle Lampen am Rad müssen funktionieren</strong> - nur so sehen dich Autofahrer im Dunkeln schon von Weitem.' },
    { front: 'Auf welche Entfernung sieht man einen dunkel gekleideten Fußgänger/Radfahrer im Dunkeln?', back: 'Erst auf <strong>25 bis 30 Meter</strong> - oft zu spät, um einen Unfall zu vermeiden. (Bremsweg bei 50 km/h = 40 Meter!)' },
    { front: 'Auf welche Entfernung erkennt man eine Person mit heller Kleidung?', back: 'Auf <strong>40 bis 50 Meter</strong>.' },
    { front: 'Auf welche Entfernung werden Kleidung mit Reflexmaterial und ein gut reflektierendes Fahrrad gesehen?', back: 'Schon auf <strong>130 bis 160 Meter</strong>.' },
    { front: 'Wie heißt der Merksatz zur Sichtbarkeit?', back: '<strong>Mehr Sichtbarkeit = mehr Sicherheit</strong>. Helle Kleidung mit Reflektoren ist schon von Weitem zu sehen.' }
  ];

  // Heft S.9 + S.10/11
  const LERNKARTEN_RAD_HELM = [
    { front: 'Um wie viel Prozent senkt ein Fahrradhelm das Risiko von Kopfverletzungen?', back: 'Um <strong>80 Prozent</strong> - ein Helm kann dein Leben retten. Deshalb immer einen Helm tragen!' },
    { front: 'Wie sitzt der Helm richtig? Nenne 4 Punkte.', back: '1. <strong>Waagerechter</strong> Sitz<br>2. Die beiden Riemen bilden ein <strong>Dreieck</strong><br>3. Kinnriemen <strong>stramm</strong> ziehen<br>4. <strong>Kopfring</strong> richtig einstellen' },
    { front: 'Wie soll der Helm auf deinem Kopf sitzen?', back: '<strong>Waagerecht</strong> - er muss fest sitzen, darf aber nicht drücken.' },
    { front: 'Welche Form bilden die beiden Riemen des Helms?', back: 'Ein <strong>Dreieck</strong>.' },
    { front: 'Wie sollst du den Kinnriemen ziehen?', back: '<strong>Stramm</strong> ziehen.' },
    { front: 'Woran erkennst du einen geprüften Helm?', back: 'An einem <strong>Prüfsiegel</strong> im Helm.' },
    { front: 'Was musst du beim Spielen mit dem Helm tun?', back: 'Der Helm schützt beim Radfahren. Beim Spielen musst du ihn immer <strong>abnehmen</strong>!' },
    { front: 'Was sollst du mit einem Helm nach einem Aufprall tun?', back: 'Ein Helm sollte nach einem Aufprall <strong>nicht mehr getragen</strong> werden.' },
    { front: 'Woran schließt du dein Fahrrad an?', back: 'Immer mit dem <strong>Rahmen</strong> an einen <strong>festen Gegenstand</strong>, z.B. Fahrradständer, Laternenmast oder festes Gitter.' },
    { front: 'Warum schließt du nie nur das Vorderrad an?', back: 'Das Vorderrad lässt sich oft mit <strong>zwei Handgriffen</strong> vom Fahrrad lösen - dann bleibt nur das Rad am Schloss.' },
    { front: 'Was raten Experten beim Schloss?', back: '<strong>Nicht am Schloss sparen!</strong> Geeignet ist ein stabiles Bügel- oder Panzerkabelschloss. Ganz billige Schlösser werden von Dieben schnell erkannt und leicht geknackt.' },
    { front: 'Wo lässt du dein Fahrrad nachts stehen?', back: 'Nie auf der Straße! Am besten mit einem Schloss gesichert in einem <strong>geschlossenen Raum</strong> (Keller, Garage).' },
    { front: 'Wo trägst du alle Angaben zu deinem Fahrrad ein?', back: 'In einen <strong>Fahrradpass</strong>.' }
  ];

  // Heft S.5
  const LERNKARTEN_RAD_GLEICHGEWICHT = [
    { front: 'Was musst du können, um sicher Fahrrad zu fahren?', back: 'Du musst selbst im <strong>Gleichgewicht</strong> sein, andere <strong>wahrnehmen</strong> und deine <strong>Absichten mitteilen</strong> können.' },
    { front: 'Welche Dinge musst du beim Radfahren gleichzeitig machen?', back: 'Aufsteigen, anfahren, treten, Handzeichen geben, bremsen oder in einer Gruppe fahren - und dich dabei auf den <strong>Straßenverkehr konzentrieren</strong>.' },
    { front: 'Womit ist das Gleichgewicht eng verbunden?', back: 'Das Gleichgewicht ist dein allumfassender Sinn und eng mit <strong>Augen und Ohren</strong> verbunden.' },
    { front: 'Nenne Beispiele, bei denen du dein Gleichgewicht beim Radfahren brauchst.', back: 'Schnell fahren, nach links und rechts schauen (Blick über die Schulter), geradeaus und Kurven fahren, <strong>Handzeichen geben</strong> („Fahren mit einer Hand“), auf unebenen oder nassen Wegen fahren, den Verkehr beobachten oder Geräusche hören.' },
    { front: 'Wie kannst du dein Gleichgewicht trainieren?', back: 'Beim <strong>Bewegen und beim Sport</strong>.' }
  ];

  // Heft S.12/13 - Regeln (Schilder siehe LERNKARTEN_RAD_SCHILDER)
  const LERNKARTEN_RAD_WEGE = [
    { front: 'Bis zu welchem Geburtstag MUSST du als Kind auf dem Gehweg fahren?', back: 'Bis zum <strong>8. Geburtstag</strong> musst du auf dem Gehweg fahren.' },
    { front: 'Bis zu welchem Geburtstag DARFST du als Kind auf dem Gehweg fahren?', back: 'Bis zum <strong>10. Geburtstag</strong> darfst du auf dem Gehweg fahren.' },
    { front: 'Was gilt für die Radfahrer auf dem Gehweg?', back: 'Die Radfahrer müssen <strong>Rücksicht auf Fußgänger</strong> nehmen.' },
    { front: 'Was gilt nach dem 10. Geburtstag? Wo musst du fahren?', back: 'Es gelten die <strong>normalen Regeln für Radfahrer</strong>: Ist ein Radweg da, musst du den Radweg auf der <strong>rechten Seite</strong> benutzen. Ist keiner da, musst du auf der <strong>Fahrbahn an der rechten Seite</strong> fahren.' },
    { front: 'Welche drei Arten von Wegen gibt es für Radfahrer?', back: '1. Wege, auf denen du fahren <strong>musst</strong><br>2. Wege, auf denen du fahren <strong>darfst</strong><br>3. Wege, auf denen du <strong>nicht</strong> fahren darfst' },
    { front: 'Azra schiebt ihr Rad über den Zebrastreifen. Ist das richtig?', back: 'Ja - sie muss <strong>absteigen</strong> und ihr Rad <strong>schieben</strong>.' }
  ];

  // Heft S.12/13 - Schilder (Bilder aus images/verkehrszeichen)
  const LERNKARTEN_RAD_SCHILDER = [
    { front: radImg('237_radweg.svg') + 'Was bedeutet dieses Schild für dich als Radfahrer?', back: 'Hier <strong>muss</strong> ich fahren: Ich muss den <strong>Radweg benutzen</strong> und darf nicht auf der Fahrbahn fahren.' },
    { front: radImg('241_getrennter_rad_gehweg.svg') + 'Was bedeutet dieses Schild?', back: '<strong>Getrennter Rad- und Gehweg</strong>: Radfahrer und Fußgänger benutzen nebeneinander ihre <strong>eigenen Spuren</strong>.' },
    { front: radImg('240_geh_radweg.svg') + 'Was bedeutet dieses Schild?', back: '<strong>Gemeinsamer Geh- und Radweg</strong>: Sie haben den gleichen Weg. Hier müssen Radfahrer <strong>besondere Rücksicht</strong> nehmen.' },
    { front: 'Was trennt Radfahrer auf der Fahrbahn von den Autos?', back: '<strong>Radfahrstreifen</strong> oder <strong>Schutzstreifen</strong> auf der Fahrbahn trennen die Radfahrer von den Autos.' },
    { front: radImg('244_fahrradstrasse.svg') + 'Was bedeutet dieses Schild?', back: '<strong>Fahrradstraße</strong> - eine Straße nur für Radfahrer. Hier dürfen sie immer nebeneinander fahren.' },
    { front: radImg('239_gehweg.svg') + 'Was bedeutet dieses Schild? Darfst du hier Rad fahren?', back: 'Der Gehweg ist <strong>ausschließlich für Fußgänger</strong> da. Ausnahme: <strong>Kinder bis zum 10. Lebensjahr</strong> dürfen hier Rad fahren.' },
    { front: 'Ein Gehweg hat das Zusatzschild „Radfahrer frei“. Darfst du hier fahren?', back: 'Ja, diesen Weg <strong>darf</strong> ich benutzen. Ich kann aber auch auf der Fahrbahn fahren. Oft sind solche Wege in einem schlechten Zustand.' },
    { front: 'Was erlaubt ein Zusatzschild „Radfahrer frei“ Radfahrern oft noch?', back: 'Radfahrern <strong>gegen die Fahrtrichtung der Einbahnstraße</strong>, <strong>in Fußgängerzonen</strong> und <strong>in eine Einfahrt</strong> (Einfahrtverbot) zu fahren.' },
    { front: radImg('242_fussgaengerzone.svg') + 'Darfst du in einer Fußgängerzone Rad fahren?', back: 'Auch in der Fußgängerzone ist Rad fahren <strong>verboten</strong> - außer ein Zusatzschild erlaubt es.' },
    { front: radImg('325_verkehrsberuhigt_beginn.svg') + 'Wer darf den verkehrsberuhigten Bereich benutzen?', back: '<strong>Alle Verkehrsteilnehmer</strong> dürfen ihn benutzen. Alle dürfen nur <strong>Schrittgeschwindigkeit</strong> fahren.' },
    { front: radImg('330_autobahn.svg') + radImg('331_kraftfahrstrasse.svg') + 'Dürfen Radfahrer hier fahren?', back: 'Nein - auf <strong>Autobahnen</strong> und <strong>Kraftfahrzeugstraßen</strong> dürfen Radfahrer nicht fahren.' },
    { front: radImg('250_verbot_alle_fahrzeuge.svg') + 'Was bedeutet dieses Schild?', back: '<strong>Verbot für alle Fahrzeuge</strong> - gilt auch für Radfahrer.' },
    { front: radImg('254_verbot_radfahrer.svg') + 'Was bedeutet dieses Schild?', back: '<strong>Verboten für Radfahrer</strong> - gilt ausschließlich für Radfahrer.' },
    { front: radImg('267_verbot_einfahrt.svg') + 'Was bedeutet dieses Schild?', back: '<strong>Einfahrtverbot für alle</strong> - gilt auch für Radfahrer.' }
  ];

  // Heft S.14-16
  const LERNKARTEN_RAD_RUECKSICHT = [
    { front: 'Du fährst Rad und kommst an einen Zebrastreifen. Fußgänger wollen die Straße überqueren. Was tust du?', back: 'Ich muss <strong>anhalten</strong> und die Fußgänger <strong>vorbeilassen</strong>.' },
    { front: 'An der Haltestelle warten Fußgänger auf die Bahn oder steigen aus. Was tust du als Radfahrer?', back: 'Ich <strong>halte an und warte</strong>, bis die Türen geschlossen sind. Als Radfahrer muss ich hier <strong>besonders Rücksicht</strong> nehmen.' },
    { front: 'Du fährst im verkehrsberuhigten Bereich. Was ist richtig?', back: 'Ich darf hier Rad fahren, muss aber <strong>auf Autos achten</strong> und <strong>Rücksicht</strong> auf die anderen Verkehrsteilnehmer nehmen.' },
    { front: 'Du fährst auf dem Gehweg an Geschäften, Restaurants und Eisdielen vorbei. Worauf achtest du?', back: 'Ich fahre <strong>nicht zu dicht an Hauseingängen</strong> vorbei. Besonders dort muss ich mit Leuten rechnen, die <strong>auf den Gehweg treten</strong>.' },
    { front: 'In Parks ist viel los. Ein Ball rollt über den Weg. Womit musst du rechnen?', back: 'Dass <strong>jemand hinterherläuft</strong>.' },
    { front: 'Was machen kleine Kinder in Parks oft?', back: 'Sie laufen <strong>plötzlich los</strong> und achten nicht auf Radfahrer.' },
    { front: 'Achten Spaziergänger immer auf Radfahrer?', back: 'Nein - Spaziergänger achten <strong>nicht immer</strong> auf Radfahrer.' },
    { front: 'Was ist bei Inline-Skatern zu beachten?', back: 'Sie sind sehr schnell, brauchen viel Platz, und ich kann sie <strong>nicht hören</strong>, wenn sie von hinten kommen.' },
    { front: 'Was ist bei Menschen mit Rollatoren zu beachten?', back: 'Sie <strong>bleiben öfter stehen</strong> und machen Pausen.' },
    { front: 'Was ist bei Fußgängern in einer Gruppe oft so?', back: 'Häufig stehen sie <strong>zusammen und versperren den Weg</strong>.' }
  ];

  // Heft S.17
  const LERNKARTEN_RAD_ANFAHREN = [
    { front: 'Warum ist das Losfahren in den fließenden Verkehr gefährlich?', back: 'Durch <strong>falsches Anfahren</strong> passieren jedes Jahr viele Unfälle.' },
    { front: 'Anfahren: Nenne die 4 Schritte in der richtigen Reihenfolge.', back: '1. Nach links und rechts sehen, Rücksicht nehmen und warten<br>2. Neben das Fahrrad stellen, Pedal oben<br>3. Prüfen, ob die Fahrbahn frei ist, Handzeichen geben<br>4. Beide Hände an den Lenker, zügig anfahren, in der Spur bleiben' },
    { front: 'Du willst von einem Grundstück oder Gehweg nach links fahren. Was musst du tun?', back: 'Du musst erst dein Fahrrad über den Gehweg und die Fahrbahn auf die <strong>andere Straßenseite schieben</strong>. Dort kannst du wie beschrieben losfahren.' }
  ];

  // ---------------------------------------------------------------------------
  // Sport: Erwaermung (24.10.2026, Uli-Wunsch): Max soll die Erwaermung fuer den Sportunterricht koennen und sagen koennen, welche
  // Muskelgruppen die Uebungen ansprechen. Fuenf Uebungen (Uli): Kniebeugen, Rumpfkreisen, Hampelmann, Armkreisen, Hueftheben (Krabbenstellung).
  // Wiederholungszahlen sind Vorschlaege (Uli hat sie nicht vorgegeben). Muskeln in Kindersprache mit Fachwort in Klammern. Mehrteiliges steht
  // auf EINER Karte (keine Teil-n-Splits, siehe Radfahr-Lernkarten).
  // Max soll die Erwaermung ANLEITEN koennen (Uli 24.10.2026): die Uebung erklaeren UND die angesprochenen Muskelpartien erklaeren.
  // Darum je Uebung drei Sichten (Ausfuehrung, Muskeln, Anleit-Text zum Vorsprechen) + Umkehrfragen + Reihenfolge.
  // Die Erwaermung dauert 3 Minuten: 5 Uebungen je 30 Sekunden + kurze Wechsel (Uli 24.10.2026). Fuer ein 9-jaehriges Kind kurz und einfach:
  // 3-4 kurze Schritte, je Uebung nur 2 Muskelpartien in Kindersprache (Fachwort in Klammern).
  // Eine Karte je Uebung: Ausfuehrung + Wiederholungen + einfache Muskeln (Uli 24.10.2026, ohne Fachwoerter).
  const LERNKARTEN_SPORT_UEBUNGEN = [
    { front: 'Kniebeugen, 10-mal: Erkläre die Übung und die Muskeln.', back: '<strong>10-mal</strong>.<br>1. Stell dich <strong>schulterbreit</strong> hin, Arme nach vorn.<br>2. Geh mit dem <strong>Po nach hinten unten</strong>, wie auf einen Stuhl.<br>3. Der Rücken bleibt <strong>gerade</strong>.<br>4. Steh wieder auf.<br><br><strong>Muskeln:</strong> die <strong>Oberschenkelmuskeln</strong> und die <strong>Po-Muskeln</strong>.' },
    { front: 'Rumpfkreisen, je 10-mal: Erkläre die Übung und die Muskeln.', back: '<strong>Je 10-mal</strong> rechts und links herum.<br>1. Stell dich <strong>schulterbreit</strong> hin, <strong>Hände an die Hüfte</strong>.<br>2. Kreise mit der Hüfte <strong>große Kreise</strong>.<br>3. Erst <strong>rechts herum</strong>, dann <strong>links herum</strong>.<br><br><strong>Muskeln:</strong> die <strong>Bauchmuskeln</strong> und die <strong>Rückenmuskeln</strong>.' },
    { front: 'Hampelmann, 20-mal: Erkläre die Übung und die Muskeln.', back: '<strong>20-mal</strong>.<br>1. Spring und mach <strong>Beine und Arme gleichzeitig auseinander</strong>.<br>2. Die Arme gehen über den Kopf.<br>3. Spring wieder zurück.<br><br><strong>Muskeln:</strong> die <strong>Beinmuskeln</strong> und die <strong>Schultermuskeln</strong>. Das Herz schlägt schneller.' },
    { front: 'Armkreisen, je 10-mal: Erkläre die Übung und die Muskeln.', back: '<strong>Je 10-mal</strong> vorwärts und rückwärts.<br>1. Stell dich hin und streck die <strong>Arme zur Seite</strong>.<br>2. Kreise mit den Armen, erst <strong>vorwärts</strong>, dann <strong>rückwärts</strong>.<br>3. Zieh die Schultern nicht hoch.<br><br><strong>Muskeln:</strong> die <strong>Schultermuskeln</strong> und die <strong>Nackenmuskeln</strong>.' },
    { front: 'Hüftheben (Krabbenstellung), 12-mal: Erkläre die Übung und die Muskeln.', back: '<strong>12-mal</strong>.<br>1. Setz dich hin, <strong>Füße auf den Boden</strong>, <strong>Hände hinter dir</strong> aufgestützt.<br>2. <strong>Heb den Po an</strong>, bis der Bauch zur Decke zeigt, und setz ihn wieder ab.<br>3. Du gehst dabei nicht.<br><br><strong>Muskeln:</strong> die <strong>Po-Muskeln</strong> und die <strong>Armmuskeln</strong> (hinten am Oberarm).' }
  ];
  const LERNKARTEN_SPORT_ABLAUF = [
    { front: 'Erwärmung (3 Minuten): Welche Übung ist die 1.?', back: '<strong>Kniebeugen</strong>, 10-mal.' },
    { front: 'Erwärmung (3 Minuten): Welche Übung ist die 2.?', back: '<strong>Rumpfkreisen</strong>, je 10-mal rechts und links.' },
    { front: 'Erwärmung (3 Minuten): Welche Übung ist die 3.?', back: '<strong>Hampelmann</strong>, 20-mal.' },
    { front: 'Erwärmung (3 Minuten): Welche Übung ist die 4.?', back: '<strong>Armkreisen</strong>, je 10-mal vorwärts und rückwärts.' },
    { front: 'Erwärmung (3 Minuten): Welche Übung ist die 5.?', back: '<strong>Hüftheben</strong> (Krabbenstellung), 12-mal.' }
  ];

  // Heft S.18
  const LERNKARTEN_RAD_RECHTS = [
    { front: 'Wo müssen alle auf Straßen und Radwegen fahren?', back: 'Alle müssen <strong>rechts</strong> fahren.' },
    { front: 'In welchen 3 Situationen musst oder darfst du die rechte Seite verlassen?', back: '1. Wenn du an einem <strong>Hindernis vorbeifahren</strong> musst<br>2. Wenn ihr <strong>zu zweit nebeneinander</strong> in einem verkehrsberuhigten Bereich oder auf einer Fahrradstraße fahren wollt<br>3. Wenn du dich zum <strong>Linksabbiegen links einordnen</strong> willst' },
    { front: 'Wie fahrt ihr zu zweit am sichersten?', back: '<strong>Hintereinander</strong>. Ausnahmen sind Spielstraßen und Fahrradstraßen.' },
    { front: 'Wie groß soll der Abstand zur Bordsteinkante sein?', back: '<strong>50 bis 100 cm</strong>, je nach Situation.' },
    { front: 'Wie viel Sicherheitsabstand hältst du zu jemandem vor dir?', back: 'So viel, dass du <strong>gut anhalten</strong> kannst, ohne aufzufahren. <strong>Drei Radlängen</strong> sind sicher.' },
    { front: 'Warum brauchst du Sicherheitsabstand?', back: 'Auffahren passiert schneller, als du denkst - etwa wenn der Vordermann eine <strong>Vollbremsung</strong> macht.' }
  ];

  // Heft S.19 (Reihenfolge der 5 Schritte gilt laut Uli 24.09.2026 nach dem HEFT, nicht nach
  // dem Buch S.76 - die Buch-Reihenfolge wurde bewusst entfernt)
  const LERNKARTEN_RAD_HINDERNIS = [
    { front: 'Ein parkendes Fahrzeug oder eine Baustelle versperrt den Weg. Was musst du beim Vorbeifahren tun?', back: 'Du musst beim Vorbeifahren deine <strong>Fahrspur verlassen</strong>.' },
    { front: 'Vorbeifahren am Hindernis: Nenne alle 5 Schritte in der richtigen Reihenfolge.', back: '1. <strong>Umschauen</strong><br>2. <strong>Handzeichen links</strong> geben<br>3. <strong>Links einordnen</strong>; bei Gegenverkehr Vorrang gewähren<br>4. <strong>Sicherheitsabstand</strong> halten<br>5. <strong>Handzeichen rechts</strong> geben und wieder rechts einordnen' },
    { front: 'Du musst beim Vorbeifahren auf die Gegenfahrbahn ausweichen und es kommt Gegenverkehr. Was tust du?', back: 'Du musst <strong>warten</strong> und den Gegenverkehr vorbeifahren lassen. Erst wenn niemand mehr kommt, darfst du fahren. Schau dich vor dem Losfahren <strong>unbedingt um</strong>, ob hinter dir jemand kommt.' },
    { front: 'Über welche Schulter machst du vor dem Ausweichen den Schulterblick?', back: 'Über die <strong>linke</strong> Schulter.' }
  ];

  // Heft S.20/21 + Sfb S.76 (Nr. 6/8)
  const LERNKARTEN_RAD_VORFAHRT = [
    { front: 'Wo gilt die Vorfahrtsregel „rechts vor links“?', back: 'An Kreuzungen oder <strong>Einmündungen</strong>, wo es <strong>keine Ampeln und keine Verkehrszeichen</strong> gibt.' },
    { front: 'Was bedeutet „rechts vor links“?', back: 'Wer von <strong>rechts</strong> kommt, hat Vorfahrt.' },
    { front: 'Was ist eine Einmündung?', back: 'Eine Stelle, an der eine Straße in eine andere Straße <strong>mündet</strong> (hineinführt).' },
    { front: 'Mehrere Fahrzeuge kommen gleichzeitig an eine Kreuzung. Wer darf zuerst fahren?', back: 'Der, der <strong>kein anderes Fahrzeug sieht</strong>, wenn er nach <strong>rechts</strong> schaut.' },
    { front: 'Du kommst an einer Kreuzung ohne Ampel und ohne Verkehrszeichen an. Ein Auto kommt von rechts. Wer hat Vorfahrt?', back: 'Das Auto von <strong>rechts</strong> hat Vorfahrt - du musst warten.' },
    { front: radImg('102_kreuzung_rechts.svg') + 'Was bedeutet dieses Schild?', back: 'Die Kreuzung ohne Ampel und Vorfahrtszeichen ist sehr gefährlich - auch hier gilt <strong>„rechts vor links“</strong>.' },
    { front: 'Wann gilt „rechts vor links“ NICHT? Nenne die Ausnahmen.', back: 'Bei <strong>Wald- oder Feldwegen</strong> sowie <strong>Einfahrten</strong>.' },
    { front: 'Niemals Vorfahrt hat, wer ...', back: '1. Wer aus einer Seitenstraße kommt, die über einen <strong>abgesenkten Bordstein</strong> führt, oder wer einen <strong>verkehrsberuhigten Bereich</strong> verlässt.<br>2. Wer aus <strong>Hofeinfahrten, Grundstücken, Parkplätzen oder Tankstellen</strong> auf die Fahrbahn fährt.<br>3. Wer aus einem <strong>Feldweg</strong> oder <strong>Park</strong> kommt.' },
    { front: 'Du hast Vorfahrt. Worauf musst du als Radfahrer trotzdem besonders achten?', back: 'Darauf, <strong>gesehen zu werden</strong>. Autofahrer übersehen dich manchmal: Halte dich immer <strong>bremsbereit</strong> und suche <strong>Blickkontakt</strong>, auch wenn du Vorfahrt hast!' },
    { front: 'Eine Straßenbahn hält an einer Haltestelle an. Was musst du als Radfahrer tun?', back: 'Du musst als Radfahrer auch <strong>stehen bleiben</strong>.' }
  ];

  // Direktes Linksabbiegen (29.10.2026, Uli-Wunsch, Buchseite 31 "Vorfahrtsregeln und Abbiegen"): EIN Schritt pro Karte,
  // immer in Buch-Reihenfolge (geordnet:true). Die Regeln der Seite stehen im zweiten Thema (gemischt).
  const LERNKARTEN_RAD_LINKSABBIEGEN = [
    { front: 'Direktes Linksabbiegen, Schritt 1 von 8: Was tust du?', back: '<strong>Umschauen</strong> - bevor du Handzeichen gibst und dich zur Fahrbahnmitte einordnest.' },
    { front: 'Direktes Linksabbiegen, Schritt 2 von 8: Was tust du?', back: '<strong>Handzeichen</strong> geben.' },
    { front: 'Direktes Linksabbiegen, Schritt 3 von 8: Was tust du?', back: '<strong>Zur Mitte einordnen</strong> (zur Fahrbahnmitte).' },
    { front: 'Direktes Linksabbiegen, Schritt 4 von 8: Was tust du?', back: '<strong>Vorfahrtsregeln</strong> beachten.' },
    { front: 'Direktes Linksabbiegen, Schritt 5 von 8: Was tust du?', back: '<strong>Gegenverkehr</strong> durchfahren lassen - er hat immer Vorrang.' },
    { front: 'Direktes Linksabbiegen, Schritt 6 von 8: Was tust du?', back: '<strong>Nochmals umschauen</strong>.' },
    { front: 'Direktes Linksabbiegen, Schritt 7 von 8: Was tust du?', back: 'Mit <strong>beiden Händen am Lenker</strong> losfahren und in einem <strong>großen Bogen</strong> abbiegen.' },
    { front: 'Direktes Linksabbiegen, Schritt 8 von 8: Was tust du?', back: 'Auf <strong>Fußgänger</strong> achten - sie haben auch Vorrang.' }
  ];

  const LERNKARTEN_RAD_LINKSABBIEGEN_REGELN = [
    { front: 'Wo kannst du direkt links abbiegen?', back: 'In <strong>ruhigen Straßen in Wohngebieten</strong> oder in <strong>Tempo-30-Zonen</strong>. Gut möglich ist es nur an <strong>Kreuzungen mit wenig Verkehr</strong>.' },
    { front: 'Eine Kreuzung hat viel Verkehr. Wie biegst du links ab?', back: 'Du biegst lieber <strong>indirekt</strong> ab (Buch S. 30).' },
    { front: 'Warum kann direktes Linksabbiegen kompliziert und gefährlich sein?', back: 'Du musst mit insgesamt <strong>acht Punkten</strong> viele Dinge <strong>gleichzeitig</strong> beachten.' },
    { front: 'Wer hat beim Linksabbiegen Vorrang?', back: '<strong>Entgegenkommende Verkehrsteilnehmer</strong> haben immer Vorrang, und <strong>Fußgänger</strong> haben auch Vorrang.' },
    { front: 'Was ist beim Linksabbiegen das Wichtigste?', back: '<strong>Umsehen</strong>, <strong>Handzeichen geben</strong> und <strong>Vorfahrt beachten</strong>.' },
    { front: 'Warum musst du dich vor dem Einordnen zur Fahrbahnmitte besonders sorgfältig umschauen?', back: 'Es gibt immer mehr <strong>E-Autos</strong>. Sie sind <strong>fast geräuschlos</strong>, du kannst sie <strong>nicht hören</strong>, wenn sie hinter dir sind.' }
  ];

  // ===========================================================================
  // Martin Luther (08.11.2026, Uli: "Max schreibt nächste Woche eine Arbeit über Martin Luther"). Quelle: Arbeitsheft
  // Klett, Kapitel 3 "Martin Luther und die Reformation", S. 46 (Lesetext + Lückentext "Luthers wichtigste Ideen") und
  // S. 47 (Bildergeschichte, 8 Sätze). Inhalte 1:1 aus dem Heft, eigene Gruppe 'luther', ein Thema je Sachgebiet.
  // Ergänzungen, die NICHT im Heft stehen: die Karte "Was bedeutet Reformation?" (Kapitel-Überschrift) und seit 11.11.2026
  // drei Karten auf Ulis Wunsch (Katharina von Bora, Ablasshandel, Warum Bibelübersetzung) – am Ende ihrer Stapel angehängt.
  // ===========================================================================
  const LERNKARTEN_LUTHER_MITTELALTER = [
    { front: 'Wann lebte Martin Luther?', back: 'Vor ungefähr <strong>500 Jahren</strong>, im <strong>Mittelalter</strong>.' },
    { front: 'Wie ging es den Menschen im Mittelalter in Deutschland?', back: '<strong>Nicht gut.</strong> Sie mussten <strong>hart arbeiten</strong>, <strong>hungerten</strong>, waren <strong>arm</strong> und <strong>starben oft jung</strong>.' },
    { front: 'Was gab es im Mittelalter noch nicht? Nenne 4 Dinge.', back: 'Keinen <strong>Strom</strong>, keine <strong>Autos</strong>, keine <strong>Telefone</strong> und keine <strong>Heizung</strong>.' },
    { front: 'Was war den Menschen im Mittelalter sehr wichtig?', back: 'Der <strong>Glaube an Gott</strong> und die <strong>Kirche</strong>.' },
    { front: 'Wie beschrieb die Kirche damals Gott?', back: 'Gott sei wie ein <strong>strenger Richter</strong>.' },
    { front: 'Was passiert nach dem Tod? Was wurde damals in der Kirche erzählt?', back: 'Die <strong>guten</strong> Menschen holt Gott zu sich in den <strong>Himmel</strong>.<br>Wer viel <strong>Böses</strong> getan hat, muss in der <strong>Hölle</strong> leiden.' }
  ];

  const LERNKARTEN_LUTHER_LEBEN = [
    { front: 'Wann wurde Martin Luther geboren?', back: 'Am <strong>10. November 1483</strong>.' },
    { front: 'Wo wurde Martin Luther geboren?', back: 'In <strong>Eisleben</strong>.' },
    { front: 'Was geschah im Jahr 1483?', back: '<strong>Martin Luther</strong> wurde in <strong>Eisleben</strong> geboren (am 10. November).' },
    { front: 'Martin Luther glaubte fest an Gott. Wie sagt man dazu?', back: 'Er war <strong>sehr gläubig</strong>.' },
    { front: 'Welchen Beruf hatte Martin Luther? Wo?', back: 'Er wurde <strong>Pfarrer</strong> in <strong>Wittenberg</strong>.' },
    { front: 'Wo versteckte sich Martin Luther?', back: 'Auf der <strong>Wartburg</strong> bei <strong>Eisenach</strong>.' },
    { front: 'Was tat Martin Luther auf der Wartburg?', back: 'Er übersetzte einen Teil der <strong>Bibel</strong> ins <strong>Deutsche</strong>.' },
    // 11.11.2026, Uli-Wunsch – stehen NICHT im Heft (eigene Formulierung):
    { front: 'Warum übersetzte Martin Luther die Bibel?', back: 'Die Bibel gab es damals fast nur auf <strong>Latein</strong>. Das verstanden die meisten Menschen nicht.<br>Luther wollte, dass <strong>alle</strong> die Bibel <strong>selbst lesen und verstehen</strong> können.' },
    { front: 'Wer war Katharina von Bora?', back: 'Die <strong>Ehefrau</strong> von Martin Luther.<br>Sie war vorher <strong>Nonne</strong> und floh aus dem <strong>Kloster</strong>. <strong>1525</strong> heirateten die beiden. Sie bekamen <strong>sechs Kinder</strong>.' }
  ];

  const LERNKARTEN_LUTHER_ABLASS = [
    { front: 'Was ist ein Ablassbrief?', back: 'Ein Brief, den man bei der Kirche <strong>kaufen</strong> konnte, wenn man einen <strong>Fehler</strong> (eine Sünde) begangen hatte. Dann sollten alle <strong>Höllenstrafen erlassen</strong> sein, und man käme <strong>direkt in den Himmel</strong>.' },
    { front: 'Warum verkaufte die Kirche Ablassbriefe?', back: 'Die Kirche brauchte <strong>Geld</strong>.' },
    { front: 'Wer kam nach Wittenberg und verkaufte dort Ablassbriefe?', back: '<strong>Kirchenmänner</strong>.' },
    { front: 'Ergänze den Spruch auf dem Ablassbrief:<br>„Wenn das Geld im Kasten klingt, …“', back: '„… die <strong>Seele</strong> in den <strong>Himmel</strong> springt.“' },
    { front: 'Was hielt Martin Luther von den Ablassbriefen?', back: 'Er <strong>ärgerte sich sehr</strong> darüber.' },
    { front: 'Was soll man nach Luthers Meinung tun, wenn man einen Fehler gemacht hat?', back: 'Den Fehler <strong>wirklich bereuen</strong> und <strong>wiedergutmachen</strong> – nicht einen Ablassbrief kaufen.' },
    // 11.11.2026, Uli-Wunsch – steht so NICHT im Heft (eigene Formulierung, passend zu den Karten oben):
    { front: 'Was ist der Ablasshandel?', back: 'Der <strong>Verkauf von Ablassbriefen</strong> durch die Kirche.<br>Die Menschen <strong>bezahlten Geld</strong>, damit ihnen die <strong>Strafen für ihre Sünden erlassen</strong> werden.' }
  ];

  const LERNKARTEN_LUTHER_THESEN = [
    { front: 'Wann schlug Martin Luther seine Thesen an?', back: 'Am <strong>31. Oktober 1517</strong>.' },
    { front: 'Was geschah am 31. Oktober 1517?', back: 'Martin Luther schlug seine <strong>95 Thesen</strong> an die <strong>Schlosskirche in Wittenberg</strong>.' },
    { front: 'Wie viele Thesen schrieb Martin Luther?', back: '<strong>95</strong> Thesen.' },
    { front: 'Wo schlug Martin Luther seine Thesen an?', back: 'An die Tür der <strong>Schlosskirche</strong> in <strong>Wittenberg</strong>.' },
    { front: 'Warum schlug Martin Luther die Thesen an?', back: 'Aus <strong>Ärger über die Ablassbriefe</strong>.' },
    { front: 'Was sind die 95 Thesen?', back: 'Eine <strong>Liste von Ideen</strong>, die Martin Luther hatte, um die <strong>Kirche zu verbessern</strong>.' },
    { front: 'Was schrieb Martin Luther in seinen Thesen auf?', back: 'Was er über <strong>Gott</strong> dachte und warum <strong>Ablassbriefe nicht richtig</strong> seien.' }
  ];

  // Wie im Heft als Lückentext (Wörter: Gutes, Herzen, Geld), plus eine Sammelkarte für alle drei Ideen.
  const LERNKARTEN_LUTHER_IDEEN = [
    { front: 'Ergänze Luthers Idee:<br>„Wenn Menschen etwas Falsches getan haben, sollen sie das aus tiefstem ______ bereuen.“', back: '<strong>Herzen</strong><br>„… aus tiefstem <strong>Herzen</strong> bereuen.“' },
    { front: 'Ergänze Luthers Idee:<br>„Anderen Menschen etwas ______ zu tun, ist mehr wert als teure Ablassbriefe.“', back: '<strong>Gutes</strong><br>„Anderen Menschen etwas <strong>Gutes</strong> zu tun, ist mehr wert als teure Ablassbriefe.“' },
    { front: 'Ergänze Luthers Idee:<br>„Wenn ich einem Armen etwas abgebe, bin ich ein besserer Mensch, als wenn ich mein ______ für Ablassbriefe ausgebe.“', back: '<strong>Geld</strong><br>„… als wenn ich mein <strong>Geld</strong> für Ablassbriefe ausgebe.“' },
    { front: 'Nenne Luthers drei wichtigste Ideen.', back: '1. Fehler aus tiefstem <strong>Herzen bereuen</strong>.<br>2. Anderen etwas <strong>Gutes</strong> tun ist mehr wert als Ablassbriefe.<br>3. Lieber einem <strong>Armen</strong> etwas abgeben als <strong>Geld</strong> für Ablassbriefe ausgeben.' }
  ];

  const LERNKARTEN_LUTHER_FOLGEN = [
    { front: 'Wie fanden die Menschen Luthers Ideen?', back: '<strong>Viele</strong> Menschen waren <strong>begeistert</strong>. Er machte sich aber auch <strong>viele Feinde</strong>.' },
    { front: 'Welche zwei Kirchen gibt es seit Martin Luther?', back: 'Die <strong>evangelische</strong> Kirche und die <strong>katholische</strong> Kirche.' },
    { front: 'Welche Kirche hatte die Anhänger Luthers, welche seine Gegner?', back: '<strong>Evangelisch</strong> = Anhänger Luthers.<br><strong>Katholisch</strong> = Gegner Luthers.' },
    { front: 'Wollte Martin Luther, dass es zwei Kirchen gibt?', back: '<strong>Nein</strong>, das war <strong>nicht seine Absicht</strong>. Er wollte die Kirche <strong>verbessern</strong>.' },
    { front: 'Das Kapitel heißt „Martin Luther und die Reformation“. Was bedeutet Reformation?', back: '<strong>Erneuerung</strong>: Martin Luther wollte die Kirche <strong>verbessern</strong>.' },
    { front: 'Erzähle Luthers Geschichte in der richtigen Reihenfolge (8 Bilder).', back: '1. Die Menschen sind <strong>arm</strong> und <strong>hungrig</strong>.<br>2. <strong>1483</strong>: Luther wird in <strong>Eisleben</strong> geboren.<br>3. Er wird <strong>Pfarrer</strong> in <strong>Wittenberg</strong>.<br>4. Die Kirche verkauft <strong>Ablassbriefe</strong>.<br>5. <strong>1517</strong>: die <strong>95 Thesen</strong>.<br>6. Viele <strong>begeistert</strong>, viele <strong>Feinde</strong>.<br>7. <strong>Wartburg</strong>: er übersetzt die <strong>Bibel</strong>.<br>8. <strong>Zwei Kirchen</strong>: evangelisch und katholisch.' }
  ];

  // ===========================================================================
  // Der Wald (HSK, 27.11.2026): Uli schickte 13 Fotos für Max' neue LK:
  // - HSK-Buch: „Der Wald als Lebensraum“ (Stockwerke), „Beobachtungen im Wald“ (Rotbuche und Eichhörnchen
  //   im Jahreslauf), „Den Wald nutzen und bewahren“;
  // - Arbeitsheft: S. 2/3 (was Bäume brauchen, Kreuze, Föhre), S. 6/7 (Waldtiere, Jägersprache),
  //   S. 8 (Nahrungsnetz), S. 10/11 (Wälder sind wertvoll, falsches Verhalten);
  // - Arbeitsblätter „Warum werden die Blätter bunt und fallen ab?“ und „Die Teile des Baumes“.
  // Antworten aus dem gedruckten Text, NICHT aus Max' Einträgen im Heft. Von mir ergänzt (Uli gesagt):
  // Nahrungskette Bucheckern → Rötelmaus → Waldkauz, Waldbrand als Grund gegen Feuer, die fünf Dinge,
  // die ein Baum braucht (Standardantwort zum Schaubild AH S. 2).
  // Ein Stapel je Buch-/Heftseite (Uli: „nicht so viel auf einmal“). Jede Vorderseite hat eigenen Wortlaut,
  // weil die Eltern-App Karten über den Text (ohne Bild) wiederfindet.
  // ===========================================================================

  // Baum-Bild für „Die Teile des Baumes“: Strichzeichnung wie auf dem Arbeitsblatt, der gefragte Teil rot.
  // Farben wie bei den Geometrie-Karten; der Export in die Eltern-App ersetzt BAUM_FARBE durch currentColor.
  const BAUM_FARBE = '#E9ECF5', BAUM_AKZENT = '#FF6B6B';
  const BAUM_KRONE = (function () {
    // Wolkige Kronen-Linie: Bögen zwischen Punkten auf einer Ellipse (fest, ohne Zufall)
    const cx = 200, cy = 92, rx = 150, ry = 70, n = 22;
    const p = [];
    for (let i = 0; i < n; i++) {
      const w = (i / n) * 2 * Math.PI;
      const r = i % 2 ? 1 : 0.94;
      p.push([Math.round(cx + rx * r * Math.cos(w)), Math.round(cy + ry * r * Math.sin(w))]);
    }
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i <= n; i++) {
      const [x, y] = p[i % n];
      d += ` A13 13 0 0 1 ${x} ${y}`;
    }
    return d + ' Z';
  })();
  const BAUM_TEILE = {
    stamm: 'M186 236 C189 206 190 178 191 150 L209 150 C210 178 211 206 214 236',
    rinde: 'M195 226 q3 -10 0 -20 M204 214 q-3 -10 0 -20 M197 190 q3 -9 0 -18 M205 176 q-3 -8 0 -16',
    wurzel: 'M188 236 C178 250 162 256 142 264 M193 238 C189 255 185 268 178 284 M207 238 C212 254 220 266 236 276 M212 236 C226 246 246 250 268 256 M162 256 C155 262 150 270 146 278 M236 276 C244 278 250 284 254 290',
    ast: 'M193 152 C176 130 152 116 124 102 M207 152 C224 128 250 114 280 104 M200 150 C200 124 199 104 197 78',
    zweig: 'M124 102 C112 96 100 92 88 90 M146 114 C140 100 138 90 138 76 M280 104 C292 98 304 96 316 96 M256 114 C260 100 264 90 268 78 M197 78 C190 68 182 62 170 58 M198 78 C206 68 214 62 228 58',
    blatt: [[84, 88, -20], [136, 70, -80], [320, 94, 15], [270, 72, -70], [166, 54, -35], [232, 54, 30], [112, 82, -50], [300, 86, 40]],
    frucht: [[104, 104], [292, 110], [214, 70], [150, 88]]
  };
  function baumBild(markiert) {
    const farbe = t => (t === markiert ? BAUM_AKZENT : BAUM_FARBE);
    const deck = t => (t === markiert ? 1 : 0.55);
    const dicke = (t, d) => (t === markiert ? d + 1.5 : d);
    const linie = (t, d, w) => `<path d="${d}" fill="none" stroke="${farbe(t)}" stroke-opacity="${deck(t)}" stroke-width="${dicke(t, w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const krone = `<path d="${BAUM_KRONE}" fill="${markiert === 'krone' ? BAUM_AKZENT : 'none'}" fill-opacity=".12" stroke="${farbe('krone')}" stroke-opacity="${markiert === 'krone' ? 1 : 0.4}" stroke-width="${markiert === 'krone' ? 3 : 1.6}" ${markiert === 'krone' ? '' : 'stroke-dasharray="4 5"'}/>`;
    const stamm = `<path d="${BAUM_TEILE.stamm}" fill="${markiert === 'stamm' ? BAUM_AKZENT : 'none'}" fill-opacity=".25" stroke="${farbe('stamm')}" stroke-opacity="${deck('stamm')}" stroke-width="${dicke('stamm', 2.2)}" stroke-linejoin="round"/>`;
    const blaetter = BAUM_TEILE.blatt.map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-11 0 Q0 -7 11 0 Q0 7 -11 0 Z M-11 0 L11 0" fill="${markiert === 'blatt' ? BAUM_AKZENT : 'none'}" fill-opacity=".3" stroke="${farbe('blatt')}" stroke-opacity="${deck('blatt')}" stroke-width="${dicke('blatt', 1.6)}" stroke-linejoin="round"/></g>`).join('');
    const fruechte = BAUM_TEILE.frucht.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${markiert === 'frucht' ? 6.5 : 5}" fill="${markiert === 'frucht' ? BAUM_AKZENT : 'none'}" fill-opacity=".45" stroke="${farbe('frucht')}" stroke-opacity="${deck('frucht')}" stroke-width="${dicke('frucht', 1.6)}"/>`).join('');
    const boden = `<path d="M40 236 L360 236" stroke="${BAUM_FARBE}" stroke-opacity=".35" stroke-width="1.4"/><path d="M60 244 L84 244 M300 248 L330 248 M110 254 L126 254" stroke="${BAUM_FARBE}" stroke-opacity=".2" stroke-width="1.2"/>`;
    // Höhe fest 190 px: Frage + Bild + „Tippen zum Umdrehen“ müssen in die 340 px hohe Karte passen
    return `<svg viewBox="44 14 312 282" style="height:190px;width:auto;max-width:100%;display:block;margin:8px auto 0;" xmlns="http://www.w3.org/2000/svg">` +
      krone + boden + linie('wurzel', BAUM_TEILE.wurzel, 2) + stamm + linie('rinde', BAUM_TEILE.rinde, 1.4) +
      linie('ast', BAUM_TEILE.ast, 3.2) + linie('zweig', BAUM_TEILE.zweig, 1.8) + blaetter + fruechte + '</svg>';
  }

  const LERNKARTEN_WALD_STOCKWERKE = [
    { front: 'Ein Mischwald hat Stockwerke wie ein Haus. Nenne alle fünf von oben nach unten.', back: '<strong>Baumschicht</strong>, <strong>Strauchschicht</strong>, <strong>Krautschicht</strong>, <strong>Moosschicht</strong>, <strong>Bodenschicht</strong>.' },
    { front: 'Welches Stockwerk des Waldes ist ganz oben?', back: 'Die <strong>Baumschicht</strong>, zum Beispiel mit <strong>Rotbuche</strong> und <strong>Kiefer</strong>.' },
    { front: 'Was wächst in der Strauchschicht? Nenne zwei Beispiele.', back: 'Sträucher wie die <strong>Haselnuss</strong> und der <strong>Holunder</strong>.' },
    { front: 'Was wächst in der Krautschicht? Nenne zwei Beispiele.', back: 'Zum Beispiel <strong>Wurmfarn</strong>, <strong>Wald-Sauerklee</strong> und <strong>Waldmeister</strong>.' },
    { front: 'Was wächst in der Moosschicht?', back: '<strong>Moose</strong>, zum Beispiel das <strong>Katharinenmoos</strong> und das <strong>Sternmoos</strong>.' },
    { front: 'Was findest du in der Bodenschicht?', back: 'Die <strong>Wurzeln</strong> und kleine Tiere wie den <strong>Regenwurm</strong> und den <strong>Springschwanz</strong>.' },
    { front: 'Stimmt das: „Waldmeister ist ein Moos“?', back: '<strong>Nein.</strong> Waldmeister ist eine Pflanze der <strong>Krautschicht</strong>.' },
    { front: 'Wie viele Baumarten gibt es in deutschen Wäldern?', back: '<strong>Über 70</strong> verschiedene Baumarten.' },
    { front: 'Welche Baumarten sind in deutschen Wäldern am häufigsten? Nenne vier.', back: '<strong>Fichte</strong>, <strong>Buche</strong>, <strong>Eiche</strong> und <strong>Birke</strong>.' },
    { front: 'Zu welcher Tiergruppe gehören die meisten Tierarten im Wald?', back: 'Zu den <strong>Insekten</strong>.' }
  ];

  const LERNKARTEN_WALD_BAUMTEILE = [
    { front: 'Rot umrandet sind alle Äste, Zweige und Blätter zusammen. Wie heißt dieser Teil des Baumes?' + baumBild('krone'), back: 'Die <strong>Krone</strong>.' },
    { front: 'Wie heißt der dicke, rot markierte Teil, der den Baum trägt?' + baumBild('stamm'), back: 'Der <strong>Stamm</strong>.' },
    { front: 'Rot markiert, unter der Erde: Wie heißt dieser Teil des Baumes?' + baumBild('wurzel'), back: 'Die <strong>Wurzeln</strong>. Sie halten den Baum im Boden fest und holen <strong>Wasser</strong> und <strong>Nährstoffe</strong>.' },
    { front: 'Wie heißen die dicken, rot markierten Arme, die aus dem Stamm wachsen?' + baumBild('ast'), back: 'Die <strong>Äste</strong> (ein <strong>Ast</strong>).' },
    { front: 'Wie heißen die dünnen, rot markierten Teile an den Ästen?' + baumBild('zweig'), back: 'Die <strong>Zweige</strong> (ein <strong>Zweig</strong>).' },
    { front: 'Wie heißen die rot markierten Teile an den Zweigen, die im Herbst bunt werden?' + baumBild('blatt'), back: 'Die <strong>Blätter</strong> (ein <strong>Blatt</strong>).' },
    { front: 'Wie heißen die runden, rot markierten Teile am Baum? Einige kannst du essen.' + baumBild('frucht'), back: 'Die <strong>Früchte</strong> (eine <strong>Frucht</strong>). An ihnen erkennt man den Baum.' },
    { front: 'Wie heißt die äußere Schicht am Stamm? Es gibt zwei Wörter dafür.', back: '<strong>Rinde</strong> oder <strong>Borke</strong>.' }
  ];

  const LERNKARTEN_WALD_SPRICHWOERTER = [
    { front: 'Welcher Teil des Baumes fehlt? „Der Mutige nimmt kein ___ vor den Mund.“', back: '<strong>Blatt</strong>: „Der Mutige nimmt kein Blatt vor den Mund.“' },
    { front: 'Welcher Teil des Baumes fehlt? „Säge nicht den ___ ab, auf dem du sitzt!“', back: '<strong>Ast</strong>: „Säge nicht den Ast ab, auf dem du sitzt!“' },
    { front: 'Welcher Teil des Baumes fehlt? „Man sollte das Übel an der ___ packen.“', back: '<strong>Wurzel</strong>: „Man sollte das Übel an der Wurzel packen.“' },
    { front: 'Welcher Teil des Baumes fehlt? „Der Apfel fällt nicht weit vom ___.“', back: '<strong>Stamm</strong>: „Der Apfel fällt nicht weit vom Stamm.“' },
    { front: 'Welcher Teil des Baumes fehlt? „Zwischen Baum und ___ stehen.“', back: '<strong>Borke</strong>: „Zwischen Baum und Borke stehen.“ Borke ist ein anderes Wort für <strong>Rinde</strong>.' },
    { front: 'Welcher Teil des Baumes fehlt? „An der ___ erkennt man den Baum.“', back: '<strong>Frucht</strong>: „An der Frucht erkennt man den Baum.“' },
    { front: 'Welcher Teil des Baumes fehlt? „Der König bricht sich nicht gerne einen Zacken aus der ___.“', back: '<strong>Krone</strong>: „Der König bricht sich nicht gerne einen Zacken aus der Krone.“' },
    { front: 'Welcher Teil des Baumes fehlt? „Er schnitzte ihren Namen in die ___.“', back: '<strong>Rinde</strong>: „Er schnitzte ihren Namen in die Rinde.“' },
    { front: 'Welcher Teil des Baumes fehlt? „Der Faule kommt auf keinen grünen ___.“', back: '<strong>Zweig</strong>: „Der Faule kommt auf keinen grünen Zweig.“' }
  ];

  const LERNKARTEN_WALD_HERBST = [
    { front: 'Wovor müssen sich die Bäume im Herbst schützen?', back: 'Vor dem ersten <strong>Nachtfrost</strong>. Er <strong>zerstört die Blätter</strong>.' },
    { front: 'Wie heißt die grüne Blattfarbe?', back: '<strong>Chlorophyll</strong>.' },
    { front: 'Welcher Mineralstoff steckt zum Beispiel im Chlorophyll?', back: '<strong>Magnesium</strong>. Das braucht auch dein Körper zum Leben.' },
    { front: 'Warum holt der Baum im Herbst die wichtigen Stoffe aus den Blättern zurück?', back: 'Er braucht sie, um im <strong>nächsten Jahr neue Blätter</strong> bilden zu können.' },
    { front: 'Wo lagert der Baum diese Stoffe im Winter?', back: 'Im <strong>Stamm</strong> und in den <strong>Ästen</strong>, geschützt vor Kälte, bis der Frühling kommt.' },
    { front: 'Warum werden die Blätter im Herbst gelb und braun?', back: 'Gelbe und braune Farbstoffe sind schon im Blatt. Das Grün <strong>überdeckt</strong> sie. Wenn das <strong>Chlorophyll das Blatt verlässt</strong>, werden sie sichtbar.' },
    { front: 'Wozu brauchen manche Bäume die rote Blattfarbe?', back: 'Als <strong>Sonnenschutz</strong>: Ohne Chlorophyll sind die Blätter empfindlich gegen die Sonne. Die rote Farbe bildet der Baum <strong>neu</strong>.' },
    { front: 'Warum fällt das Blatt im Herbst ab?', back: 'Zwischen Ast und Blatt bildet sich eine dünne Schicht aus <strong>Kork</strong>. Das Blatt bekommt kein Wasser und keine Nährstoffe mehr. Es <strong>„verhungert“</strong> und fällt ab.' }
  ];

  const LERNKARTEN_WALD_ROTBUCHE = [
    { front: 'Ist die Rotbuche ein Laubbaum oder ein Nadelbaum?', back: 'Ein <strong>Laubbaum</strong>. Er wächst sehr häufig in den Wäldern <strong>Thüringens</strong>.' },
    { front: 'Was braucht jeder Baum zum Leben? Nenne fünf Dinge.', back: '<strong>Licht</strong>, <strong>Wärme</strong>, <strong>Luft</strong>, <strong>Wasser</strong> und <strong>Nährstoffe</strong>.' },
    { front: 'Was sind Bucheckern?', back: 'Die <strong>Samen</strong> der Rotbuche. Sie sind <strong>ölhaltig</strong> und stecken in stachligen Früchten.' },
    { front: 'Was macht die Rotbuche im Herbst?', back: 'Sie <strong>speichert Nährstoffe</strong> in Rinde, Holz und Wurzeln. Die Blätter werden <strong>gelbrot</strong> und fallen ab. Die <strong>Bucheckern</strong> sind reif.' },
    { front: 'Was macht die Rotbuche im Winter?', back: 'Sie hält <strong>Winterruhe</strong> und braucht nur wenige Nährstoffe.' },
    { front: 'Warum ist die Rotbuche im Winter vor Frost geschützt?', back: 'Weil die <strong>Blätter fehlen</strong>, braucht sie <strong>kaum Wasser</strong>.' },
    { front: 'Was passiert mit der Rotbuche im Frühling?', back: 'Aus den rotbraunen <strong>Knospen</strong> wachsen junge Triebe mit Blüten und Blättern (<strong>Austreiben</strong>). Dafür verbraucht sie die <strong>gespeicherten Nährstoffe</strong> und nimmt wieder Wasser auf.' },
    { front: 'Wie geht es der Rotbuche im Sommer?', back: 'Sie steht in <strong>voller Blätterpracht</strong>, die Früchte reifen, sie wächst in die Höhe und Breite. Sie ist <strong>Lebensraum</strong> für viele Tiere.' }
  ];

  const LERNKARTEN_WALD_EICHHOERNCHEN = [
    { front: 'Was macht das Eichhörnchen im Herbst mit den Bucheckern?', back: 'Es sammelt Bucheckern und andere Samen als <strong>Vorrat für den Winter</strong> und <strong>versteckt</strong> sie im Boden.' },
    { front: 'Wie verändert sich das Fell des Eichhörnchens im Herbst?', back: 'Es bekommt ein <strong>dichteres, gräuliches Winterfell</strong>. Die <strong>Ohrenpinsel</strong> beginnen zu wachsen.' },
    { front: 'Was ist ein Kobel?', back: 'Das <strong>Nest</strong> des Eichhörnchens in einer <strong>Astgabel</strong>, innen weich und warm gepolstert.' },
    { front: 'Wie verbringt das Eichhörnchen den Winter?', back: 'Es hält <strong>Winterruhe</strong> im Kobel und schläft viel. Mindestens <strong>jeden zweiten Tag</strong> sucht es Nahrung.' },
    { front: 'Wie heißen männliche und weibliche Eichhörnchen?', back: '<strong>Eichkater</strong> (männlich) und <strong>Eichkätzin</strong> (weiblich).' },
    { front: 'Wie sehen junge Eichhörnchen nach der Geburt aus?', back: 'Sie sind <strong>nackt</strong>, <strong>taub</strong> und <strong>blind</strong>. Meist sind es <strong>drei bis vier</strong> Junge im Kobel.' },
    { front: 'Wie lange versorgt die Eichkätzin ihre Jungen?', back: 'Sie säugt sie <strong>acht Wochen</strong> lang. Nach <strong>drei Monaten</strong> suchen die Jungen ihre Nahrung selbst.' },
    { front: 'Was macht das Eichhörnchen bei großer Hitze im Sommer?', back: 'Es ruht im <strong>Schatten im Kobel</strong> und lässt oft <strong>„alle Viere“</strong> nach unten baumeln.' },
    { front: 'Was frisst das Eichhörnchen im Sommer?', back: '<strong>Früchte</strong>, <strong>Samen</strong>, <strong>Pilze</strong>, <strong>Vogeleier</strong>, sogar <strong>Schnecken</strong> und <strong>Insekten</strong>.' }
  ];

  const LERNKARTEN_WALD_TIERE = [
    { front: 'Was finden viele Tiere im Wald? Nenne drei Dinge.', back: '<strong>Unterschlupf</strong>, <strong>Wohnung</strong> und <strong>Nahrung</strong>.' },
    { front: 'Welche Waldtiere ernähren sich hauptsächlich von Pflanzen? Nenne drei.', back: '<strong>Reh</strong>, <strong>Wildkaninchen</strong>, <strong>Rötelmaus</strong>, <strong>Buchfink</strong> und viele <strong>Insekten</strong>.' },
    { front: 'Welche Waldtiere fressen hauptsächlich Fleisch? Nenne drei.', back: '<strong>Rotfuchs</strong>, <strong>Baummarder</strong>, <strong>Waldkauz</strong>, <strong>Neuntöter</strong>, <strong>Kreuzspinne</strong> und <strong>Erdkröte</strong>.' },
    { front: 'Ist das Reh ein Pflanzenfresser oder ein Fleischfresser?', back: 'Ein <strong>Pflanzenfresser</strong>.' },
    { front: 'Ist der Waldkauz ein Pflanzenfresser oder ein Fleischfresser?', back: 'Ein <strong>Fleischfresser</strong>.' },
    { front: 'Wer frisst wen? Nenne eine Nahrungskette aus dem Wald mit drei Gliedern.', back: 'Zum Beispiel: <strong>Bucheckern</strong> → werden gefressen von der <strong>Rötelmaus</strong> → wird gefressen vom <strong>Waldkauz</strong>.' },
    { front: 'Was ist ein Nahrungsnetz?', back: 'Im Wald hängen viele Nahrungsketten zusammen: <strong>Pflanzen</strong>, <strong>Pflanzenfresser</strong> und <strong>Fleischfresser</strong>.' },
    { front: 'Welche dieser Waldtiere können fliegen? Waldeidechse, Buntspecht, Eichhörnchen, Waldkauz, Eichelhäher, Wildschwein, Tagpfauenauge, Reh', back: '<strong>Buntspecht</strong>, <strong>Waldkauz</strong>, <strong>Eichelhäher</strong> und <strong>Tagpfauenauge</strong>.' }
  ];

  const LERNKARTEN_WALD_SPUREN_BEDEUTUNG = [
    { front: 'Jägersprache: Was ist eine Fraßspur?', back: 'Ein <strong>Futterrest</strong>: von einem Tier <strong>angefressenes Futter</strong>, zum Beispiel abgenagte Zapfen vom Eichhörnchen.' },
    { front: 'Jägersprache: Was ist ein Gewölle?', back: 'Von <strong>Vögeln ausgewürgte</strong>, unverdauliche Nahrungsreste, zum Beispiel von einer Schleiereule.' },
    { front: 'Jägersprache: Was ist die Losung?', back: 'Der <strong>Kot</strong> von Wildtieren.' },
    { front: 'Jägersprache: Was ist eine Spur?', back: 'Die <strong>Fußabdrücke</strong> aller Wildtiere <strong>mit Haaren</strong> (Säugetiere), zum Beispiel vom Hasen.' },
    { front: 'Jägersprache: Was ist eine Fährte?', back: '<strong>Paarige Abdrücke der Klauen</strong>, nur von <strong>Hirsch</strong>, <strong>Reh</strong> und <strong>Wildschwein</strong>.' },
    { front: 'Jägersprache: Was ist ein Geläuf?', back: 'Die <strong>Fußabdrücke von Vögeln</strong>, zum Beispiel einer Amsel.' }
  ];

  const LERNKARTEN_WALD_SPUREN_WORT = [
    { front: 'Ein Eichhörnchen hat Zapfen abgenagt. Wie heißen die Reste in der Jägersprache?', back: 'Eine <strong>Fraßspur</strong>.' },
    { front: 'Füchse markieren damit ihr Revier. Wie heißt ihr Kot in der Jägersprache?', back: '<strong>Losung</strong>.' },
    { front: 'Eine Amsel ist durch den Schnee gelaufen. Wie heißen ihre Abdrücke?', back: 'Das <strong>Geläuf</strong>.' },
    { front: 'Ein Rothirsch ist geflüchtet. Wie heißen seine Abdrücke im Boden?', back: 'Die <strong>Fährte</strong>.' },
    { front: 'Ein Hase ist durch den Schnee gehoppelt. Wie heißen seine Abdrücke?', back: 'Die <strong>Spur</strong>.' },
    { front: 'Eine Schleiereule hat Haare und Knochen ausgewürgt. Wie heißt das?', back: 'Das <strong>Gewölle</strong>.' }
  ];

  const LERNKARTEN_WALD_NUTZEN = [
    { front: 'Warum sind Wälder Erholungsorte für Menschen?', back: 'Im Wald ist es <strong>still</strong>. Die Bäume spenden <strong>Schatten</strong> und <strong>verbessern die Luft</strong>.' },
    { front: 'Welchen Rohstoff liefert der Wald, und was macht man daraus?', back: '<strong>Holz</strong>: Baumaterial für <strong>Fenster, Türen, Möbel</strong> und vieles mehr. Es ist auch der Grundstoff für <strong>Papier</strong> und <strong>Holzkohle</strong>.' },
    { front: 'Welche Nahrungsmittel liefert der Wald?', back: 'Einige <strong>Pilze</strong> und <strong>Beeren</strong> kann man essen. Das <strong>Fleisch von Wildtieren</strong> ist ein wertvolles Nahrungsmittel.' },
    { front: 'Wer darf in Thüringen jagen?', back: 'Nur wer eine <strong>Jägerprüfung</strong> gemacht hat und einen <strong>Jagdschein</strong> besitzt.' },
    { front: 'Wo und wann darf gejagt werden?', back: 'Nur in bestimmten <strong>Jagdbezirken</strong> und zu bestimmten <strong>Zeiten</strong>. Die Jagd ist <strong>gesetzlich geregelt</strong>.' },
    { front: 'Wozu ist die Jagd gut?', back: 'Sie sorgt für einen <strong>gesunden und gleich bleibenden Wildbestand</strong> und beachtet den <strong>Tierschutz</strong>.' }
  ];

  const LERNKARTEN_WALD_WERTVOLL = [
    { front: 'Wälder sind wertvoll. Nenne möglichst viele Gründe (es sind sieben).', back: 'Wälder sind <strong>Erholungsorte</strong>, liefern <strong>Rohstoffe</strong> und <strong>Nahrungsmittel</strong>, sind <strong>Lebensräume</strong>, schützen vor <strong>Lärm</strong>, bieten <strong>Sichtschutz</strong> und tragen zu einem <strong>guten Klima</strong> bei.' },
    { front: 'Wie schützt der Wald vor Lärm?', back: 'Wälder <strong>fangen Schall auf</strong>. Schon ein <strong>100 Meter</strong> breiter Streifen Wald dämmt Lärm so gut wie eine <strong>Lärmschutzwand</strong>.' },
    { front: 'Wie viele Tier- und Pflanzenarten gibt es in unseren Wäldern?', back: 'Mehr als <strong>7000 Tierarten</strong> und etwa <strong>1200 Pflanzenarten</strong>, dazu viele Pilzarten.' },
    { front: 'Wie verhindern Wälder, dass fruchtbarer Boden verloren geht?', back: 'Die <strong>Wurzeln</strong> der Bäume verhindern, dass der Boden durch Wasser <strong>weggespült</strong> wird.' },
    { front: 'Warum ist der Wald ein Regenfänger und Wasserspeicher?', back: '<strong>Moose</strong> und andere Pflanzen <strong>saugen das Regenwasser auf</strong>. Es sickert langsam in den Boden und bildet wertvolles <strong>Grundwasser</strong>.' },
    { front: 'Wie nennt man die Kiefer noch?', back: '<strong>Föhre</strong>.' }
  ];

  const LERNKARTEN_WALD_REGELN = [
    { front: 'Warum soll man im Wald keine laute Musik machen?', back: 'Lärm <strong>stört die Tiere</strong> und die anderen Waldbesucher. Man hört die Waldgeräusche und das Vogelgezwitscher nicht mehr.' },
    { front: 'Warum soll man im Wald auf den Wegen bleiben?', back: 'Sonst werden <strong>Vogelnester der Bodenbrüter</strong> zerstört und <strong>Pflanzen und Pilze zertreten</strong>.' },
    { front: 'Warum darf man im Wald keinen Müll liegen lassen?', back: 'Müll verschmutzt den <strong>Waldboden</strong> und das <strong>Grundwasser</strong>. An Glasscherben, Blechbüchsen und Schnüren können sich <strong>Tiere verletzen</strong>.' },
    { front: 'Warum darf man auf gestapelten Baumstämmen nicht klettern?', back: 'Sie sind <strong>kein Spielplatz</strong>: Unter ihnen <strong>verstecken sich viele Tiere</strong>. Klettern ist dort <strong>verboten</strong>.' },
    { front: 'Warum soll man im Wald keine Pflanzen ausgraben oder abpflücken?', back: 'Das zerstört die <strong>Vielfalt</strong>. Manche Pflanzen sind <strong>selten</strong> und stehen unter <strong>Naturschutz</strong>.' },
    { front: 'Warum soll man nicht in Tierbauen oder Ameisenhaufen herumstochern?', back: 'Das <strong>beunruhigt die Tiere</strong>. Ameisen werden gehindert, <strong>schädliche Insekten zu fressen</strong> und <strong>Samen zu verbreiten</strong>.' },
    { front: 'Darf man im Wald überall grillen und ein Lagerfeuer machen?', back: '<strong>Nein.</strong> Feuer kann einen <strong>Waldbrand</strong> auslösen.' },
    { front: 'Nenne fünf Regeln für das Verhalten im Wald.', back: 'Zum Beispiel: auf den <strong>Wegen bleiben</strong>, <strong>leise</strong> sein, <strong>keinen Müll</strong> liegen lassen, <strong>keine Pflanzen</strong> ausreißen, <strong>Tiere nicht stören</strong>, <strong>nicht auf Holzstapel</strong> klettern, <strong>kein Feuer</strong> machen.' }
  ];

  // karten ist bei allen Themen eine FUNKTION (nicht das Array direkt) - bei
  // den meisten nur der Einheitlichkeit halber (liefern schlicht das feste
  // Array zurueck), bei rad_falsch aber echt noetig, damit sammleFalscheRad-
  // Karten() bei jedem Start frisch ueber die aktuellen Statistiken aller
  // anderen rad_*-Themen sammelt (siehe unten).
  //
  // bewertung:true (06.09.2026, Uli-Wunsch, urspruenglich fuer die
  // inzwischen entfernte LK-Vorbereitung eingefuehrt): Max markiert selbst
  // richtig/falsch (wie Mathes Malfolgen-Karteikarten), falsche Karten werden
  // dadurch in kuenftigen Sitzungen haeufiger vorgelegt (siehe
  // baueBewertetesKartendeck unten).
  const LERNTHEMEN = {
    rad_fahrrad: { gruppe: 'rad', titel: 'Verkehrssicheres Fahrrad', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_FAHRRAD, bewertung: true },
    rad_sicht: { gruppe: 'rad', titel: 'Sehen & gesehen werden', icon: 'koordinaten', karten: () => LERNKARTEN_RAD_SICHT, bewertung: true },
    rad_helm: { gruppe: 'rad', titel: 'Helm & Schloss', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_HELM, bewertung: true },
    rad_gleichgewicht: { gruppe: 'rad', titel: 'Gleichgewicht', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_GLEICHGEWICHT, bewertung: true },
    rad_wege: { gruppe: 'rad', titel: 'Wo darf ich fahren?', icon: 'verkehrszeichen', karten: () => LERNKARTEN_RAD_WEGE, bewertung: true },
    rad_schilder: { gruppe: 'rad', titel: 'Schilder für Radfahrer', icon: 'verkehrszeichen', karten: () => LERNKARTEN_RAD_SCHILDER, bewertung: true },
    rad_ruecksicht: { gruppe: 'rad', titel: 'Rücksicht auf Fußgänger', icon: 'heimat', karten: () => LERNKARTEN_RAD_RUECKSICHT, bewertung: true },
    rad_anfahren: { gruppe: 'rad', titel: 'Anfahren', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_ANFAHREN, bewertung: true },
    rad_rechts: { gruppe: 'rad', titel: 'Rechts fahren & Abstand', icon: 'verkehrszeichen', karten: () => LERNKARTEN_RAD_RECHTS, bewertung: true },
    rad_hindernis: { gruppe: 'rad', titel: 'Hindernis umfahren', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_HINDERNIS, bewertung: true },
    rad_vorfahrt: { gruppe: 'rad', titel: 'Vorfahrt & Warten', icon: 'verkehrszeichen', karten: () => LERNKARTEN_RAD_VORFAHRT, bewertung: true },
    rad_linksabbiegen: { gruppe: 'rad', titel: 'Links abbiegen: die 8 Schritte', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_LINKSABBIEGEN, bewertung: true, geordnet: true },
    rad_linksabbiegen_regeln: { gruppe: 'rad', titel: 'Links abbiegen: Regeln', icon: 'fahrrad', karten: () => LERNKARTEN_RAD_LINKSABBIEGEN_REGELN, bewertung: true },
    // 27.09.2026, Uli-Wunsch: eigenes Thema, das die aktuell falsch
    // markierten Karten AUS ALLEN anderen rad_*-Themen sammelt und haeufiger
    // abfragt - siehe sammleFalscheRadKarten/baueFalscheKartenDeck weiter
    // unten. karten() liefert hier absichtlich rohe {front,back,_quellThema,
    // _quellIdx}-Objekte statt eines festen Arrays; bewertung:true bleibt
    // gesetzt, damit starteThemenwahl/renderLernkarte es wie jedes andere
    // Thema behandeln (nur starteLernkarten hat unten einen Sonderfall fuer
    // den Deck-Aufbau, weil die Gewichtung sich auf die QUELL-Statistik
    // stuetzen muss, nicht auf eine eigene 'rad_falsch'-Statistik).
    rad_falsch: { gruppe: 'rad', titel: 'Falsche Karten wiederholen', icon: 'drehen', karten: () => sammleFalscheKarten('rad'), bewertung: true, falsch: true },
    sport_ablauf: { gruppe: 'sport', titel: 'Die Reihenfolge', icon: 'tagesaufgabe', karten: () => LERNKARTEN_SPORT_ABLAUF, bewertung: true, geordnet: true },
    sport_uebungen: { gruppe: 'sport', titel: 'Die Übungen erklären', icon: 'sport', karten: () => LERNKARTEN_SPORT_UEBUNGEN, bewertung: true, geordnet: true },
    luther_mittelalter: { gruppe: 'luther', titel: 'Leben im Mittelalter', icon: 'heimat', karten: () => LERNKARTEN_LUTHER_MITTELALTER, bewertung: true },
    luther_leben: { gruppe: 'luther', titel: 'Martin Luthers Leben', icon: 'geschichten', karten: () => LERNKARTEN_LUTHER_LEBEN, bewertung: true },
    luther_ablass: { gruppe: 'luther', titel: 'Die Ablassbriefe', icon: 'geschichten', karten: () => LERNKARTEN_LUTHER_ABLASS, bewertung: true },
    luther_thesen: { gruppe: 'luther', titel: 'Die 95 Thesen', icon: 'geschichten', karten: () => LERNKARTEN_LUTHER_THESEN, bewertung: true },
    luther_ideen: { gruppe: 'luther', titel: 'Luthers wichtigste Ideen', icon: 'geschichten', karten: () => LERNKARTEN_LUTHER_IDEEN, bewertung: true },
    luther_folgen: { gruppe: 'luther', titel: 'Was danach geschah', icon: 'geschichten', karten: () => LERNKARTEN_LUTHER_FOLGEN, bewertung: true },
    // Der Wald (27.11.2026, LK): Reihenfolge wie im Buch/Heft, die Empfehlung nimmt den ersten neuen Stapel
    wald_stockwerke: { gruppe: 'wald', titel: 'Die Stockwerke des Waldes', icon: 'heimat', karten: () => LERNKARTEN_WALD_STOCKWERKE, bewertung: true },
    wald_baumteile: { gruppe: 'wald', titel: 'Die Teile des Baumes', icon: 'heimat', karten: () => LERNKARTEN_WALD_BAUMTEILE, bewertung: true },
    wald_sprichwoerter: { gruppe: 'wald', titel: 'Baum-Sprichwörter', icon: 'heimat', karten: () => LERNKARTEN_WALD_SPRICHWOERTER, bewertung: true },
    wald_herbst: { gruppe: 'wald', titel: 'Warum werden die Blätter bunt?', icon: 'heimat', karten: () => LERNKARTEN_WALD_HERBST, bewertung: true },
    wald_rotbuche: { gruppe: 'wald', titel: 'Die Rotbuche im Jahr', icon: 'heimat', karten: () => LERNKARTEN_WALD_ROTBUCHE, bewertung: true },
    wald_eichhoernchen: { gruppe: 'wald', titel: 'Das Eichhörnchen im Jahr', icon: 'heimat', karten: () => LERNKARTEN_WALD_EICHHOERNCHEN, bewertung: true },
    wald_tiere: { gruppe: 'wald', titel: 'Wer frisst wen?', icon: 'heimat', karten: () => LERNKARTEN_WALD_TIERE, bewertung: true },
    wald_spuren: { gruppe: 'wald', titel: 'Jägersprache: Was ist das?', icon: 'heimat', karten: () => LERNKARTEN_WALD_SPUREN_BEDEUTUNG, bewertung: true },
    wald_spuren_wort: { gruppe: 'wald', titel: 'Jägersprache: Wie heißt das?', icon: 'heimat', karten: () => LERNKARTEN_WALD_SPUREN_WORT, bewertung: true },
    wald_nutzen: { gruppe: 'wald', titel: 'Den Wald nutzen', icon: 'heimat', karten: () => LERNKARTEN_WALD_NUTZEN, bewertung: true },
    wald_wertvoll: { gruppe: 'wald', titel: 'Wälder sind wertvoll', icon: 'heimat', karten: () => LERNKARTEN_WALD_WERTVOLL, bewertung: true },
    wald_regeln: { gruppe: 'wald', titel: 'Richtig verhalten im Wald', icon: 'heimat', karten: () => LERNKARTEN_WALD_REGELN, bewertung: true },
  };

  // ---- Gewichteter Kartendeck-Aufbau fuer die bewertung:true-Themen, 1:1
  // vom Prinzip aus Mathe.baueMalfolgenDeck/gewichtFuerStat/
  // mischeOhneNachbarWiederholung uebernommen (siehe dort fuer die
  // ausfuehrliche Begruendung) - Unterschied: die Heimatkunde-Themen haben
  // nur 5-16 Karten statt bis zu 100 Malfolgen-Fakten, ein sitzungs-
  // uebergreifendes Rest-Deck (Storage.malfolgenDeck-Pendant) ist dafuer nicht
  // noetig - pro Sitzungsstart wird einfach frisch anhand der bisherigen
  // Statistik gewichtet gemischt. ----
  function gewichtFuerLernkartenStat(stat) {
    if (!stat) return 3;
    const serieBonus = Math.min(stat.serie || 0, 4);
    return Math.max(1, 3 + (stat.falsch || 0) * 2 - serieBonus);
  }

  // Wie oft eine Karte in den Stapel kommt (19.11.2026, Uli: „jetzt kann er die Aufgaben, die Stapel sind aber immer noch so lang“):
  // Das Gewicht zählt ALLE jemals falschen Antworten (3 + 2×falsch, Serie nur bis −4) – eine Karte, die einmal 5× falsch war,
  // steckte darum für immer 3× im Stapel, auch nachdem sie längst saß (6×8: 12× falsch, danach 31× in Folge richtig, trotzdem 5×).
  // Jetzt: sitzt sie (2× in Folge richtig), kommt sie 1× dran; nach 1× richtig höchstens 2×; nur wackelige Karten werden vervielfacht.
  function kopienFuerStat(stat) {
    const serie = (stat && stat.serie) || 0;
    if (serie >= 2) return 1;
    const roh = Math.min(5, Math.max(1, Math.round(gewichtFuerLernkartenStat(stat) / 3)));
    return serie === 1 ? Math.min(2, roh) : roh;
  }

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

  // Liefert die Session-Karten fuer ein bewertung:true-Thema: jede Karte
  // bekommt _idx (ihre feste Position im Original-Array, siehe
  // Storage.meldeLernkartenErgebnis) und schwache Karten (siehe
  // gewichtFuerLernkartenStat) kommen mehrfach (bis zu 5x) vor.
  function baueBewertetesKartendeck(thema, karten) {
    const stats = Storage.getLernkartenStats(thema);
    const indexDeck = [];
    karten.forEach((karte, i) => {
      const kopien = kopienFuerStat(stats[i]);
      for (let n = 0; n < kopien; n++) indexDeck.push(i);
    });
    // geordnet: feste Reihenfolge (Sport-Erwaermung: so wird sie abgearbeitet)
    if (LERNTHEMEN[thema] && LERNTHEMEN[thema].geordnet) return karten.map((k, i) => Object.assign({ _idx: i }, k));
    return mischeOhneNachbarWiederholung(indexDeck).map(i => Object.assign({ _idx: i }, karten[i]));
  }

  // ---- "Falsche Karten wiederholen" (27.09.2026, Uli-Wunsch): Max arbeitet
  // die Radfahrausbildung-Themen einzeln durch, soll aber zusaetzlich EIN
  // Thema haben, in dem alle bislang falsch beantworteten Karten aus ALLEN
  // rad_*-Themen gesammelt und haeufiger abgefragt werden - ZUSAETZLICH zum
  // normalen (einfachen) Vorkommen in ihrem jeweiligen Herkunftsthema, nicht
  // als Ersatz dafuer. Deshalb ist rad_falsch keine eigene Kartenbank: es
  // liest nur die per-Thema-Statistik (Storage.getLernkartenStats), die
  // ohnehin schon durch das normale Lernen in den einzelnen Themen entsteht,
  // und merkt sich pro gesammelter Karte, aus welchem Thema/Index sie stammt
  // (_quellThema/_quellIdx). bewerteLernkarte() unten meldet ein Ergebnis
  // aus dieser Sitzung deshalb auch an die QUELL-Statistik zurueck (nicht an
  // eine eigene 'rad_falsch'-Statistik) - so wirkt sich richtiges Wiederholen
  // hier auch auf die Fortschritts-Uebersicht des Herkunftsthemas aus, und
  // eine Karte verschwindet aus rad_falsch, sobald sie dort wieder zwei Mal
  // in Folge sicher sitzt (siehe lernkartenStatus/serie-Schwelle).
  //
  // "Falsch" = mindestens einmal falsch markiert UND noch nicht wieder zwei
  // Mal in Folge richtig (dieselbe Schwelle wie lernkartenStatus 'uebung' vs.
  // 'sicher', nur zusaetzlich auf stat.falsch>0 eingeschraenkt - eine Karte,
  // die einfach noch nie falsch war, aber erst einmal richtig beantwortet
  // wurde, ist keine "falsche Karte").
  //
  // 30.11.2026 (Uli): fuer jede Fachgruppe ein solcher Stapel (<gruppe>_falsch, Kennzeichen falsch:true),
  // und eine Karte bleibt drin, bis sie FALSCH_RAUS_AB Mal in Folge gewusst wurde ("mehrmals richtig").
  function sammleFalscheKarten(gruppe) {
    const ergebnis = [];
    Object.keys(LERNTHEMEN).forEach(key => {
      const info = LERNTHEMEN[key];
      if (info.gruppe !== gruppe || info.falsch || !info.bewertung) return;
      const stats = Storage.getLernkartenStats(key);
      info.karten().forEach((karte, i) => {
        const stat = stats[i];
        if (stat && (stat.falsch || 0) > 0 && !verlaesstFalschStapel(stat)) {
          ergebnis.push({ front: karte.front, back: karte.back, _quellThema: key, _quellIdx: i });
        }
      });
    });
    return ergebnis;
  }

  // Wie baueBewertetesKartendeck, aber die Gewichtung (wie oft eine Karte in
  // dieser Sitzung vorkommt) stuetzt sich auf die STATISTIK DES HERKUNFTS-
  // THEMAS (karte._quellThema/_quellIdx), nicht auf eine eigene 'rad_falsch'-
  // Statistik, die es bewusst nicht gibt (siehe Kommentar oben).
  // 30.11.2026: jede Karte nur EINMAL je Runde (vorher gewichtete Kopien). Sonst koennte eine Karte in
  // einer einzigen Runde FALSCH_RAUS_AB Mal hintereinander „gewusst“ werden und waere schon wieder raus;
  // Uli will „mehrmals richtig“. Nicht gewusste Karten kommen trotzdem hinten noch einmal (bewerteLernkarte).
  function baueFalscheKartenDeck(gruppe) {
    const karten = sammleFalscheKarten(gruppe);
    return mischeOhneNachbarWiederholung(karten.map((_, i) => i)).map(i => Object.assign({ _idx: i }, karten[i]));
  }

  // Themenwahl VOR den Lernkarten - bewusst eigener Menuepunkt statt alles auf
  // einmal, damit Max sich immer nur EIN Themengebiet vornimmt (Uli-Wunsch).
  // Eigener back-row statt App.subMenuHtml, weil dessen Zurueck-Button fix
  // App.gotoHome() aufruft - hier soll Zurueck zur Heimatkunde-Startseite
  // fuehren (eine Ebene hoch), nicht ganz nach Hause.
  // Merkt sich die zuletzt gewaehlte Themengruppe, damit alle Zurueck-/
  // "Anderes Thema"-Buttons ohne Argument wieder dieselbe Gruppe zeigen.
  // Aktuell gibt es nur noch 'rad' (die LK-Vorbereitung mit Gruppe 'lk' wurde
  // 27.09.2026 entfernt) - GRUPPEN_INFO bleibt trotzdem ein Objekt statt
  // fixer Werte, falls spaeter eine weitere Themengruppe dazukommt.
  // Geometrie-Lernkarten (11.11.2026): Inhalt und Bilder kommen aus geometrie.js (Geometrie.lernkartenTablet), hier nur die Stapel-Liste.
  const GEO_STAPEL = { geo_erkennen: 'Linien erkennen', geo_lage: 'Senkrecht oder parallel?', geo_vierecke: 'Vierecke erkennen', geo_merkmale: 'Merkmale', geo_schreiben: 'Aufschreiben und messen', geo_zeichnen: 'Im Heft zeichnen' };
  Object.keys(GEO_STAPEL).forEach(id => { LERNTHEMEN[id] = { gruppe: 'geo', titel: GEO_STAPEL[id], icon: 'geometrie', karten: () => (typeof Geometrie !== 'undefined' ? Geometrie.lernkartenTablet(id) : []), bewertung: true }; });
  // Musik-Lernkarten (15.11.2026): Inhalt und Notenbilder aus musik.js (Musik.lernkartenTablet), hier nur die Stapel-Liste.
  // Titel müssen zu musik.js passen (prüft tests/pruefe_lernstand.js).
  const MUSIK_STAPEL = { musik_metrum: 'Metrum, Takt & Rhythmus', musik_aufbau: 'Aufbau einer Note', musik_noten: 'Notenwerte', musik_pausen: 'Pausenwerte',
    musik_aufpassen: 'Aufpassen: Verwechsler', musik_tante: 'Tante Ta und die Titis', musik_notenhaus: 'Das Notenhaus', musik_takte: 'Takte zählen' };
  Object.keys(MUSIK_STAPEL).forEach(id => { LERNTHEMEN[id] = { gruppe: 'musik', titel: MUSIK_STAPEL[id], icon: 'musik', karten: () => (typeof Musik !== 'undefined' ? Musik.lernkartenTablet(id) : []), bewertung: true }; });
  // „Falsche Karten“ für jede Fachgruppe (30.11.2026, wie rad_falsch): nur die Karten, die Max noch nicht sicher kann.
  ['wald', 'musik', 'geo', 'sport', 'luther'].forEach(g => {
    LERNTHEMEN[g + '_falsch'] = { gruppe: g, titel: 'Falsche Karten wiederholen', icon: 'drehen', karten: () => sammleFalscheKarten(g), bewertung: true, falsch: true };
  });
  const istFalschStapel = thema => !!(LERNTHEMEN[thema] && LERNTHEMEN[thema].falsch);
  /** Lernart für den Hof-Bonus, zu der ein Stapel zählt (siehe ferientraining.js), sonst null. */
  const RUNDE_FUER_GRUPPE = { geo: 'geometrie_karten', sport: 'sport_karten', musik: 'musik_karten', wald: 'wald_karten' };
  // Falsch-Stapel zaehlen nicht fuer den Tagespunkt: sonst waere die Tagesrunde mit wenigen Karten erledigt.
  const tagesPunktFuer = (thema) => (LERNTHEMEN[thema] && !LERNTHEMEN[thema].falsch && RUNDE_FUER_GRUPPE[LERNTHEMEN[thema].gruppe]) || null;

  let themenGruppe = 'geo';
  const GRUPPEN_INFO = {
    // vorrang: Wald-Stapel zuerst in der Empfehlung, solange die LK ansteht - ACHTUNG nach der LK entfernen
    wald: { titel: 'Heimat &amp; Sachkunde: Der Wald', text: 'Für deine LK in Heimat und Sachkunde. Wähl einen Stapel aus, überleg dir die Antwort und dreh dann um. Danach markierst du selbst, ob du es gewusst hast.', zurueck: 'Heimatkunde.renderMenu()', vorrang: true },
    musik: { titel: 'Musik: Noten &amp; Pausen', text: 'Wähl einen Stapel aus. Überleg dir die Antwort, dreh dann um und markier selbst, ob du es gewusst hast.', zurueck: 'Musik.renderMenu()' },
    geo: { titel: 'Geometrie-Lernkarten', text: 'Wähl einen Stapel aus. Schau dir das Bild genau an, überleg dir die Antwort und dreh dann um. Danach markierst du selbst, ob du es gewusst hast.', zurueck: 'Mathe.renderMenu()' },
    rad: { titel: 'Radfahrausbildung', text: 'Wähl ein Thema aus - nach dem Umdrehen markierst du selbst, ob du es gewusst hast.', zurueck: 'Heimatkunde.renderMenu()' },
    sport: { titel: 'Sport: Erwärmung', text: 'Lerne die Erwärmung für den Sportunterricht - nach dem Umdrehen markierst du selbst, ob du es gewusst hast.', zurueck: 'App.gotoHome()' },
    // 15.11.2026: Luther gestrichen (Arbeit geschrieben), vorrang entfernt
    luther: { titel: 'Martin Luther', text: 'Für deine Arbeit über Martin Luther. Wähl ein Thema aus - nach dem Umdrehen markierst du selbst, ob du es gewusst hast.', zurueck: 'Heimatkunde.renderMenu()' }
  };

  function starteThemenwahl(gruppe) {
    if (gruppe) themenGruppe = gruppe;
    const gi = GRUPPEN_INFO[themenGruppe];
    // Je Stapel der Stand (✓ sitzt / x von y sicher / neu) und ein Stern am empfohlenen Stapel (08.11.2026)
    let staende = {}, stern = null;
    try {
      const liste = alleStapel();
      liste.forEach(s => { staende[s.id] = s; });
      stern = empfohlenInGruppe(themenGruppe, liste);
    } catch (e) { staende = {}; }
    // „Falsche Karten“ zuerst und nur, wenn es welche gibt (30.11.2026), mit ihrer Anzahl.
    const themen = Object.keys(LERNTHEMEN).filter(key => LERNTHEMEN[key].gruppe === themenGruppe);
    const falschZahl = {};
    themen.filter(key => LERNTHEMEN[key].falsch).forEach(key => { falschZahl[key] = sammleFalscheKarten(themenGruppe).length; });
    const reihenfolge = themen.filter(key => LERNTHEMEN[key].falsch && falschZahl[key] > 0).concat(themen.filter(key => !LERNTHEMEN[key].falsch));
    const karten = reihenfolge.map(key => {
      const t = LERNTHEMEN[key];
      const zeile = t.falsch
        ? `<span class="sub-stand sub-stand-uebt">${falschZahl[key]} ${falschZahl[key] === 1 ? 'Karte sitzt' : 'Karten sitzen'} noch nicht</span>`
        : standZeile(staende[key], key === stern);
      return `<div class="sub-card${key === stern ? ' sub-empfohlen' : ''}" onclick="Heimatkunde.starteLernkarten('${key}')"><span class="sub-icon">${Icons.svg(t.icon)}</span><span class="sub-label">${t.titel}${zeile}</span></div>`;
    }).join('');
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="${gi.zurueck}">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">${gi.titel}</div>
      <div class="lese-text">${gi.text}</div>
      <div class="sub-grid">${karten}</div>
    `);
  }

  // Reine Lernkarten (Umdrehen per Tap) - KEIN Eintippen, KEINE Auto-Bewertung.
  // Uli hoert Max die Fakten selbst ab, siehe ACHTUNG-Kommentar oben.
  let lkSession = null;
  let lkUmgedreht = false;

  // "heimatkunde-<thema>" als Storage.getOffeneSession-Schluessel (nur fuer
  // bewertung:true-Themen genutzt) - eigener Schluessel pro Thema, da die
  // rad_*-Themen unabhaengig voneinander unterbrochen/fortgesetzt werden
  // koennen.
  function aktivitaetFuerThema(thema) { return 'heimatkunde-' + thema; }

  // Setzt eine unterbrochene bewertung:true-Sitzung fort, WENN eine vom
  // selben Kalendertag existiert (siehe Storage.getOffeneSession - am
  // naechsten Tag wird bewusst neu angefangen, gleiches Prinzip wie bei
  // Mathe.starteMalfolgenKarten). Anders als dort wird hier nicht neu aus
  // einem Pool gezogen, sondern das GESAMTE damalige Kartendeck (inkl. der
  // durch Gewichtung mehrfach vorkommenden Karten) 1:1 weiterverwendet - bei
  // nur 5-16 Basiskarten pro Thema ist das einfacher und genauer als
  // Malfolgens Pool-Nachziehen, das fuer 100 Fakten gebaut wurde (06.09.2026,
  // Uli-Wunsch "Lernstand ... gespeichert").
  //
  // rad_falsch (27.09.2026) braucht denselben Fortsetzen-Mechanismus, aber
  // beim NEUEN Deck-Aufbau baueFalscheKartenDeck() statt baueBewertetesKarten-
  // deck(thema, ...) - siehe Kommentar dort. Zusaetzlich: hat Max aktuell gar
  // keine falschen Karten, gibt es keine sinnvolle Sitzung zu starten -
  // renderKeineFalschenKarten() zeigt dann eine freundliche Leer-Meldung statt
  // einer kaputten 0-Karten-Sitzung.
  // ---- Ferientraining-Tageskarten (11.10.2026, Uli-Wunsch): Max lernt jeden Tag
  // 30 Karten aus den AKTIVEN Radfahr-Stapeln. Aktiv sind zunaechst die ersten 4
  // Stapel (Reihenfolge = LERNTHEMEN); sobald Max ALLE Karten der aktiven Stapel
  // sicher kann (2x in Folge richtig, siehe lernkartenStatus), kommt der naechste
  // Stapel dazu, bis alle Stapel dran sind. Gewichtung wie sonst: schwache
  // Karten oefter. Ergebnisse gehen an die Statistik des Herkunftsstapels
  // (_quellThema/_quellIdx, wie bei rad_falsch). ----
  const START_STAPEL = 4;
  const TAGESKARTEN_THEMA = 'rad_tag';
  /** So oft kommt eine nicht gewusste Karte in derselben Runde hinten noch einmal (30.11.2026). */
  const WIEDERHOLUNGEN_JE_KARTE = 2;
  /** So oft in Folge gewusst, bis eine Karte den Stapel „Falsche Karten“ verlässt (30.11.2026, Uli: „mehrmals richtig“). */
  const FALSCH_RAUS_AB = 3;
  /** Raus aus „Falsche Karten“: FALSCH_RAUS_AB Mal in Folge gewusst UND nicht alles am selben Tag (30.11.2026, Uli:
   *  mindestens zwei Tage - am selben Nachmittag weiss Max die Rueckseite noch aus dem Kurzzeitgedaechtnis).
   *  Ohne serieAb (Serie stammt von vor dieser Regel) zaehlt nur die Anzahl. */
  function verlaesstFalschStapel(stat) {
    return (stat.serie || 0) >= FALSCH_RAUS_AB && (!stat.serieAb || stat.serieAb !== stat.serieBis);
  }

  function radThemen() {
    return Object.keys(LERNTHEMEN).filter(k => LERNTHEMEN[k].gruppe === 'rad' && !LERNTHEMEN[k].falsch);
  }

  // Karte "kann Max" = beim letzten Mal richtig (serie >= 1)
  function kartenKann(stat) { return !!(stat && (stat.serie || 0) >= 1); }
  const WEITER_ANTEIL = 0.8; // "die meisten": ab 80 % der aktiven Karten kommt der naechste Stapel

  function stapelZaehlung(keys) {
    let kann = 0, gesamt = 0;
    keys.forEach(key => {
      const stats = Storage.getLernkartenStats(key);
      LERNTHEMEN[key].karten().forEach((_, i) => { gesamt++; if (kartenKann(stats[i])) kann++; });
    });
    return { kann, gesamt };
  }

  // Mindestens so viele Stapel, dass der Kartenvorrat doppelt so gross ist wie die Tageskarten (23.10.2026, Uli: bei den vielen Karten
  // soll mehr Abwechslung sein) - bei 30 Karten am Tag also ca. 60 Karten statt der frueheren 4 Stapel mit 37 Karten.
  function startStapelAnzahl(liste) {
    let n = Math.min(START_STAPEL, liste.length), summe = 0;
    liste.slice(0, n).forEach(k => { summe += LERNTHEMEN[k].karten().length; });
    while (n < liste.length && summe < 2 * TAGESKARTEN_ANZAHL) { summe += LERNTHEMEN[liste[n]].karten().length; n++; }
    return n;
  }
  function aktiveStapel() {
    const liste = radThemen();
    let n = startStapelAnzahl(liste);
    while (n < liste.length) {
      const z = stapelZaehlung(liste.slice(0, n));
      if (z.gesamt === 0 || z.kann / z.gesamt < WEITER_ANTEIL) break;
      n++;
    }
    return liste.slice(0, n);
  }

  function stapelText() {
    const aktive = aktiveStapel();
    const z = stapelZaehlung(aktive);
    return `${aktive.length} von ${radThemen().length} Stapeln aktiv · ${z.kann} von ${z.gesamt} Karten gekonnt`;
  }

  /** Stand des Stapel-Aufbaus fuer Papas Verlaufs-Ansicht (siehe FernSync.meldeLernsetErledigt). */
  function aufbauInfo() {
    const aktive = aktiveStapel();
    const z = stapelZaehlung(aktive);
    return { stapel: aktive.map(k => LERNTHEMEN[k].titel), stapelGesamt: radThemen().length, kann: z.kann, gesamt: z.gesamt };
  }

  // n verschiedene Karten, gewichtet gezogen (ohne Zuruecklegen)
  // Tageskarten: 30 am Tag (Uli 23.10.2026: "belasse es bei 30"). Damit nicht jeden Tag dieselben kommen, gibt es mehr aktive Stapel (siehe
  // startStapelAnzahl) und jede Karte bekommt einen Abstands-Faktor nach dem Tag der letzten Abfrage (Storage-Rotation):
  // heute schon dran = nie wieder, gestern = selten, vorgestern = halbe Chance, danach/nie = volle Chance. Karten, die Max noch nicht
  // sicher kann (falsch markiert, Serie < 2), kommen frueher wieder.
  const TAGESKARTEN_ANZAHL = 30;
  function tagesNummer() { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000); }
  function abstandsFaktor(alter, schwach) {
    if (alter === Infinity) return 1.5;
    const f = alter <= 0 ? 0 : alter === 1 ? 0.12 : alter === 2 ? 0.5 : 1;
    return schwach ? Math.max(f, alter <= 0 ? 0 : 0.7) : f;
  }
  // Neue Karten kommen Stueck fuer Stueck dazu (Uli 23.10.2026: "er soll die neuen nach und nach mit den alten lernen"): "neu" = Max hat die
  // Karte noch nie gesehen (keine Statistik, nie als Tageskarte gezogen). Hoechstens NEU_PRO_TAG neue am Tag, der Rest sind Karten, die er
  // schon kennt (schwache und lange nicht gefragte zuerst). Neue kommen in der Reihenfolge der Stapel, damit Zusammengehoeriges beisammen bleibt.
  const NEU_PRO_TAG = 8;
  function baueTageskartenDeck(anzahl) {
    const alt = [], neu = [], heute = tagesNummer();
    aktiveStapel().forEach(key => {
      const stats = Storage.getLernkartenStats(key);
      LERNTHEMEN[key].karten().forEach((karte, i) => {
        const letzte = Storage.rotationWert('rad_tag', key + ':' + i);
        const s = stats[i];
        const eintrag = { karte: { front: karte.front, back: karte.back, _quellThema: key, _quellIdx: i }, key: key + ':' + i, w: 0 };
        if (!s && !letzte) { neu.push(eintrag); return; }
        const alter = letzte ? heute - letzte : Infinity;
        const schwach = !!(s && (s.falsch || 0) > 0 && (s.serie || 0) < 2);
        eintrag.w = Math.max(gewichtFuerLernkartenStat(s) * abstandsFaktor(alter, schwach), 0);
        alt.push(eintrag);
      });
    });
    const gezogen = [];
    const nimm = p => { gezogen.push(p.karte); Storage.rotationSetzeWert('rad_tag', p.key, heute); };
    // 1) neue Karten: heute noch freies Kontingent (zaehlt auch frueher am Tag eingefuehrte mit)
    if (Storage.rotationWert('rad_neu', 'tag') !== heute) { Storage.rotationSetzeWert('rad_neu', 'tag', heute); Storage.rotationSetzeWert('rad_neu', 'n', 0); }
    let neuHeute = Storage.rotationWert('rad_neu', 'n');
    // Gibt es zu wenige bekannte Karten, um den Tag zu fuellen, muessen mehr neue her (z.B. ganz am Anfang)
    const brauchtNeu = Math.max(0, anzahl - alt.length);
    const neuZiel = Math.min(neu.length, Math.max(NEU_PRO_TAG - neuHeute, brauchtNeu, 0), anzahl);
    for (let k = 0; k < neuZiel; k++) { nimm(neu[k]); neuHeute++; }
    Storage.rotationSetzeWert('rad_neu', 'n', neuHeute);
    // 2) bekannte Karten, gewichtet (Karten mit Gewicht 0 = heute schon dran, nur wenn sonst nichts uebrig ist)
    const pool = alt.slice();
    while (gezogen.length < anzahl && pool.length > 0) {
      const summe = pool.reduce((t, p) => t + p.w, 0);
      let idx;
      if (summe <= 0) idx = Math.floor(Math.random() * pool.length);
      else { let ziel = Math.random() * summe; idx = pool.findIndex(p => (ziel -= p.w) <= 0); if (idx < 0) idx = pool.length - 1; }
      nimm(pool.splice(idx, 1)[0]);
    }
    // 3) immer noch nicht voll (kaum bekannte Karten): mit weiteren neuen auffuellen
    for (let k = neuZiel; k < neu.length && gezogen.length < anzahl; k++) { nimm(neu[k]); neuHeute++; Storage.rotationSetzeWert('rad_neu', 'n', neuHeute); }
    return shuffle(gezogen);
  }

  function starteTagesLernkarten() {
    const aktivitaet = aktivitaetFuerThema(TAGESKARTEN_THEMA);
    const offen = Storage.getOffeneSession(aktivitaet);
    if (offen && Array.isArray(offen.karten) && offen.index > 0 && offen.index < offen.karten.length) {
      lkSession = {
        thema: TAGESKARTEN_THEMA, titel: 'Radfahren – Tageskarten', bewertung: true, karten: mitAktuellenTexten(offen.karten, TAGESKARTEN_THEMA), index: offen.index,
        richtig: offen.richtig || 0, sterne: offen.sterne || 0, verlauf: offen.verlauf || []
      };
    } else {
      const karten = baueTageskartenDeck(Ferientraining.restAnzahl('heimat_lernkarten', TAGESKARTEN_ANZAHL));
      lkSession = { thema: TAGESKARTEN_THEMA, titel: 'Radfahren – Tageskarten', bewertung: true, karten, index: 0, richtig: 0, sterne: 0, verlauf: [] };
    }
    App.setLastStarter(starteTagesLernkarten);
    renderLernkarte();
  }

  // Angefangener Stapel: beim Fortsetzen die AKTUELLEN Kartentexte nehmen, Fortschritt (Reihenfolge, Stelle, Sterne,
  // Wiederholungen) bleibt (17.11.2026, Uli: nach der Korrektur „Taa“ -> „Tao“ zeigte der am selben Tag angefangene
  // Musik-Stapel trotz Update und Neustart weiter die alten Texte, weil die offene Sitzung die Karten 1:1 speichert).
  // Zuordnung: Karten aus gemischten Stapeln über _quellThema/_quellIdx, sonst über _idx im eigenen Stapel.
  function mitAktuellenTexten(karten, thema) {
    const quellen = {};
    const quelle = t => quellen[t] || (quellen[t] = (LERNTHEMEN[t] ? LERNTHEMEN[t].karten() : []));
    return karten.map(k => {
      if (!k || typeof k !== 'object') return k;
      const neu = k._quellThema !== undefined ? quelle(k._quellThema)[k._quellIdx]
        : (k._idx !== undefined && !istFalschStapel(thema) ? quelle(thema)[k._idx] : null);
      return neu ? Object.assign({}, k, neu) : k;
    });
  }

  function starteLernkarten(thema) {
    if (thema === TAGESKARTEN_THEMA) { starteTagesLernkarten(); return; }
    const info = LERNTHEMEN[thema];
    if (info.bewertung) {
      const offen = Storage.getOffeneSession(aktivitaetFuerThema(thema));
      if (offen && Array.isArray(offen.karten) && offen.index > 0 && offen.index < offen.karten.length) {
        // angefangene Runde: übrige Karten auf die heutige Kopienzahl kürzen (19.11.2026, sonst läuft ein alter langer Stapel weiter)
        let karten = mitAktuellenTexten(offen.karten, thema);
        if (!istFalschStapel(thema)) {
          const stats = Storage.getLernkartenStats(thema), schonDrin = {};
          const rest = karten.slice(offen.index).filter(k => k._wiederholung || typeof k._idx !== 'number' || (schonDrin[k._idx] = (schonDrin[k._idx] || 0) + 1) <= kopienFuerStat(stats[k._idx]));
          if (rest.length) karten = karten.slice(0, offen.index).concat(rest);
        }
        lkSession = {
          thema, titel: info.titel, bewertung: true, karten, index: offen.index,
          richtig: offen.richtig || 0, sterne: offen.sterne || 0, verlauf: offen.verlauf || []
        };
      } else {
        const karten = info.falsch ? baueFalscheKartenDeck(info.gruppe) : baueBewertetesKartendeck(thema, info.karten());
        if (karten.length === 0) {
          renderKeineFalschenKarten();
          return;
        }
        lkSession = { thema, titel: info.titel, bewertung: true, karten, index: 0, richtig: 0, sterne: 0, verlauf: [] };
      }
    } else {
      const karten = shuffle(info.karten());
      lkSession = { thema, titel: info.titel, bewertung: false, karten, index: 0, richtig: 0, sterne: 0, verlauf: [] };
    }
    App.setLastStarter(() => starteLernkarten(thema));
    renderLernkarte();
  }

  function renderKeineFalschenKarten() {
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Heimatkunde.starteThemenwahl()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Klasse! 🎉</div>
      <div class="lese-text">Du hast aktuell keine falschen Karten zum Wiederholen - mach einfach in den anderen Themen weiter.</div>
    `);
  }

  function renderLernkarte() {
    lkUmgedreht = false;
    const karte = lkSession.karten[lkSession.index];
    const nr = lkSession.index + 1;
    const total = lkSession.karten.length;
    const bewertungHtml = lkSession.bewertung
      ? `<div class="btn-bewertung btn-falsch" onclick="Heimatkunde.bewerteLernkarte(false)">✘ Nicht gewusst</div>
         <div class="btn-bewertung btn-richtig" onclick="Heimatkunde.bewerteLernkarte(true)">✔ Richtig gewusst</div>`
      : `<div class="btn-primary" onclick="Heimatkunde.naechsteLernkarte()">Weiter ➜</div>`;
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Heimatkunde.starteThemenwahl()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="progress-row"><span>Karte ${nr} / ${total}</span><span>${lkSession.titel.toUpperCase()}</span></div>
      <div class="karteikarte" onclick="Heimatkunde.karteUmdrehen()">
        <div class="karteikarte-inner" id="karteikarte-inner">
          <div class="karteikarte-seite karteikarte-vorne">
            <div class="lernkarte-text">${karte.front}</div>
            <div class="karteikarte-hinweis">Tippen zum Umdrehen</div>
          </div>
          <div class="karteikarte-seite karteikarte-hinten">
            <div class="lernkarte-text">${karte.back}</div>
            <div class="karteikarte-hinweis">Tippen: zurück zur Frage</div>
          </div>
        </div>
      </div>
      <div class="karteikarte-bewertung" id="karteikarte-bewertung">
        ${bewertungHtml}
      </div>
    `);
  }

  // Nach dem ersten Umdrehen erscheint die Bewertung; die Karte laesst sich danach beliebig oft hin- und herdrehen
  function karteUmdrehen() {
    const inner = document.getElementById('karteikarte-inner');
    if (!inner) return;
    if (lkUmgedreht) { inner.classList.toggle('umgedreht'); return; }
    lkUmgedreht = true;
    inner.classList.add('umgedreht');
    document.getElementById('karteikarte-bewertung').classList.add('sichtbar');
  }

  // Gemeinsamer "naechste Karte oder fertig"-Schritt fuer beide Lernkarten-
  // Arten (reines Umdrehen mit "Weiter"-Button vs. bewertung:true-Themen).
  function rueckeZurNaechstenKarteVor() {
    lkSession.index++;
    if (lkSession.index >= lkSession.karten.length) {
      renderLernkartenErgebnis();
    } else {
      renderLernkarte();
    }
  }

  function naechsteLernkarte() {
    if (!lkUmgedreht) return;
    rueckeZurNaechstenKarteVor();
  }

  // Nur fuer bewertung:true-Themen - Max markiert nach dem Umdrehen selbst
  // richtig/falsch, wie bei Mathe.bewerteMalfolgenKarte. Storage.melde-
  // LernkartenErgebnis wirkt sich erst in KUENFTIGEN Sitzungen aus
  // (haeufigere Wiedervorlage ueber baueBewertetesKartendeck), nicht sofort
  // in dieser Sitzung - gleiches Prinzip wie bei den Malfolgen. Zusaetzlich
  // wird nach jeder Karte der Zwischenstand gespeichert (siehe starteLern-
  // karten/aktivitaetFuerThema), damit ein unterbrochener Durchlauf (App zu,
  // Tablet gesperrt) an derselben Stelle weitergeht statt neu anzufangen.
  //
  // In rad_falsch (27.09.2026) tragen die Karten _quellThema/_quellIdx (siehe
  // sammleFalscheRadKarten) - das Ergebnis muss dann an die STATISTIK DES
  // HERKUNFTSTHEMAS gemeldet werden, nicht an eine eigene 'rad_falsch'-
  // Statistik, sonst wuerde die Fortschritts-Uebersicht des Herkunftsthemas
  // nichts von der Wiederholung hier erfahren und die Karte wuerde nie aus
  // rad_falsch verschwinden, egal wie oft Max sie hier richtig markiert.
  function bewerteLernkarte(korrekt) {
    if (!lkUmgedreht) return;
    const karte = lkSession.karten[lkSession.index];
    const zielThema = karte._quellThema || lkSession.thema;
    const zielIdx = karte._quellThema ? karte._quellIdx : karte._idx;
    Storage.meldeLernkartenErgebnis(zielThema, zielIdx, korrekt);
    if (tagesPunktFuer(lkSession.thema) && !karte._wiederholung) Ferientraining.melde(tagesPunktFuer(lkSession.thema), korrekt);
    const gained = Storage.addAntwort('heimat', korrekt, 1);
    if (korrekt) { lkSession.richtig++; lkSession.sterne += gained; }
    lkSession.verlauf.push({ frage: textOhneBild(karte.front), ergebnis: korrekt ? 'richtig' : 'falsch' });
    App.updateTopbar();
    // Tageskarten: fuer jede nicht gewusste Karte kommt eine weitere dazu (ein paar
    // Karten spaeter nochmal), wie bei den Quiz-Aufgaben (wiederholeFalsche).
    if (!korrekt && lkSession.thema === TAGESKARTEN_THEMA) {
      lkSession.karten.splice(Math.min(lkSession.karten.length, lkSession.index + 4), 0, Object.assign({}, karte, { _wiederholung: true }));
    } else if (!korrekt && (karte._wiederholt || 0) < WIEDERHOLUNGEN_JE_KARTE) {
      // Alle anderen Stapel (30.11.2026, Uli: "die falschen ... noch mal hinten anhaengen"): eine nicht
      // gewusste Karte kommt am Ende des Stapels noch einmal - je Karte hoechstens WIEDERHOLUNGEN_JE_KARTE
      // Mal pro Runde, damit eine schwere Karte nicht endlos kreist. _wiederholung: kein zweiter
      // Ferientraining-Punkt und beim Fortsetzen nicht wegkuerzen (starteLernkarten).
      lkSession.karten.push(Object.assign({}, karte, { _wiederholung: true, _wiederholt: (karte._wiederholt || 0) + 1 }));
    }
    lkSession.index++;
    const aktivitaet = aktivitaetFuerThema(lkSession.thema);
    if (lkSession.index >= lkSession.karten.length) {
      Storage.loescheOffeneSession(aktivitaet);
      renderLernkartenErgebnis();
    } else {
      Storage.setOffeneSession(aktivitaet, {
        karten: lkSession.karten, index: lkSession.index,
        richtig: lkSession.richtig, sterne: lkSession.sterne, verlauf: lkSession.verlauf
      });
      renderLernkarte();
    }
  }

  function renderLernkartenErgebnis() {
    if (tagesPunktFuer(lkSession.thema)) Ferientraining.abschluss(tagesPunktFuer(lkSession.thema));
    if (!lkSession.bewertung) {
      App.render(`
        <div class="back-row"><span class="back-btn" onclick="Heimatkunde.starteThemenwahl()">${Icons.svg('zurueck')} Zurück</span></div>
        <div class="welcome">Geschafft! 🎉</div>
        <div class="lese-text">Du hast alle Karten zu "${lkSession.titel}" durchgesehen.</div>
        <div class="weiter-row">
          <span class="btn-primary" onclick="Heimatkunde.starteLernkarten('${lkSession.thema}')">Nochmal von vorne</span>
          <span class="btn-primary" style="margin-left:12px;" onclick="Heimatkunde.starteThemenwahl()">Anderes Thema</span>
        </div>
      `);
      return;
    }
    const total = lkSession.karten.length;
    const emoji = lkSession.richtig === total ? '🏆' : lkSession.richtig / total >= 0.7 ? '🎉' : '🙂';
    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Heimatkunde.starteThemenwahl()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="result-card">
        <div class="result-emoji">${emoji}</div>
        <div class="result-title">${lkSession.richtig} von ${total} gewusst!</div>
        <div class="result-sterne">Du hast ${lkSession.sterne} ⭐ verdient</div>
        ${tagesPunktFuer(lkSession.thema) ? Ferientraining.rueckkehrButtonHtml() : ''}
        <div class="btn-primary" onclick="Heimatkunde.starteLernkarten('${lkSession.thema}')">Nochmal üben</div>
        ${lkSession.thema === TAGESKARTEN_THEMA ? '' : `<div class="btn-primary" style="background:var(--accent-soft);color:var(--accent-dark);" onclick="Heimatkunde.renderLernkartenUebersicht('${lkSession.thema}')">Fortschritt ansehen</div>`}
        <div class="btn-primary" style="background:var(--muted);color:var(--ink);" onclick="Heimatkunde.starteThemenwahl()">Anderes Thema</div>
      </div>
    `);
    FernSync.meldeLernsetErledigt(`${lkSession.titel} lernen`, `${lkSession.richtig} von ${total} gewusst`, lkSession.sterne, 'heimat', lkSession.verlauf);
  }

  // ---- Fortschritts-Uebersicht fuer bewertung:true-Themen, Pendant zu
  // Mathe.renderMalfolgenUebersicht: pro Karte ein farbiger Punkt je nachdem,
  // wie oft sie zuletzt in Folge richtig war (gleiche Status-Logik wie
  // malfolgenFaktStatus dort). Rein informativ, keine eigene Logik/Punkte. ----
  function lernkartenStatus(stat) {
    if (!stat) return 'neu';
    return (stat.serie || 0) >= 2 ? 'sicher' : 'uebung';
  }

  function renderLernkartenUebersicht(thema) {
    const info = LERNTHEMEN[thema];
    const karten = info.karten();
    let sicher = 0;
    // rad_falsch hat keine eigene Statistik (siehe sammleFalscheRadKarten) -
    // pro Karte wird stattdessen die Statistik ihres Herkunftsthemas
    // nachgeschlagen (_quellThema/_quellIdx).
    const zeilenHtml = karten.map((karte, i) => {
      const stat = karte._quellThema
        ? Storage.getLernkartenStats(karte._quellThema)[karte._quellIdx]
        : Storage.getLernkartenStats(thema)[i];
      const status = lernkartenStatus(stat);
      if (status === 'sicher') sicher++;
      return `<div class="uebersicht-heimat-zeile">
        <span class="uebersicht-punkt uebersicht-punkt-${status}"></span>
        <span class="uebersicht-heimat-text">${textOhneBild(karte.front)}</span>
      </div>`;
    }).join('');
    const gesamt = karten.length;
    const alleSicher = gesamt > 0 && sicher === gesamt;

    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Heimatkunde.starteThemenwahl()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Dein Fortschritt bei "${info.titel}"</div>
      ${alleSicher ? `<div class="uebersicht-banner-fertig">🎉 Du kannst alles bei "${info.titel}" sicher!</div>` : ''}
      <div class="lese-text"><strong>${sicher} von ${gesamt}</strong> Karten sitzen sicher.</div>
      <div class="uebersicht-legende">
        <span><span class="uebersicht-punkt uebersicht-punkt-sicher"></span> sitzt sicher</span>
        <span><span class="uebersicht-punkt uebersicht-punkt-uebung"></span> wird noch geübt</span>
        <span><span class="uebersicht-punkt uebersicht-punkt-neu"></span> noch nie dran gewesen</span>
      </div>
      <div class="uebersicht-liste">${zeilenHtml}</div>
    `);
  }

  function starteVerkehrszeichen() {
    const cards = zeichen.map(z =>
      `<div class="sign-card">
         ${img(z.datei)}
         <div class="sign-name">${z.name}</div>
         <div class="sign-bedeutung">${z.bedeutung}</div>
       </div>`
    ).join('');

    App.render(`
      <div class="back-row"><span class="back-btn" onclick="Heimatkunde.renderMenu()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Schau dir die Verkehrszeichen gut an</div>
      <div class="sign-grid">${cards}</div>
      <div class="weiter-row"><span class="btn-primary" onclick="Heimatkunde.starteQuiz()">Zum Quiz ➜</span></div>
    `);
  }

  function genVerkehrszeichenFragen() {
    const ausgewaehlt = pickN(zeichen, Math.min(anzahlProQuiz(), zeichen.length));
    return ausgewaehlt.map(z => {
      const falscheNamen = zeichen.filter(x => x.name !== z.name).map(x => x.name);
      const distraktoren = pickN(falscheNamen, 2);
      const optionen = shuffle([z.name, ...distraktoren]);
      return {
        typ: 'mc',
        frage: img(z.datei) + '<div style="margin-top:10px;">Was bedeutet dieses Schild?</div>',
        optionen: optionen,
        richtigIndex: optionen.indexOf(z.name)
      };
    });
  }

  function starteQuiz() {
    // Fragen-Generierung MUSS innerhalb des Closures passieren, nicht davor -
    // sonst wuerde "Nochmal ueben" (App.restartLast) immer dieselbe bereits
    // berechnete Auswahl/Reihenfolge erneut abspielen statt neu zu mischen.
    const starter = () => App.startQuizSession('heimat', genVerkehrszeichenFragen(), { titel: 'Verkehrszeichen-Quiz', pensumFach: 'heimat' });
    App.setLastStarter(starter);
    starter();
  }

  // ===========================================================================
  // Lernstand je Stapel + Empfehlung (08.11.2026, Uli: "sehen, welchen Stapel Max auf seinem Tablet gut kann und
  // Empfehlungen, welchen er als naechstes machen soll bzw. noch ueben muss" - in Papas Eltern-App UND fuer Max als
  // ✓/★ in der Themenwahl). Eine Karte "sitzt" ab 2x in Folge gewusst (lernkartenStatus 'sicher'), "wackelt" =
  // schon geuebt, aber noch nicht sicher. Ein Stapel "sitzt", wenn alle Karten sitzen.
  // Empfehlung: (1) noch ueben = angefangene Stapel, die meisten wackeligen Karten zuerst; (2) als Naechstes = je
  // Gruppe der erste noch nicht angefangene Stapel (Reihenfolge wie im Heft); (3) mal wieder wiederholen = sitzt,
  // aber laenger als WIEDERHOLEN_NACH_TAGEN nicht geuebt. Gruppen mit vorrang:true (GRUPPEN_INFO) jeweils zuerst.
  // Die Rechnung laeuft NUR hier auf dem Tablet; FernSync schickt das Ergebnis (lernstandBericht) an den Pi.
  // ===========================================================================
  const WIEDERHOLEN_NACH_TAGEN = 14;
  // 15.11.2026: Luther und Radfahren gestrichen - zählen nicht mehr im Lernstand und in der Empfehlung
  const STAPEL_GRUPPEN = ['wald', 'musik', 'sport', 'geo'];

  function stapelStand(id, titel, gruppe, anzahl, stats, zuletzt) {
    let sicher = 0, wackelig = 0, neu = 0;
    for (let i = 0; i < anzahl; i++) {
      const s = lernkartenStatus(stats[i]);
      if (s === 'sicher') sicher++; else if (s === 'uebung') wackelig++; else neu++;
    }
    const status = neu === anzahl ? 'neu' : (sicher === anzahl ? 'sitzt' : 'uebt');
    return { id, titel, gruppe, gesamt: anzahl, sicher, wackelig, neu, status, zuletzt: zuletzt || null };
  }

  /** Alle Lernkarten-Stapel am Tablet mit Stand: Wald, Musik, Sport, Geometrie, Grundbegriffe. */
  function alleStapel() {
    const liste = [];
    STAPEL_GRUPPEN.forEach(g => Object.keys(LERNTHEMEN).filter(k => LERNTHEMEN[k].gruppe === g && !LERNTHEMEN[k].falsch).forEach(k => {
      liste.push(stapelStand(k, LERNTHEMEN[k].titel, g, LERNTHEMEN[k].karten().length, Storage.getLernkartenStats(k), Storage.getLernkartenZuletzt(k)));
    }));
    if (typeof Grundbegriffe !== 'undefined' && Grundbegriffe.DECKS) {
      Object.keys(Grundbegriffe.DECKS).forEach(f => {
        const d = Grundbegriffe.DECKS[f];
        liste.push(stapelStand(d.stat, d.titel, 'grundbegriffe', d.karten.length, Storage.getLernkartenStats(d.stat), Storage.getLernkartenZuletzt(d.stat)));
      });
    }
    return liste;
  }

  function tageSeit(datum) {
    const d = new Date(datum + 'T12:00:00'), h = new Date(Storage.getHeutigesDatum() + 'T12:00:00');
    return Math.round((h - d) / 86400000);
  }

  function empfehlung(liste) {
    const vorrang = s => (GRUPPEN_INFO[s.gruppe] && GRUPPEN_INFO[s.gruppe].vorrang ? 0 : 1);
    const gruppenRang = s => { const i = STAPEL_GRUPPEN.indexOf(s.gruppe); return i < 0 ? STAPEL_GRUPPEN.length : i; };
    const ueben = liste.filter(s => s.status === 'uebt')
      .sort((a, b) => vorrang(a) - vorrang(b) || b.wackelig - a.wackelig || (a.sicher / a.gesamt) - (b.sicher / b.gesamt));
    const naechste = [], gesehen = new Set();
    liste.slice().sort((a, b) => vorrang(a) - vorrang(b) || gruppenRang(a) - gruppenRang(b)).forEach(s => {
      if (s.status === 'neu' && !gesehen.has(s.gruppe)) { gesehen.add(s.gruppe); naechste.push(s); }
    });
    const wiederholen = liste.filter(s => s.status === 'sitzt' && s.zuletzt && tageSeit(s.zuletzt) >= WIEDERHOLEN_NACH_TAGEN)
      .sort((a, b) => (a.zuletzt < b.zuletzt ? -1 : 1));
    return { ueben: ueben.slice(0, 3).map(s => s.id), naechste: naechste.slice(0, 2).map(s => s.id), wiederholen: wiederholen.slice(0, 2).map(s => s.id) };
  }

  /** Der EINE Stapel einer Gruppe, der in Max' Themenwahl den Stern bekommt: erst ueben, dann neu, dann wiederholen. */
  function empfohlenInGruppe(gruppe, liste) {
    const e = empfehlung(liste.filter(s => s.gruppe === gruppe));
    return [...e.ueben, ...e.naechste, ...e.wiederholen][0] || null;
  }

  function standZeile(s, empfohlen) {
    if (!s) return '';
    const text = s.status === 'sitzt' ? '✓ sitzt' : s.status === 'neu' ? 'neu' : `${s.sicher} von ${s.gesamt} sicher`;
    return `<span class="sub-stand sub-stand-${s.status}">${text}${empfohlen ? ' <b class="sub-stern">★ als Nächstes</b>' : ''}</span>`;
  }

  /** Fuer Papas Eltern-App (FernSync.meldeLernsetErledigt -> /api/lernset-erledigt): Stand je Stapel + Empfehlung. */
  function lernstandBericht() {
    const liste = alleStapel();
    // Karten, die noch nicht sicher sitzen, je Stapel als Kartennummern (30.11.2026): daraus baut die
    // Eltern-App ihren Stapel „Falsche Karten“. Die Nummern passen zu lernkarten.json (tools/export_lernkarten.js).
    const falsch = {};
    STAPEL_GRUPPEN.forEach(g => sammleFalscheKarten(g).forEach(k => { (falsch[k._quellThema] = falsch[k._quellThema] || []).push(k._quellIdx); }));
    return { datum: Storage.getHeutigesDatum(), stapel: liste, empfehlung: empfehlung(liste), falsch };
  }

  /** Alle Lernthemen einer Gruppe mit ihren Karten (ohne das Sammelthema rad_falsch) - fuer den Export in die
   *  Eltern-App (tools/export_lernkarten.js) und die Lernrunde der Hof-Farm. */
  function lernthemenFuerExport(gruppe) {
    return Object.keys(LERNTHEMEN).filter(k => LERNTHEMEN[k].gruppe === gruppe && !LERNTHEMEN[k].falsch)
      .map(k => ({ id: k, titel: LERNTHEMEN[k].titel, geordnet: !!LERNTHEMEN[k].geordnet, karten: LERNTHEMEN[k].karten().map(c => ({ front: c.front, back: c.back })) }));
  }

  return { kopienFuerStat, lernstandBericht, lernthemenFuerExport, renderMenu, starteVerkehrszeichen, starteQuiz, starteThemenwahl, starteLernkarten, karteUmdrehen, naechsteLernkarte, bewerteLernkarte, renderLernkartenUebersicht, starteTagesLernkarten, stapelText, aktiveStapel, aufbauInfo, TAGESKARTEN_ANZAHL };
})();
