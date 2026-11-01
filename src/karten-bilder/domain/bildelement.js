// Ein Bild oder Sticker auf der unteren Kartenhälfte. Alle Maße sind Bruchteile der Breite dieser Fläche,
// deshalb sieht es auf jedem Bildschirm gleich aus. Das Element ist ein einfaches Datenobjekt, alle Änderungen liefern ein neues.
//   x, y        Mitte des Bildes, als Bruchteil der Breite (y wird von oben gemessen)
//   b           Breite des Bildes
//   verhaeltnis Höhe geteilt durch Breite
//   drehung     Grad, im Uhrzeigersinn
//   modus       'ueber' = liegt frei über dem Text, 'umfluss' = der Text fließt um das Bild herum

export const MODI = Object.freeze({ UEBER: 'ueber', UMFLUSS: 'umfluss' });
export const GROESSE = Object.freeze({ MIN: 0.1, MAX: 0.95 });
export const MAX_BILDER = 6;

const grenze = (wert, min, max) => Math.min(max, Math.max(min, wert));

export function begrenze(bild) {
  const drehung = ((((bild.drehung + 180) % 360) + 360) % 360) - 180; // immer zwischen −180° und 180°
  return {
    ...bild,
    b: grenze(bild.b, GROESSE.MIN, GROESSE.MAX),
    x: grenze(bild.x, 0, 1),
    y: grenze(bild.y, 0, 1.6),
    drehung: Math.round(drehung * 10) / 10
  };
}

export function neuesBild({ art, quelle, verhaeltnis = 1, breite = 0.4 }) {
  return begrenze({
    id: `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    art, quelle, verhaeltnis, x: 0.5, y: 0.3, b: breite, drehung: 0, modus: MODI.UEBER
  });
}

export const verschiebe = (bild, dx, dy) => begrenze({ ...bild, x: bild.x + dx, y: bild.y + dy });
export const skaliere = (bild, faktor) => begrenze({ ...bild, b: bild.b * faktor });
export const drehe = (bild, grad) => begrenze({ ...bild, drehung: grad });
export const mitModus = (bild, modus) => ({ ...bild, modus });

/** Höhe als Bruchteil der Breite der Fläche. */
export const hoehe = bild => bild.b * bild.verhaeltnis;

/** Auf welcher Seite ein umflossenes Bild steht: links von der Mitte links, sonst rechts. */
export const seite = bild => (bild.x < 0.5 ? 'links' : 'rechts');

/** Rastet nahe an volle 15°-Schritte ein, damit sich ein Bild leicht gerade stellen lässt. */
export function rasteEin(grad, toleranz = 4) {
  const naechster = Math.round(grad / 15) * 15;
  return Math.abs(grad - naechster) < toleranz ? naechster : grad;
}
