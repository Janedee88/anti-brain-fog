import { ergebnisHtml } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { BlitzService } from '../application/blitz-service.js';

const VORLAUF_MS = 700; // Fixierkreuz vor dem Blitz
const MASKE_MS = 320;   // Muster nach dem Blitz, löscht das Nachbild

// Bildschirm von Blitz-Erkennen: Ein Symbol blitzt kurz auf, danach wählst du es aus.
export function erzeugeBlitzErkennen({ bestwerte }) {
  const dienst = new BlitzService({ bestwerte });
  const ms = s => (s === null ? null : `${s} ms`);

  return {
    schluessel: 'blitz-erkennen',
    name: 'Blitz-Erkennen',
    zeichen: '⚡',
    beschreibung: 'Erkenne Symbole, die nur kurz aufblitzen',
    einheit: 'ms',
    kleinerIstBesser: true,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: ms(s.bestwert) })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      let auswahl = [];
      let wartetAufAntwort = false;
      const timer = new Set();
      let frame = null;
      const $ = s => ansicht.querySelector(s);
      const spaeter = (fn, zeit) => { const t = setTimeout(() => { timer.delete(t); fn(); }, zeit); timer.add(t); };
      const stoppe = () => { timer.forEach(clearTimeout); timer.clear(); cancelAnimationFrame(frame); };

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="blitzzeit"></span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        <p class="aufgabe-nr" id="nummer"></p>
        <div class="blitz-buehne" id="buehne" aria-live="polite"></div>
        <p class="frage-hinweis" id="hinweis"></p>
        <div class="symbol-optionen" id="optionen" role="group" aria-label="Symbole" style="grid-template-columns: repeat(${runde.optionen.length === 4 ? 4 : 3}, 1fr)">
          ${runde.optionen.map(s => `<button class="symbol-knopf" data-aktion="symbol" data-symbol="${s.schluessel}" aria-label="${s.schluessel}">${s.zeichen}</button>`).join('')}
        </div>`;

      const zeichneBuehne = (inhalt, klasse = '') => {
        const zellen = Array.from({ length: 9 }, (_, i) => `<span class="${inhalt[i] ? 'belegt' : ''}">${inhalt[i] ?? ''}</span>`).join('');
        $('#buehne').className = `blitz-buehne ${klasse}`;
        $('#buehne').innerHTML = zellen;
      };
      // Positionen im 3 × 3 Raster: ein Symbol am gewählten Ort, zwei Symbole links und rechts der Mitte
      const zielZellen = () => {
        const z = runde.ziel;
        return z.length === 2 ? { 3: z[0].zeichen, 5: z[1].zeichen } : { [runde.ort]: z[0].zeichen };
      };
      const maskenZellen = () => {
        const zellen = Object.keys(zielZellen());
        return Object.fromEntries(zellen.map(i => [i, '▒']));
      };

      const sperreOptionen = aus => $('#optionen').classList.toggle('aus', aus);
      const markiereAuswahl = () => ansicht.querySelectorAll('.symbol-knopf').forEach(b => b.classList.toggle('gewaehlt', auswahl.includes(b.dataset.symbol)));

      const beende = () => {
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Blitz-Erkennen · ${dienst.stufen().find(s => s.schluessel === e.stufe).name} · ${e.anzahl} Durchgänge`,
          haupt: `${e.wert} ms`, bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Kürzeste sichere Zeit', `${e.wert} ms`],
            ['Treffer', `${e.treffer} von ${e.anzahl}`],
            ['Bestwert', `${Math.min(e.wert, e.bisher ?? e.wert)} ms`]
          ]
        });
        nav.beendet();
      };

      // Ablauf eines Durchgangs: Fixierkreuz → Blitz → Muster → Auswahl
      const durchgang = () => {
        auswahl = [];
        wartetAufAntwort = false;
        markiereAuswahl();
        sperreOptionen(true);
        $('#nummer').textContent = `Durchgang ${runde.nummer} von ${runde.anzahl}`;
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        $('#hinweis').textContent = 'Schau auf die Mitte …';
        zeichneBuehne({ 4: '+' }, 'kreuz');
        spaeter(() => {
          frame = requestAnimationFrame(() => {
            zeichneBuehne(zielZellen(), 'blitz');
            const start = performance.now();
            const pruefeZeit = jetzt => {
              if (jetzt - start >= runde.anzeigeMs) {
                zeichneBuehne(maskenZellen(), 'maske');
                spaeter(() => {
                  zeichneBuehne({});
                  wartetAufAntwort = true;
                  sperreOptionen(false);
                  $('#hinweis').textContent = runde.ziel.length === 2 ? 'Welche zwei Symbole waren es?' : 'Welches Symbol war es?';
                }, MASKE_MS);
                return;
              }
              frame = requestAnimationFrame(pruefeZeit);
            };
            frame = requestAnimationFrame(pruefeZeit);
          });
        }, VORLAUF_MS);
      };

      const antworte = () => {
        wartetAufAntwort = false;
        sperreOptionen(true);
        const gezeigt = runde.anzeigeMs;
        const ergebnis = runde.antworten(auswahl);
        $('#hinweis').textContent = ergebnis.richtig ? `Richtig · ${gezeigt} ms` : `Leider falsch · ${gezeigt} ms`;
        $('#hinweis').classList.toggle('falsch', !ergebnis.richtig);
        spaeter(() => {
          $('#hinweis').classList.remove('falsch');
          return runde.fertig ? beende() : durchgang();
        }, 700);
      };

      const waehle = schluessel => {
        if (!wartetAufAntwort) return;
        const k = runde.ziel.length;
        auswahl = auswahl.includes(schluessel) ? auswahl.filter(s => s !== schluessel) : [...auswahl, schluessel];
        markiereAuswahl();
        if (auswahl.length === k) spaeter(antworte, 150);
      };

      durchgang();

      return {
        stoppe,
        klick(el) { if (el.dataset.aktion === 'symbol') waehle(el.dataset.symbol); },
        taste() {}
      };
    }
  };
}
