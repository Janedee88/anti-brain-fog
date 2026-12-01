import { ergebnisHtml } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { ZahlenMerkenService } from '../application/zahlen-merken-service.js';

const PAUSE_MS = 220; // kurze Lücke zwischen zwei Ziffern

// Bildschirm von Zahlen merken: Ziffern erscheinen nacheinander, danach gibst du sie über das Zahlenfeld ein.
export function erzeugeZahlenMerken({ bestwerte }) {
  const dienst = new ZahlenMerkenService({ bestwerte });
  const text = s => (s === null ? null : `${s} Ziffern`);

  return {
    schluessel: 'zahlen-merken',
    name: 'Zahlen merken',
    zeichen: '№',
    beschreibung: 'Merke dir Zahlenfolgen, die immer länger werden',
    einheit: 'ziffern',
    kleinerIstBesser: false,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: text(s.bestwert) })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      let eingabe = [];
      let phase = 'zeigen'; // zeigen | eingabe | pause
      const timer = new Set();
      const $ = s => ansicht.querySelector(s);
      const spaeter = (fn, ms) => { const t = setTimeout(() => { timer.delete(t); fn(); }, ms); timer.add(t); };
      const stoppe = () => { timer.forEach(clearTimeout); timer.clear(); };

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="leben" id="leben" aria-label="Leben"></span></div>
        <p class="aufgabe-nr" id="info"></p>
        <div class="merk-zahl" id="zahl" aria-live="polite"></div>
        <div class="merk-slots" id="slots" aria-hidden="true"></div>
        <button class="link" id="wiederholen" data-aktion="wiederholen" hidden>↻ Zahlen noch einmal zeigen</button>
        <div class="tastenfeld" id="tasten" role="group" aria-label="Zahlenfeld">
          ${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(z => `<button class="taste" data-aktion="ziffer" data-z="${z}">${z}</button>`).join('')}
          <button class="taste" data-aktion="loeschen" aria-label="Letzte Ziffer löschen">⌫</button>
          <button class="taste" data-aktion="ziffer" data-z="0">0</button>
          <button class="taste ok" data-aktion="pruefen" aria-label="Antwort prüfen" disabled>✓</button>
        </div>`;

      const zeigeLeben = () => { $('#leben').textContent = '●'.repeat(runde.leben) + '○'.repeat(3 - runde.leben); };
      const zeigeSlots = (klasse = '', inhalt = eingabe, laenge = runde.laenge) => {
        $('#slots').className = `merk-slots ${klasse}`;
        $('#slots').innerHTML = Array.from({ length: laenge }, (_, i) => `<span>${inhalt[i] ?? ''}</span>`).join('');
      };

      const beende = () => {
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Zahlen merken · ${dienst.stufen().find(s => s.schluessel === e.stufe).name}`,
          haupt: `${e.wert} Ziffern`, bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Längste Folge', `${e.wert} Ziffern`],
            ['Richtig', String(e.treffer)],
            ['Bestwert', `${Math.max(e.wert, e.bisher ?? 0)} Ziffern`]
          ]
        });
        nav.beendet();
      };

      // Zeigt die Folge Ziffer für Ziffer, danach beginnt die Eingabe
      const zeigeFolge = () => {
        phase = 'zeigen';
        eingabe = [];
        zeigeLeben();
        $('#tasten').classList.add('aus');
        $('#wiederholen').hidden = true;
        $('#slots').innerHTML = '';
        $('#info').textContent = `${runde.laenge} Ziffern${runde.konfig.rueckwaerts ? ' · später rückwärts eingeben' : ''}`;
        const folge = runde.folge;
        folge.forEach((z, i) => {
          spaeter(() => { $('#zahl').textContent = z; }, 700 + i * (runde.konfig.anzeigeMs + PAUSE_MS));
          spaeter(() => { $('#zahl').textContent = ''; }, 700 + i * (runde.konfig.anzeigeMs + PAUSE_MS) + runde.konfig.anzeigeMs);
        });
        spaeter(() => {
          phase = 'eingabe';
          $('#tasten').classList.remove('aus');
          $('#wiederholen').hidden = false;
          $('#info').textContent = `${runde.konfig.rueckwaerts ? 'Jetzt rückwärts eingeben!' : 'Jetzt eingeben!'} Vertippt? ⌫ löscht. ✓ prüft.`;
          zeigeSlots();
          zeigeOk();
        }, 700 + folge.length * (runde.konfig.anzeigeMs + PAUSE_MS));
      };

      // ✓ geht erst, wenn alle Ziffern da sind. Geprüft wird nie von selbst: So lässt sich auch die letzte Ziffer noch korrigieren.
      const zeigeOk = () => { $('[data-aktion=pruefen]').disabled = phase !== 'eingabe' || eingabe.length !== runde.laenge; };

      const pruefe = () => {
        if (phase !== 'eingabe' || eingabe.length !== runde.laenge) return;
        phase = 'pause';
        zeigeOk();
        $('#wiederholen').hidden = true;
        const laenge = runde.laenge; // vor dem Antworten merken, danach kann die Folge länger sein
        const ergebnis = runde.antworten(eingabe);
        zeigeLeben();
        if (ergebnis.richtig) {
          zeigeSlots('richtig', eingabe, laenge);
          return spaeter(() => (runde.fertig ? beende() : zeigeFolge()), 600);
        }
        zeigeSlots('falsch', ergebnis.loesung, laenge);
        $('#info').textContent = 'Richtig wäre gewesen:';
        spaeter(() => (runde.fertig ? beende() : zeigeFolge()), 1800);
      };

      const ziffer = z => {
        if (phase !== 'eingabe' || eingabe.length >= runde.laenge) return;
        eingabe.push(Number(z));
        zeigeSlots();
        zeigeOk();
      };
      const loesche = () => {
        if (phase !== 'eingabe') return;
        eingabe.pop();
        zeigeSlots();
        zeigeOk();
      };

      zeigeFolge();

      return {
        stoppe,
        klick(el) {
          if (el.dataset.aktion === 'ziffer') ziffer(el.dataset.z);
          else if (el.dataset.aktion === 'loeschen') loesche();
          else if (el.dataset.aktion === 'pruefen') pruefe();
          else if (el.dataset.aktion === 'wiederholen' && phase === 'eingabe') zeigeFolge();
        },
        taste(e) {
          if (/^[0-9]$/.test(e.key)) ziffer(e.key);
          else if (e.key === 'Backspace') loesche();
          else if (e.key === 'Enter') pruefe();
        }
      };
    }
  };
}
