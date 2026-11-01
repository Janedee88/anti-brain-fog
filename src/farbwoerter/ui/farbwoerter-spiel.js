import { ergebnisHtml, esc, sekunden } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { FarbwoerterService } from '../application/farbwoerter-service.js';

// Bildschirm von Farbwörter: Tippe die Farbe der Schrift, nicht das, was das Wort sagt.
export function erzeugeFarbwoerter({ bestwerte }) {
  const dienst = new FarbwoerterService({ bestwerte });

  return {
    schluessel: 'farbwoerter',
    name: 'Farbwörter',
    zeichen: 'Aa',
    beschreibung: 'Tippe die Farbe der Schrift, nicht das Wort',
    einheit: 'sekunden',
    kleinerIstBesser: true,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : sekunden(s.bestwert) })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      const stil = runde.konfig.knopfStil;
      let gesperrt = false;
      let uhr = null;
      const $ = s => ansicht.querySelector(s);

      // Profi: Die Beschriftung der Knöpfe steht absichtlich in einer anderen Farbe als ihr Name
      const knopfFarbe = (f, i) => stil === 'verwirrt' ? runde.optionen[(i + 1) % runde.optionen.length].wert : (stil === 'name' ? 'var(--ink)' : '#fff');

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="zeit">0,0 s</span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        <p class="aufgabe-nr" id="nummer"></p>
        <p class="frage-hinweis">Welche Farbe hat die Schrift?</p>
        <div class="farbwort" id="farbwort" aria-live="polite"></div>
        <div class="farb-optionen" role="group" aria-label="Farben">
          ${runde.optionen.map((f, i) => `
            <button class="farb-knopf ${stil}" data-aktion="farbe" data-farbe="${f.schluessel}"
              style="${stil === 'farbe' ? `background:${f.wert}` : ''}; color:${knopfFarbe(f, i)}">${esc(f.name)}</button>`).join('')}
        </div>`;

      const stoppe = () => { clearInterval(uhr); uhr = null; };

      const aktualisiere = () => {
        const d = runde.aktuell;
        $('#nummer').textContent = `Wort ${runde.nummer} von ${runde.anzahl}`;
        const wort = $('#farbwort');
        wort.textContent = d.wort.name.toUpperCase();
        wort.style.color = d.tinte.wert;
        wort.classList.remove('falsch');
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
      };

      const weiter = () => {
        gesperrt = false;
        if (!runde.fertig) return aktualisiere();
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Farbwörter · ${dienst.stufen().find(s => s.schluessel === e.stufe).name} · ${e.anzahl} Wörter`,
          haupt: sekunden(e.gesamtMs), bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Reine Zeit', sekunden(e.dauerMs)],
            ['Fehler', `${e.fehler}${e.fehler ? ' (+' + sekunden(e.strafMs) + ')' : ''}`],
            ['Bestwert', sekunden(Math.min(e.gesamtMs, e.bisher ?? e.gesamtMs))]
          ]
        });
        nav.beendet();
      };

      const antworte = farbe => {
        if (gesperrt || runde.fertig) return;
        gesperrt = true;
        const ergebnis = dienst.antworten(runde, farbe);
        if (ergebnis.richtig) return setTimeout(weiter, 120);
        // Bei einem Fehler zeigt das Wort kurz die richtige Farbe
        const wort = $('#farbwort');
        wort.classList.add('falsch');
        wort.textContent = ergebnis.loesung.name.toUpperCase();
        setTimeout(weiter, 800);
      };

      aktualisiere();
      uhr = setInterval(() => { const z = $('#zeit'); if (z) z.textContent = sekunden(dienst.vergangenMs(runde)); }, 100);

      return {
        stoppe,
        klick(el) { if (el.dataset.aktion === 'farbe') antworte(el.dataset.farbe); },
        taste() {}
      };
    }
  };
}
