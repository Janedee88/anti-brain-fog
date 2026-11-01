// Die Bewertung heißt für alle Spiele gleich: „klar“, „dunst“ oder „nebel“.
// grenzen = [Grenze für „klar“, Grenze für „dunst“].

/** Für Werte, bei denen weniger besser ist (Zeit). */
export const nachKleinerWert = (wert, grenzen) => (wert <= grenzen[0] ? 'klar' : wert <= grenzen[1] ? 'dunst' : 'nebel');

/** Für Werte, bei denen mehr besser ist (Länge, Punkte). */
export const nachGroesseremWert = (wert, grenzen) => (wert >= grenzen[0] ? 'klar' : wert >= grenzen[1] ? 'dunst' : 'nebel');
