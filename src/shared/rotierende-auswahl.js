// Liefert die Einträge einer Liste in zufälliger Reihenfolge: erst kommt jeder einmal dran, dann wird neu gemischt.
// Ein Eintrag erscheint nie zweimal direkt hintereinander, auch nicht beim Neumischen.
export class RotierendeAuswahl {
  #quelle;
  #zufall;
  #vorrat = [];
  #letztes = null;

  constructor(quelle, zufall = Math.random) {
    this.#quelle = quelle;
    this.#zufall = zufall;
  }

  naechstes() {
    if (!this.#vorrat.length) this.#auffuellen();
    this.#letztes = this.#vorrat.pop();
    return this.#letztes;
  }

  #auffuellen() {
    const liste = this.#quelle().slice();
    for (let i = liste.length - 1; i > 0; i--) {
      const j = Math.floor(this.#zufall() * (i + 1));
      [liste[i], liste[j]] = [liste[j], liste[i]];
    }
    // pop() nimmt das letzte Element: es darf nicht das zuletzt gezeigte sein
    if (liste.length > 1 && liste.at(-1) === this.#letztes) liste.reverse();
    this.#vorrat = liste;
  }
}
