// Application Service für alle Spiele: speichert Ergebnisse und kennt den Bestwert je Spiel und Stufe.
export class Bestwerte {
  #ergebnisse;

  constructor(ergebnisse) {
    this.#ergebnisse = ergebnisse;
  }

  /** Speichert die Runde und meldet, ob sie besser war als alle bisherigen. */
  speichern(ergebnis) {
    const bisher = this.bestwert(ergebnis.spiel, ergebnis.stufe, ergebnis.kleinerIstBesser);
    const neuerBestwert = bisher === null || (ergebnis.kleinerIstBesser ? ergebnis.wert < bisher : ergebnis.wert > bisher);
    this.#ergebnisse.speichern({ ...ergebnis, rekord: neuerBestwert });
    return { bisher, neuerBestwert };
  }

  /** Der Rekord einer Stufe und wer ihn aufgestellt hat (name ist null, wenn niemand einen Namen eingetragen hat). */
  rekordhalter(spiel, stufe, kleinerIstBesser) {
    const bester = this.bestwert(spiel, stufe, kleinerIstBesser);
    if (bester === null) return null;
    // Bei gleichem Wert gehört der Rekord dem, der ihn zuerst erreicht hat
    const halter = this.#ergebnisse.alle()
      .filter(e => e.spiel === spiel && e.stufe === stufe && e.wert === bester)
      .sort((a, b) => a.zeitpunkt - b.zeitpunkt)[0];
    return { wert: bester, name: halter.name ?? null };
  }

  /** Trägt den Namen bei einer Runde ein (die Runde wird über ihren Zeitpunkt gefunden). */
  namenSetzen(zeitpunkt, name) {
    const sauber = String(name).trim().slice(0, 30);
    if (sauber) this.#ergebnisse.aktualisieren(zeitpunkt, { name: sauber });
    return sauber;
  }

  /** Der zuletzt eingetragene Name, damit man ihn nicht jedes Mal neu tippen muss. */
  letzterName() {
    return this.#ergebnisse.alle().filter(e => e.name).at(-1)?.name ?? '';
  }

  bestwert(spiel, stufe, kleinerIstBesser) {
    const werte = this.#ergebnisse.alle().filter(e => e.spiel === spiel && e.stufe === stufe).map(e => e.wert);
    if (!werte.length) return null;
    return kleinerIstBesser ? Math.min(...werte) : Math.max(...werte);
  }
}
