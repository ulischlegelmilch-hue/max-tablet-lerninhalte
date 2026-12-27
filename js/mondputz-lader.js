// Mondputz-Kommando (Strategiespiel, 26.12.2026): eine einzelne Seite ohne weitere Dateien, läuft wie „Neue Heimat“ als
// iframe über der App und wird erst beim Öffnen geladen. Spielstand im localStorage (Schlüssel mondputz-5).
// „Speichern und beenden“ im Spiel meldet sich per postMessage {art:'mp-schliessen'}.
const MondputzLader = (function () {
  const SPEICHER = 'mondputz-5';
  let gemeldet = 0;

  function fortschrittText() {
    try {
      const z = JSON.parse(localStorage.getItem(SPEICHER) || 'null');
      const n = z && z.g && z.g.st && z.g.st.sec;
      if (!n) return 'Neu: Putz den ganzen Mond!';
      return n === 1 ? '1 Sektor sauber' : n.toLocaleString('de-DE') + ' Sektoren sauber';
    } catch (e) { return 'Putz den ganzen Mond!'; }
  }

  function schliessen() {
    const box = document.getElementById('mp-spiel');
    if (!box) return;
    box.remove();
    if (typeof App !== 'undefined' && App.renderSpieleMenu) App.renderSpieleMenu();
  }

  function oeffnen() {
    if (document.getElementById('mp-spiel')) return;
    gemeldet = 0;
    const box = document.createElement('div');
    box.id = 'mp-spiel';
    box.style.cssText = 'position:fixed;inset:0;z-index:9400;background:#050608';
    box.innerHTML = '<iframe src="mondputz/spiel.html?app=1&v=' + Date.now() + '" title="Mondputz-Kommando" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>';
    document.body.appendChild(box);
  }

  window.addEventListener('message', function (e) {
    if (e.data && e.data.art === 'mp-schliessen') schliessen();
    // Messwerte zur Flüssigkeit (27.12.2026: ruckelte auf dem Tab S 8.4), höchstens 6 Zeilen je Spielstart -> Diagnose auf dem Pi
    if (e.data && e.data.art === 'mp-messung' && typeof e.data.zeile === 'string' && gemeldet < 6 && typeof FernSync !== 'undefined' && FernSync.meldeZeilen) {
      gemeldet++;
      const t = new Date(), z = n => String(n).padStart(2, '0');
      FernSync.meldeZeilen([(t.getFullYear() + '-' + z(t.getMonth() + 1) + '-' + z(t.getDate()) + ' ' + z(t.getHours()) + ':' + z(t.getMinutes()) + ':' + z(t.getSeconds()) + ' Mondputz ' + e.data.zeile).slice(0, 300)]);
    }
  });

  return { oeffnen, schliessen, fortschrittText };
})();
