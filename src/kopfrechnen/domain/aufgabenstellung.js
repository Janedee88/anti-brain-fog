// Domain Service: denkt sich gemischte Rechenaufgaben aus (Plus, Minus, Mal, Geteilt).
// Der Zufall kommt von außen, damit man ihn testen kann.
const zahl = (von, bis, zufall) => von + Math.floor(zufall() * (bis - von + 1));
const aufgabe = (text, ergebnis) => ({ text, ergebnis });

const plus = (max, z) => { const a = zahl(1, max - 1, z), b = zahl(1, max - a, z); return aufgabe(`${a} + ${b}`, a + b); };
const minus = (max, z) => { const a = zahl(2, max, z), b = zahl(1, a - 1, z); return aufgabe(`${a} − ${b}`, a - b); };
const mal = (faktorA, faktorB, z) => { const a = zahl(...faktorA, z), b = zahl(...faktorB, z); return aufgabe(`${a} × ${b}`, a * b); };
const geteilt = (teiler, quotient, z) => { const b = zahl(...teiler, z), q = zahl(...quotient, z); return aufgabe(`${b * q} ÷ ${b}`, q); };

// Mehrere Rechenschritte, Punkt vor Strich (nur in der Profi-Stufe)
const mehrschritt = [
  z => { const a = zahl(2, 30, z), b = zahl(2, 9, z), c = zahl(2, 9, z); return aufgabe(`${a} + ${b} × ${c}`, a + b * c); },
  z => { const b = zahl(2, 9, z), c = zahl(2, 9, z), a = zahl(1, b * c - 1, z); return aufgabe(`${b} × ${c} − ${a}`, b * c - a); },
  z => { const a = zahl(2, 9, z), b = zahl(2, 9, z), c = zahl(2, 9, z); return aufgabe(`(${a} + ${b}) × ${c}`, (a + b) * c); }
];

// Pro Stufe: [Beschreibung, Aufgabenarten]. Alle vier Rechenarten kommen in jeder Stufe vor.
const KONFIG = {
  leicht: ['Plus und Minus bis 20, Mal und Geteilt mit 2 bis 5',
    [z => plus(20, z), z => minus(20, z), z => mal([2, 5], [2, 5], z), z => geteilt([2, 5], [2, 5], z)]],
  mittel: ['Zahlen bis 100, Einmaleins bis 9 × 9',
    [z => plus(100, z), z => minus(100, z), z => mal([2, 9], [2, 9], z), z => geteilt([2, 9], [2, 9], z)]],
  schwer: ['Zahlen bis 200, Einmaleins bis 12 × 12',
    [z => plus(200, z), z => minus(200, z), z => mal([2, 12], [2, 12], z), z => geteilt([2, 12], [2, 12], z)]],
  profi: ['Zahlen bis 500, größere Faktoren, mehrere Schritte',
    [z => plus(500, z), z => minus(500, z), z => mal([12, 29], [3, 9], z), z => geteilt([3, 9], [12, 40], z), ...mehrschritt]]
};

export const beschreibung = stufe => KONFIG[stufe][0];

/** Liefert `anzahl` Aufgaben, ohne zwei gleiche direkt hintereinander. */
export function erzeugeAufgaben(stufe, anzahl, zufall = Math.random) {
  const eintrag = KONFIG[stufe];
  if (!eintrag) throw new Error(`Keine Aufgaben für ${stufe}`);
  const liste = [];
  while (liste.length < anzahl) {
    const neu = eintrag[1][Math.floor(zufall() * eintrag[1].length)](zufall);
    if (neu.text !== liste.at(-1)?.text) liste.push(neu);
  }
  return liste;
}
