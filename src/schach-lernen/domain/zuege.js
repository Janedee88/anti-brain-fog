// Domain Service: wohin darf eine Figur ziehen? Reine Zugregeln einer einzelnen Figur, ohne Schach-Prüfung.
// Die ziehende Figur ist immer weiß und zieht nach oben (Reihe 1 → 8). Ein `brett` ist eine Map Feldname → { figur, farbe }.

export const feldName = (spalte, reihe) => 'abcdefgh'[spalte] + (reihe + 1);
export const feldVon = name => ({ spalte: 'abcdefgh'.indexOf(name[0]), reihe: Number(name[1]) - 1 });

const innen = (s, r) => s >= 0 && s < 8 && r >= 0 && r < 8;
const GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const SPRUENGE = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];

// Turm, Läufer, Dame: so weit, bis eine Figur im Weg steht. Eine gegnerische darf geschlagen werden.
function gleiter(richtungen, von, brett) {
  const ziele = [];
  for (const [ds, dr] of richtungen) {
    let s = von.spalte + ds;
    let r = von.reihe + dr;
    while (innen(s, r)) {
      const belegt = brett.get(feldName(s, r));
      if (belegt) {
        if (belegt.farbe === 'schwarz') ziele.push(feldName(s, r));
        break;
      }
      ziele.push(feldName(s, r));
      s += ds;
      r += dr;
    }
  }
  return ziele;
}

// König und Springer: genau ein Schritt je Richtung, nicht auf eine eigene Figur
function schritte(richtungen, von, brett) {
  return richtungen
    .map(([ds, dr]) => [von.spalte + ds, von.reihe + dr])
    .filter(([s, r]) => innen(s, r) && brett.get(feldName(s, r))?.farbe !== 'weiss')
    .map(([s, r]) => feldName(s, r));
}

function bauer(von, brett) {
  const ziele = [];
  const vor = feldName(von.spalte, von.reihe + 1);
  if (von.reihe < 7 && !brett.get(vor)) {
    ziele.push(vor);
    const doppelt = feldName(von.spalte, von.reihe + 2);
    if (von.reihe === 1 && !brett.get(doppelt)) ziele.push(doppelt);
  }
  for (const ds of [-1, 1]) {
    const s = von.spalte + ds;
    const r = von.reihe + 1;
    if (innen(s, r) && brett.get(feldName(s, r))?.farbe === 'schwarz') ziele.push(feldName(s, r));
  }
  return ziele;
}

export function zuege(figur, vonName, brett) {
  const von = feldVon(vonName);
  switch (figur) {
    case 'turm': return gleiter(GERADE, von, brett);
    case 'laeufer': return gleiter(SCHRAEG, von, brett);
    case 'dame': return gleiter([...GERADE, ...SCHRAEG], von, brett);
    case 'koenig': return schritte([...GERADE, ...SCHRAEG], von, brett);
    case 'springer': return schritte(SPRUENGE, von, brett);
    case 'bauer': return bauer(von, brett);
    default: throw new Error(`Unbekannte Figur: ${figur}`);
  }
}
