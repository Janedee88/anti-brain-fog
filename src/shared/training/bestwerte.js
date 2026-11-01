// Application Service für alle Spiele: speichert Ergebnisse und kennt den Bestwert je Spiel und Stufe.
export class Bestwerte {
  #ergebnisse;

  constructor(ergebnisse) {
    this.#ergebnisse = ergebnisse;
  }

  /** Speichert die Runde und meldet, ob sie besser war als alle bisherigen. */
  speichern(ergebnis) {
    const bisher = this.bestwert(ergebnis.spiel, ergebnis.stufe, ergebnis.kleinerIstBesser);
    this.#ergebnisse.speichern(ergebnis);
    const neuerBestwert = bisher === null || (ergebnis.kleinerIstBesser ? ergebnis.wert < bisher : ergebnis.wert > bisher);
    return { bisher, neuerBestwert };
  }

  bestwert(spiel, stufe, kleinerIstBesser) {
    const werte = this.#ergebnisse.alle().filter(e => e.spiel === spiel && e.stufe === stufe).map(e => e.wert);
    if (!werte.length) return null;
    return kleinerIstBesser ? Math.min(...werte) : Math.max(...werte);
  }
}
