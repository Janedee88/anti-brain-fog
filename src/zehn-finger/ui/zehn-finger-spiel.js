import { ergebnisHtml, esc } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { FINGER, REIHEN, anschlag } from '../domain/tastatur.js';
import { ZehnFingerService } from '../application/zehn-finger-service.js';

// Zehn-Finger-Trainer: Text abtippen, die Tastatur darunter zeigt die nächste Taste und den Finger dafür.
// Braucht eine echte Tastatur (Mac oder Laptop). Auf dem Handy erscheint ein Hinweis.
const SCHWAECHEN = 'zehn-finger.schwaechen';
const schwaechen = {
  lesen() { try { return JSON.parse(localStorage.getItem(SCHWAECHEN)) ?? {}; } catch (e) { return {}; } },
  schreiben(werte) { try { localStorage.setItem(SCHWAECHEN, JSON.stringify(werte)); } catch (e) { /* nicht schlimm */ } }
};
const beruehrung = () => matchMedia('(pointer: coarse)').matches;
const HANDY_HINWEIS = '<p class="zf-hinweis">⌨︎ Für dieses Training brauchst du eine echte Tastatur, zum Beispiel am Mac oder Laptop.</p>';
// Gleiche Finger beider Hände haben dieselbe Farbe, nur die Zeigefinger unterscheiden sich (dort liegt die Grenze zwischen den Händen)
const LEGENDE = [['lk', 'kleiner Finger'], ['lr', 'Ringfinger'], ['lm', 'Mittelfinger'], ['lz', 'Zeigefinger links'], ['rz', 'Zeigefinger rechts'], ['daumen', 'Daumen']];
const prozent = x => `${String(x).replace('.', ',')} %`;

/** Die Tastatur. naechste: { taste, umschaltSeite }, ohne: nur Fingerfarben (für die Erklärung im Menü). */
function tastaturHtml(naechste = null) {
  const taste = ([ohne, , finger]) => {
    const an = naechste?.taste === ohne;
    const beschriftung = ohne.length === 1 && /[a-zäöü]/.test(ohne) ? ohne.toUpperCase() : ohne;
    return `<span class="zf-taste f-${finger} ${an ? 'an' : ''} ${['f', 'j'].includes(ohne) ? 'fuehlbar' : ''}">${esc(beschriftung)}</span>`;
  };
  const umschalt = seite => `<span class="zf-taste breit f-${seite === 'links' ? 'lk' : 'rk'} ${naechste?.umschaltSeite === seite ? 'an' : ''}">⇧</span>`;
  return `
    <div class="zf-tastatur" aria-hidden="true">
      <div class="zf-reihe">${REIHEN[0].map(taste).join('')}</div>
      <div class="zf-reihe einzug1">${REIHEN[1].map(taste).join('')}</div>
      <div class="zf-reihe einzug2">${REIHEN[2].map(taste).join('')}</div>
      <div class="zf-reihe">${umschalt('links')}${REIHEN[3].map(taste).join('')}${umschalt('rechts')}</div>
      <div class="zf-reihe"><span class="zf-taste leertaste f-daumen ${naechste?.taste === ' ' ? 'an' : ''}">Leertaste</span></div>
    </div>`;
}

export function erzeugeZehnFinger({ bestwerte }) {
  const dienst = new ZehnFingerService({ bestwerte, schwaechen });

  return {
    schluessel: 'zehn-finger',
    name: 'Zehn-Finger-Schreiben',
    zeichen: '⌨︎',
    beschreibung: 'Blind tippen lernen, am Mac oder Laptop',
    eigenesMenue: true,
    einheit: 'anschlaege',
    kleinerIstBesser: false,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : `${s.bestwert}/min` })),

    // Unter den Stufen: wo die Finger liegen, welcher Finger welche Taste nimmt, und die eigenen Schwächen
    menueZusatz: () => {
      const schwach = dienst.schwaechsteZeichen();
      return `
        <h3 class="abschnitt">So liegen deine Finger</h3>
        ${beruehrung() ? HANDY_HINWEIS : ''}
        <p class="hinweis-klein zf-erklaerung">Jede Farbe gehört zu einem Finger. Die Zeigefinger liegen auf F und J (dort fühlst du kleine Erhebungen), die Daumen auf der Leertaste. Schau beim Tippen auf den Bildschirm, nicht auf die Tasten.</p>
        ${tastaturHtml()}
        <div class="zf-legende">${LEGENDE.map(([k, name]) => `<span><i class="f-${k}"></i>${esc(name)}</span>`).join('')}</div>
        ${schwach.length ? `<p class="hinweis-klein zf-erklaerung">Deine Stolpersteine: <b>${schwach.map(esc).join(' ')}</b>. Diese Buchstaben kommen öfter dran, bis sie sitzen.</p>` : ''}`;
    },

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      let uhr = null;
      const $ = s => ansicht.querySelector(s);
      const stoppe = () => clearInterval(uhr);

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="tempo">0/min</span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        ${beruehrung() ? HANDY_HINWEIS : ''}
        <p class="aufgabe-nr" id="info">Finger auf die Grundreihe. Die Zeit läuft ab dem ersten Anschlag.</p>
        <div class="zf-text" id="text" aria-live="off">${[...runde.text].map((z, i) => `<span data-i="${i}">${z === ' ' ? ' ' : esc(z)}</span>`).join('')}</div>
        <p class="zf-finger" id="finger"></p>
        <div id="tastatur"></div>`;

      const zeichne = () => {
        const pos = runde.position;
        ansicht.querySelectorAll('#text span').forEach((s, i) => {
          s.classList.toggle('getippt', i < pos);
          s.classList.toggle('jetzt', i === pos);
          s.classList.toggle('leer', i === pos && runde.text[i] === ' ');
        });
        const a = anschlag(runde.erwartet);
        $('#tastatur').innerHTML = tastaturHtml(a);
        $('#finger').innerHTML = a
          ? `Nächste Taste: <b>${runde.erwartet === ' ' ? 'Leertaste' : esc(runde.erwartet)}</b> · ${esc(FINGER[a.finger])}${a.umschaltSeite ? ` · dazu Umschalttaste ${a.umschaltSeite}` : ''}`
          : '';
        $('#balken').style.width = `${(pos / runde.text.length) * 100}%`;
      };

      const beende = () => {
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Zehn-Finger-Schreiben · ${dienst.stufen().find(s => s.schluessel === e.stufe).name}`,
          haupt: `${e.wert} Anschläge/min`, bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Tempo', `${e.wert} Anschläge pro Minute`],
            ['Genauigkeit', `${prozent(e.genauigkeit)} (${e.fehler} Fehler)`],
            ['Bestwert', `${Math.max(e.wert, e.bisher ?? 0)}/min`]
          ]
        });
        nav.beendet();
      };

      const tippe = zeichen => {
        const { richtig } = runde.tippe(zeichen, performance.now());
        if (!uhr) uhr = setInterval(() => { $('#tempo').textContent = `${runde.tempo(performance.now())}/min`; }, 500);
        if (!richtig) {
          const jetzt = $('#text .jetzt');
          jetzt?.classList.remove('vertippt'); void jetzt?.offsetWidth; jetzt?.classList.add('vertippt');
          $('#info').textContent = `${runde.fehler} Fehler. Ruhig weiter: Erst die richtige Taste bringt dich voran.`;
          return;
        }
        if (runde.fertig) return beende();
        zeichne();
      };

      zeichne();

      return {
        stoppe,
        klick() {},
        // Jede Taste, die ein Zeichen erzeugt, ist ein Anschlag. Umschalt allein, Pfeile und Tastenkürzel zählen nicht.
        taste(e) {
          if (e.metaKey || e.ctrlKey || e.key.length !== 1 || runde.fertig) return false;
          e.preventDefault();
          tippe(e.key);
          return true;
        }
      };
    }
  };
}
