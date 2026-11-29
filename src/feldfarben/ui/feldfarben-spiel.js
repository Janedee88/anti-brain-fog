import { ergebnisHtml, esc, sekunden } from '../../shared/training/ansichten.js';
import { feldName } from '../../schach-lernen/domain/zuege.js';
import { INFO } from '../domain/info.js';
import { STRAFE_MS, farbeVon } from '../domain/feldfarben-runde.js';
import { FeldfarbenService } from '../application/feldfarben-service.js';

// Bildschirm des Feldfarben-Sprints: Ein Feld wird genannt, du sagst so schnell wie möglich „hell“ oder „dunkel“.
// Stufe 1 und 2 zeigen ein Brett zum Abzählen, Stufe 3 und 4 nur den Namen. Tasten: ← hell, → dunkel (oder H und D).
export function erzeugeFeldfarben({ bestwerte }) {
  const dienst = new FeldfarbenService({ bestwerte });

  return {
    schluessel: 'feldfarben',
    name: 'Feldfarben-Sprint',
    zeichen: '◩',
    beschreibung: 'Hell oder dunkel? Schachfelder blind erkennen',
    einheit: 'sekunden',
    kleinerIstBesser: true,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : sekunden(s.bestwert) })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      const { modus } = runde.konfig;
      const paare = modus === 'paare';
      const mitBrett = modus === 'farbig' || modus === 'grau';
      let uhr = null;
      let gesperrt = false;
      const timer = new Set();
      const $ = s => ansicht.querySelector(s);
      const spaeter = (fn, ms) => { const t = setTimeout(() => { timer.delete(t); fn(); }, ms); timer.add(t); };
      const stoppe = () => { clearInterval(uhr); timer.forEach(clearTimeout); timer.clear(); };
      const start = performance.now();

      const brettHtml = () => {
        let html = '';
        for (let r = 7; r >= 0; r--) {
          for (let s = 0; s < 8; s++) {
            const koord = `${r === 0 ? `<i class="koord spalte">${'abcdefgh'[s]}</i>` : ''}${s === 0 ? `<i class="koord reihe">${r + 1}</i>` : ''}`;
            // Auf dem grauen Brett fehlen die Farben: Dort rechnest du sie aus
            const farbe = modus === 'farbig' ? farbeVon(feldName(s, r)) : '';
            html += `<span class="ff-feld ${farbe}" data-feld="${feldName(s, r)}">${koord}</span>`;
          }
        }
        return `<div class="ff-brett ${modus}" aria-hidden="true">${html}</div>`;
      };

      const optionen = paare
        ? [['gleich', 'Gleiche Farbe'], ['verschieden', 'Verschieden']]
        : [['hell', 'Hell'], ['dunkel', 'Dunkel']];

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="zeit">0,0 s</span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        <p class="aufgabe-nr" id="nummer"></p>
        <div class="aufgabe ff-aufgabe" id="aufgabe" aria-live="polite"></div>
        ${mitBrett ? brettHtml() : ''}
        <div class="ff-knoepfe">${optionen.map(([wert, text], i) => `
          <button class="ff-knopf ${wert}" data-aktion="ff" data-wert="${wert}"><span class="ff-muster" aria-hidden="true"></span>${text}<small>${paare ? (i ? '→' : '←') : (i ? '→ oder D' : '← oder H')}</small></button>`).join('')}</div>
        ${modus === 'grau' || modus === 'blind' ? '<p class="hinweis-klein ff-trick">Trick: a1 ist dunkel. Buchstabe als Zahl (a = 1) plus Reihe: gerade Summe = dunkel.</p>' : ''}`;

      const zeige = () => {
        const a = runde.aktuell;
        $('#nummer').textContent = `Feld ${runde.nummer} von ${runde.anzahl}${runde.fehler ? ` · ${runde.fehler} Fehler` : ''}`;
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        $('#aufgabe').textContent = paare ? `${a.felder[0]} und ${a.felder[1]}` : a.felder[0];
        // Auf dem grauen Brett die nach einem Fehler gezeigte Farbe wieder wegnehmen
        ansicht.querySelectorAll('.ff-feld.ff-ziel').forEach(f => f.classList.remove('ff-ziel', ...(modus === 'grau' ? ['hell', 'dunkel'] : [])));
      };

      const beende = () => {
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Feldfarben-Sprint · ${dienst.stufen().find(s => s.schluessel === e.stufe).name}`,
          haupt: sekunden(e.gesamtMs), bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Zeit', sekunden(e.dauerMs)],
            ['Fehler', `${e.fehler} × ${STRAFE_MS / 1000} s = ${sekunden(e.strafMs)}`],
            ['Bestwert', sekunden(Math.min(e.gesamtMs, e.bisher ?? e.gesamtMs))]
          ]
        });
        nav.beendet();
      };

      const antworte = wert => {
        if (gesperrt) return;
        const a = runde.aktuell;
        const e = dienst.antworten(runde, wert);
        const knopf = $(`[data-wert=${wert}]`);
        knopf.classList.add(e.richtig ? 'richtig' : 'falsch');
        if (!e.richtig) {
          // Kurz zeigen, wie es richtig ist: auf dem Brett das Feld in seiner echten Farbe
          gesperrt = true;
          $('#aufgabe').textContent = paare ? `${a.felder.join(' und ')}: ${e.loesung === 'gleich' ? 'gleiche Farbe' : 'verschieden'}` : `${a.felder[0]} ist ${e.loesung}`;
          if (mitBrett) a.felder.forEach(f => $(`[data-feld=${f}]`).classList.add('ff-ziel', farbeVon(f)));
        }
        spaeter(() => {
          knopf.classList.remove('richtig', 'falsch');
          gesperrt = false;
          if (runde.fertig) beende(); else zeige();
        }, e.richtig ? 120 : 900);
      };

      uhr = setInterval(() => { $('#zeit').textContent = sekunden(performance.now() - start); }, 100);
      zeige();

      return {
        stoppe,
        klick(el) { if (el.dataset.aktion === 'ff') antworte(el.dataset.wert); },
        taste(e) {
          const links = e.key === 'ArrowLeft' || (!paare && (e.key === 'h' || e.key === 'H'));
          const rechts = e.key === 'ArrowRight' || (!paare && (e.key === 'd' || e.key === 'D'));
          if (!links && !rechts) return false;
          e.preventDefault();
          antworte(optionen[links ? 0 : 1][0]);
          return true;
        }
      };
    }
  };
}
