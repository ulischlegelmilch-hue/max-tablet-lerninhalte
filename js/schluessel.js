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
      <div class="regel-formular"><input id="schluessel-code" class="regel-input" inputmode="numeric" maxlength="7" placeholder="Code" aria-label="Code"><div class="btn-primary" onclick="Schluessel.koppeln()">Verbinden</div></div>`;
  }
  function zeichne() { const e = document.getElementById('schluessel-box'); if (e && !(document.activeElement && document.activeElement.id === 'schluessel-code')) e.innerHTML = inhalt(); }
  /** Abschnitt im Eltern-Bereich (App.oeffneEinstellungen) */
  function einstellungenHtml() { setTimeout(pruefe, 0); return `<div class="welcome" style="margin-top:32px;">Verbindung zur Eltern-App</div><div class="regel-karte" id="schluessel-box">${inhalt()}</div>`; }
  let laeuft = false;
  async function koppeln() {
    const feld = document.getElementById('schluessel-code'), text = document.getElementById('schluessel-text'), code = feld.value.replace(/\D/g, '');
    if (laeuft) return;
    if (code.length !== 6) { text.textContent = 'Der Code hat sechs Ziffern.'; return; }
    laeuft = true;
    try {
      const r = await altFetch(BASIS + '/api/koppeln', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, name: document.body.classList.contains('lernapp') ? 'Max’ Tablet, Lern-App' : 'Altes Tablet' }) }), a = await r.json();
      if (r.ok) {
        key = a.schluessel; localStorage.setItem(K, key); nativ(); feld.blur();
        stand = { rolle: a.rolle }; zeichne(); try { FernSync.poll(); } catch (e) { /* naechster Poll */ }
      } else text.textContent = a.error === 'kein code' ? 'Der Code gilt nicht mehr. Hol in der Eltern-App einen neuen.' : 'Der Code stimmt nicht. Versuch es noch mal.';
    } catch (e) { text.textContent = 'Keine Verbindung. Versuch es gleich noch mal.'; }
    laeuft = false;
  }
  nativ();
  return { einstellungenHtml, koppeln };
})();
