import { nachKleinerWert } from '../../shared/training/bewertung.js';
import { Farbe } from './farbe.js';

export const SPIEL = 'farbwoerter';
export const ANZAHL = 20;
export const STRAFE_MS = 3000; // jeder Fehler kostet drei Sekunden

// farben: wie viele Farben im Spiel sind. konflikt: Anteil der Wörter, deren Schrift eine andere Farbe hat.
// knopfStil: 'farbe' = Knöpfe in der Farbe, 'name' = nur das Wort, 'verwirrt' = das Wort in einer falschen Farbe.
// grenzen: Sekunden pro Wort für „klare Sicht“ und „Dunst“.
export const KONFIG = {
  leicht: { farben: 3, konflikt: 0.3, knopfStil: 'farbe', grenzen: [1.3, 2.4], beschreibung: '3 Farben, nur wenige Störungen' },
  mittel: { farben: 4, konflikt: 0.6, knopfStil: 'farbe', grenzen: [1.6, 2.8], beschreibung: '4 Farben, oft Störungen' },
  schwer: { farben: 5, konflikt: 0.85, knopfStil: 'name', grenzen: [1.9, 3.2], beschreibung: '5 Farben, Antwort nur als Wort' },
  profi: { farben: 6, konflikt: 1, knopfStil: 'verwirrt', grenzen: [2.3, 3.8], beschreibung: '6 Farben, immer Störung, verwirrende Knöpfe' }
};

const wahl = (liste, zufall) => liste[Math.floor(zufall() * liste.length)];

// Aggregate Root: eine Runde Farbwörter. Das Wort stört, gefragt ist die Farbe der Schrift (Stroop-Effekt).
export class Farbrunde {
  #durchgaenge;
  #index = 0;
  #fehler = 0;
  #start;
  #ende = null;

  constructor({ stufe, jetzt, anzahl = ANZAHL, zufall = Math.random }) {
    this.stufe = stufe;
    this.konfig = KONFIG[stufe.schluessel];
    this.optionen = Farbe.ALLE.slice(0, this.konfig.farben);
    this.#durchgaenge = Array.from({ length: anzahl }, () => {
      const wort = wahl(this.optionen, zufall);
      const tinte = zufall() < this.konfig.konflikt ? wahl(this.optionen.filter(f => f !== wort), zufall) : wort;
      return { wort, tinte };
    });
    this.#start = jetzt;
  }

  get anzahl() { return this.#durchgaenge.length; }
  get nummer() { return Math.min(this.#index + 1, this.anzahl); }
  get erledigt() { return this.#index; }
  get fertig() { return this.#index >= this.anzahl; }
  get fehler() { return this.#fehler; }
  get aktuell() { return this.fertig ? null : this.#durchgaenge[this.#index]; }

  /** `farbe` ist der Schlüssel der gewählten Schriftfarbe. */
  antworten(farbe, jetzt) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    const tinte = this.#durchgaenge[this.#index].tinte;
    const richtig = farbe === tinte.schluessel;
    if (!richtig) this.#fehler++;
    this.#index++;
    if (this.fertig) this.#ende = jetzt;
    return { richtig, loesung: tinte };
  }

  vergangenMs(jetzt) { return (this.#ende ?? jetzt) - this.#start; }

  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    const dauerMs = this.#ende - this.#start;
    const strafMs = this.#fehler * STRAFE_MS;
    const gesamtMs = dauerMs + strafMs;
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: gesamtMs, kleinerIstBesser: true,
      anzahl: this.anzahl, fehler: this.#fehler, dauerMs, strafMs, gesamtMs,
      bewertung: nachKleinerWert(gesamtMs / this.anzahl / 1000, this.konfig.grenzen), zeitpunkt: this.#ende
    };
  }
}
