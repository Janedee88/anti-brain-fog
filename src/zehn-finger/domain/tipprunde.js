// Aggregate Root: eine Runde Zehn-Finger-Schreiben. Ein Text wird Zeichen für Zeichen abgetippt.
// Ein falscher Anschlag zählt als Fehler, der Cursor bleibt stehen, bis die richtige Taste kommt. So übt man Genauigkeit vor Tempo.
// Die Zeit läuft ab dem ersten Anschlag. Wert: Anschläge pro Minute. Wer ungenau tippt, bekommt höchstens „Dunst“.
export const SPIEL = 'zehn-finger';

// Anschläge pro Minute für „klare Sicht“ und „Dunst“, je Stufe
const GRENZEN = { leicht: [100, 60], mittel: [120, 70], schwer: [130, 80], profi: [140, 90] };
const GENAU_KLAR = 0.95; // darunter höchstens Dunst
const GENAU_DUNST = 0.85; // darunter Nebel

export class Tipprunde {
  #text;
  #index = 0;
  #fehler = 0;
  #fehlerJeZeichen = {};
  #start = null;
  #ende = null;

  constructor({ stufe, text }) {
    this.stufe = stufe;
    this.#text = text;
  }

  get text() { return this.#text; }
  get position() { return this.#index; }
  get erwartet() { return this.#text[this.#index] ?? null; }
  get fehler() { return this.#fehler; }
  get fertig() { return this.#index >= this.#text.length; }
  get gestartet() { return this.#start !== null; }

  /** Ein Anschlag. Liefert { richtig, erwartet }. */
  tippe(zeichen, jetzt) {
    if (this.fertig) throw new Error('Die Runde ist schon vorbei');
    if (this.#start === null) this.#start = jetzt;
    const erwartet = this.erwartet;
    const richtig = zeichen === erwartet;
    if (richtig) {
      this.#index++;
      if (this.fertig) this.#ende = jetzt;
    } else {
      this.#fehler++;
      const z = erwartet.toLowerCase();
      this.#fehlerJeZeichen[z] = (this.#fehlerJeZeichen[z] ?? 0) + 1;
    }
    return { richtig, erwartet };
  }

  /** Anschläge pro Minute bisher (für die Anzeige während des Tippens). */
  tempo(jetzt) {
    if (this.#start === null) return 0;
    const minuten = ((this.#ende ?? jetzt) - this.#start) / 60000;
    return minuten > 0.02 ? Math.round(this.#index / minuten) : 0;
  }

  /** Bei welchen Zeichen man sich vertippt hat, für die Schwächen. */
  get fehlerJeZeichen() { return { ...this.#fehlerJeZeichen }; }

  ergebnis() {
    if (!this.fertig) throw new Error('Die Runde ist noch nicht vorbei');
    const dauerMs = this.#ende - this.#start;
    const anschlaege = this.#text.length;
    const proMinute = Math.round(anschlaege / (dauerMs / 60000));
    const genauigkeit = anschlaege / (anschlaege + this.#fehler);
    const [klar, dunst] = GRENZEN[this.stufe.schluessel];
    let bewertung = proMinute >= klar ? 'klar' : proMinute >= dunst ? 'dunst' : 'nebel';
    if (genauigkeit < GENAU_DUNST) bewertung = 'nebel';
    else if (genauigkeit < GENAU_KLAR && bewertung === 'klar') bewertung = 'dunst';
    return {
      spiel: SPIEL, stufe: this.stufe.schluessel, wert: proMinute, kleinerIstBesser: false,
      anschlaege, fehler: this.#fehler, genauigkeit: Math.round(genauigkeit * 1000) / 10, dauerMs,
      bewertung, zeitpunkt: Date.now()
    };
  }
}
