import { nachGroesseremWert } from '../../shared/training/bewertung.js';
import { feldName } from '../../schach-lernen/domain/zuege.js';

export const SPIEL = 'blitz-brett';
export const DURCHGAENGE = 8;

const ARTEN = ['koenig', 'dame', 'turm', 'laeufer', 'springer', 'bauer'];

// figuren: wie viele Figuren kurz zu sehen sind. zeigeMs: wie lange. gemischt: weiße und schwarze Figuren.
// fragen: wie viele Figuren man danach wiederfinden muss (beide richtig = Treffer). grenzen: Treffer für „klar“ und „Dunst“.
export const KONFIG = {
  leicht: { figuren: 3, zeigeMs: 3000, gemischt: false, fragen: 1, grenzen: [7, 5], beschreibung: '3 Figuren, 3 Sekunden, eine wiederfinden' },
  mittel: { figuren: 4, zeigeMs: 2500, gemischt: false, fragen: 1, grenzen: [7, 5], beschreibung: '4 Figuren, 2,5 Sekunden' },
  schwer: { figuren: 5, zeigeMs: 2000, gemischt: true, fragen: 1, grenzen: [6, 4], beschreibung: '5 Figuren in Weiß und Schwarz, 2 Sekunden' },
  profi: { figuren: 6, zeigeMs: 2000, gemischt: true, fragen: 2, grenzen: [6, 4], beschreibung: '6 Figuren, 2 Sekunden, zwei wiederfinden' }
};

const mischen = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Eine Stellung zum Merken: jede Figur (mit Farbe) nur einmal, damit jede Frage eindeutig ist
function neuesBild(konfig, zufall) {
  const sorten = konfig.gemischt ? ARTEN.flatMap(figur => ['weiss', 'schwarz'].map(farbe => ({ figur, farbe }))) : ARTEN.map(figur => ({ figur, farbe: 'weiss' }));
  const steine = [];
  const belegt = new Set();
  for (const sorte of mischen(sorten, zufall).slice(0, konfig.figuren)) {
    let feld;
    do {
      const reihe = sorte.figur === 'bauer' ? 1 + Math.floor(zufall() * 6) : Math.floor(zufall() * 8);
      feld = feldName(Math.floor(zufall() * 8), reihe);
    } while (belegt.has(feld));
    belegt.add(feld);
    steine.push({ ...sorte, feld });
  }
  return { steine, fragen: mischen(steine, zufall).slice(0, konfig.fragen) };
}

// Aggregate Root: eine Runde Blitz-Brett. Eine Stellung blitzt kurz auf, danach tippst du an, wo eine bestimmte Figur stand.
export class BlitzBrettRunde {
  #bilder;
  #index = 0;
  #treffer = 0;

  constructor({ stufe, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    this.#bilder = Array.from({ length: DURCHGAENGE }, () => neuesBild(this.konfig, zufall));
  }

  get anzahl() { return DURCHGAENGE; }
  get nummer() { return Math.min(this.#index + 1, DURCHGAENGE); }
  get erledigt() { return this.#index; }
  get fertig() { return this.#index >= DURCHGAENGE; }
  get aktuell() { return this.fertig ? null : this.#bilder[this.#index]; }

  /** felder: für jede Frage das angetippte Feld. Richtig nur, wenn alle stimmen. */
  antworten(felder) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const bild = this.#bilder[this.#index];
    const einzeln = bild.fragen.map((f, i) => f.feld === felder[i]);
    const richtig = einzeln.every(Boolean);
    if (richtig) this.#treffer++;
    this.#index++;
    return { richtig, einzeln, loesung: bild.fragen.map(f => f.feld) };
  }

  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: this.#treffer, kleinerIstBesser: false,
      treffer: this.#treffer, anzahl: DURCHGAENGE, fehler: DURCHGAENGE - this.#treffer,
      bewertung: nachGroesseremWert(this.#treffer, this.konfig.grenzen), zeitpunkt: Date.now()
    };
  }
}
