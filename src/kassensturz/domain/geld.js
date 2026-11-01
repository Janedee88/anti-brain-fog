// Value Object Geld: Beträge werden immer in ganzen Cent gerechnet, damit keine Rundungsfehler entstehen.

/** 249 → „2,49 €“, 300 → „3 €“ (glatte Beträge ohne Nachkommastellen, so liest man sie an der Kasse). */
export function euro(cent) {
  const vorzeichen = cent < 0 ? '−' : '';
  const betrag = Math.abs(cent);
  const ganze = Math.floor(betrag / 100);
  const rest = betrag % 100;
  return `${vorzeichen}${ganze}${rest ? ',' + String(rest).padStart(2, '0') : ''} €`;
}

/** „12,2“ → 1220, „12“ → 1200, „0,05“ → 5. Mehr als zwei Nachkommastellen oder kein Betrag → null. */
export function alsCent(text) {
  const passt = /^(\d{1,4})(?:[,.](\d{0,2}))?$/.exec(String(text).trim());
  if (!passt) return null;
  return Number(passt[1]) * 100 + Number((passt[2] ?? '').padEnd(2, '0'));
}
