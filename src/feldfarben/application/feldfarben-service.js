import { Stufe } from '../../shared/training/stufe.js';
import { FeldfarbenRunde, KONFIG, SPIEL } from '../domain/feldfarben-runde.js';

// Application Service: die Anwendungsfälle des Feldfarben-Sprints.
export class FeldfarbenService {
  #bestwerte;
  #uhr;

  constructor({ bestwerte, uhr = () => performance.now() }) {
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

  starten(stufe) { return new FeldfarbenRunde({ stufe: Stufe.von(stufe), jetzt: this.#uhr() }); }
  antworten(runde, antwort) { return runde.antworten(antwort, this.#uhr()); }

  abschliessen(runde) {
    const ergebnis = { ...runde.ergebnis(), zeitpunkt: Date.now() };
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
