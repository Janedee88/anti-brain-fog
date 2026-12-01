import { Stufe } from '../../shared/training/stufe.js';
import { SPIEL, Tipprunde } from '../domain/tipprunde.js';
import { uebungstext } from '../domain/texte.js';

// Application Service: die Anwendungsfälle des Zehn-Finger-Trainers.
// schwaechen: Speicher für die Zeichen, bei denen man sich oft vertippt ({ lesen(), schreiben(werte) }).
export const STUFEN = {
  leicht: { titel: 'Grundreihe', beschreibung: 'A S D F und J K L Ö: die Finger finden ihren Platz' },
  mittel: { titel: 'Alle Buchstaben', beschreibung: 'Obere und untere Reihe, kleine Wörter' },
  schwer: { titel: 'Groß und Umlaute', beschreibung: 'Umschalttaste, Ä Ö Ü und ß' },
  profi: { titel: 'Ganze Sätze', beschreibung: 'Satzzeichen, Ziffern und Tempo' }
};

export class ZehnFingerService {
  #bestwerte;
  #schwaechen;

  constructor({ bestwerte, schwaechen }) {
    this.#bestwerte = bestwerte;
    this.#schwaechen = schwaechen;
  }

  stufen() {
    return Stufe.ALLE.map(s => ({
      schluessel: s.schluessel, name: `${s.name} · ${STUFEN[s.schluessel].titel}`, sterne: s.sterne,
      beschreibung: STUFEN[s.schluessel].beschreibung,
      bestwert: this.#bestwerte.bestwert(SPIEL, s.schluessel, false)
    }));
  }

  /** Die drei Zeichen, bei denen man sich am häufigsten vertippt. */
  schwaechsteZeichen() {
    return Object.entries(this.#schwaechen.lesen()).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([, n]) => n >= 2).map(([z]) => z);
  }

  starten(stufe) {
    return new Tipprunde({ stufe: Stufe.von(stufe), text: uebungstext(stufe, { schwaechen: this.#schwaechen.lesen() }) });
  }

  // Schwächen wachsen mit jedem Fehler und schrumpfen langsam, wenn ein Zeichen wieder sitzt
  abschliessen(runde) {
    const ergebnis = runde.ergebnis();
    const alt = this.#schwaechen.lesen();
    const neu = {};
    for (const [z, n] of Object.entries(alt)) if (n > 1) neu[z] = n - 1;
    for (const [z, n] of Object.entries(runde.fehlerJeZeichen)) neu[z] = (neu[z] ?? 0) + n;
    this.#schwaechen.schreiben(neu);
    const { bisher, neuerBestwert } = this.#bestwerte.speichern(ergebnis);
    return { ...ergebnis, bisher, neuerBestwert };
  }
}
