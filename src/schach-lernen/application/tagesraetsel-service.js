import * as A from '../domain/aufgaben.js';
import { bewerte } from '../domain/erklaerung.js';

// Application Service: das Rätsel des Tages. Jeden Tag ein kleines Schach-Rätsel, für alle am selben Tag gleich
// (der Zufall hängt nur am Datum). Nur der erste Versuch zählt: Er landet bei den Ergebnissen, damit er den Nebel lichtet,
// und ein Fehler wird zur Karteikarte. Dazu eine Serie: an wie vielen Tagen hintereinander man geknobelt hat.
export const SPIEL = 'tagesraetsel';

// Matt in einem Zug kommt am häufigsten, die anderen Arten wechseln sich ab
const FOLGE = [
  ['matt1', 'Matt in einem Zug', A.mattInEins],
  ['gratis', 'Was kannst du gratis schlagen?', z => A.haengtAufgabe(z, 'schwarz')],
  ['status', 'Matt, Patt oder Schach?', A.stellungsStatus],
  ['retten', 'Rette deinen König', A.koenigRetten],
  ['matt1', 'Matt in einem Zug', A.mattInEins],
  ['haengt', 'Was hängt bei dir?', z => A.haengtAufgabe(z, 'weiss')],
  ['umwandlung', 'Umwandeln und Matt setzen', A.umwandlungAufgabe],
  ['fesselung', 'Welche Figur ist gefesselt?', A.fesselungFinden],
  ['matt1', 'Matt in einem Zug', A.mattInEins],
  ['rochade', 'Darf Weiß rochieren?', A.rochadeFrage]
];

export const datumVon = d => d.toLocaleDateString('sv-SE'); // 2026-11-29
const tagNummer = datum => Math.floor(Date.parse(`${datum}T12:00:00Z`) / 86400000);

// Ein kleiner Zufallsgenerator mit Startwert (mulberry32): dasselbe Datum ergibt immer dasselbe Rätsel
function zufallAus(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function raetselFuer(datum) {
  const nr = tagNummer(datum);
  const [art, titel, erzeuge] = FOLGE[((nr % FOLGE.length) + FOLGE.length) % FOLGE.length];
  return { art, titel, aufgabe: erzeuge(zufallAus(nr * 7919 + 17)) };
}

export class TagesraetselService {
  #ergebnisse;
  #speicher;
  #fehlerAblage;
  #jetzt;

  /** speicher: { lesen() → { datum: { richtig } }, schreiben(stand) } */
  constructor({ ergebnisse, speicher, fehlerAblage = () => 0, jetzt = () => new Date() }) {
    this.#ergebnisse = ergebnisse;
    this.#speicher = speicher;
    this.#fehlerAblage = fehlerAblage;
    this.#jetzt = jetzt;
  }

  heute() {
    const datum = datumVon(this.#jetzt());
    const stand = this.#speicher.lesen();
    return { datum, ...raetselFuer(datum), versuch: stand[datum] ?? null, serie: this.#serie(stand, datum) };
  }

  /** Prüft die Antwort. Nur der erste Versuch des Tages wird gespeichert. */
  antworten(antwort) {
    const { datum, aufgabe, versuch } = this.heute();
    const ergebnis = bewerte(aufgabe, antwort);
    if (versuch) return { ...ergebnis, gezaehlt: false };
    const stand = this.#speicher.lesen();
    stand[datum] = { richtig: ergebnis.richtig };
    this.#speicher.schreiben(stand);
    this.#ergebnisse.speichern({
      spiel: SPIEL, stufe: 'tag', wert: ergebnis.richtig ? 1 : 0, kleinerIstBesser: false,
      bewertung: ergebnis.richtig ? 'klar' : 'dunst', zeitpunkt: Date.now()
    });
    const neueKarten = ergebnis.richtig ? 0 : this.#fehlerAblage([aufgabe]);
    return { ...ergebnis, gezaehlt: true, neueKarten };
  }

  // Tage in Folge mit einem Versuch, bis heute (oder bis gestern, solange heute noch offen ist)
  #serie(stand, datum) {
    let nr = tagNummer(datum);
    if (!stand[datum]) nr--;
    let serie = 0;
    while (stand[new Date(nr * 86400000).toISOString().slice(0, 10)]) { serie++; nr--; }
    return serie;
  }
}
