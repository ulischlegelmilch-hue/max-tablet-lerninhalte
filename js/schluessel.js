// Zugangsschutz (31.12.2026): Der Pi laesst nur verbundene Geraete zu (backend/zugang.js). Dieses Skript laedt als erstes und
// haengt den Schluessel dieses Tablets an alle fetch- und WebSocket-Anfragen an den Pi. Der Schluessel entsteht beim Verbinden
// mit einem Code und liegt nur auf dem Geraet. NIE einen Schluessel hier hineinschreiben: diese Datei ist oeffentlich lesbar.
const Schluessel = (function () {
  const HOST = 'max-tablet-api.paceforge-pi.co.uk', BASIS = 'https://' + HOST, K = 'familie_schluessel';
  let key = ''; try { key = localStorage.getItem(K) || ''; } catch (e) { /* egal */ }
  const nativ = () => { try { if (AndroidBridge.setzeSchluessel) AndroidBridge.setzeSchluessel(key); } catch (e) { /* aeltere App oder Browser */ } };
  const fuerPi = u => { try { return new URL(u, location.href).host === HOST; } catch (e) { return false; } };
  let stand = null; // null = unbekannt, sonst Antwort von /api/zugang

  const altFetch = window.fetch.bind(window);
  window.fetch = function (ziel, opt) {
    if (!key || typeof ziel !== 'string' || !fuerPi(ziel)) return altFetch(ziel, opt);
    const h = new Headers((opt && opt.headers) || {}); h.set('Authorization', 'Bearer ' + key);
    return altFetch(ziel, Object.assign({}, opt, { headers: h }));
  };
  const AltWS = window.WebSocket;
  window.WebSocket = class extends AltWS {
    constructor(ziel, p) { if (key && p === undefined && fuerPi(ziel)) super(ziel, ['familie', key]); else if (p === undefined) super(ziel); else super(ziel, p); }
  };

  async function pruefe() {
    try {
      const r = await fetch(BASIS + '/api/zugang'); if (!r.ok) return;
      stand = await r.json(); zeichne();
    } catch (e) { stand = null; zeichne(); }
  }
  function inhalt() {
    if (stand && stand.rolle) return '<div class="lese-text">Dieses Tablet ist verbunden.</div>';
    return `<div class="lese-text" id="schluessel-text" role="status">${key && stand ? 'Papa hat dieses Tablet entfernt. Verbinde es mit einem neuen Code.' : stand && stand.zu ? 'Dieses Tablet ist nicht verbunden. Aufgaben, Chat und Lernstand kommen erst nach dem Verbinden wieder an.' : stand ? 'Dieses Tablet ist noch nicht verbunden.' : 'Der Server ist gerade nicht erreichbar.'} Den Code zeigt die Eltern-App unter Statistik, Geräte und Zugang.</div>
      <div class="regel-formular"><input id="schluessel-code" class="regel-input" inputmode="numeric" maxlength="7" placeholder="Code" aria-label="Code"><div class="btn-primary" id="schluessel-knopf" onclick="Schluessel.koppeln()">Verbinden</div></div>
      <div id="schluessel-meldung" role="alert" style="margin-top:14px;font-size:20px;font-weight:700;min-height:28px"></div>`;
  }
  function zeichne() { const e = document.getElementById('schluessel-box'); if (e && !(document.activeElement && document.activeElement.id === 'schluessel-code')) e.innerHTML = inhalt(); }
  /** Abschnitt im Eltern-Bereich (App.oeffneEinstellungen) */
  function einstellungenHtml() { setTimeout(pruefe, 0); return `<div class="welcome" style="margin-top:32px;">Verbindung zur Eltern-App</div><div class="regel-karte" id="schluessel-box">${inhalt()}</div>`; }
  let laeuft = false;
  /** Meldung direkt unter dem Knopf, farbig: ueber dem Feld wurde sie uebersehen (31.12.2026) */
  function melde(text, art) {
    const m = document.getElementById('schluessel-meldung'); if (!m) return;
    m.textContent = text; m.style.color = art === 'fehler' ? '#FFB02E' : '';
    try { m.scrollIntoView({ block: 'center' }); } catch (e) { /* egal */ }
  }
  async function koppeln() {
    if (laeuft) return;
    const feld = document.getElementById('schluessel-code'), knopf = document.getElementById('schluessel-knopf'), code = feld.value.replace(/\D/g, '');
    if (code.length !== 6) { melde('Der Code hat sechs Ziffern.', 'fehler'); return; }
    laeuft = true; knopf.textContent = 'Wird verbunden …'; melde('');
    const abbruch = new AbortController(), uhr = setTimeout(() => abbruch.abort(), 15000);
    try {
      const r = await altFetch(BASIS + '/api/koppeln', { method: 'POST', signal: abbruch.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, name: document.body.classList.contains('lernapp') ? 'Max’ Tablet, Lern-App' : 'Altes Tablet' }) });
      const a = await r.json().catch(() => ({}));
      if (r.ok && a.schluessel) {
        key = a.schluessel; try { localStorage.setItem(K, key); } catch (e) { /* egal */ } nativ(); feld.blur();
        stand = { rolle: a.rolle }; const e = document.getElementById('schluessel-box'); if (e) e.innerHTML = inhalt();
        try { FernSync.poll(); } catch (e2) { /* naechster Poll */ }
      } else melde(a.error === 'kein code' ? 'Der Code gilt nicht mehr. Hol in der Eltern-App einen neuen.' : a.error === 'code falsch' ? 'Der Code stimmt nicht. Versuch es noch mal.' : 'Der Server hat nicht richtig geantwortet (' + r.status + ').', 'fehler');
    } catch (e) { melde(abbruch.signal.aborted ? 'Der Server antwortet nicht. Versuch es gleich noch mal.' : 'Keine Verbindung zum Server. Ist das WLAN an?', 'fehler'); }
    clearTimeout(uhr); laeuft = false; const k = document.getElementById('schluessel-knopf'); if (k) k.textContent = 'Verbinden';
  }
  nativ();
  return { einstellungenHtml, koppeln };
})();
