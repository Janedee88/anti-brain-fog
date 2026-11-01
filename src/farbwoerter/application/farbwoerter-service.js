import { Stufe } from '../../shared/training/stufe.js';
import { Farbrunde, KONFIG, SPIEL } from '../domain/farbrunde.js';

// Application Service: die Anwendungsfälle von Farbwörter.
export class FarbwoerterService {
  #bestwerte;
  #uhr;

  constructor({ bestwerte, uhr = () => Date.now() }) {
    this.#bestwerte = bestwerte;
    this.#uhr = uhr;
  }

  stufen() {
    return Stufe.ALLE.map(s => ({
      schluessel: s.schluessel, name: s.name, sterne: s.sterne,
      beschreibung: KONFIG[s.schluessel].beschreibung,
      bestwert: this.#bestwerte.bestwert(SPIEL, s.schluessel, true)
    }));
  }

  starten(stufe) { return new Farbrunde({ stufe: Stufe.von(stufe), jetzt: this.#uhr() }); }

  antworten(runde, farbe) { return runde.antworten(farbe, this.#uhr()); }

  vergangenMs(runde) { return runde.vergangenMs(this.#uhr()); }

  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
