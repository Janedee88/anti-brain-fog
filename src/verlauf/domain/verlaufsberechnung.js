// Domain Service: rechnet aus den gespeicherten Runden den Verlauf aus.

/** Ältere Ergebnisse haben keine Kennung, sie ergibt sich dann aus Spiel, Stufe und Zeitpunkt. */
export const idVon = e => e.id ?? `${e.spiel}|${e.stufe}|${e.zeitpunkt}`;

/**
 * Ergebnisse EINES Spiels auf EINER Stufe, älteste zuerst. Jede Runde kennt ihre Veränderung zur vorherigen:
 * delta = neuer Wert minus alter Wert, besser = true/false (oder null bei der ersten Runde und bei gleichem Wert).
 */
export function mitVeraenderung(ergebnisse) {
  const sortiert = [...ergebnisse].sort((a, b) => a.zeitpunkt - b.zeitpunkt);
  return sortiert.map((e, i) => {
    const delta = i === 0 ? null : e.wert - sortiert[i - 1].wert;
    const besser = delta === null || delta === 0 ? null : (e.kleinerIstBesser ? delta < 0 : delta > 0);
    return { ...e, id: idVon(e), delta, besser };
  });
}

/** Ausgleichsgerade durch die Werte (x = laufende Nummer). Liefert null bei weniger als zwei Werten. */
export function trendlinie(werte) {
  const n = werte.length;
  if (n < 2) return null;
  const mx = (n - 1) / 2;
  const my = werte.reduce((summe, w) => summe + w, 0) / n;
  let zaehler = 0;
  let nenner = 0;
  werte.forEach((w, x) => { zaehler += (x - mx) * (w - my); nenner += (x - mx) ** 2; });
  const steigung = zaehler / nenner;
  return { steigung, start: my - steigung * mx };
}

/** Kennzahlen für die Kopfzeile: Anzahl, Bestwert, letzter Wert und die Veränderung seit der ersten Runde. */
export function zusammenfassung(eintraege) {
  if (!eintraege.length) return null;
  const werte = eintraege.map(e => e.wert);
  const kleiner = eintraege[0].kleinerIstBesser;
  const letzter = werte.at(-1);
  const seitErster = letzter - werte[0];
  return {
    anzahl: eintraege.length,
    bester: kleiner ? Math.min(...werte) : Math.max(...werte),
    letzter,
    seitErster,
    besser: seitErster === 0 ? null : (kleiner ? seitErster < 0 : seitErster > 0)
  };
}
