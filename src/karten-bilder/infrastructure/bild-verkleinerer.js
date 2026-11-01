// Verkleinert ein gewähltes Foto, bevor es auf der Karte gespeichert wird. Der Browser-Speicher ist klein (rund 5 MB),
// ein Handyfoto würde ihn sofort füllen. Gespeichert wird ein Bild von höchstens ~720 Pixeln Kantenlänge als Textadresse (data-URL).

const MAX_ZEICHEN = 420000; // etwa 300 KB pro Bild

async function lade(datei) {
  if (window.createImageBitmap) {
    try { return await createImageBitmap(datei); } catch (e) { /* weiter mit dem Bildelement */ }
  }
  const adresse = URL.createObjectURL(datei);
  try {
    const bild = new Image();
    bild.src = adresse;
    await bild.decode();
    return bild;
  } finally { URL.revokeObjectURL(adresse); }
}

function zeichne(bild, kante, art) {
  const faktor = Math.min(1, kante / Math.max(bild.width, bild.height));
  const breite = Math.max(1, Math.round(bild.width * faktor));
  const hoehe = Math.max(1, Math.round(bild.height * faktor));
  const leinwand = document.createElement('canvas');
  leinwand.width = breite;
  leinwand.height = hoehe;
  leinwand.getContext('2d').drawImage(bild, 0, 0, breite, hoehe);
  const quelle = art === 'png' ? leinwand.toDataURL('image/png') : leinwand.toDataURL('image/jpeg', 0.78);
  return { quelle, verhaeltnis: hoehe / breite };
}

/** Liefert { quelle, verhaeltnis } oder wirft einen Fehler mit einer lesbaren Meldung. */
export async function verkleinere(datei) {
  if (!datei?.type?.startsWith('image/')) throw new Error('Das ist kein Bild.');
  const bild = await lade(datei);
  // PNG, GIF, WebP und SVG können durchsichtig sein, deshalb bleiben sie PNG. Fotos werden JPEG.
  const art = /png|gif|webp|svg/.test(datei.type) ? 'png' : 'jpeg';
  for (const kante of art === 'png' ? [520, 360] : [720, 520, 360]) {
    const ergebnis = zeichne(bild, kante, art);
    if (ergebnis.quelle.length <= MAX_ZEICHEN) return ergebnis;
  }
  throw new Error('Das Bild ist zu groß für den Speicher. Nimm ein kleineres.');
}
