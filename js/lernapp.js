// Oberflaeche der Lern-App auf dem freien Tablet (30.12.2026): Navigationsleiste, "Heute" und "Lernen" als eigene
// Seiten. Nur wenn App.nurLernen() gilt (AndroidBridge.nurLernen) - das Kiosk-Tablet sieht davon nichts.
// Aussehen: css/lernapp.css, Klasse body.lernapp. Aufgabenlogik bleibt komplett in den Fach-Modulen.
const LernApp = (function () {
  const NS = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const I = {
    heute: `<svg ${NS}><path d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V15h5v5.5"/></svg>`,
    lernen: `<svg ${NS}><path d="m12 4 10 4.8-10 4.8L2 8.8z"/><path d="M6 11v5c1.6 1.6 3.7 2.4 6 2.4s4.400-.8 6-2.400v-5"/><path d="M22 8.800V14"/></svg>`,
    lesen: `<svg ${NS}><path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500C7 18 10 18.500 12 20c2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500z"/><path d="M12 6.500V20"/></svg>`,
    preis: `<svg ${NS}><path d="M4 11h16v8.500H4z"/><path d="M3 7.500h18V11H3zM12 7.500v12"/><path d="M12 7.500C10 7.500 7.500 7 7.500 5.200 7.500 3 11 3 12 7.500zM12 7.500c2 0 4.500-.5 4.500-2.300C16.500 3 13 3 12 7.500z"/></svg>`,
    eltern: `<svg ${NS}><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/></svg>`,
    haken: `<svg ${NS} style="stroke-width:3"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>`,
    los: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13a1 1 0 0 0 1.500.85l10.300-6.500a1 1 0 0 0 0-1.700L9.500 4.650A1 1 0 0 0 8 5.500z"/></svg>`,
    stern: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.800 2.800 5.900 6.400.85-4.700 4.450 1.200 6.400L12 17.250 6.300 20.400l1.200-6.400L2.800 9.550l6.400-.85z"/></svg>',
    flamme: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.500 2c.6 3.600 6 5.800 6 11.500A6.500 6.500 0 0 1 12 20.500a6.500 6.500 0 0 1-6.500-6.700c0-2.700 1.400-4.400 2.700-5.900.3 1.500 1 2.400 2 2.900C9.800 7.500 10.500 4 12.500 2z"/></svg>'
  };

  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zahl = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  let tab = 'heute';

  const TABS = [
    { id: 'heute', name: 'Heute', icon: 'heute', los: () => App.gotoHome() },
    { id: 'lernen', name: 'Training', icon: 'lernen', los: () => lernen() },
    { id: 'lesen', name: 'Lesen', icon: 'lesen', los: () => Geschichten.renderMenu() },
    { id: 'preis', name: 'Ziele', icon: 'preis', los: () => Belohnungen.renderMenu() }
  ];

  function geh(id) {
    tab = id;
    const t = TABS.find(x => x.id === id);
    if (t) t.los();
    leiste();
  }

  function eltern() {
    if (typeof AndroidBridge !== 'undefined' && AndroidBridge.elternBereich) AndroidBridge.elternBereich();
    else App.oeffneEinstellungen();
  }

  function leiste() {
    const nav = document.getElementById('la-nav');
    if (!nav) return;
    nav.innerHTML = TABS.map(t =>
      `<button class="la-tab${t.id === tab ? ' an' : ''}" onclick="LernApp.geh('${t.id}')"><span class="la-pille">${I[t.icon]}</span>${t.name}</button>`).join('') +
      `<button class="la-tab la-eltern${tab === 'eltern' ? ' an' : ''}" onclick="LernApp.eltern()"><span class="la-pille">${I.eltern}</span>Eltern</button>`;
  }

  function start() {
    document.body.classList.add('lernapp');
    const nav = document.createElement('nav');
    nav.id = 'la-nav';
    document.body.appendChild(nav);
    leiste();
    // Emojis aus aelteren Bereichen durch Woerter ersetzen (Uli 30.12.2026: nichts Kindliches)
    const wurzel = document.getElementById('app-root');
    new MutationObserver(() => glaetten(wurzel)).observe(wurzel, { childList: true, subtree: true });
  }

  function glaetten(wurzel) {
    const gang = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
    for (let k = gang.nextNode(); k; k = gang.nextNode()) {
      if (/[⭐💡🎉✎🏆👍🙂🔴📇]/u.test(k.data)) k.data = k.data.replace(/⭐/gu, 'Punkte').replace(/[💡🎉✎🏆👍🙂🔴📇]\uFE0F? ?/gu, '');
    }
  }

  /** Nach jedem App.render: Leiste und Zurueck-Knopf anpassen */
  function nachRender() {
    if (document.getElementById('regel-typ')) tab = 'eltern';
    else if (tab === 'eltern') tab = 'heute';
    // "Zurueck" fuehrt dorthin, wo Max herkam; auf den Hauptseiten der Leiste ist es ueberfluessig
    const b = document.querySelector('#app-root .back-btn');
    if (b && /App\.gotoHome\(\)/.test(b.getAttribute('onclick') || '')) {
      if (tab === 'lesen' || tab === 'preis') b.parentElement.style.display = 'none';
      else if (tab === 'lernen') b.setAttribute('onclick', "LernApp.geh('lernen')");
    }
    leiste();
  }

  function datumText() {
    try { return new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }
  const fachVon = id => id.indexOf('mathe') === 0 ? 'mathe' : 'deutsch';

  const KURZ = { mathe_minus: 'Mathe', mathe_malfolgen: 'Malfolgen', deutsch_pflicht: 'Deutsch', deutsch_wortarten: 'Wortarten', deutsch_abschreiben: 'Abschreiben' };

  function heldHtml(plan) {
    const fertig = plan.filter(p => p.fertig).length;
    const jetzt = plan.find(p => !p.fertig);
    const sektoren = `<div class="la-sektoren">${plan.map(p => `
      <button class="f-${fachVon(p.id)}${p === jetzt ? ' jetzt' : ''}" onclick="${p.start}"><i><b style="width:${p.fertig ? 100 : p.n / p.z * 100}%"></b></i><span>${esc(KURZ[p.id] || p.titel)}</span></button>`).join('')}</div>`;
    const runde = `<div class="la-runde">${fertig}<small> / ${plan.length}</small></div>`;
    if (!jetzt) return `
      <section class="la-held"><div class="la-held-oben"><div>
        <h2>Alles erledigt</h2><p>Für heute bist du durch.</p>
        <button class="la-gross" onclick="LernApp.geh('lernen')">Extrarunde</button></div>${runde}</div>${sektoren}</section>`;
    const rest = jetzt.n > 0;
    return `
      <section class="la-held"><div class="la-held-oben"><div>
        <h2>${esc(jetzt.titel)}</h2>
        <p>${rest ? `${jetzt.n} von ${jetzt.z} geschafft` : `${jetzt.z} ${esc(jetzt.einheit)}`}${jetzt.blatt ? ', dazu Blatt und Stift' : ''}</p>
        <button class="la-gross" onclick="${jetzt.start}">${I.los}${rest ? 'Weiter' : 'Start'}</button></div>${runde}</div>${sektoren}</section>`;
  }

  function planHtml(plan) {
    const fertig = plan.filter(p => p.fertig).length;
    return `
      <section class="la-karte la-plan"><div class="la-kopf"><h3>Heute</h3><span>${fertig} von ${plan.length} erledigt</span></div>
        ${plan.map(p => `
          <button class="la-zeile f-${fachVon(p.id)}${p.fertig ? ' ist-fertig' : ''}" onclick="${p.start}">
            <span class="la-kreis">${p.fertig ? I.haken : Icons.kat(fachVon(p.id))}</span>
            <span class="la-zt"><b>${esc(p.titel)}</b><small>${p.fertig ? 'Erledigt' : esc(`${p.z} ${p.einheit}`) + (p.blatt ? ' auf dem Blatt' : '')}</small></span>
            <span class="la-stand">${p.fertig ? '' : p.n ? `${p.n} von ${p.z}` : I.los}</span>
          </button>`).join('')}
      </section>`;
  }

  function papaHtml() {
    const aufgaben = Storage.getFernZusatzaufgaben().filter(a => !a.erledigt);
    if (!aufgaben.length) return ''; // der Chat ist eine eigene App (app/chat)
    return `
      <section class="la-karte la-papa"><div class="la-kopf"><h3>Von Papa</h3></div>
        ${aufgaben.map(a => `<div class="la-auftrag"><span>${esc(a.text)}</span><button onclick="FernSync.meldeErledigt(${a.id})">Erledigt</button></div>`).join('')}
      </section>`;
  }

  function kinoHtml() {
    const k = Ferientraining.kinoStand(), heute = (new Date().getDay() + 6) % 7, rest = k.ziel - k.anzahl;
    return `
      <section class="la-karte la-kino${k.frei ? ' frei' : ''}"><div class="la-kopf"><h3>Kinoabend</h3><span>${Math.min(k.anzahl, k.ziel)} von ${k.ziel} Tagen</span></div>
        <div class="la-woche">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t, i) => `<div class="${k.tage[i] ? 'an' : ''}${i === heute ? ' heute' : ''}"><i></i>${t}</div>`).join('')}</div>
        <p>${k.frei ? 'Freigeschaltet. Such einen Film aus.' : rest === 1 ? 'Noch ein Tag, dann ist er sicher.' : `Es fehlen noch ${rest} geschaffte Tage.`}</p>
      </section>`;
  }

  function preisHtml() {
    const guthaben = Storage.getGuthaben(), serie = Storage.getTagesStreak().anzahl;
    const ziel = Storage.getBelohnungen().filter(b => b.id !== 'filmabend').sort((a, b) => a.kosten - b.kosten).find(b => b.kosten > guthaben);
    return `
      <section class="la-karte la-werte">
        <div class="la-wert w-stern">${I.stern}<span><b>${zahl(guthaben)}</b><small>Punkte</small></span></div>
        <div class="la-wert w-serie">${I.flamme}<span><b>${serie}</b><small>${serie === 1 ? 'Tag' : 'Tage'} in Folge</small></span></div>
        ${ziel ? `<button class="la-ziel" onclick="LernApp.geh('preis')"><span>Nächstes Ziel: <b>${esc(ziel.name)}</b></span>
          <span class="la-balken"><i style="width:${Math.max(3, Math.min(100, guthaben / ziel.kosten * 100))}%"></i></span>
          <small>Noch ${zahl(ziel.kosten - guthaben)} Punkte</small></button>` : ''}
      </section>`;
  }

  function heuteHtml() {
    tab = 'heute';
    const plan = Ferientraining.pflichtStand();
    return `
      <div class="la-seite">
        <header class="la-gruss"><h1>Hey Max</h1><p>${datumText()}${Ferientraining.istMiniTag() ? ', heute kurz wegen Kampfsport' : ''}</p></header>
        <div class="la-spalten">
          <div class="la-links">${plan.length ? heldHtml(plan) + planHtml(plan) : ''}</div>
          <div class="la-rechts">
            ${papaHtml()}
            ${PapaStapel.karteHtml()}
            ${kinoHtml()}
            ${preisHtml()}
            ${typeof Familie !== 'undefined' ? Familie.homeKarteHtml().replace('🏠 ', '') : ''}
            ${typeof Grundbegriffe !== 'undefined' ? Grundbegriffe.homeKarteHtml().replace('📇 ', '') : ''}
          </div>
        </div>
      </div>`;
  }

  function lernen() {
    tab = 'lernen';
    const faecher = [
      { f: 'mathe', name: 'Mathe', sub: 'Rechnen, Malfolgen, Geometrie', los: 'Mathe.renderMenu()' },
      { f: 'deutsch', name: 'Deutsch', sub: 'Rechtschreibung, Wortarten, Abschreiben', los: 'Deutsch.renderMenu()' },
      { f: 'heimat', name: 'Heimat und Sachkunde', sub: 'Der Wald', los: 'Heimatkunde.renderMenu()' },
      { f: 'musik', name: 'Musik', sub: 'Noten und Pausen', los: 'Musik.renderMenu()' },
      { f: 'sport', name: 'Sport', sub: 'Erwärmung', los: "Heimatkunde.starteThemenwahl('sport')" }
    ];
    if (PapaStapel.anzahl()) faecher.unshift({ f: 'testzeit', name: 'Karten von Papa', sub: PapaStapel.anzahl() === 1 ? 'Ein Stapel' : PapaStapel.anzahl() + ' Stapel', los: 'PapaStapel.menue()' });
    if (typeof Testzeit !== 'undefined') faecher.push({ f: 'testzeit', name: 'Testzeit', sub: 'Uhr für Arbeitsblätter', los: 'Testzeit.oeffnen()' });
    App.render(`
      <div class="la-seite">
        <header class="la-gruss"><h1>Training</h1></header>
        <div class="la-faecher">${faecher.map(k => `
          <button class="la-fach f-${k.f}" onclick="${k.los}"><span class="la-fach-bild">${Icons.kat(k.f)}</span><b>${k.name}</b><small>${k.sub}</small></button>`).join('')}</div>
      </div>`);
  }

  /** Android-Zurueck: true = hier erledigt, false = App in den Hintergrund */
  function zurueck() {
    const popup = document.getElementById('hinweis-popup');
    if (popup) { popup.remove(); return true; }
    if (document.querySelector('.la-links')) return false;
    if (document.querySelector('.la-faecher')) { geh('heute'); return true; }
    if (tab === 'lesen' || tab === 'preis' || tab === 'eltern') { const z = document.querySelector('#app-root .back-btn'); if (z && z.parentElement.style.display !== 'none' && tab !== 'eltern') z.click(); else geh('heute'); return true; }
    const b = document.querySelector('#app-root .back-btn');
    if (b && !/gotoHome/.test(b.getAttribute('onclick') || '')) { b.click(); return true; }
    geh(tab === 'lernen' ? 'lernen' : 'heute');
    return true;
  }

  // Neue App-Version (AndroidBridge meldet sie nach der Pruefung im Hintergrund)
  function updateBereit(version) {
    let el = document.getElementById('la-update');
    if (!el) { el = document.createElement('div'); el.id = 'la-update'; document.body.appendChild(el); }
    el.innerHTML = `<span>Neue Version ${esc(version)} ist da.</span><button onclick="AndroidBridge.installiereUpdate();document.getElementById('la-update').remove()">Aktualisieren</button><button class="spaeter" onclick="document.getElementById('la-update').remove()">Später</button>`;
  }

  return { start, geh, eltern, nachRender, heuteHtml, lernen, zurueck, updateBereit };
})();
