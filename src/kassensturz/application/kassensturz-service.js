import { Stufe } from '../../shared/training/stufe.js';
import { beschreibung } from '../domain/einkauf.js';
import { Kassenrunde, SPIEL } from '../domain/kassenrunde.js';

// Application Service: die Anwendungsfälle von Kassensturz.
export class KassensturzService {
  #bestwerte;
  #uhr;

  constructor({ bestwerte, uhr = () => Date.now() }) {
    this.#bestwerte = bestwerte;
    this.#uhr = uhr;
  }

  stufen() {
    return Stufe.ALLE.map(s => ({
      schluessel: s.schluessel, name: s.name, sterne: s.sterne,
      beschreibung: beschreibung(s.schluessel),
      bestwert: this.#bestwerte.bestwert(SPIEL, s.schluessel, true)
    }));
  }

  starten(stufe) { return new Kassenrunde({ stufe: Stufe.von(stufe), jetzt: this.#uhr() }); }

  antworten(runde, antwortCent) { return runde.antworten(antwortCent, this.#uhr()); }

  vergangenMs(runde) { return runde.vergangenMs(this.#uhr()); }

  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
