import { mitVeraenderung, zusammenfassung } from '../domain/verlaufsberechnung.js';

// Application Service: der Verlauf aller Spiele. Liest die Ergebnisse, die die Spiele gespeichert haben.
export class VerlaufService {
  #ergebnisse;
  #notizen;

  constructor({ ergebnisse, notizen }) {
    this.#ergebnisse = ergebnisse;
    this.#notizen = notizen;
  }

  /** { spiel: { stufe: Anzahl der Runden } } für alle Spiele, zu denen es Runden gibt. */
  uebersicht() {
    const karte = {};
    for (const e of this.#ergebnisse.alle()) {
      karte[e.spiel] ??= {};
      karte[e.spiel][e.stufe] = (karte[e.spiel][e.stufe] ?? 0) + 1;
    }
    return karte;
  }

  /** Alle Runden eines Spiels auf einer Stufe (älteste zuerst) mit Veränderung und Notiz, dazu die Kennzahlen. */
  verlauf(spiel, stufe) {
    const roh = this.#ergebnisse.alle().filter(e => e.spiel === spiel && e.stufe === stufe);
    const eintraege = mitVeraenderung(roh).map(e => ({ ...e, notiz: this.#notizen.lesen(e.id) }));
    return { eintraege, zusammenfassung: zusammenfassung(eintraege) };
  }

  notizSpeichern(rundenId, text) {
    this.#notizen.schreiben(rundenId, String(text).trim().slice(0, 300));
  }
}
