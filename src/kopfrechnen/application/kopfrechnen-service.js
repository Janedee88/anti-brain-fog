import { Stufe } from '../../shared/training/stufe.js';
import { beschreibung } from '../domain/aufgabenstellung.js';
import { Rechenrunde, SPIEL } from '../domain/rechenrunde.js';

// Application Service: die Anwendungsfälle von Kopfrechnen.
export class KopfrechnenService {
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

  starten(stufe) { return new Rechenrunde({ stufe: Stufe.von(stufe), jetzt: this.#uhr() }); }

  antworten(runde, antwort) { return runde.antworten(antwort, this.#uhr()); }

  vergangenMs(runde) { return runde.vergangenMs(this.#uhr()); }

  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
