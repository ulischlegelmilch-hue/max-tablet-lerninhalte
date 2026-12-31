const App = (function () {
  const root = () => document.getElementById('app-root');

  // Freies Tablet (Galaxy Tab S6 Lite, 30.12.2026): der Lernfuchs ist eine reine Lern-App, die Spiele sind eigene Apps.
  // Das alte Kiosk-Tablet kennt AndroidBridge.nurLernen nicht bzw. meldet false - dort bleibt alles wie bisher.
  function nurLernen() {
    try { return typeof AndroidBridge !== 'undefined' && typeof AndroidBridge.nurLernen === 'function' && AndroidBridge.nurLernen() === true; }
    catch (e) { return false; }
  }

  function updateTopbar() {
    const s = Storage.getState();
    document.getElementById('stat-sterne').textContent = '⭐ ' + s.sterne;
    document.getElementById('stat-level').textContent = 'Level ' + Storage.level();
    try { Ferientraining.widgetMelden(); } catch (e) { /* optional */ }
  }

  // Akku-Symbol (SVG) mit Fuellstand + Prozentzahl; beim Laden gruen mit Blitz.
  // Lade-Status: nativ per AndroidBridge.isCharging() (neuere APK), sonst
  // Fallback auf die Battery-Status-API der WebView (falls vorhanden).
  let webViewLaedt = null;
  if (typeof navigator !== 'undefined' && navigator.getBattery) {
    navigator.getBattery().then(b => {
      webViewLaedt = b.charging;
      b.addEventListener('chargingchange', () => { webViewLaedt = b.charging; updateAkkuAnzeige(); });
    }).catch(() => {});
  }

  function ermittleLaedt() {
    try {
      if (AndroidBridge.isCharging) return !!AndroidBridge.isCharging();
    } catch (e) { /* aeltere APK ohne isCharging */ }
    return webViewLaedt === true;
  }

  function akkuSymbolHtml(prozent, laedt) {
    const farbe = laedt ? '#2e9e4f' : prozent <= 20 ? '#d33' : '#333';
    const fuell = Math.max(0, Math.min(100, prozent)) / 100 * 15;
    const blitz = laedt ? '<path d="M12.5 2.5 L8 9.5 H11.5 L10 15.5 L16 8 H12.5 Z" fill="#fff" stroke="' + farbe + '" stroke-width="0.8" stroke-linejoin="round"/>' : '';
    return '<svg viewBox="0 0 24 18" width="26" height="19" style="vertical-align:-4px;margin-right:4px;" aria-hidden="true">' +
      '<rect x="1" y="3" width="19" height="12" rx="2.5" fill="none" stroke="' + farbe + '" stroke-width="1.6"/>' +
      '<rect x="20.5" y="6.5" width="2.5" height="5" rx="1" fill="' + farbe + '"/>' +
      '<rect x="3" y="5" width="' + fuell + '" height="8" rx="1" fill="' + farbe + '"/>' + blitz + '</svg>';
  }

  function updateAkkuAnzeige() {
    if (typeof AndroidBridge === 'undefined' || !AndroidBridge.getBatteryPercent || nurLernen()) return;
    const prozent = AndroidBridge.getBatteryPercent();
    const el = document.getElementById('stat-akku');
    if (prozent < 0) { el.style.display = 'none'; return; }
    const laedt = ermittleLaedt();
    el.innerHTML = akkuSymbolHtml(prozent, laedt) + prozent + '%' + (laedt ? ' lädt' : '');
    el.title = laedt ? 'Akku wird geladen' : 'Akku';
    el.style.display = '';
  }

  /** Nachbau der nativen 🔒/📅-Bedienung aus MainActivity.kt, NUR fuer die
   *  Browser-Vorschau ohne echtes Tablet (erkannt am fehlenden AndroidBridge-
   *  JS-Interface, das es nur in der echten Kiosk-WebView gibt) - auf dem
   *  echten Tablet erscheint das hier nie, dort gilt der native Button. Dient
   *  einzig dazu, App.oeffneEinstellungen() auch ohne Gerät testen zu können. */
  function initDevElternSimulation() {
    if (typeof AndroidBridge !== 'undefined') return;
    let entsperrt = false;
    const lockBtn = document.createElement('div');
    lockBtn.className = 'dev-sim-btn dev-sim-lock';
    lockBtn.textContent = '🔒';
    lockBtn.title = 'Nur Browser-Vorschau des nativen Eltern-Bereichs';
    const tagesplanBtn = document.createElement('div');
    tagesplanBtn.className = 'dev-sim-btn dev-sim-tagesplan';
    tagesplanBtn.textContent = '📅';
    tagesplanBtn.title = 'Tagesplan-Regeln (Vorschau)';
    tagesplanBtn.style.display = 'none';
    tagesplanBtn.onclick = () => oeffneEinstellungen();
    lockBtn.onclick = () => {
      entsperrt = !entsperrt;
      lockBtn.textContent = entsperrt ? '🔓' : '🔒';
      tagesplanBtn.style.display = entsperrt ? 'flex' : 'none';
    };
    document.body.appendChild(lockBtn);
    document.body.appendChild(tagesplanBtn);
  }

  let onLeaveScreen = null;
  function setOnLeaveScreen(fn) { onLeaveScreen = fn; }

  // Merkt sich, ob GERADE der Startbildschirm angezeigt wird - noetig, damit
  // FernSync nach einem Hintergrund-Poll (z.B. neue Chatnachricht von Papa)
  // das Ungelesen-Badge live nachtragen kann, OHNE Max von einem anderen
  // Bildschirm (z.B. mitten in einer Aufgabenfolge) zurueck nach Hause zu
  // reissen (siehe App.aktualisiereHomeFallsAktiv/FernSync.poll). Vorher
  // wurde chatUngelesen() nur EINMALIG beim Aufruf von gotoHome() ausgewertet -
  // ein Poll, der waehrend Max schon auf dem Startbildschirm sitzt (oder kurz
  // nach dem App-Start, bevor der erste Poll fertig ist) fertig wird, aendert
  // zwar Storage, aber ohne Neu-Rendern blieb das Badge unsichtbar.
  let istAufHomeBildschirm = false;

  /** Startseite ist wirklich zu sehen (keine Aufgabe, kein Spiel, keine Hof-Farm darueber) - fuer Fuchs.tagesImpuls. */
  function istStartSichtbar() { return istAufHomeBildschirm && !document.getElementById('farm') && !(typeof Testzeit !== 'undefined' && Testzeit.aktiv()); }

  function render(html) {
    istAufHomeBildschirm = false;
    if (onLeaveScreen) {
      const fn = onLeaveScreen;
      onLeaveScreen = null;
      fn();
    }
    root().innerHTML = html;
    // Spiel-Bildschirme (Brett, Flotte, Karten, Lernpfad) bekommen die dunkle Spielbuehne
    if (nurLernen()) { updateTopbar(); try { LernApp.nachRender(); } catch (e) { /* optional */ } return; }
    try { document.body.classList.add('spielbuehne'); /* ab 20.10.2026 ueberall dunkel */ } catch (e) { /* optional */ }
    updateTopbar();
  }

  function aktualisiereHomeFallsAktiv() {
    if (istAufHomeBildschirm) gotoHome();
  }

  // Ruft ausschließlich bereits bestehende Fach-Funktionen auf, keine eigene
  // Aufgabenlogik. Welche(s) Fach(-Faecher) heute Pflicht sind + mit wie
  // vielen Aufgaben, kommt aus Storage.getTagesPensum (per Regeln in
  // App.oeffneEinstellungen einstellbar, inkl. Wochentag-Regeln) - alle nicht
  // gelisteten Faecher bleiben trotzdem im Tagesplan, nur als "Extra"
  // markiert, damit Max jederzeit mehr üben kann, ohne dass ihm etwas
  // gesperrt wird.
  const GESCHICHTEN_STATUS_PRAEFIX = { neu: 'Lesen: ', weiter: 'Weiterlesen: ', nochmal: 'Nochmal lesen: ' };

  // 13.09.2026: Deutsch hat keine getrennten Themenbereiche mehr (siehe
  // deutsch.js renderMenu/DEUTSCH_UEBEN_BEREICHE - Uli wollte nur noch EINE
  // Kategorie) - Pflicht-Kachel zeigt deshalb jetzt auf die eine gemeinsame
  // Aufgaben-Funktion, genau wie bei Mathe.
  const TAGESPLAN_FACH_META = {
    // 12.12.2026 (Papa: Max soll schriftlich addieren/subtrahieren üben): Tagesplan startet die Zettel-Runde,
    // vorher 'Gemischte Aufgaben üben' / Mathe.starteTagesaufgabe()
    // 22.12.2026: tägliche Pflicht „Schriftlich subtrahieren“ (vorher Zettel-Runde)
    mathe: { icon: 'tagesaufgabe', titel: 'Mathe: Aufgaben für heute', fachName: 'Mathe', onclick: 'Mathe.starteMinusTraining()' },
    // 22.12.2026: Deutsch-Pflicht aus Buch S. 48/49 + AH (vorher 'Gemischte Aufgaben üben' / Deutsch.starteDeutschUeben())
    deutsch: { icon: 'tagesaufgabe', titel: 'Deutsch: Aufgaben für heute', fachName: 'Deutsch', onclick: 'Deutsch.startePflicht()' },
    heimat: { icon: 'verkehrszeichen', titel: 'Verkehrszeichen üben', fachName: 'Heimat & Sachkunde', onclick: 'Heimatkunde.starteQuiz()' }
  };

  // Ungelesen-Badge auf der Chat-Kachel (siehe fernsync.js pruefeNeueChatNachricht
  // fuers Aktualisieren von letzteChatVonPapa, chat.js fuers Loeschen beim
  // tatsaechlichen Oeffnen des Chats).
  function escapeHtmlApp(t) {
    return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Grosse, nicht zu uebersehende Karte ganz oben auf der Startseite, solange eine
  // Nachricht von Papa ungelesen ist (zeigt auch den Text, sobald der Server ihn mitschickt).
  function chatHinweisHtml() {
    if (!chatUngelesen()) return '';
    const text = (Storage.getLetzteChatVonPapa() || {}).text;
    return `
      <div class="chat-hinweis" onclick="Chat.starteAnsicht()">
        <span class="chat-hinweis-icon">💬</span>
        <span class="chat-hinweis-text">
          <span class="chat-hinweis-titel">Papa hat dir geschrieben!</span>
          ${text ? `<span class="chat-hinweis-nachricht">„${escapeHtmlApp(text)}“</span>` : ''}
        </span>
        <span class="chat-hinweis-los">Lesen ›</span>
      </div>`;
  }

  // 3D-Drucker (21.11.2026): Bambu Handy als Zusatz-App. Die Tablet-App ab 2.13 installiert sie selbst und gibt sie für den
  // Kiosk frei (ZusatzApps.kt); ältere App-Versionen und die Browser-Vorschau kennen zusatzStatus nicht → keine Kachel.
  const DRUCKER_PAKET = 'bbl.intl.bambulab.com';
  // 21.11.2026 aus: Bambu Handy 3.27.1 beendet sich auf dem Tablet nach 3–5 s selbst. Der Kopierschutz (Virbox, auch schon
  // in 3.12) lehnt das Entwickler-System ab (LineageOS userdebug/dev-keys). Kachel erst wieder an, wenn es eine Lösung gibt.
  const DRUCKER_FUER_MAX = false;
  function druckerStatus() {
    try {
      if (typeof AndroidBridge !== 'undefined' && typeof AndroidBridge.zusatzStatus === 'function') return String(AndroidBridge.zusatzStatus(DRUCKER_PAKET));
    } catch (e) { /* ältere App */ }
    return null;
  }
  function druckerText(st) {
    if (st === 'bereit') return 'Drucke suchen und starten';
    if (st.indexOf('laedt') === 0) return 'Wird installiert' + (st.length > 6 ? ' · ' + st.slice(6) : ' …');
    if (st.indexOf('fehler') === 0) return 'Installation hakt – sag Papa Bescheid';
    return 'Wird bald installiert';
  }
  function oeffneDrucker() {
    const st = druckerStatus();
    if (st === 'bereit') {
      try { if (AndroidBridge.oeffneZusatzApp(DRUCKER_PAKET)) return; } catch (e) { /* unten neu zeichnen */ }
    }
    gotoHome();   // Stand auf der Kachel auffrischen (z. B. „Wird installiert · 40 %“)
  }

  function chatUngelesen() {
    const letzte = Storage.getLetzteChatVonPapa();
    return Storage.chatUngelesen();
  }

  function gotoHome() {
    if (typeof SchachWeg !== 'undefined') SchachWeg.laufend = null;
    // Verlassen des Eltern-Bereichs verwirft einen unfertigen Tagesregeln-
    // Entwurf (siehe fuegeAusnahmeHinzu/loescheAusnahme/speichereTagesregeln) -
    // konsistent mit dem "Abbrechen" bei "Fortschritt zuruecksetzen" weiter
    // unten: nur ein expliziter Speichern-Klick persistiert etwas wirklich.
    regelnEntwurfAusnahmen = null;
    if (nurLernen()) { render(LernApp.heuteHtml()); LernApp.nachRender(); istAufHomeBildschirm = true; return; }
    const streak = Storage.getTagesStreak();
    const streakText = streak.anzahl > 0
      ? `${streak.anzahl} ${streak.anzahl === 1 ? 'Tag' : 'Tage'} in Folge`
      : 'Leg heute los!';
    const geschichtenFortschritt = Storage.getGeschichtenFortschritt();

    // 15.11.2026 (Uli: „Streich die Tagesaufgaben. Ab jetzt muss Max erst mal aus den Kategorien wählen, was er macht.“):
    // statt der Tagesaufgaben-Liste eine Kategorie-Auswahl. Haken = heute schon eine Runde fertig (zählt auf dem Hof,
    // siehe ferientraining.js); runden = Lernarten-ids der Kategorie.
    const offen = Geschichten.naechsteOffene();
    const kategorien = [
      { icon: 'mathe', label: 'Mathe', sub: Mathe.kategorieText(), onclick: 'Mathe.renderMenu()',
        runden: ['mathe_minus', 'mathe_zettel', 'mathe_mio', 'mathe_tag', 'mathe_gemischt', 'mathe_malfolgen', 'geometrie_karten', 'geometrie', 'gb_mathe'] },
      { icon: 'deutsch', label: 'Deutsch', sub: 'Aufgaben, Wortarten, Abschreiben', onclick: 'Deutsch.renderMenu()',
        runden: ['deutsch_pflicht', 'deutsch_wortarten', 'deutsch_abschreiben', 'deutsch_gemischt', 'gb_deutsch', 'deutsch_tag', 'deutsch_lesen'] },
      { icon: 'heimat', label: 'Heimat &amp; Sachkunde', sub: 'Der Wald – für deine LK', onclick: 'Heimatkunde.renderMenu()', runden: ['wald_karten'] },
      { icon: 'musik', label: 'Musik', sub: 'Noten &amp; Pausen', onclick: 'Musik.renderMenu()', runden: ['musik_karten', 'musik_zeichnen', 'musik_taktstriche'] },
      { icon: 'sport', label: 'Sport', sub: 'Erwärmung lernen', onclick: "Heimatkunde.starteThemenwahl('sport')", runden: ['sport_karten'] },
      { icon: 'geschichten', label: 'Geschichten', sub: GESCHICHTEN_STATUS_PRAEFIX[offen.status] + offen.titel, onclick: `Geschichten.leseBuch('${offen.id}')`, runden: [] }
    ];
    const rundenHeute = Ferientraining.anzahlErledigt();
    const lernwahlHtml = `
      <div class="lw-karte">
        <div class="lw-kopf">Was möchtest du lernen?</div>
        <div class="lw-grid">${kategorien.map(k => {
          const fertig = k.runden.length && Ferientraining.heuteFertig(k.runden);
          return `<div class="lw-kachel${fertig ? ' lw-fertig' : ''}" onclick="${k.onclick}">
            <span class="menu-icon icon-${k.icon}">${Icons.kat(k.icon)}</span>
            <span class="lw-text"><span class="lw-label">${k.label}</span><span class="lw-sub">${k.sub}</span></span>
            ${fertig ? '<span class="lw-haken">✓</span>' : ''}
          </div>`;
        }).join('')}</div>
        <div class="lw-hof">${rundenHeute ? `Heute ${rundenHeute === 1 ? 'eine Lernrunde' : rundenHeute + ' Lernrunden'} geschafft – dein Hof wird schneller!` : 'Jede fertige Lernrunde macht deinen Hof schneller.'}</div>
      </div>`;

    const smItem = (accent, icon, label, sub, onclick, badge) => `
      <div class="sm-item" onclick="${onclick}">
        <span class="sm-icon icon-${accent}">${Icons.kat(icon === 'spielen' ? 'spiele' : icon)}${badge ? '<span class="menu-badge"></span>' : ''}</span>
        <span class="sm-text"><span class="sm-label">${label}</span><span class="sm-sub">${sub}</span></span>
      </div>`;
    const ungelesen = chatUngelesen();

    // Startseite: links Seitenmenue (Bereiche in Gruppen), rechts das Dashboard
    render(`
      <div class="home-layout">
        <nav class="home-seitenmenue">
          <div class="home-gruppe-titel">Lernen</div>
          ${smItem('mathe', 'mathe', 'Mathe', `${Storage.getFachFortschritt('mathe').geloest} Aufgaben gelöst`, 'Mathe.renderMenu()')}
          ${smItem('deutsch', 'deutsch', 'Deutsch', `${Storage.getFachFortschritt('deutsch').geloest} Aufgaben gelöst`, 'Deutsch.renderMenu()')}
          ${smItem('heimat', 'heimat', 'Heimat &amp; Sachkunde', 'Der Wald', 'Heimatkunde.renderMenu()')}
          ${smItem('musik', 'musik', 'Musik', 'Noten &amp; Pausen', 'Musik.renderMenu()')}
          ${smItem('sport', 'sport', 'Sport', 'Erwärmung lernen', "Heimatkunde.starteThemenwahl('sport')")}
          ${smItem('geschichten', 'geschichten', 'Geschichten', `${geschichtenFortschritt.fertig} von ${geschichtenFortschritt.gesamt} gelesen`, 'Geschichten.renderMenu()')}
          ${typeof Testzeit !== 'undefined' ? smItem('testzeit', 'testzeit', 'Testzeit', Testzeit.kachelText(), 'Testzeit.oeffnen()') : ''}
          <div class="home-gruppe-titel">${nurLernen() ? 'Mehr' : 'Spielen &amp; mehr'}</div>
          ${nurLernen() ? '' : smItem('spiele', 'spielen', 'Spiele', 'Schach, Schiffe, Mau-Mau', 'App.renderSpieleMenu()')}
          ${DRUCKER_FUER_MAX && druckerStatus() !== null ? smItem('drucker', 'drucker', '3D-Drucker', druckerText(druckerStatus()), 'App.oeffneDrucker()') : ''}
          ${smItem('chat', 'chat', 'Chat mit Papa', ungelesen ? '🔴 Neue Nachricht!' : 'Nachricht schreiben', 'Chat.starteAnsicht()', ungelesen)}
          ${smItem('belohnung', 'geschenk', 'Belohnungen', `${Storage.getGuthaben()} ⭐ gesammelt`, 'Belohnungen.renderMenu()')}
        </nav>
        <main class="home-haupt">
          <div class="home-greeting">
            <div class="home-avatar">M</div>
            <div>
              <div class="home-greeting-hallo">Hallo Max!</div>
              <div class="home-streak">${Icons.svg('streak')} ${streakText}</div>
            </div>
          </div>

          ${chatHinweisHtml()}

          ${FernSync.zusatzaufgabenHtml()}

          ${Ferientraining.pflichtKarteHtml()}

          ${lernwahlHtml}

          ${typeof Familie !== 'undefined' ? Familie.homeKarteHtml() : ''}

          ${typeof Fuchs !== 'undefined' && !nurLernen() ? Fuchs.homeKarteHtml() : ''}

          ${typeof Grundbegriffe !== 'undefined' ? Grundbegriffe.homeKarteHtml() : ''}
        </main>
      </div>
    `);
    istAufHomeBildschirm = true;
  }

  // Oberordner "Spiele" - buendelt alle eigenstaendigen Spiele-Module hinter
  // einer gemeinsamen Home-Kachel statt jedes einzeln auf der Startseite zu
  // zeigen (skaliert besser, je mehr Spiele dazukommen). Nutzt bewusst
  // dieselben .menu-grid/.menu-card-Klassen wie gotoHome() (nicht die
  // schlichteren .sub-card aus subMenuHtml), damit die Fortschrittsanzeige
  // je Spiel (Stufe/Siege) erhalten bleibt.
  function renderSpieleMenu() {
    if (nurLernen()) { gotoHome(); return; }
    render(`
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome sub-titel sub-kopf-spiele">Spiele</div>
      <div class="menu-grid">
        <div class="menu-card accent-schach" onclick="Schach.renderMenu()">
          <span class="menu-icon icon-schach">${Icons.kat('schach')}</span>
          <span class="menu-text"><span class="menu-label">Schach</span><span class="menu-progress">${typeof SchachWeg !== 'undefined' ? SchachWeg.fortschrittText() : Schach.aktuelleStufeName()}</span></span>
        </div>
        <div class="menu-card accent-schiffe" onclick="Schiffeversenken.renderMenu()">
          <span class="menu-icon icon-schiffe">${Icons.kat('schiffe')}</span>
          <span class="menu-text"><span class="menu-label">Schiffe versenken</span><span class="menu-progress">${Schiffeversenken.fortschrittText()}</span></span>
        </div>
        <div class="menu-card accent-quartett" onclick="Quartett.renderMenu()">
          <span class="menu-icon icon-quartett">${Icons.kat('quartett')}</span>
          <span class="menu-text"><span class="menu-label">Quartett</span><span class="menu-progress">${Quartett.fortschrittText()}</span></span>
        </div>
        <div class="menu-card accent-farm" onclick="FarmLader.oeffnen()">
          <span class="menu-icon icon-farm">${Icons.kat('farm')}</span>
          <span class="menu-text"><span class="menu-label">Hof-Farm</span><span class="menu-progress">${FarmLader.fortschrittText()}</span></span>
        </div>
        <div class="menu-card accent-volldampf" onclick="VolldampfLader.oeffnen()">
          <span class="menu-icon icon-volldampf">${Icons.kat('volldampf')}</span>
          <span class="menu-text"><span class="menu-label">Volldampf</span><span class="menu-progress">${VolldampfLader.fortschrittText()}</span></span>
        </div>
        <div class="menu-card accent-mondputz" onclick="MondputzLader.oeffnen()">
          <span class="menu-icon icon-mondputz">${Icons.kat('mondputz')}</span>
          <span class="menu-text"><span class="menu-label">Mondputz</span><span class="menu-progress">${MondputzLader.fortschrittText()}</span></span>
        </div>
        ${NeueHeimatLader.fuerMax ? `<div class="menu-card accent-neueheimat" onclick="NeueHeimatLader.oeffnen()">
          <span class="menu-icon icon-neueheimat">${Icons.kat('neueheimat')}</span>
          <span class="menu-text"><span class="menu-label">Neue Heimat</span><span class="menu-progress">${NeueHeimatLader.fortschrittText()}</span></span>
        </div>` : ''}
        <div class="menu-card accent-maumau" onclick="Maumau.renderMenu()">
          <span class="menu-icon icon-maumau">${Icons.kat('maumau')}</span>
          <span class="menu-text"><span class="menu-label">Mau-Mau</span><span class="menu-progress">${Maumau.fortschrittText()}</span></span>
        </div>
      </div>
    `);
  }

  // ---------------------------------------------------------------------
  // Eltern-Regel-Editor: PIN-geschützt über den nativen Eltern-Bereich
  // erreichbar (🔒 entsperren → 📅-Button ruft App.oeffneEinstellungen()
  // per evaluateJavascript auf, siehe MainActivity.kt tagesplanButton).
  // ---------------------------------------------------------------------
  function formatDatum(iso) {
    const [j, m, t] = iso.split('-');
    return `${t}.${m}.${j}`;
  }

  const REGEL_FACH_NAMEN = { mathe: 'Mathe', deutsch: 'Deutsch', heimat: 'Heimat & Sachkunde' };
  const WOCHENTAG_NAMEN = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  // Mo-So-Reihenfolge fuer die Wochentabelle (Storage/Date.getDay() zaehlt
  // Sonntag=0, fuer die Anzeige aber gewohnte Wochenreihenfolge Mo zuerst).
  const WOCHENTAGE_MO_SO = [
    { tag: 1, kurz: 'Mo' }, { tag: 2, kurz: 'Di' }, { tag: 3, kurz: 'Mi' }, { tag: 4, kurz: 'Do' },
    { tag: 5, kurz: 'Fr' }, { tag: 6, kurz: 'Sa' }, { tag: 0, kurz: 'So' }
  ];

  function regelText(r) {
    const fachName = REGEL_FACH_NAMEN[r.fach] || r.fach;
    const anzahlText = r.anzahl ? ` (${r.anzahl} Aufgaben)` : '';
    if (r.typ === 'einzeltag') return `${formatDatum(r.datum)}: ${fachName}${anzahlText}`;
    if (r.typ === 'zeitraum') return `${formatDatum(r.von)} – ${formatDatum(r.bis)}: ${fachName}${anzahlText}`;
    if (r.typ === 'wochentag') return `Jeden ${WOCHENTAG_NAMEN[r.tag]}: ${fachName}${anzahlText}`;
    return `Jedes Wochenende: ${fachName}${anzahlText}`;
  }

  function fortschrittZeile(fach, label) {
    const s = Storage.getState().stats[fach] || { richtig: 0, falsch: 0 };
    const gesamt = s.richtig + s.falsch;
    const quote = gesamt > 0 ? Math.round((s.richtig / gesamt) * 100) : null;
    const werte = quote !== null ? `${s.richtig} richtig · ${s.falsch} falsch · ${quote}%` : 'noch nichts geübt';
    return `<div class="fortschritt-zeile"><span class="fortschritt-fach">${label}</span><span class="fortschritt-werte">${werte}</span></div>`;
  }

  const MATHE_KATEGORIE_NAMEN = {
    plusminus: 'Plus/Minus', einmaleins: 'Einmaleins', geteilt: 'Geteilt',
    textaufgaben: 'Textaufgaben', schriftlich: 'Schriftlich rechnen',
    zehnhundert: '10er/100er', teilervielfache: 'Teiler & Vielfache',
    diagramme: 'Diagramme lesen', aufgabenfamilien: 'Aufgabenfamilien'
  };

  function matheKategorienHtml() {
    const stats = Storage.getMatheKategorienStats();
    return Object.keys(MATHE_KATEGORIE_NAMEN)
      .map(k => ({ k, falsch: (stats[k] && stats[k].falsch) || 0 }))
      .sort((a, b) => b.falsch - a.falsch)
      .map(({ k, falsch }) => `
        <div class="kategorie-zeile">
          <span>${MATHE_KATEGORIE_NAMEN[k]}</span>
          <span>${falsch > 0 ? falsch + '× falsch' : 'noch keine Fehler'}</span>
        </div>
      `).join('');
  }

  // Duplizierte Klartext-Namen fuer die Schach-Tagesplan-Anzeige im Eltern-
  // Bereich - dieselben Schluessel wie in Storage.generiereSchachTagesplanSchritte
  // (schach.js hat eigene, identische Kopien fuer die "Los"-Buttons dort; hier
  // reicht reine Anzeige ohne Klick-Ziele).
  const SCHACH_TAKTIK_NAMEN = { fork: 'Gabeln', pin: 'Fesselungen', skewer: 'Spieße', discoveredAttack: 'Abzugsangriffe' };
  const SCHACH_KONZENTRATION_NAMEN = { koordinaten: 'Koordinaten finden', feldfarbe: 'Feldfarbe-Quiz', laeuferweg: 'Läufer-Weg merken' };
  const SCHACH_STRATEGIE_NAMEN = { eroeffnung: 'Eröffnungsprinzipien', material: 'Materialwerte', bauern: 'Bauernendspiel-Wissen' };

  function schachSchrittLabel(s) {
    if (s.typ === 'taktik') return 'Taktik: ' + (SCHACH_TAKTIK_NAMEN[s.thema] || s.thema);
    if (s.typ === 'konzentration') return 'Konzentration: ' + (SCHACH_KONZENTRATION_NAMEN[s.spiel] || s.spiel);
    return 'Strategie: ' + (SCHACH_STRATEGIE_NAMEN[s.quiz] || s.quiz);
  }

  function schachTagesplanHtml() {
    const plan = Storage.getSchachTagesplan();
    const erledigt = plan.schritte.filter(s => s.erledigt).length;
    const zeilen = plan.schritte.map(s => `
      <div class="kategorie-zeile"><span>${s.erledigt ? '✅' : '⬜'} ${schachSchrittLabel(s)}</span></div>
    `).join('');
    return `
      <div class="fortschritt-zeile"><span class="fortschritt-fach">Schach-Tagesplan</span><span class="fortschritt-werte">${erledigt} von ${plan.schritte.length} erledigt</span></div>
      ${zeilen}
    `;
  }

  // resetBestaetigung: zeigt statt des Reset-Buttons eine Ja/Abbrechen-Rueckfrage
  // direkt auf der Seite. KEIN natives confirm() - die Kiosk-WebView hat keinen
  // WebChromeClient eingerichtet, ohne den window.confirm()/alert() in Android
  // WebViews stillschweigend nichts tun und sofort false liefern (der Dialog
  // erscheint gar nicht) - der Reset wuerde also nie ausgefuehrt.
  // Nur hier (Eltern-Bereich) darf eine Belohnung tatsaechlich eingeloest
  // werden - Max sieht seinen Fortschritt auf der Belohnungen-Kachel
  // (belohnungen.js), kann dort aber nichts abbuchen.
  // Name+Kosten direkt bearbeitbar (statt loeschen+neu anlegen) - Storage.
  // aendereBelohnung() gab es intern schon, war hier aber noch nicht verdrahtet.
  // Wichtig fuer Uli: die Kosten sind Erfahrungswerte, die sich nach echtem
  // Test mit Max noch anpassen lassen muessen sollen, ohne den Verlauf/die
  // Reihenfolge zu verlieren.
  function belohnungenHtml() {
    const guthaben = Storage.getGuthaben();
    const liste = Storage.getBelohnungen();
    if (!liste.length) return '<div class="regel-leer">Noch keine Belohnungen eingetragen.</div>';
    return liste.map(b => {
      const erreicht = guthaben >= b.kosten;
      return `
        <div class="belohnung-edit-zeile">
          <input type="text" class="regel-input" id="bel-name-${b.id}" value="${b.name}">
          <input type="number" class="regel-input belohnung-edit-kosten" id="bel-kosten-${b.id}" value="${b.kosten}" min="1">
          <span class="btn-hilfe" style="margin:0; padding:8px 14px;" onclick="App.belohnungSpeichern('${b.id}')">Speichern</span>
          ${erreicht ? `<span class="btn-hilfe" style="margin:0; padding:8px 14px;" onclick="App.belohnungEinloesen('${b.id}')">Einlösen</span>` : ''}
          <span class="regel-loeschen" onclick="App.belohnungLoeschen('${b.id}')">${Icons.svg('loeschen')}</span>
        </div>
      `;
    }).join('');
  }

  function belohnungsVerlaufHtml() {
    const verlauf = Storage.getBelohnungsVerlauf();
    if (!verlauf.length) return '';
    return `
      <div class="fortschritt-unterueberschrift">Verlauf</div>
      ${verlauf.map(v => `<div class="kategorie-zeile"><span>${formatDatum(v.datum)}: ${v.name}</span><span>−${v.kosten} ⭐</span></div>`).join('')}
    `;
  }

  function fuegeBelohnungHinzu() {
    const name = document.getElementById('belohnung-name').value.trim();
    const kosten = parseInt(document.getElementById('belohnung-kosten').value, 10);
    if (!name || !kosten || kosten <= 0) return;
    Storage.fuegeBelohnungHinzu(name, kosten);
    oeffneEinstellungen();
  }

  function belohnungSpeichern(id) {
    const name = document.getElementById('bel-name-' + id).value.trim();
    const kosten = parseInt(document.getElementById('bel-kosten-' + id).value, 10);
    if (!name || !kosten || kosten <= 0) return;
    Storage.aendereBelohnung(id, name, kosten);
    oeffneEinstellungen();
  }

  function belohnungLoeschen(id) {
    Storage.loescheBelohnung(id);
    oeffneEinstellungen();
  }

  function belohnungEinloesen(id) {
    Storage.loeseBelohnungEin(id);
    oeffneEinstellungen();
  }

  // Liefert die aktuell gueltigen Wochentag-Regeln entweder aus dem GERADE
  // sichtbaren Grid-DOM (wenn Max/Uli schon auf diesem Bildschirm ist und
  // z.B. eine Ausnahme hinzufuegt/loescht - siehe fuegeAusnahmeHinzu/
  // loescheAusnahme, sonst wuerden ungespeicherte Grid-Eingaben beim
  // Neuzeichnen verloren gehen) oder, falls das Grid noch gar nicht existiert
  // (allererstes Oeffnen), frisch aus dem zwischengespeicherten Server-Stand
  // (siehe Storage.getFernRegeln). Ein leeres NodeList unterscheidet zuverlaessig
  // beide Faelle, weil das Grid beim allerersten Oeffnen noch nicht im DOM ist.
  function wochentagRegelnAusDomOderStorage() {
    const felder = document.querySelectorAll('.regel-woche-zelle');
    if (felder.length === 0) return Storage.getFernRegeln().filter(r => r.typ === 'wochentag');
    const ergebnis = [];
    felder.forEach(input => {
      const wert = parseInt(input.value, 10);
      if (wert > 0) ergebnis.push({ typ: 'wochentag', tag: parseInt(input.dataset.tag, 10), fach: input.dataset.fach, anzahl: wert });
    });
    return ergebnis;
  }

  // Ungespeicherter Entwurf der Ausnahmen-Liste (Einzeltag/Zeitraum, siehe
  // fuegeAusnahmeHinzu/loescheAusnahme) - null = noch keine Aenderung seit dem
  // letzten Server-Stand, dann wird direkt aus Storage.getFernRegeln() gelesen.
  // Wird beim Verlassen des Eltern-Bereichs (gotoHome) und nach erfolgreichem
  // Speichern (speichereTagesregeln) wieder auf null zurueckgesetzt.
  let regelnEntwurfAusnahmen = null;

  function aktuelleAusnahmen() {
    return regelnEntwurfAusnahmen !== null
      ? regelnEntwurfAusnahmen
      : Storage.getFernRegeln().filter(r => r.typ !== 'wochentag');
  }

  // Fach x Wochentag-Raster statt "eine Regel nach der anderen hinzufuegen" -
  // Uli-Wunsch 28.08.2026: "einstellbar, wie gross das Pensum pro Fach pro Tag
  // ist. und das uebersichtlich, leicht verstaendlich". Eine leere Zelle
  // bedeutet "Standardwert" (siehe Storage.FAECHER_STANDARD_ANZAHL), keine
  // Zelle sperrt irgendetwas - nicht hervorgehobene Faecher bleiben fuer Max
  // weiterhin als "Extra" antippbar (siehe Storage.getTagesPensum).
  function wochentabelleHtml(wochentagRegeln) {
    function wertFuer(fach, tag) {
      const r = wochentagRegeln.find(x => x.fach === fach && x.tag === tag);
      return r ? r.anzahl : '';
    }
    const kopf = `<div class="regel-woche-zeile regel-woche-kopf">
      <div class="regel-woche-fach-label"></div>
      ${WOCHENTAGE_MO_SO.map(w => `<div class="regel-woche-tag-label">${w.kurz}</div>`).join('')}
    </div>`;
    const zeilen = Object.keys(REGEL_FACH_NAMEN).map(fach => `
      <div class="regel-woche-zeile">
        <div class="regel-woche-fach-label">${REGEL_FACH_NAMEN[fach]}</div>
        ${WOCHENTAGE_MO_SO.map(w => `<input type="number" min="1" class="regel-woche-zelle regel-input" data-fach="${fach}" data-tag="${w.tag}" value="${wertFuer(fach, w.tag)}" placeholder="Std.">`).join('')}
      </div>
    `).join('');
    return `<div class="regel-woche-tabelle">${kopf}${zeilen}</div>`;
  }

  function ausnahmenHtml(ausnahmen) {
    if (!ausnahmen.length) return '<div class="regel-leer">Keine Ausnahmen.</div>';
    return ausnahmen.map((r, i) => `
      <div class="regel-zeile">
        <span>${regelText(r)}</span>
        <span class="regel-loeschen" onclick="App.loescheAusnahme(${i})">${Icons.svg('loeschen')}</span>
      </div>
    `).join('');
  }

  function oeffneEinstellungen(resetBestaetigung) {
    const wochentagRegeln = wochentagRegelnAusDomOderStorage();
    const ausnahmen = aktuelleAusnahmen();

    render(`
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>

      <div class="welcome">Fortschritt</div>
      <div class="regel-karte">
        ${fortschrittZeile('mathe', 'Mathe')}
        ${fortschrittZeile('deutsch', 'Deutsch')}
        <div class="fortschritt-unterueberschrift">Mathe nach Bereich (öfter falsch steht oben)</div>
        ${matheKategorienHtml()}
        ${nurLernen() ? '' : `<div class="fortschritt-unterueberschrift">Schach heute</div>
        ${schachTagesplanHtml()}`}
      </div>

      <div class="welcome" style="margin-top:32px;">Fach-Tagesregeln</div>
      <div class="lese-text">Wie viele Aufgaben soll Max pro Fach an welchem Wochentag lösen? Zelle leer lassen = Standardwert. Diese Regeln gelten gleichermaßen auf dem Tablet und in Papas Handy-App – eine Änderung hier wirkt sich dort genauso aus (und umgekehrt), sobald beide Seiten wieder online sind. Nicht hervorgehobene Fächer bleiben für Max immer zusätzlich als "Extra" antippbar.</div>

      <div class="regel-karte">
        ${wochentabelleHtml(wochentagRegeln)}

        <div class="fortschritt-unterueberschrift" style="margin-top:20px;">Ausnahmen (z. B. Ferien)</div>
        <div class="regel-liste">${ausnahmenHtml(ausnahmen)}</div>
        <div class="regel-formular">
          <select id="regel-typ" class="regel-input" onchange="App.aktualisiereRegelFormular()">
            <option value="einzeltag">Einzelner Tag</option>
            <option value="zeitraum">Zeitraum</option>
          </select>
          <select id="regel-fach" class="regel-input">
            <option value="mathe">Mathe</option>
            <option value="deutsch">Deutsch</option>
            <option value="heimat">Heimat & Sachkunde</option>
          </select>
          <div id="regel-daten" class="regel-daten"><input type="date" id="regel-datum" class="regel-input"></div>
          <input type="number" id="regel-anzahl" class="regel-input" placeholder="Anzahl Aufgaben (leer = Standard)" min="1">
          <div class="btn-primary" style="background:var(--muted);color:var(--ink);" onclick="App.fuegeAusnahmeHinzu()">+ Ausnahme (noch nicht gespeichert)</div>
        </div>

        <div id="regeln-hinweis" class="reihen-hinweis"></div>
        <div class="btn-primary" onclick="App.speichereTagesregeln()">Tagesregeln speichern</div>
      </div>

      <div class="welcome" style="margin-top:32px;">Belohnungen</div>
      <div class="lese-text">Max' aktuelles Guthaben: <strong>${Storage.getGuthaben()} ⭐</strong>. Das Guthaben sinkt nur, wenn hier eine Belohnung eingelöst wird – am besten als kleines Ritual, z. B. am Ende der Woche. Die Kosten bewusst hoch genug ansetzen, damit es sich nach echter Anstrengung anfühlt.</div>
      <div class="regel-karte">
        <div class="regel-liste">${belohnungenHtml()}</div>
        <div class="regel-formular">
          <input type="text" id="belohnung-name" class="regel-input" placeholder="z.B. Kinobesuch">
          <input type="number" id="belohnung-kosten" class="regel-input" placeholder="Kosten in ⭐" min="1">
          <div class="btn-primary" onclick="App.fuegeBelohnungHinzu()">Belohnung hinzufügen</div>
        </div>
        ${belohnungsVerlaufHtml()}
      </div>

      ${typeof Schluessel !== 'undefined' ? Schluessel.einstellungenHtml() : ''}

      ${typeof Familie !== 'undefined' ? Familie.einstellungenHtml() : ''}

      <div class="welcome" style="margin-top:32px;">Fortschritt zurücksetzen</div>
      <div class="lese-text">Setzt Punkte, gelöste Aufgaben, Karteikarten-Fortschritt sowie gelesene Geschichten/Bücher komplett zurück (z. B. für einen echten Neustart). Tagesplan-Regeln und Malfolgen-Reihen bleiben erhalten. Das kann nicht rückgängig gemacht werden.</div>
      <div class="regel-karte">
        ${resetBestaetigung ? `
          <div class="hilfe-warnung">⚠️ Wirklich ALLES zurücksetzen? Das kann nicht rückgängig gemacht werden.</div>
          <div class="reset-aktionen">
            <div class="btn-gefahr" onclick="App.fortschrittWirklichZuruecksetzen()">Ja, zurücksetzen</div>
            <div class="btn-primary" style="background:var(--muted);color:var(--ink);margin-top:0;" onclick="App.oeffneEinstellungen()">Abbrechen</div>
          </div>
        ` : `
          <div class="btn-gefahr" onclick="App.oeffneEinstellungen(true)">Gesamten Fortschritt zurücksetzen</div>
        `}
      </div>

      ${nurLernen() ? '' : `<div class="welcome" style="margin-top:32px;">Technik</div>
      <div class="lese-text">Leistungsprobe für das neue Weltraum-Spiel „Neue Heimat“: Das Tablet spielt etwa 1½ Minuten lang eine volle Kolonie in sechs Grafik-Einstellungen und misst, wie flüssig sie läuft. Bitte quer halten und nicht berühren. Das Ergebnis geht an den Server (Diagnose), damit das Spiel passend für dieses Tablet gebaut wird.</div>
      <div class="regel-karte"><div class="btn-primary" onclick="App.starteNeueHeimatProbe()">Leistungsprobe starten (ca. 1½ min)</div>
        <div class="btn-primary" style="background:var(--muted);color:var(--ink);" onclick="NeueHeimatLader.oeffnen('eltern')">Neue Heimat spielen (nur hier, ${NeueHeimatLader.fortschrittText()})</div></div>`}

      ${versionInfoHtml()}
    `);
  }

  // Leistungsprobe „Neue Heimat“ (17.11.2026): laeuft als iframe ueber der App, meldet per postMessage
  // ihre Messzeilen, die hier an den Pi gehen (FernSync.meldeZeilen -> /api/tablet-diagnose).
  function starteNeueHeimatProbe() {
    if (document.getElementById('nh-probe')) return;
    const box = document.createElement('div');
    box.id = 'nh-probe';
    box.style.cssText = 'position:fixed;inset:0;z-index:9500;background:#05070d';
    box.innerHTML = '<iframe src="neue-heimat/spiel.html?messung=0&v=' + Date.now() + '" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>' +
      '<div id="nh-probe-zu" style="position:absolute;right:16px;top:12px;z-index:2;padding:12px 20px;border-radius:10px;background:rgba(20,28,48,.9);color:#e8edf7;font:600 16px system-ui">Schließen</div>';
    document.body.appendChild(box);
    document.getElementById('nh-probe-zu').onclick = () => box.remove();
  }
  window.addEventListener('message', e => {
    const d = e.data;
    if (!d || d.art !== 'nh-probe' || !Array.isArray(d.zeilen)) return;
    const zeilen = d.zeilen.filter(z => typeof z === 'string').map(z => z.slice(0, 300)).slice(0, 10);
    const zu = document.getElementById('nh-probe-zu');
    if (typeof FernSync !== 'undefined' && FernSync.meldeZeilen) {
      FernSync.meldeZeilen(zeilen).then(ok => { if (zu) zu.textContent = ok ? 'Gemeldet ✓ · Schließen' : 'Nicht gemeldet (offline?) · Schließen'; });
    }
  });

  // Bisher gab es KEINE sichtbare Versionsanzeige irgendwo in der App (nur
  // Logcat/Toast waehrend eines Updates) - fuehrte wiederholt dazu, dass nach
  // einem App-Update unklar war, ob es wirklich angekommen ist (13.08.2026).
  // AndroidBridge existiert nur in der echten Kiosk-WebView, nicht in der
  // Browser-Vorschau (siehe initDevElternSimulation).
  function versionInfoHtml() {
    if (typeof AndroidBridge === 'undefined') return '';
    const appVersion = AndroidBridge.getAppVersion ? AndroidBridge.getAppVersion() : '?';
    const contentVersion = AndroidBridge.getContentVersion ? AndroidBridge.getContentVersion() : '';
    if (nurLernen()) return `
      <div class="welcome" style="margin-top:32px;">App</div>
      <div class="regel-karte">
        <div class="btn-primary" onclick="AndroidBridge.sucheUpdates()">Nach Updates suchen</div>
        <div class="btn-primary" style="background:var(--muted);color:var(--ink);" onclick="AndroidBridge.pinAendern()">Eltern-PIN ändern</div>
        <div class="version-info">Version ${appVersion}${contentVersion ? ' · Inhalte ' + contentVersion : ''}</div>
      </div>`;
    const wlan = AndroidBridge.openWifiSettings
      ? `<div class="btn-primary" style="margin:10px 0;" onclick="AndroidBridge.openWifiSettings()">📶 WLAN-Netz wechseln</div>`
      : '';
    return `
      ${wlan}
      <div class="version-info">App-Version ${appVersion}${contentVersion ? ' · Inhalte ' + contentVersion : ''}</div>
    `;
  }

  function fortschrittWirklichZuruecksetzen() {
    Storage.resetFortschritt();
    oeffneEinstellungen();
  }

  // Nur noch Einzeltag/Zeitraum (Ausnahmen) - Wochentag/Wochenende werden
  // jetzt ueber die Wochentabelle abgedeckt (siehe wochentabelleHtml).
  function aktualisiereRegelFormular() {
    const typ = document.getElementById('regel-typ').value;
    const container = document.getElementById('regel-daten');
    if (typ === 'zeitraum') {
      container.innerHTML =
        '<input type="date" id="regel-von" class="regel-input"> <input type="date" id="regel-bis" class="regel-input">';
    } else {
      container.innerHTML = '<input type="date" id="regel-datum" class="regel-input">';
    }
  }

  // Fuegt eine Ausnahme NUR zum Entwurf hinzu (siehe regelnEntwurfAusnahmen) -
  // persistiert wird erst durch einen expliziten Klick auf "Tagesregeln
  // speichern" (App.speichereTagesregeln), damit ein Tippfehler nicht sofort
  // live auf dem Server landet und auch ungespeicherte Wochentabellen-
  // Eingaben beim Neuzeichnen nicht verloren gehen (siehe
  // wochentagRegelnAusDomOderStorage).
  function fuegeAusnahmeHinzu() {
    const typ = document.getElementById('regel-typ').value;
    const fach = document.getElementById('regel-fach').value;
    const anzahlRoh = parseInt(document.getElementById('regel-anzahl').value, 10);
    let regel;
    if (typ === 'zeitraum') {
      const von = document.getElementById('regel-von').value;
      const bis = document.getElementById('regel-bis').value;
      if (!von || !bis) return;
      regel = { typ, von, bis, fach };
    } else {
      const datum = document.getElementById('regel-datum').value;
      if (!datum) return;
      regel = { typ: 'einzeltag', datum, fach };
    }
    if (anzahlRoh > 0) regel.anzahl = anzahlRoh;
    regelnEntwurfAusnahmen = aktuelleAusnahmen().concat([regel]);
    oeffneEinstellungen();
  }

  function loescheAusnahme(i) {
    const neu = aktuelleAusnahmen().slice();
    neu.splice(i, 1);
    regelnEntwurfAusnahmen = neu;
    oeffneEinstellungen();
  }

  // Persistiert Wochentabelle + Ausnahmen zusammen als EINE neue Fern-Regel-
  // Liste (siehe FernSync.speichereRegeln/backend POST /api/regeln) - Server
  // ist die einzige Quelle der Wahrheit, sowohl Tablet als auch Papas Handy-
  // App lesen/schreiben dieselbe Liste (Uli-Wunsch 28.08.2026).
  async function speichereTagesregeln() {
    const regeln = wochentagRegelnAusDomOderStorage().concat(aktuelleAusnahmen());
    const hinweis = document.getElementById('regeln-hinweis');
    if (hinweis) hinweis.textContent = 'Speichert …';
    const erfolg = await FernSync.speichereRegeln(regeln);
    if (erfolg) {
      regelnEntwurfAusnahmen = null;
      oeffneEinstellungen();
    } else {
      const hinweisNeu = document.getElementById('regeln-hinweis');
      if (hinweisNeu) hinweisNeu.textContent = 'Keine Verbindung – nicht gespeichert. Bitte später erneut versuchen.';
    }
  }

  // Akzentfarbe je Bereich (Titel -> Schluessel), fuer das dunkle Menue-Design (css/dunkel.css)
  const SUB_AKZENT = { 'Mathe': 'mathe', 'Deutsch': 'deutsch', 'Heimat & Sachkunde': 'heimat', 'Heimat &amp; Sachkunde': 'heimat', 'Geschichten': 'geschichten', 'Sport': 'sport', 'Musik': 'musik', 'Belohnungen': 'belohnung', 'Schach': 'spiele', 'Schiffe versenken': 'spiele', 'Mau-Mau': 'spiele', 'Quartett': 'spiele', 'Hof-Farm': 'spiele', 'Volldampf': 'spiele' };

  function subMenuHtml(titel, karten) {
    const schluessel = Object.keys(SUB_AKZENT).find((k) => titel === k || titel.indexOf(k) === 0);
    const akzent = (schluessel && SUB_AKZENT[schluessel]) || 'spiele';
    // karten: [{icon, titel, onclick}] - icon ist ein Name aus Icons.svg()
    const cardsHtml = karten.map(k =>
      `<div class="sub-card" onclick="${k.onclick}"><span class="sub-icon">${Icons.kat(k.icon)}</span><span class="sub-label">${k.titel}</span></div>`
    ).join('');
    return `
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome sub-titel sub-kopf-${akzent}">${titel}</div>
      <div class="sub-grid sub-akzent-${akzent}">${cardsHtml}</div>
    `;
  }

  // ---- Generischer Quiz-Runner ----
  // fragen: Array von { typ: 'mc'|'numeric', lesetext?, frage, optionen?, richtigIndex?, antwort? }
  let session = null;

  // Quizze ohne eigene Lernart-id (Gemischte Aufgaben, Fachbegriffe, Deutsch üben ...) zählen für den Hof über ihr Fach
  const RUNDE_FUER_FACH = { mathe: 'mathe_gemischt', deutsch: 'deutsch_gemischt' };
  function startQuizSession(fach, fragen, config) {
    session = {
      fach, fragen, index: 0,
      sessionSterne: (config && config.startSessionSterne) || 0,
      richtigCount: (config && config.startRichtigCount) || 0,
      onFinish: config && config.onFinish,
      // Lesbarer Titel fuer die Papa-Auswertung/Push-Meldung (siehe
      // renderErgebnis) - faellt auf den fach-Kuerzel zurueck, wenn keiner
      // mitgegeben wurde.
      titel: (config && config.titel) || fach,
      // Wenn true: falsch beantwortete Fragen werden ein paar Fragen spaeter
      // erneut eingereiht (Karteikarten-Prinzip), statt einfach zu verschwinden.
      wiederholeFalsche: !!(config && config.wiederholeFalsche),
      // aktivitaet: Schluessel fuer Storage.setOffeneSession/getOffeneSession -
      // wenn gesetzt, wird der Fortschritt nach jeder Antwort gespeichert, damit
      // eine unterbrochene Aufgabenfolge (z.B. Max wechselt zwischendurch zum
      // Lesen) am selben Tag fortgesetzt werden kann, statt verloren zu gehen
      // (siehe Aufrufer wie Mathe.starteTagesaufgabe, die vor dem Start selbst
      // pruefen, ob eine offene Session existiert, und dann nur die FEHLENDEN
      // Fragen neu erzeugen). anzeigeOffset verschiebt "Frage X/Y" entsprechend,
      // damit die Nummerierung beim Fortsetzen weiterlaeuft statt neu bei 1
      // anzufangen.
      aktivitaet: config && config.aktivitaet,
      anzeigeOffset: (config && config.anzeigeOffset) || 0,
      // Wenn gesetzt: jede beantwortete Frage zaehlt in Storage.getTagesPensum-
      // Erledigt fuer dieses Fach mit (siehe abschlussFrage) - nur bei den
      // Pflicht-faehigen Tagesplan-Aktivitaeten (Mathe-Tagesaufgabe, Deutsch-
      // Rechtschreibung, Heimatkunde-Verkehrszeichen), nicht bei jeder Uebung.
      pensumFach: config && config.pensumFach,
      // Lernart für den Hof-Bonus (siehe ferientraining.js), die jede beantwortete Frage hochzählt. Ohne eigene id
      // zählt das Quiz über sein Fach (15.11.2026: jede fertige Lernrunde zählt, einmal am Tag je Art).
      ferienItem: config && (config.ferienItem || RUNDE_FUER_FACH[config.pensumFach]),
      // Protokoll "welche Frage, welches Ergebnis" fuer Papas Auswertung (siehe
      // abschlussFrage/renderErgebnis) - macht eine abgeschlossene Aufgabenfolge
      // dort anklickbar, damit sichtbar wird, WELCHE Aufgaben Max richtig/falsch
      // hatte, statt nur einer Gesamtquote (Uli-Wunsch 22.08.2026). Bei einer
      // fortgesetzten Aufgabenfolge (siehe config.startVerlauf/aktivitaet) wird
      // der bisherige Teil uebernommen, statt beim Fortsetzen zu verschwinden.
      verlauf: (config && config.startVerlauf) || []
    };
    renderQuestion();
  }

  /** Rohe frage-HTML (kann <br>/<span> enthalten, siehe z.B. mathe.js) zu
   *  lesbarem Klartext fuer die Aufgaben-Verlaufsliste - keine echte HTML-
   *  Darstellung noetig, nur ein kurzer Wiedererkennungstext. */
  function klartextFrage(html) {
    return String(html || '').replace(/<br\s*\/?>/gi, ' – ').replace(/<[^>]+>/g, '').trim();
  }

  // Zweiter Versuch + Hilfe-Button: nur Fragen mit eigenem f.hilfe (Erklaerung
  // mit einem ANDEREN Beispiel desselben Aufgabentyps) bekommen die neue
  // Ablauf-Logik. Fragen ohne hilfe (z.B. andere Faecher, die die hilfe noch
  // nicht eingepflegt haben) verhalten sich wie bisher: 1 Versuch, direkt fertig.
  // Der Hilfe-Button ist von Anfang an sichtbar (nicht erst nach einer falschen
  // 1. Antwort, siehe renderQuestion) - Max soll bei Bedarf JEDERZEIT
  // nachschauen koennen, auch schon VOR dem ersten Versuch. Kostet wie bisher
  // die Punkte fuer diese eine Aufgabe (siehe zeigeHilfe/abschlussFrage).
  let eingabe = '';
  let versuch = 1;
  let hilfeGenutzt = false;
  // Was Max beim ALLERERSTEN Versuch dieser Frage falsch eingegeben/angetippt
  // hat (Uli-Wunsch 28.08.2026: "ich will genau sehen [...] welches falsche
  // Ergebnis er hatte", nicht nur eine richtig/falsch-Quote) - wird in
  // verarbeiteQuizAntwort gesetzt, bevor ein 2. Versuch die Eingabe ueberschreibt,
  // und landet als falscheAntwort im verlauf-Eintrag (siehe abschlussFrage).
  let ersteFalscheAntwort = null;
  // Bei MC-Fragen zusaetzlich der Index der zuerst angetippten (falschen)
  // Option - ermoeglicht es Papas Auswertung, die echten Antwort-Buttons mit
  // derselben richtig/falsch-Faerbung wie auf dem Tablet nachzubauen (siehe
  // aufgabenVerlaufHtml im Webapp-Code), statt nur Text zu zeigen.
  let ersterGegebenerIndex = null;
  // Was Max beim 2. Versuch eingegeben hat, wenn auch der falsch war (Uli 19.10.2026:
  // Papa will "gar nicht gekonnt" mit den gegebenen Ergebnissen sehen).
  let zweiteFalscheAntwort = null;

  function renderQuestion() {
    const f = session.fragen[session.index];
    const total = session.fragen.length + session.anzeigeOffset;
    const nr = session.index + session.anzeigeOffset + 1;
    versuch = 1;
    hilfeGenutzt = false;
    ersteFalscheAntwort = null;
    ersterGegebenerIndex = null;
    zweiteFalscheAntwort = null;
    schreibweiseFehler = null;

    // Zwischenschritt (z.B. Fragewort bei den Faellen, Stufe 1): erst die Vorfrage, dann die Aufgabe
    if (f.vorfrage && !f._vorfrageErledigt) { renderVorfrage(f, nr, total); return; }

    let bodyHtml = '';
    if (f.lesetext) {
      bodyHtml += `<div class="lese-text">${f.lesetext}</div>`;
    }
    bodyHtml += `<div class="frage-text">${f.frage}</div>`;

    if (f.typ === 'numeric') {
      bodyHtml += `
        <div class="zahl-anzeige" id="zahl-anzeige">&nbsp;</div>
        <div class="keypad" id="keypad"></div>
      `;
    } else if (f.typ === 'ordnen') {
      bodyHtml += `
        <div class="ordnen-ziel" id="ordnen-ziel"></div>
        <div class="ordnen-karten" id="ordnen-karten"></div>
        <div class="ordnen-ok-zeile"><div class="key-btn ok" id="ordnen-ok">OK</div></div>
      `;
    } else if (f.typ === 'text') {
      bodyHtml += `
        <div class="text-eingabe-zeile">
          <input type="text" id="text-eingabe" class="text-eingabe-feld" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
          <div class="key-btn ok" id="text-eingabe-ok">OK</div>
        </div>
      `;
    } else {
      bodyHtml += `<div class="optionen" id="optionen"></div>`;
    }
    bodyHtml += `<div class="feedback" id="feedback"></div>`;
    bodyHtml += `<div class="hilfe-bereich" id="hilfe-bereich"></div>`;

    render(`
      <div class="quiz-wrap">
        <div class="progress-row">
          <span>Frage ${nr} / ${total}</span>
          <span>${session.fach.toUpperCase()}</span>
        </div>
        <div class="frage-card">${bodyHtml}</div>
      </div>
    `);

    if (f.typ === 'numeric') {
      renderKeypad(f);
    } else if (f.typ === 'ordnen') {
      renderOrdnen(f);
    } else if (f.typ === 'text') {
      renderTextEingabe(f);
    } else if (f.typ === 'heft') {
      renderHeft(f);
    } else {
      renderOptionen(f);
    }

    if (typeof f.hilfe === 'string' && f.hilfe.length > 0) {
      zeigeHilfeButton(f);
    }
  }

  // Vorfrage (nur MC, ohne eigene Punkte): Max soll sich die Zuordnung erst selbst abrufen.
  // Das Ergebnis landet in f._vorfrageRichtig (Stufen-Serie + Papas Auswertung).
  function renderVorfrage(f, nr, total) {
    const v = f.vorfrage;
    render(`
      <div class="quiz-wrap">
        <div class="progress-row"><span>Frage ${nr} / ${total}</span><span>${session.fach.toUpperCase()}</span></div>
        <div class="frage-card">
          ${f.lesetext ? `<div class="lese-text">${f.lesetext}</div>` : ''}
          <div class="frage-text">${f.frage}</div>
          <div class="lese-text" style="margin-top:14px;"><strong>Schritt 1:</strong> ${v.frage}</div>
          <div class="optionen" id="optionen"></div>
          <div class="feedback" id="feedback"></div>
        </div>
      </div>`);
    const wrap = document.getElementById('optionen');
    wrap.innerHTML = '';
    v.optionen.forEach((opt, i) => {
      const btn = document.createElement('div');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.onclick = () => {
        const buttons = document.querySelectorAll('#optionen .option-btn');
        buttons.forEach(b => b.onclick = null);
        const ok = i === v.richtigIndex;
        buttons[i].classList.add(ok ? 'richtig' : 'falsch');
        if (!ok) buttons[v.richtigIndex].classList.add('richtig');
        f._vorfrageRichtig = ok;
        const fb = document.getElementById('feedback');
        fb.className = 'feedback ' + (ok ? 'ok' : 'nok');
        fb.textContent = ok ? '✔ Genau! Jetzt die Aufgabe.' : 'Richtig wäre: ' + v.optionen[v.richtigIndex] + ' – jetzt die Aufgabe.';
        setTimeout(() => { f._vorfrageErledigt = true; renderQuestion(); }, ok ? 900 : 2200);
      };
      wrap.appendChild(btn);
    });
  }

  function zeigeHilfeButton(f) {
    document.getElementById('hilfe-bereich').innerHTML =
      `<div class="btn-hilfe" id="btn-hilfe">💡 Hilfe anzeigen (dann keine ⭐ für diese Aufgabe)</div>`;
    document.getElementById('btn-hilfe').onclick = () => zeigeHilfe(f);
  }

  function renderOptionen(f) {
    const wrap = document.getElementById('optionen');
    wrap.innerHTML = '';
    if (f.grosseOptionen) wrap.classList.add('optionen-gross');   // z. B. <, >, = beim Vergleichen (20.11.2026)
    if (f.optionenLang) wrap.classList.add('optionen-lang');      // ganze Sätze als Antwort (Deutsch-Kommas, 22.12.2026)
    f.optionen.forEach((opt, i) => {
      const btn = document.createElement('div');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.onclick = () => beantworteMC(i, f);
      wrap.appendChild(btn);
    });
  }

  // Zahlen ordnen (Mathe-Test 23.11.2026): Karten der Reihe nach antippen, ein Tipp auf eine gelegte Karte nimmt sie
  // zurück; OK erst, wenn alle liegen. f.karten = Texte, f.reihenfolge = richtige Indizes, f.zeichen = '<' oder '>'.
  function renderOrdnen(f) {
    const gelegt = [];
    const ziel = document.getElementById('ordnen-ziel');
    const vorrat = document.getElementById('ordnen-karten');
    const ok = document.getElementById('ordnen-ok');
    ziel.className = 'ordnen-ziel';
    const zeichne = () => {
      ziel.innerHTML = '';
      f.karten.forEach((_, platz) => {
        if (platz > 0) {
          const z = document.createElement('span');
          z.className = 'ordnen-zeichen';
          z.textContent = f.zeichen;
          ziel.appendChild(z);
        }
        const p = document.createElement('div');
        const k = gelegt[platz];
        p.className = 'ordnen-platz' + (k === undefined ? ' leer' : '');
        p.textContent = k === undefined ? '?' : f.karten[k];
        if (k !== undefined) p.onclick = () => { gelegt.splice(platz, 1); zeichne(); };
        ziel.appendChild(p);
      });
      vorrat.innerHTML = '';
      f.karten.forEach((text, i) => {
        const b = document.createElement('div');
        const weg = gelegt.includes(i);
        b.className = 'option-btn ordnen-karte' + (weg ? ' ordnen-weg' : '');
        b.textContent = text;
        if (!weg) b.onclick = () => { gelegt.push(i); zeichne(); };
        vorrat.appendChild(b);
      });
      ok.classList.toggle('ordnen-gesperrt', gelegt.length < f.karten.length);
    };
    ok.onclick = () => {
      if (gelegt.length < f.karten.length) return;
      ok.onclick = null;
      document.querySelectorAll('#ordnen-ziel .ordnen-platz, #ordnen-karten .option-btn').forEach(el => { el.onclick = null; });
      const korrekt = gelegt.every((k, platz) => k === f.reihenfolge[platz]);
      ziel.classList.add(korrekt ? 'richtig' : 'falsch');
      verarbeiteQuizAntwort(f, korrekt, f.antwort, () => renderOrdnen(f), gelegt.map(i => f.karten[i]).join(` ${f.zeichen} `));
    };
    zeichne();
  }

  // Heft-Aufgabe (Geometrie, 02.11.2026): Max zeichnet ins Heft, nicht aufs Tablet. Nach "Fertig" zeigt die App,
  // wie es aussehen kann - zum Vergleichen, ohne Bewertung (zaehlt als erledigt).
  function renderHeft(f) {
    const wrap = document.getElementById('optionen');
    wrap.innerHTML = '';
    const btn = document.createElement('div');
    btn.className = 'option-btn';
    btn.textContent = '✏️ Fertig gezeichnet';
    btn.onclick = () => {
      btn.onclick = null;
      btn.classList.add('richtig');
      abschlussFrage(true, undefined, 1);
      const fb = document.getElementById('feedback');
      fb.innerHTML = fb.textContent.replace('Richtig!', 'Prima!') + '<br>So kann es aussehen – vergleiche mit deinem Heft:' + (f.beispiel || '');
    };
    wrap.appendChild(btn);
  }

  function beantworteMC(i, f) {
    const buttons = document.querySelectorAll('#optionen .option-btn');
    buttons.forEach(b => b.onclick = null);
    const korrekt = i === f.richtigIndex;
    buttons[i].classList.add(korrekt ? 'richtig' : 'falsch');
    if (!korrekt) buttons[f.richtigIndex].classList.add('richtig');
    verarbeiteQuizAntwort(f, korrekt, undefined, () => renderOptionen(f), f.optionen[i], i);
  }

  // Zahlen ab vier Stellen in Dreiergruppen mit schmalem Leerzeichen (wie im Schulbuch: 357 269)
  function gruppiert(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }

  // „54,10“, „54,1“ und „54“ → 5410 Cent (Geld-Aufgaben, f.komma)
  function centAusEingabe(s) {
    const [e, k = ''] = String(s).split(',');
    if (k.length > 2) return NaN;
    return parseInt(e || '0', 10) * 100 + parseInt((k + '00').slice(0, 2), 10);
  }

  function renderKeypad(f) {
    eingabe = '';
    const anzeige = document.getElementById('zahl-anzeige');
    const pad = document.getElementById('keypad');
    pad.innerHTML = '';
    anzeige.textContent = ' ';
    // 22.12.2026: Geld-Aufgaben (f.komma, antwort in Cent) bekommen eine Komma-Taste – sie füllt die sonst leere Zelle
    // neben der 0, der Ziffernblock wird also nicht höher.
    const tasten = f.komma ? ['1','2','3','4','5','6','7','8','9',',','0','⌫','OK'] : ['1','2','3','4','5','6','7','8','9','⌫','0','OK'];
    tasten.forEach(t => {
      const btn = document.createElement('div');
      btn.className = 'key-btn' + (t === 'OK' ? ' ok' : t === '⌫' ? ' del' : t === ',' ? ' komma' : '');
      btn.textContent = t;
      btn.onclick = () => {
        if (t === '⌫') {
          eingabe = eingabe.slice(0, -1);
        } else if (t === 'OK') {
          if (eingabe === '') return;
          document.querySelectorAll('.key-btn').forEach(b => b.onclick = null);
          const korrekt = f.komma ? centAusEingabe(eingabe) === f.antwort : parseInt(eingabe, 10) === f.antwort;
          verarbeiteQuizAntwort(f, korrekt, f.antwortText !== undefined ? f.antwortText : f.antwort, () => renderKeypad(f), eingabe);
          return;
        } else if (t === ',') {
          if (!eingabe.includes(',')) eingabe = (eingabe || '0') + ',';
        } else if (eingabe.includes(',') ? eingabe.split(',')[1].length < 2 : eingabe.length < 7) {   // 7 Stellen seit 20.11.2026 (Zahlen bis 1 000 000)
          eingabe += t;
        }
        anzeige.textContent = eingabe === '' ? ' ' : eingabe.includes(',') ? gruppiert(eingabe.split(',')[0]) + ',' + eingabe.split(',')[1] : gruppiert(eingabe);
      };
      pad.appendChild(btn);
    });
  }

  // Freitext-Antwort (typ:'text') - im Gegensatz zum Keypad ein echtes
  // <input>, damit die native Android-Tastatur der WebView erscheint (kein
  // eigenes Buchstaben-Keypad noetig). Vergleich tolerant gegenueber
  // Gross-/Kleinschreibung und Leerraum (normalisiereAntwortText), da hier
  // Wissen ueber Wortarten/Verbformen abgefragt wird, nicht Rechtschreibung.
  // Optionales f.grossKleinPruefen:true (12.09.2026, Deutsch Anredepronomen
  // Sie/Ihre/Ihnen vs. sie/ihre/ihnen) schaltet das Kleinschreiben AUS - dort
  // ist die Gross-/Kleinschreibung selbst das Pruefziel, nicht nur Beiwerk.
  function normalisiereAntwortText(s, grossKleinPruefen) {
    const getrimmt = String(s).trim().replace(/\s+/g, ' ');
    return grossKleinPruefen ? getrimmt : getrimmt.toLowerCase();
  }

  // Optional f.antwortAlternativen (Array weiterer akzeptierter Antworten) -
  // nur wo es echt mehrere gleichwertig richtige Stichworte gibt (z.B.
  // Heimatkunde-Kinderrechte "Gesundheit" ODER "Umwelt" fuer dasselbe Recht),
  // nicht als generelle Fuzzy-Matching-Funktion gedacht.
  function textAntwortKorrekt(eingabeText, f) {
    const norm = normalisiereAntwortText(eingabeText, f.grossKleinPruefen);
    if (norm === normalisiereAntwortText(f.antwort, f.grossKleinPruefen)) return true;
    return Array.isArray(f.antwortAlternativen) && f.antwortAlternativen.some(alt => normalisiereAntwortText(alt, f.grossKleinPruefen) === norm);
  }

  // Schreib-Toleranz fuer Fachbegriffe (Uli 19.10.2026): Max soll die BEGRIFFE aus dem
  // Kopf nennen (kein Auswahl-/Buchstaben-Hilfsmittel) - ein reiner Tippfehler
  // ("Divident") zaehlt aber nicht als fehlendes Wissen. f.begriffe = alle gueltigen
  // Begriffe der Aufgabenart; akzeptiert wird eine Eingabe, die dem richtigen Begriff
  // deutlich naeher ist als jedem anderen. Die Schreibweise wird separat gemeldet.
  function editDistanz(a, b) {
    const m = a.length, n = b.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function istNaheSchreibweise(eingabeText, f) {
    if (!Array.isArray(f.begriffe)) return false;
    const e = normalisiereAntwortText(eingabeText);
    const ziele = [f.antwort].concat(f.antwortAlternativen || []).map(x => normalisiereAntwortText(x));
    const andere = f.begriffe.map(x => normalisiereAntwortText(x)).filter(x => !ziele.includes(x));
    return ziele.some(z => {
      const d = editDistanz(e, z);
      const erlaubt = Math.max(1, Math.ceil(z.length * 0.2));
      return d <= erlaubt && andere.every(o => editDistanz(e, o) > d);
    });
  }
  let schreibweiseFehler = null; // Max' Eingabe, wenn sie nur nahe am richtigen Begriff war

  function renderTextEingabe(f) {
    const input = document.getElementById('text-eingabe');
    const okBtn = document.getElementById('text-eingabe-ok');
    // Beim 2. Versuch (nach falscher 1. Antwort) wird dasselbe <input> wieder-
    // verwendet statt neu erzeugt - absenden() unten deaktiviert es beim
    // Absenden, ohne das Reaktivieren hier blieb es beim 2. Versuch disabled
    // und liess sich nicht mehr fokussieren -> keine Tastatur erschien mehr
    // (Uli-Meldung 02.09.2026, live an einer Deutsch-Perfekt-Aufgabe entdeckt).
    input.disabled = false;
    input.value = '';
    input.focus();
    const absenden = () => {
      const eingabeText = input.value;
      if (eingabeText.trim() === '') return;
      input.disabled = true;
      okBtn.onclick = null;
      let korrekt = textAntwortKorrekt(eingabeText, f);
      if (!korrekt && istNaheSchreibweise(eingabeText, f)) { korrekt = true; schreibweiseFehler = eingabeText.trim(); }
      verarbeiteQuizAntwort(f, korrekt, f.antwort, () => renderTextEingabe(f), eingabeText);
    };
    okBtn.onclick = absenden;
    input.onkeydown = (e) => {
      if (e.key === 'Enter') absenden();
    };
  }

  // Zentrale Weiche fuer JEDE Antwort (MC wie numerisch). neuerVersuch() baut
  // die Eingabe-UI (Keypad/Optionen) fuer den 2. Versuch frisch auf.
  function verarbeiteQuizAntwort(f, korrekt, richtigeAntwort, neuerVersuch, gegebeneAntwort, gegebenerIndex) {
    const hatHilfe = typeof f.hilfe === 'string' && f.hilfe.length > 0;

    // Muss VOR dem 2.-Versuch-Abzweig passieren, sonst geht die Eingabe des
    // 1. (falschen) Versuchs verloren, sobald neuerVersuch() das Keypad/die
    // Optionen fuer den 2. Versuch neu aufbaut.
    if (!korrekt && versuch === 1) {
      ersteFalscheAntwort = gegebeneAntwort;
      ersterGegebenerIndex = gegebenerIndex;
    }

    if (!korrekt && versuch >= 2) zweiteFalscheAntwort = gegebeneAntwort;

    if (!korrekt && hatHilfe && versuch === 1) {
      versuch = 2;
      const fb = document.getElementById('feedback');
      fb.className = 'feedback nok';
      fb.innerHTML = '✘ Leider falsch. Versuch es noch einmal!' + (f.rueckfrage ? '<br>' + f.rueckfrage : '');
      // #hilfe-bereich bleibt unangetastet: neuerVersuch() baut nur Keypad/
      // Optionen neu auf. Stand dort schon der Hilfe-Button (siehe
      // zeigeHilfeButton in renderQuestion), bleibt er einfach stehen; wurde
      // die Hilfe schon VOR diesem 1. Versuch genutzt, bleibt die Erklaerung
      // stehen statt wieder durch den Button ersetzt zu werden.
      neuerVersuch();
      return;
    }

    let faktor = 1;
    if (hatHilfe) {
      if (hilfeGenutzt) faktor = 0;
      else if (versuch >= 2) faktor = 0.5;
    }
    abschlussFrage(korrekt, richtigeAntwort, faktor);
  }

  function zeigeHilfe(f) {
    hilfeGenutzt = true;
    document.getElementById('hilfe-bereich').innerHTML = `
      <div class="hilfe-box">
        <div class="hilfe-warnung">⚠️ Für diese Aufgabe gibt es jetzt keine ⭐ mehr, auch wenn du sie danach richtig löst.</div>
        ${f.hilfe}
      </div>
    `;
  }

  function abschlussFrage(korrekt, richtigeAntwort, faktor) {
    if (faktor === undefined) faktor = 1;
    const gained = Storage.addAntwort(session.fach, korrekt, faktor);
    if (korrekt) session.richtigCount++;
    session.sessionSterne += gained;
    if (session.pensumFach) Storage.meldeTagespensumAntwort(session.pensumFach);
    updateTopbar();

    const f = session.fragen[session.index];
    if (session.ferienItem && !f._wiederholung) Ferientraining.melde(session.ferienItem, korrekt && faktor >= 1);
    // Fuer die Kategorien-/Karteikarten-Gewichtung zaehlt nur ein sauberer
    // 1.-Versuch-Erfolg als "gewusst" - 2. Versuch oder Hilfe heisst: noch
    // nicht sicher, soll also weiterhin oefter drankommen.
    const giltAlsGewusst = korrekt && faktor >= 1;
    if (typeof f.aufAntwort === 'function') f.aufAntwort(giltAlsGewusst);
    // Fuer die Aufgaben-Verlaufsliste in Papas Auswertung: EIN Eintrag pro
    // abgeschlossener Frage (auch bei "wiederholeFalsche"-Wiedervorlage
    // spaeter ein zweiter, das ist gewollt - zeigt ehrlich, dass sie beim
    // ersten Mal noch nicht sass). richtigeAntwort/falscheAntwort zusaetzlich
    // zum reinen richtig/falsch (Uli-Wunsch 28.08.2026), damit Papas
    // Auswertung nicht nur zeigt, DASS eine Aufgabe beim 1. Versuch nicht
    // sass, sondern auch WELCHE falsche Zahl/Option Max gegeben hat - nur bei
    // MC/numerischen Fragen sinnvoll befuellt (Malfolgen-Karteikarten haben
    // gar keine "Eingabe", siehe Mathe.bewerteMalfolgenKarte).
    // frageHtml/lesetextHtml/typ/optionen/richtigIndex/gegebenIndex zusaetzlich
    // seit 28.08.2026 (2. Uli-Wunsch am selben Tag: "die Aufgaben ... anklick-
    // bar machen, sodass ich [...] die Aufgabe so sehe wie Max" - die reine
    // Klartext-Zeile allein wirkte z.B. bei "(mit Übertrag)"/"(ohne Übertrag)"
    // ohne die echte Formatierung/Kontext verwirrend). frageHtml ist bewusst
    // NICHT klartextFrage(...), sondern die rohe Frage MIT <br>/<span>-
    // Formatierung, damit Papas Auswertung sie so darstellen kann wie auf dem
    // Tablet. Bei MC-Fragen kommen optionen/richtigIndex/gegebenIndex dazu,
    // damit dort echte Antwort-Buttons mit derselben Faerbung nachgebaut
    // werden koennen statt nur Text.
    const eintrag = {
      // verlaufText: kurze Beschreibung fuer Bild-Aufgaben (Zahlenstrahl/Wuerfel/...),
      // deren Fragetext sonst nur Markup waere. Das Backend verwirft die GANZE
      // Verlaufsliste, wenn ein Eintrag zu lang ist (frage > 200, frageHtml > 600
      // Zeichen) - dann fehlt Papa die Detail-Auswertung komplett.
      frage: (f.verlaufText || klartextFrage(f.frage)).slice(0, 200),
      ergebnis: !korrekt ? 'falsch' : hilfeGenutzt ? 'richtig_hilfe' : faktor < 1 ? 'richtig_2versuch' : 'richtig',
      richtigeAntwort: f.typ === 'mc' ? f.optionen[f.richtigIndex] : f.antwortText !== undefined ? f.antwortText : f.antwort,
      falscheAntwort: ersteFalscheAntwort,
      zweiteAntwort: zweiteFalscheAntwort,
      fragewort: f.vorfrage ? (f._vorfrageRichtig ? 'richtig' : 'falsch') : undefined,
      schreibweise: schreibweiseFehler || undefined,
      frageHtml: String(f.frage).length <= 600 ? f.frage : undefined,
      typ: f.typ
    };
    if (f.lesetext) eintrag.lesetextHtml = f.lesetext;
    if (f.typ === 'mc') {
      eintrag.optionen = f.optionen;
      eintrag.richtigIndex = f.richtigIndex;
      if (typeof ersterGegebenerIndex === 'number') eintrag.gegebenIndex = ersterGegebenerIndex;
    }
    session.verlauf.push(eintrag);
    if (!giltAlsGewusst && session.wiederholeFalsche) {
      const neuePosition = Math.min(session.fragen.length, session.index + 4);
      // Fragen mit neueVersion() (z.B. Tagesaufgabe) kommen mit NEUEN Zahlen
      // desselben Aufgabentyps zurueck, statt wortwoertlich identisch (bei den
      // Malfolgen-Fakten OHNE neueVersion bleibt es bewusst dieselbe Frage -
      // das ist dort ja genau die Karteikarte, die geuebt werden soll).
      const wiederholung = typeof f.neueVersion === 'function' ? f.neueVersion() : Object.assign({}, f);
      wiederholung._wiederholung = true; // zaehlt nicht nochmal fuers Tagesziel (Ferientraining)
      session.fragen.splice(neuePosition, 0, wiederholung);
    }

    const fb = document.getElementById('feedback');
    if (korrekt) {
      fb.className = 'feedback ok';
      if (faktor === 0) fb.textContent = '✔ Richtig! Aber keine ⭐ (Hilfe genutzt).';
      else if (faktor < 1) fb.textContent = `✔ Richtig! +${gained} ⭐ (halbe Punkte, 2. Versuch)`;
      else fb.textContent = '✔ Richtig! +' + gained + ' ⭐';
      if (schreibweiseFehler) fb.textContent += ` Achte auf die Schreibweise: ${f.antwort}`;
    } else {
      fb.className = 'feedback nok';
      fb.textContent = richtigeAntwort !== undefined
        ? '✘ Leider falsch. Richtig wäre: ' + (typeof richtigeAntwort === 'number' ? gruppiert(richtigeAntwort) : richtigeAntwort)
        : '✘ Leider falsch.';
    }
    document.getElementById('hilfe-bereich').innerHTML = '';

    const weiter = () => {
      session.index++;
      const fertig = session.index >= session.fragen.length;
      if (session.aktivitaet) {
        if (fertig) {
          Storage.loescheOffeneSession(session.aktivitaet);
        } else {
          // rest/wdhOffen: was noch aussteht (inkl. schon eingereihter Wiederholungen
          // falscher Aufgaben) - Fortsetzen erzeugt genau so viele frische Aufgaben
          // (siehe starteFerienQuiz), damit der Stapel vollstaendig bleibt.
          const uebrig = session.fragen.slice(session.index);
          Storage.setOffeneSession(session.aktivitaet, {
            index: session.index + session.anzeigeOffset,
            richtigCount: session.richtigCount,
            sessionSterne: session.sessionSterne,
            verlauf: session.verlauf,
            rest: uebrig.length,
            wdhOffen: uebrig.filter(q => q._wiederholung).length
          });
        }
      }
      if (fertig) {
        renderErgebnis();
      } else {
        renderQuestion();
      }
    };
    if (schreibweiseFehler) {
      // Begriff gewusst, aber falsch geschrieben: die richtige Schreibweise muss Max bestaetigen,
      // bevor es weitergeht (Uli 19.10.2026) - kein automatisches Weiterschalten.
      const geschrieben = String(schreibweiseFehler).replace(/[<>&]/g, '');
      document.getElementById('hilfe-bereich').innerHTML = `
        <div class="hilfe-box">
          <div>Du hast <strong>${geschrieben}</strong> geschrieben.</div>
          <div style="margin:8px 0;">So schreibt man es richtig: <strong style="font-size:1.25em;">${f.antwort}</strong></div>
          <div class="btn-primary" id="btn-schreibweise-ok">Verstanden ✓</div>
        </div>`;
      let schonOk = false;
      document.getElementById('btn-schreibweise-ok').onclick = () => { if (schonOk) return; schonOk = true; weiter(); };
    } else {
      // Kein automatisches Weiterschalten (Uli 22.10.2026): erst die Antwort in Ruhe ansehen, dann bestaetigen.
      // Die Aufgabe bleibt dabei sichtbar, so lassen sich Frage und Loesung noch einmal anschauen.
      document.getElementById('hilfe-bereich').innerHTML = '<div class="btn-primary" id="btn-weiter-ok">Weiter ➜</div>';
      let schonWeiter = false;
      document.getElementById('btn-weiter-ok').onclick = () => { if (schonWeiter) return; schonWeiter = true; weiter(); };
    }
  }

  function renderErgebnis() {
    const total = session.fragen.length + session.anzeigeOffset;
    const quote = Math.round((session.richtigCount / total) * 100);
    let emoji = '🙂';
    if (quote >= 90) emoji = '🏆';
    else if (quote >= 70) emoji = '🎉';
    else if (quote >= 40) emoji = '👍';

    if (session.ferienItem) Ferientraining.abschluss(session.ferienItem);

    render(`
      <div class="result-card">
        <div class="result-emoji">${emoji}</div>
        <div class="result-title">${session.richtigCount} von ${total} richtig!</div>
        <div class="result-sterne">Du hast ${session.sessionSterne} ⭐ verdient</div>
        ${session.ferienItem ? Ferientraining.rueckkehrButtonHtml() : ''}
        <div class="btn-primary" onclick="App.restartLast()">Nochmal üben</div>
        <div class="btn-primary" style="background:var(--accent-soft);color:var(--accent-dark);" onclick="App.gotoHome()">Zum Hauptmenü</div>
      </div>
    `);

    if (typeof session.onFinish === 'function') session.onFinish();
    // Fuer Papa zaehlt NUR "auf Anhieb richtig" - ein Treffer im 2. Versuch (oder mit Hilfe)
    // gilt dort als falsch geloest (Uli 19.10.2026). Max' Punkte/Anzeige bleiben unveraendert.
    const anhieb = session.verlauf.filter(e => e.ergebnis === 'richtig').length;
    const zweit = session.verlauf.filter(e => e.ergebnis === 'richtig_2versuch').length;
    const nVerlauf = session.verlauf.length || total;
    FernSync.meldeLernsetErledigt(session.titel,
      `${anhieb} von ${nVerlauf} auf Anhieb richtig${zweit ? ` (${zweit}× erst im 2. Versuch)` : ''}`,
      session.sessionSterne, session.fach, session.verlauf);
  }

  /** Ferientraining-Stapel starten bzw. fortsetzen: erzeuge(n) liefert n frische Aufgaben.
   *  Verlaesst Max den Stapel (Hauptmenue, Tablet aus), geht es spaeter an derselben Stelle
   *  weiter - mit den noch offenen Wiederholungen; Zwischenstand gilt nur bis Mitternacht
   *  (Storage.getOffeneSession). Abgehakt wird erst bei komplett bearbeitetem Stapel. */
  function starteFerienQuiz(fach, erzeuge, config) {
    const aktivitaet = 'ferien-' + config.ferienItem;
    const offen = Storage.getOffeneSession(aktivitaet);
    const cfg = Object.assign({}, config, { aktivitaet });
    let fragen;
    if (offen && offen.rest > 0 && offen.index > 0 && !Storage.getFerienErledigt(config.ferienItem)) {
      fragen = erzeuge(offen.rest);
      const wdh = Math.min(offen.wdhOffen || 0, fragen.length);
      for (let i = fragen.length - wdh; i < fragen.length; i++) fragen[i]._wiederholung = true;
      Object.assign(cfg, {
        startSessionSterne: offen.sessionSterne || 0, startRichtigCount: offen.richtigCount || 0,
        startVerlauf: offen.verlauf || [], anzeigeOffset: offen.index
      });
    } else {
      fragen = erzeuge(Ferientraining.restAnzahl(config.ferienItem, config.fallbackAnzahl || 10));
    }
    startQuizSession(fach, fragen, cfg);
  }

  let lastStarter = null;
  function setLastStarter(fn) { lastStarter = fn; }
  function restartLast() { if (lastStarter) lastStarter(); else gotoHome(); }

  // #app-root hat eine feste Hoehe (100% minus Topbar) und scrollt selbst -
  // die Kiosk-WebView passt diese "100%" beim Aufklappen der Bildschirm-
  // tastatur aber oft NICHT an (kein echtes Resize des Layout-Viewports),
  // wodurch Eingabefelder im unteren Bereich hinter der Tastatur verschwinden
  // koennen. window.visualViewport meldet die TATSAECHLICH sichtbare Hoehe
  // zuverlaessig - darauf reagieren wir, indem #app-root manuell nachgezogen
  // wird, damit sein Scrollbereich wieder zur echten sichtbaren Flaeche passt.
  function passeHoeheAnBildschirmtastaturAn() {
    if (!window.visualViewport) return;
    const anpassen = () => {
      const root = document.getElementById('app-root');
      if (!root) return;
      const topbar = document.getElementById('topbar');
      const topbarHoehe = topbar ? topbar.offsetHeight : 60;
      root.style.height = Math.max(0, window.visualViewport.height - topbarHoehe) + 'px';
    };
    window.visualViewport.addEventListener('resize', anpassen);
    anpassen();
  }

  function init() {
    if (nurLernen()) LernApp.start();
    document.getElementById('topbar-home').innerHTML = Icons.svg('home');
    gotoHome();
    // Testzeit (21.11.2026): lief beim Neuladen (Inhalts-Update, App-Neustart) gerade eine, geht sie sofort wieder auf
    try { if (typeof Testzeit !== 'undefined') Testzeit.fortsetzen(); } catch (e) { /* optional */ }
    updateAkkuAnzeige();
    setInterval(updateAkkuAnzeige, 15000);
    initDevElternSimulation();
    FernSync.init();
    passeHoeheAnBildschirmtastaturAn();
    // Fuchs-Trainer: stellt sich beim ersten Start vor, sonst ggf. die Tages-Aufforderung
    setTimeout(() => {
      try {
        if (typeof Fuchs === 'undefined' || nurLernen()) return;
        if (!Fuchs.startPruefung()) { Fuchs.tagesImpuls(); try { FernSync.meldeSchachTag(); } catch (e) { /* optional */ } }
      } catch (e) { /* optional */ }
    }, 2500);
  }

  return {
    init, gotoHome, render, subMenuHtml, updateTopbar, renderSpieleMenu,
    startQuizSession, starteFerienQuiz, setLastStarter, restartLast, setOnLeaveScreen,
    oeffneEinstellungen, aktualisiereRegelFormular, fuegeAusnahmeHinzu, loescheAusnahme,
    speichereTagesregeln, fortschrittWirklichZuruecksetzen, starteNeueHeimatProbe,
    fuegeBelohnungHinzu, belohnungSpeichern, belohnungLoeschen, belohnungEinloesen,
    aktualisiereHomeFallsAktiv, istStartSichtbar, oeffneDrucker, nurLernen
  };
})();
