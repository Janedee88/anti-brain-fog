import { NotizRepository } from '../domain/notiz-repository.js';

const SCHLUESSEL = 'anti-brain-fog.notizen.v1';

export class LocalStorageNotizRepository extends NotizRepository {
  #notizen;

  constructor() {
    super();
    try {
      const gespeichert = JSON.parse(localStorage.getItem(SCHLUESSEL));
      this.#notizen = gespeichert && typeof gespeichert === 'object' ? gespeichert : {};
    } catch (e) {
      this.#notizen = {};
    }
  }

  lesen(rundenId) { return this.#notizen[rundenId] ?? ''; }

  schreiben(rundenId, text) {
    if (text) this.#notizen[rundenId] = text;
    else delete this.#notizen[rundenId];
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(this.#notizen)); } catch (e) { /* Speichern nicht möglich */ }
  }
}
