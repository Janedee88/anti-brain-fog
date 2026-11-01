// Domain Service: wie klar ist die Sicht heute? Der Nebel lichtet sich mit jeder gespielten Runde des Tages,
// und gute Bewertungen („Klare Sicht“) helfen zusätzlich. Morgen beginnt es wieder mit Nebel.
// Ergebnis: eine Zahl von 0 (dichter Nebel) bis 1 (klare Sicht).
const tagVon = zeitpunkt => new Date(zeitpunkt).toLocaleDateString('sv-SE');

export const START = 0.12;
export const PRO_RUNDE = 0.12;   // bis zu sechs Runden zählen
export const PRO_KLAR = 0.06;    // bis zu drei klare Runden zählen zusätzlich

export function berechneKlarheit(ergebnisse, jetzt = Date.now()) {
  const heute = ergebnisse.filter(e => tagVon(e.zeitpunkt) === tagVon(jetzt));
  const klare = heute.filter(e => e.bewertung === 'klar').length;
  const wert = START + Math.min(heute.length, 6) * PRO_RUNDE + Math.min(klare, 3) * PRO_KLAR;
  return Math.round(Math.min(1, wert) * 100) / 100;
}
