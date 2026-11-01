import { ergebnisHtml, esc, sekunden } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { KopfrechnenService } from '../application/kopfrechnen-service.js';

// Bildschirm von Kopfrechnen. Das Menü von Anti Brain Fog ruft `zeige` auf und leitet Klicks und Tasten weiter.
export function erzeugeKopfrechnen({ bestwerte }) {
  const dienst = new KopfrechnenService({ bestwerte });

  return {
    schluessel: 'kopfrechnen',
    name: 'Kopfrechnen',
    zeichen: '÷',
    beschreibung: 'Plus, Minus, Mal und Geteilt gemischt',
    einheit: 'sekunden',
    kleinerIstBesser: true,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : sekunden(s.bestwert) })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      let eingabe = '';
      let gesperrt = false;
      let uhr = null;
      const $ = s => ansicht.querySelector(s);

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="zeit">0,0 s</span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        <p class="aufgabe-nr" id="nummer"></p>
        <div class="aufgabe" id="aufgabe"></div>
        <div class="antwort-feld" id="antwortfeld" aria-live="polite"></div>
        <div class="tastenfeld" role="group" aria-label="Zahlenfeld">
          ${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(z => `<button class="taste" data-aktion="ziffer" data-z="${z}">${z}</button>`).join('')}
          <button class="taste" data-aktion="loeschen" aria-label="Letzte Ziffer löschen">⌫</button>
          <button class="taste" data-aktion="ziffer" data-z="0">0</button>
          <button class="taste ok" data-aktion="pruefen" aria-label="Antwort prüfen">✓</button>
        </div>`;

      const zeigeEingabe = (klasse = '', text = eingabe) => {
        const feld = $('#antwortfeld');
        feld.className = `antwort-feld ${klasse}`;
        feld.textContent = text || ' ';
      };
      const aktualisiere = () => {
        $('#nummer').textContent = `Aufgabe ${runde.nummer} von ${runde.anzahl}`;
        $('#aufgabe').textContent = runde.aktuelleAufgabe;
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        zeigeEingabe();
      };
      const stoppe = () => { clearInterval(uhr); uhr = null; };

      const weiter = () => {
        gesperrt = false;
        if (!runde.fertig) return aktualisiere();
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Kopfrechnen · ${dienst.stufen().find(s => s.schluessel === e.stufe).name} · ${e.anzahl} Aufgaben`,
          haupt: sekunden(e.gesamtMs), bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Reine Zeit', sekunden(e.dauerMs)],
            ['Fehler', `${e.fehler}${e.fehler ? ' (+' + sekunden(e.strafMs) + ')' : ''}`],
            ['Bestwert', sekunden(Math.min(e.gesamtMs, e.bisher ?? e.gesamtMs))]
          ]
        });
        nav.beendet();
      };

      const pruefe = () => {
        if (gesperrt || eingabe === '') return;
        const gegeben = eingabe;
        const ergebnis = dienst.antworten(runde, Number(gegeben));
        eingabe = '';
        gesperrt = true;
        if (ergebnis.richtig) {
          zeigeEingabe('richtig', gegeben);
          setTimeout(weiter, 140);
        } else {
          zeigeEingabe('falsch', `${gegeben} ✗  ${ergebnis.loesung}`);
          setTimeout(weiter, 950);
        }
      };
      const ziffer = z => {
        if (gesperrt || runde.fertig || eingabe.length >= 4) return;
        eingabe += z;
        zeigeEingabe();
      };
      const loesche = () => {
        if (gesperrt) return;
        eingabe = eingabe.slice(0, -1);
        zeigeEingabe();
      };

      aktualisiere();
      uhr = setInterval(() => { const z = $('#zeit'); if (z) z.textContent = sekunden(dienst.vergangenMs(runde)); }, 100);

      return {
        stoppe,
        klick(el) {
          if (el.dataset.aktion === 'ziffer') ziffer(el.dataset.z);
          else if (el.dataset.aktion === 'loeschen') loesche();
          else if (el.dataset.aktion === 'pruefen') pruefe();
        },
        taste(e) {
          if (runde.fertig) return;
          if (/^[0-9]$/.test(e.key)) ziffer(e.key);
          else if (e.key === 'Backspace') loesche();
          else if (e.key === 'Enter') pruefe();
        }
      };
    }
  };
}
