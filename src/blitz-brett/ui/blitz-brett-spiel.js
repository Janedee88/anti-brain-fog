import { ergebnisHtml, esc } from '../../shared/training/ansichten.js';
import { Figur } from '../../schach-lernen/domain/figur.js';
import { feldName } from '../../schach-lernen/domain/zuege.js';
import { INFO } from '../domain/info.js';
import { BlitzBrettService } from '../application/blitz-brett-service.js';

const VORLAUF_MS = 600;
const NACH_ANTWORT_MS = 1500;

// Bildschirm von Blitz-Brett: Eine Stellung ist kurz zu sehen, dann ist das Brett leer. Tippe an, wo die gefragte Figur stand.
export function erzeugeBlitzBrett({ bestwerte }) {
  const dienst = new BlitzBrettService({ bestwerte });
  const steinName = s => `${s.farbe === 'schwarz' ? 'schwarze' : 'weiße'} ${Figur.von(s.figur).name}`;
  const nurName = s => Figur.von(s.figur).name;

  return {
    schluessel: 'blitz-brett',
    name: 'Blitz-Brett',
    zeichen: '♜',
    beschreibung: 'Eine Stellung blitzt auf. Wo stand welche Figur?',
    einheit: 'richtig',
    kleinerIstBesser: false,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : `${s.bestwert} von 8` })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      const timer = new Set();
      let antworten = [];
      let wartet = false;
      let rahmen = null;
      const $ = s => ansicht.querySelector(s);
      const spaeter = (fn, ms) => { const t = setTimeout(() => { timer.delete(t); fn(); }, ms); timer.add(t); };
      const stoppe = () => { timer.forEach(clearTimeout); timer.clear(); cancelAnimationFrame(rahmen); };

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="nummer"></span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        <p class="schach-frage" id="frage"></p>
        <div class="merk-uhr"><i id="uhr"></i></div>
        <div class="brett klein-brett" id="brett" role="group" aria-label="Schachbrett"></div>
        <p class="tipp-text" id="hinweis" aria-live="polite"></p>`;

      const zeichne = ({ steine = [], markiert = {} } = {}) => {
        const auf = new Map(steine.map(s => [s.feld, s]));
        let html = '';
        for (let r = 7; r >= 0; r--) {
          for (let sp = 0; sp < 8; sp++) {
            const name = feldName(sp, r);
            const s = auf.get(name);
            const klassen = ['feld', (sp + r) % 2 === 0 ? 'dunkel' : 'hell', markiert[name] ?? ''];
            html += `<button class="${klassen.join(' ')}" data-aktion="bb-feld" data-feld="${name}" aria-label="${name}">${s ? `<span class="figur ${s.farbe}">${Figur.von(s.figur).zeichen}</span>` : ''}</button>`;
          }
        }
        $('#brett').innerHTML = html;
      };

      const frageText = () => {
        const bild = runde.aktuell;
        const f = bild.fragen[antworten.length];
        const name = runde.konfig.gemischt ? steinName(f) : nurName(f);
        const zaehler = bild.fragen.length > 1 ? ` (${antworten.length + 1} von ${bild.fragen.length})` : '';
        return `Wo stand ${f.figur === 'dame' ? 'die' : 'der'} <b>${esc(name)}</b>?${zaehler}`;
      };

      const beende = () => {
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Blitz-Brett · ${dienst.stufen().find(s => s.schluessel === e.stufe).name}`,
          haupt: `${e.wert} von ${e.anzahl}`, bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Richtig', `${e.wert} von ${e.anzahl}`],
            ['Daneben', String(e.fehler)],
            ['Bestwert', `${Math.max(e.wert, e.bisher ?? 0)} von ${e.anzahl}`]
          ]
        });
        nav.beendet();
      };

      // Ablauf: Stellung zeigen (die Uhr läuft ab) → leeres Brett und Frage → Antwort → Auflösung
      const durchgang = () => {
        antworten = [];
        wartet = false;
        const bild = runde.aktuell;
        $('#nummer').textContent = `Bild ${runde.nummer} von ${runde.anzahl}`;
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        $('#frage').textContent = 'Merk dir, wo die Figuren stehen …';
        $('#hinweis').textContent = '';
        $('#hinweis').classList.remove('falsch', 'gut');
        zeichne();
        spaeter(() => {
          zeichne({ steine: bild.steine });
          const start = performance.now();
          const uhr = $('#uhr');
          const tick = jetzt => {
            const anteil = Math.min(1, (jetzt - start) / runde.konfig.zeigeMs);
            uhr.style.width = `${(1 - anteil) * 100}%`;
            if (anteil < 1) { rahmen = requestAnimationFrame(tick); return; }
            zeichne();
            wartet = true;
            $('#frage').innerHTML = frageText();
          };
          rahmen = requestAnimationFrame(tick);
        }, VORLAUF_MS);
      };

      const tippe = feld => {
        if (!wartet) return;
        antworten.push(feld);
        const bild = runde.aktuell;
        if (antworten.length < bild.fragen.length) {
          zeichne({ markiert: Object.fromEntries(antworten.map(f => [f, 'gewaehlt'])) });
          $('#frage').innerHTML = frageText();
          return;
        }
        wartet = false;
        const e = runde.antworten(antworten);
        // Auflösung: alle Figuren wieder zeigen, die gesuchten grün, falsch getippte rot
        const markiert = {};
        antworten.forEach((f, i) => { if (!e.einzeln[i]) markiert[f] = 'falsch'; });
        e.loesung.forEach(f => { markiert[f] = 'richtig'; });
        zeichne({ steine: bild.steine, markiert });
        $('#hinweis').textContent = e.richtig ? 'Richtig!' : `Leider nicht. Grün: ${e.loesung.join(' und ')}.`;
        $('#hinweis').classList.toggle('falsch', !e.richtig);
        $('#hinweis').classList.toggle('gut', e.richtig);
        spaeter(() => (runde.fertig ? beende() : durchgang()), NACH_ANTWORT_MS);
      };

      durchgang();

      return {
        stoppe,
        klick(el) { if (el.dataset.aktion === 'bb-feld') tippe(el.dataset.feld); },
        taste() { return false; }
      };
    }
  };
}
