// Otium auf dem Lernfuchs (31.10.2026): Max sieht auf der Startseite, wann Mama und Papa arbeiten, welche Termine
// und Geburtstage anstehen, und darf etwas auf die Einkaufsliste schreiben – mehr nicht. Die Ansicht berechnen die
// Otium-Handys der Eltern (Sammlung "view" auf dem Familien-Server, ausgeblendete Termine fehlen dort schon); das
// Tablet liest sie nur mit dem Kind-Code, den die Eltern im Eltern-Bereich eintragen. Alles bleibt in eigenen
// localStorage-Schlüsseln und geht nicht ins Lernfuchs-Backend.
const Familie = (function () {
  const API_STANDARD = 'https://familie-api.paceforge-pi.co.uk';
  const K_CODE = 'otium_kindcode', K_EINST = 'otium_einst_v1', K_CACHE = 'otium_cache_v1';
  const K_FUEHRUNG = 'otium_fuehrung_v1';
  const STANDARD = {
    dienste: true, termine: true, geburtstage: true, einkauf: true, einkaufSchreiben: true,
    tageDienste: 7, tageTermine: 14, namen: { A: '', B: '' }
  };
  const MAX_TAGE = 27;
  const MIN_ABSTAND_MS = 60 * 1000, POLL_MS = 5 * 60 * 1000, TIMEOUT_MS = 10000;
  const WTAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  let status = 'leer'; // leer | laedt | ok | code-falsch | offline
  let letzterVersuch = 0;
  let laufend = null;
  let einkaufHinweis = '';

  // ---------------- Speicher ----------------
  function lies(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function schreib(key, wert) { try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* voll */ } }
  function code() { try { return localStorage.getItem(K_CODE) || ''; } catch (e) { return ''; } }
  function einst() {
    const e = Object.assign({}, STANDARD, lies(K_EINST, {}));
    e.namen = Object.assign({}, STANDARD.namen, e.namen || {});
    return e;
  }
  function cache() { return lies(K_CACHE, null); }
  // nur für Tests: anderer Server (lokal), sonst der echte
  function api() { try { return localStorage.getItem('otium_api') || API_STANDARD; } catch (e) { return API_STANDARD; } }

  // ---------------- Zeit (Tablet-Uhr kann falsch gehen: Storage kennt die Pi-Zeit) ----------------
  function jetzt() { try { return Storage.jetztKorrigiert(); } catch (e) { return new Date(); } }
  function iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function plusTage(d, n) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function ausIso(s) { const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t); }
  function hm(d) { return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
  function kurzDatum(s) { const d = ausIso(s); return `${WTAG[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`; }
  function tagName(s) {
    const heute = iso(jetzt());
    if (s === heute) return 'Heute';
    if (s === iso(plusTage(jetzt(), 1))) return 'Morgen';
    return kurzDatum(s);
  }
  /** "08:00" -> "8", "16:30" -> "16:30" */
  function uhr(t) { const [h, m] = t.split(':').map(Number); return m ? `${h}:${String(m).padStart(2, '0')}` : `${h}`; }
  function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  // ---------------- Laden ----------------
  async function holen(pfad, optionen) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT_MS) : null;
    try {
      return await fetch(api() + pfad, Object.assign({}, optionen, ctrl ? { signal: ctrl.signal } : {}));
    } finally { if (t) clearTimeout(t); }
  }

  /** Holt Ansicht + Einkaufsliste; [sofort] übergeht die Mindestpause (Einstellungen, Familie-Seite). */
  function laden(sofort) {
    const c = code();
    if (!c) { status = 'leer'; return Promise.resolve(); }
    if (laufend) return laufend;
    if (!sofort && Date.now() - letzterVersuch < MIN_ABSTAND_MS) return Promise.resolve();
    letzterVersuch = Date.now();
    if (!cache()) status = 'laedt';
    laufend = (async () => {
      try {
        const r = await holen('/v1/kid/view', { headers: { Authorization: `Bearer ${c}` } });
        if (r.status === 401) { status = 'code-falsch'; return; }
        if (!r.ok) { status = 'offline'; return; }
        const j = await r.json();
        schreib(K_CACHE, { view: j.view, items: j.items || [], geholt: Date.now() });
        status = 'ok';
      } catch (e) {
        status = 'offline';
      } finally {
        laufend = null;
        neuZeichnen();
      }
    })();
    return laufend;
  }

  function neuZeichnen() {
    const karte = document.getElementById('familie-karte');
    if (karte) karte.outerHTML = homeKarteHtml(true) || '<div id="familie-karte"></div>';
    if (document.getElementById('familie-seite')) zeichneSeite();
    pruefeFuehrung();
  }

  // ---------------- Der Fuchs zeigt die Neuerung (einmal, sobald die Karte mit Daten auf der Startseite steht) ----------------
  let folie = 0;

  function folien() {
    const a = name('A'), b = name('B'), e = einst();
    const liste = [
      { emoji: '🦊', titel: 'Neu: Familie!', text: `Max, ich habe etwas Neues für dich! Auf deiner Startseite steht jetzt die Karte <b>Familie</b>. Da siehst du, was bei euch zu Hause los ist.` },
    ];
    if (e.dienste) liste.push({ emoji: '👷', titel: 'Wer arbeitet wann?', text: `Du siehst, wann <b>${esc(a)}</b> und <b>${esc(b)}</b> wieder arbeiten müssen – und wenn sie gerade auf Arbeit sind, wann sie heimkommen. Tippst du auf die Karte, siehst du die ganze Woche!` });
    if (e.termine || e.geburtstage) liste.push({ emoji: '🎂', titel: 'Termine und Geburtstage', text: `Ich zeige dir, welche Termine anstehen${e.geburtstage ? ' und wer bald <b>Geburtstag</b> hat. So vergisst du keinen!' : '.'}` });
    if (e.einkauf && e.einkaufSchreiben) liste.push({ emoji: '🛒', titel: 'Fehlt etwas?', text: `Schreib es auf die <b>Einkaufsliste</b>! ${esc(a)} und ${esc(b)} sehen es sofort auf ihrem Handy.` });
    liste.push({ emoji: '👉', titel: 'Probier es aus!', text: `Tipp auf die Karte <b>Familie</b> – dann siehst du alles auf einen Blick.` });
    return liste;
  }

  function pruefeFuehrung() {
    if (App.nurLernen()) return; // Fuchs-Einfuehrung nur auf dem Kiosk-Tablet
    try {
      if (localStorage.getItem(K_FUEHRUNG)) return;
      const c = cache();
      if (!c || !c.view || !document.getElementById('familie-karte')) return;
      if (typeof App !== 'undefined' && App.istStartSichtbar && !App.istStartSichtbar()) return;
      // nicht über ein anderes Fuchs-Fenster legen – beim nächsten Besuch der Startseite klappt es
      if (document.getElementById('hinweis-popup') || document.getElementById('fuchs-vorstellung') || document.getElementById('familie-fuehrung')) return;
      folie = 0;
      zeichneFolie();
    } catch (e) { /* optional */ }
  }

  function zeichneFolie() {
    const liste = folien(), f = liste[folie], letzte = folie === liste.length - 1;
    let el = document.getElementById('familie-fuehrung');
    if (!el) {
      el = document.createElement('div');
      el.id = 'familie-fuehrung';
      el.style.cssText = 'position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:20px;' +
        'background:radial-gradient(900px 600px at 50% 0%, #2b3659 0%, #161c31 55%, #0a0e1b 100%);';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div class="fuchs-folie">
        <div class="fuchs-folie-emoji">${f.emoji}</div>
        <div class="fuchs-folie-titel">${esc(f.titel)}</div>
        <div class="fuchs-folie-text">${f.text}</div>
        <div class="fuchs-punkte">${liste.map((_, i) => `<span class="${i === folie ? 'an' : ''}"></span>`).join('')}</div>
        <div class="fuchs-folie-knoepfe">
          <div class="weg-weiter-knopf" id="fam-fuehrung-weiter" style="background:linear-gradient(180deg,#FFC35C,#F59E0B);color:#2a1503;">${letzte ? 'Zeig mir die Karte ▶' : 'Weiter ▶'}</div>
        </div>
      </div>`;
    document.getElementById('fam-fuehrung-weiter').onclick = () => {
      if (!letzte) { folie++; zeichneFolie(); return; }
      beendeFuehrung();
    };
  }

  function beendeFuehrung() {
    try { localStorage.setItem(K_FUEHRUNG, String(Date.now())); } catch (e) { /* voll */ }
    const el = document.getElementById('familie-fuehrung');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    const karte = document.getElementById('familie-karte');
    if (karte) {
      karte.scrollIntoView({ block: 'center', behavior: 'smooth' });
      karte.classList.add('fam-hervor');
      setTimeout(() => { const k = document.getElementById('familie-karte'); if (k) k.classList.remove('fam-hervor'); }, 4500);
    }
  }

  // ---------------- Dienste in Kindersprache ----------------
  function schicht(m, tag) {
    const v = (cache() || {}).view;
    return v && v.shifts && v.shifts[m] ? v.shifts[m].find(s => s.d === tag) || null : null;
  }
  function ueberNacht(s) { return s.s && s.e && s.e <= s.s; }
  function arbeit(s) { return !!s && (s.k === 'DIENST' || s.k === 'BEREITSCHAFT'); }

  /**
   * Papa blau, Mama rosa – wie Otium auf Ulis Handy. Otium vergibt A/B nicht nach Person (bei uns ist A = Carola),
   * deshalb nach den Namen aus dem Eltern-Bereich; ohne Papa/Mama-Namen A blau, B rosa.
   */
  const PAPA = /papa|papi|vati|vater/i, MAMA = /mama|mami|mutti|mutter/i;
  function farbe(m) {
    const n = name(m), o = name(m === 'A' ? 'B' : 'A');
    if (PAPA.test(n) || MAMA.test(o)) return 'blau';
    if (MAMA.test(n) || PAPA.test(o)) return 'rosa';
    return m === 'A' ? 'blau' : 'rosa';
  }
  /** Blau zuerst, wie im Widget ("ich" oben). */
  function eltern() { return farbe('A') === 'blau' ? ['A', 'B'] : ['B', 'A']; }
  function name(m) {
    const e = einst(), v = (cache() || {}).view;
    return (e.namen[m] || '').trim() || (v && v.names && v.names[m]) || (m === 'A' ? 'Elternteil 1' : 'Elternteil 2');
  }

  /** Kürzel als Pille wie im Otium-Widget: Dienst in der Farbe des Elternteils, Bereitschaft/Abwesend getönt, frei "–". */
  function pille(m, tag) {
    const s = schicht(m, tag);
    const art = !s || s.k === 'FREI' ? 'frei' : s.k === 'DIENST' ? 'dienst' : 'getoent';
    return `<span class="fam-pille fam-pille-${art} fam-pille-${farbe(m)}">${esc(art === 'frei' ? '–' : s.c || '•')}</span>`;
  }

  /** "Wer arbeitet wann?" wie das Otium-Widget: Tage ab gestern als Spalten, je Elternteil eine Pille, heute markiert. */
  function diensteHtml(e) {
    const heute = iso(jetzt()), ab = plusTage(jetzt(), -1);
    const anzahl = Math.ceil(Math.min(Math.max(e.tageDienste, 7), MAX_TAGE) / 7) * 7;
    const tage = Array.from({ length: anzahl }, (_, i) => iso(plusTage(ab, i)));
    const namen = `<div class="fam-spalte fam-spalte-namen"><div class="fam-wt">&nbsp;<small>&nbsp;</small></div>
      ${eltern().map(m => `<span class="fam-reihe-name fam-name-${farbe(m)}">${esc(name(m))}</span>`).join('')}</div>`;
    const spalte = t => {
      const d = ausIso(t);
      return `<div class="fam-spalte${t === heute ? ' fam-spalte-heute' : ''}">
        <div class="fam-wt">${WTAG[d.getDay()]}<small>${d.getDate()}.${d.getMonth() + 1}.</small></div>${eltern().map(m => pille(m, t)).join('')}</div>`;
    };
    const wochen = [];
    for (let i = 0; i < tage.length; i += 7) wochen.push(`<div class="fam-woche">${namen}${tage.slice(i, i + 7).map(spalte).join('')}</div>`);
    // Kürzel erklären, die in diesen Tagen vorkommen ("D 24h-Dienst RTW")
    const kuerzel = new Map();
    for (const m of ['A', 'B']) for (const t of tage) { const s = schicht(m, t); if (s && s.k !== 'FREI' && s.c) kuerzel.set(s.c, s.l || s.c); }
    const legende = [...kuerzel].map(([c, l]) => `<span><b>${esc(c)}</b> ${esc(l)}</span>`).concat('<span><b>–</b> frei</span>').join('');
    return `<div class="fam-block"><div class="fam-block-titel">Wer arbeitet wann?</div>${wochen.join('')}
      <div class="fam-legende">${legende}</div></div>`;
  }

  /**
   * Wann ein Elternteil als Nächstes arbeitet (Startseite): "arbeitet morgen", "arbeitet in 3 Tagen" – nur wer gerade
   * im Dienst ist, bekommt stattdessen, wann er/sie heimkommt.
   */
  function naechsterText(m) {
    const n = jetzt(), jetztHm = hm(n);
    const g = schicht(m, iso(plusTage(n, -1)));
    if (arbeit(g) && ueberNacht(g) && jetztHm < g.e) return { art: 'dienst', text: `ist auf Arbeit, kommt um ${uhr(g.e)} Uhr heim` };
    const s = schicht(m, iso(n));
    if (arbeit(s) && s.s && s.e && jetztHm >= s.s && (ueberNacht(s) || jetztHm < s.e)) {
      return { art: 'dienst', text: ueberNacht(s) ? `ist auf Arbeit, kommt morgen um ${uhr(s.e)} Uhr heim` : `ist auf Arbeit, kommt um ${uhr(s.e)} Uhr heim` };
    }
    for (let i = 0; i <= MAX_TAGE; i++) {
      const x = schicht(m, iso(plusTage(n, i)));
      // heute nur, wenn es noch nicht vorbei ist
      if (!arbeit(x) || (i === 0 && x.s && x.e && !ueberNacht(x) && jetztHm >= x.e)) continue;
      const w = i === 0 ? (x.s ? `heute ab ${uhr(x.s)} Uhr` : 'heute') : wann(i);
      return { art: i === 0 ? 'dienst' : 'frei', text: x.k === 'BEREITSCHAFT' ? `hat ${w} Bereitschaft` : `arbeitet ${w}` };
    }
    return { art: 'frei', text: 'hat erst mal frei' };
  }

  // ---------------- Termine ----------------
  /** Termine/Geburtstage ab heute für [tage] Tage, laufende mehrtägige eingeschlossen; nach den Schaltern gefiltert. */
  function termine(tage) {
    const v = (cache() || {}).view, e = einst();
    if (!v || !v.events) return [];
    const heute = iso(jetzt()), bis = iso(plusTage(jetzt(), tage - 1));
    return v.events.filter(t => (t.to || t.d) >= heute && t.d <= bis && (t.bday ? e.geburtstage : e.termine));
  }
  function terminText(t) {
    if (t.bday) return t.age ? `${t.title} wird ${t.age}` : `${t.title} hat Geburtstag`;
    return t.title;
  }
  /** Tage von heute bis [s] (ISO-Datum); Runden gleicht die Zeitumstellung aus. */
  function tageBis(s) { return Math.round((ausIso(s) - ausIso(iso(jetzt()))) / 86400000); }
  function wann(n) { return n <= 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`; }
  /** "morgen", "in 5 Tagen, 9:30 Uhr", laufende mehrtägige "noch 3 Tage" – statt Datum, das kann Max besser einschätzen. */
  function terminZeit(t) {
    if (t.to && tageBis(t.d) <= 0) {
      const rest = tageBis(t.to);
      return rest <= 0 ? 'heute noch' : rest === 1 ? 'noch bis morgen' : `noch ${rest + 1} Tage`;
    }
    const zeit = t.t ? `, ${uhr(t.t)}${t.te ? '–' + uhr(t.te) : ''} Uhr` : '';
    const lang = t.to ? `, ${tageBis(t.to) - tageBis(t.d) + 1} Tage lang` : '';
    return wann(tageBis(t.d)) + zeit + lang;
  }

  // ---------------- Startseite ----------------
  function homeKarteHtml(ohneLaden) {
    try {
      if (!code()) return '';
      if (!ohneLaden) setTimeout(() => laden(false), 0);
      const e = einst(), c = cache();
      const kopf = `<div class="fam-kopf"><span>🏠 Familie</span><small>${esc(tagName(iso(jetzt())))}, ${esc(kurzDatum(iso(jetzt())))}</small><span class="fam-los">Mehr ›</span></div>`;
      if (!c || !c.view) {
        const text = status === 'code-falsch' ? 'Der Code stimmt nicht – Mama oder Papa muss ihn neu eintragen.'
          : status === 'offline' ? 'Gerade keine Verbindung.' : 'Wird geladen …';
        return `<div class="fam-karte" id="familie-karte">${kopf}<div class="fam-leer">${text}</div></div>`;
      }
      const leute = e.dienste ? eltern().map(m => {
        const j = naechsterText(m);
        return `<div class="fam-person"><span class="fam-avatar fam-avatar-${farbe(m)}">${esc(name(m).charAt(0).toUpperCase())}</span>
          <span class="fam-person-text"><b>${esc(name(m))}</b><small class="fam-${j.art}">${esc(j.text)}</small></span></div>`;
      }).join('') : '';
      const naechste = termine(Math.min(e.tageTermine, 7)).slice(0, 3).map(t =>
        `<div class="fam-termin"><span>${t.bday ? '🎂' : '📅'}</span><span><b>${esc(terminZeit(t))}</b> · ${esc(terminText(t))}</span></div>`).join('');
      if (!ohneLaden) setTimeout(pruefeFuehrung, 600);
      return `<div class="fam-karte" id="familie-karte" onclick="Familie.oeffnen()">${kopf}
        ${leute ? `<div class="fam-eltern">${leute}</div>` : ''}
        ${naechste ? `<div class="fam-termine">${naechste}</div>` : ''}</div>`;
    } catch (err) { return ''; }
  }

  // ---------------- Familie-Seite ----------------
  function oeffnen() {
    App.render('<div id="familie-seite"></div>');
    zeichneSeite();
    laden(true);
  }

  function zeichneSeite() {
    const seite = document.getElementById('familie-seite');
    if (!seite) return;
    const e = einst(), c = cache();
    const teile = [];
    if (!c || !c.view) {
      teile.push(`<div class="fam-block"><div class="fam-leer">${status === 'offline' ? 'Gerade keine Verbindung – versuch es gleich nochmal.' : 'Wird geladen …'}</div></div>`);
    } else {
      if (e.dienste) teile.push(diensteHtml(e));
      if (e.termine || e.geburtstage) {
        const liste = termine(e.tageTermine);
        teile.push(`<div class="fam-block"><div class="fam-block-titel">${e.termine && e.geburtstage ? 'Termine &amp; Geburtstage' : e.termine ? 'Termine' : 'Geburtstage'}</div>
          ${liste.length ? liste.map(t => `<div class="fam-eintrag"><span class="fam-eintrag-icon">${t.bday ? '🎂' : '📅'}</span>
            <span class="fam-eintrag-text"><b>${esc(terminText(t))}</b><small>${esc(terminZeit(t))}${t.loc ? ' · ' + esc(t.loc) : ''}</small></span></div>`).join('')
            : `<div class="fam-leer">In den nächsten ${e.tageTermine} Tagen steht nichts an.</div>`}</div>`);
      }
    }
    if (e.einkauf) {
      const items = (c && c.items) || [];
      teile.push(`<div class="fam-block"><div class="fam-block-titel">🛒 Einkaufsliste</div>
        ${items.length ? items.map(i => `<div class="fam-einkauf">• ${esc(i.text)}</div>`).join('') : '<div class="fam-leer">Die Liste ist leer.</div>'}
        ${e.einkaufSchreiben ? `<div class="fam-dazu"><input id="fam-einkauf-text" class="regel-input" maxlength="80" placeholder="Was fehlt? z. B. Milch">
          <div class="btn-primary" onclick="Familie.einkaufDazu()">Dazuschreiben</div></div>
          <div class="fam-hinweis">${esc(einkaufHinweis)}</div>` : ''}</div>`);
    }
    const stand = c && c.geholt ? `Stand: ${new Date(c.geholt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr` : '';
    seite.innerHTML = `
      <div class="back-row"><span class="back-btn" onclick="App.gotoHome()">${Icons.svg('zurueck')} Zurück</span></div>
      <div class="welcome">Familie</div>
      ${teile.join('')}
      <div class="fam-stand">${esc(stand)}${status === 'offline' ? ' · gerade keine Verbindung' : ''}</div>`;
  }

  async function einkaufDazu() {
    const feld = document.getElementById('fam-einkauf-text');
    const text = feld ? feld.value.replace(/\s+/g, ' ').trim() : '';
    if (!text) return;
    if (!einst().einkaufSchreiben) return;
    einkaufHinweis = 'Wird gespeichert …';
    zeichneSeite();
    try {
      const r = await holen('/v1/kid/item', {
        method: 'POST',
        headers: { Authorization: `Bearer ${code()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 80) })
      });
      einkaufHinweis = r.ok ? `✓ „${text}“ steht jetzt auf der Liste.` : r.status === 429 ? 'Für heute ist genug dazugeschrieben.' : 'Das hat nicht geklappt.';
      if (r.ok) await laden(true);
    } catch (e) {
      einkaufHinweis = 'Keine Verbindung – versuch es gleich nochmal.';
    }
    zeichneSeite();
  }

  // ---------------- Eltern-Bereich ----------------
  function einstellungenHtml() {
    const e = einst(), c = code();
    const schalter = (id, an, text) => `<label class="fam-schalter"><input type="checkbox" id="${id}"${an ? ' checked' : ''}> ${text}</label>`;
    const zahl = (id, wert, text) => `<label class="fam-zahl">${text} <input type="number" id="${id}" class="regel-input" min="1" max="${MAX_TAGE}" value="${wert}"></label>`;
    const v = (cache() || {}).view;
    const original = m => (v && v.names && v.names[m]) || (m === 'A' ? 'Elternteil 1' : 'Elternteil 2');
    return `
      <div class="welcome" style="margin-top:32px;">Otium (Familienkalender)</div>
      <div class="lese-text">Max sieht auf der Startseite, wann ihr arbeitet, welche Termine und Geburtstage anstehen, und kann etwas auf die Einkaufsliste schreiben. Termine, die ihr in Otium für Max ausblendet, kommen gar nicht erst aufs Tablet. Den Code gibt es in Otium unter <strong>Mehr → Familien-Sync → „Lernfuchs-Code für Max“</strong>. Max kann hier nichts ändern – diese Seite ist nur nach der PIN erreichbar.</div>
      <div class="regel-karte">
        <input id="otium-code" class="regel-input fam-code" placeholder="Code, z. B. ABCD-EFGH-JKLM" value="${esc(c ? c.match(/.{1,4}/g).join('-') : '')}" autocapitalize="characters" autocomplete="off">
        <div class="fortschritt-unterueberschrift">Was Max sieht</div>
        ${schalter('otium-dienste', e.dienste, 'Wann ihr arbeitet')}
        ${schalter('otium-termine', e.termine, 'Termine')}
        ${schalter('otium-geburtstage', e.geburtstage, 'Geburtstage')}
        ${schalter('otium-einkauf', e.einkauf, 'Einkaufsliste')}
        ${schalter('otium-schreiben', e.einkaufSchreiben, 'Max darf auf die Einkaufsliste schreiben')}
        <div class="fortschritt-unterueberschrift">Wie weit im Voraus</div>
        ${zahl('otium-tage-dienste', e.tageDienste, 'Dienste: Tage')}
        ${zahl('otium-tage-termine', e.tageTermine, 'Termine &amp; Geburtstage: Tage')}
        <div class="fortschritt-unterueberschrift">So nennt Max euch</div>
        <label class="fam-zahl">${esc(original('A'))} heißt <input type="text" id="otium-name-a" class="regel-input" maxlength="20" placeholder="z. B. Mama oder Papa" value="${esc(e.namen.A)}"></label>
        <label class="fam-zahl">${esc(original('B'))} heißt <input type="text" id="otium-name-b" class="regel-input" maxlength="20" placeholder="z. B. Mama oder Papa" value="${esc(e.namen.B)}"></label>
        <div id="otium-hinweis" class="reihen-hinweis"></div>
        <div class="btn-primary" onclick="Familie.speichereEinstellungen()">Speichern und testen</div>
      </div>`;
  }

  async function speichereEinstellungen() {
    const wert = id => document.getElementById(id);
    const an = id => !!(wert(id) && wert(id).checked);
    const tage = (id, f) => Math.min(MAX_TAGE, Math.max(1, parseInt(wert(id) && wert(id).value, 10) || f));
    const neuerCode = ((wert('otium-code') || {}).value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const alterCode = code();
    try { if (neuerCode) localStorage.setItem(K_CODE, neuerCode); else localStorage.removeItem(K_CODE); } catch (e) { /* voll */ }
    if (neuerCode !== alterCode) { try { localStorage.removeItem(K_CACHE); } catch (e) { /* egal */ } }
    schreib(K_EINST, {
      dienste: an('otium-dienste'), termine: an('otium-termine'), geburtstage: an('otium-geburtstage'),
      einkauf: an('otium-einkauf'), einkaufSchreiben: an('otium-schreiben'),
      tageDienste: tage('otium-tage-dienste', STANDARD.tageDienste), tageTermine: tage('otium-tage-termine', STANDARD.tageTermine),
      namen: { A: ((wert('otium-name-a') || {}).value || '').trim(), B: ((wert('otium-name-b') || {}).value || '').trim() }
    });
    const hinweis = wert('otium-hinweis');
    const zeige = (t, gut) => { if (hinweis) { hinweis.textContent = t; hinweis.style.color = gut ? '#7CF0A8' : '#FFB4A0'; } };
    if (!neuerCode) { zeige('Gespeichert. Ohne Code bleibt die Familie-Karte aus.', true); return; }
    zeige('Gespeichert – teste die Verbindung …', true);
    await laden(true);
    const v = (cache() || {}).view;
    if (status === 'ok') zeige(v ? `✓ Verbunden. Max sieht die Dienste von ${name('A')} und ${name('B')}.` : '✓ Code stimmt. Otium auf einem Eltern-Handy einmal öffnen, dann erscheinen die Daten.', true);
    else if (status === 'code-falsch') zeige('✗ Diesen Code kennt der Server nicht. Bitte in Otium nachsehen.');
    else zeige('Gespeichert, aber gerade keine Verbindung. Das Tablet versucht es später wieder.');
  }

  // regelmäßig auffrischen, solange das Tablet an ist (pausiert ohnehin bei Bildschirm aus)
  setInterval(() => {
    if (!code() || (typeof document !== 'undefined' && document.hidden)) return;
    laden(false);
  }, POLL_MS);

  return { homeKarteHtml, oeffnen, einkaufDazu, einstellungenHtml, speichereEinstellungen, laden, istEingerichtet: () => !!code(), zeigeFuehrung: () => { folie = 0; zeichneFolie(); } };
})();
