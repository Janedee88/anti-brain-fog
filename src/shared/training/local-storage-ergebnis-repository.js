import { ErgebnisRepository } from './ergebnis-repository.js';

const SCHLUESSEL = 'anti-brain-fog.ergebnisse.v1';
const MAXIMUM = 400;

// Ältere Ergebnisse (reines Kopfrechnen) hatten keine Felder spiel/stufe/wert.
// Gemischte Runden werden übernommen, Runden der entfernten Einzel-Rechenarten verworfen.
// Schach lernen: Früher übten alle vier Stufen nur das Ziehen der Figuren. Diese Runden (ohne „regelwerk“) gehören jetzt zu Stufe 1.
function vereinheitlichen(e) {
  if (e.spiel === 'schach-lernen' && !e.regelwerk && e.stufe !== 'leicht') return { ...e, stufe: 'leicht', stufeVorher: e.stufe };
  if (e.spiel) return e;
  if ((e.rechenart ?? 'gemischt') !== 'gemischt') return null;
  return { ...e, spiel: 'kopfrechnen', stufe: e.schwierigkeit, wert: e.gesamtMs, kleinerIstBesser: true };
}

export class LocalStorageErgebnisRepository extends ErgebnisRepository {
  #liste;

  constructor() {
    super();
    try {
      const gespeichert = JSON.parse(localStorage.getItem(SCHLUESSEL));
      this.#liste = Array.isArray(gespeichert) ? gespeichert.map(vereinheitlichen).filter(Boolean) : [];
    } catch (e) {
      this.#liste = [];
    }
  }

  alle() { return [...this.#liste]; }

  speichern(ergebnis) {
    this.#liste.push(ergebnis);
    this.#liste = this.#liste.slice(-MAXIMUM);
    this.#sichern();
  }

  aktualisieren(zeitpunkt, felder) {
    this.#liste = this.#liste.map(e => (e.zeitpunkt === zeitpunkt ? { ...e, ...felder } : e));
    this.#sichern();
  }

  #sichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(this.#liste)); } catch (e) { /* Speichern nicht möglich, die Runde zählt trotzdem */ }
  }
}
