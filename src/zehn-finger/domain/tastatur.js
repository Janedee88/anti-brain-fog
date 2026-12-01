// Die deutsche Tastatur (QWERTZ, wie am Mac) und welcher Finger welche Taste anschlägt.
// Jede Taste: [ohne Umschalt, mit Umschalt, Finger]. Finger: lk lr lm lz (links klein, Ring, Mittel, Zeige), daumen, rz rm rr rk.
export const FINGER = {
  lk: 'linker kleiner Finger', lr: 'linker Ringfinger', lm: 'linker Mittelfinger', lz: 'linker Zeigefinger',
  daumen: 'Daumen',
  rz: 'rechter Zeigefinger', rm: 'rechter Mittelfinger', rr: 'rechter Ringfinger', rk: 'rechter kleiner Finger'
};

export const REIHEN = [
  [['^', '°', 'lk'], ['1', '!', 'lk'], ['2', '"', 'lr'], ['3', '§', 'lm'], ['4', '$', 'lz'], ['5', '%', 'lz'], ['6', '&', 'rz'], ['7', '/', 'rz'], ['8', '(', 'rm'], ['9', ')', 'rr'], ['0', '=', 'rk'], ['ß', '?', 'rk'], ['´', '`', 'rk']],
  [['q', 'Q', 'lk'], ['w', 'W', 'lr'], ['e', 'E', 'lm'], ['r', 'R', 'lz'], ['t', 'T', 'lz'], ['z', 'Z', 'rz'], ['u', 'U', 'rz'], ['i', 'I', 'rm'], ['o', 'O', 'rr'], ['p', 'P', 'rk'], ['ü', 'Ü', 'rk'], ['+', '*', 'rk']],
  [['a', 'A', 'lk'], ['s', 'S', 'lr'], ['d', 'D', 'lm'], ['f', 'F', 'lz'], ['g', 'G', 'lz'], ['h', 'H', 'rz'], ['j', 'J', 'rz'], ['k', 'K', 'rm'], ['l', 'L', 'rr'], ['ö', 'Ö', 'rk'], ['ä', 'Ä', 'rk'], ['#', "'", 'rk']],
  [['<', '>', 'lk'], ['y', 'Y', 'lk'], ['x', 'X', 'lr'], ['c', 'C', 'lm'], ['v', 'V', 'lz'], ['b', 'B', 'lz'], ['n', 'N', 'rz'], ['m', 'M', 'rz'], [',', ';', 'rm'], ['.', ':', 'rr'], ['-', '_', 'rk']]
];

const LINKS = new Set(['lk', 'lr', 'lm', 'lz']);
const ZEICHEN = new Map();
REIHEN.forEach((reihe, r) => reihe.forEach(([ohne, mit, finger]) => {
  ZEICHEN.set(ohne, { taste: ohne, umschalt: false, finger, reihe: r });
  ZEICHEN.set(mit, { taste: ohne, umschalt: true, finger, reihe: r });
}));
ZEICHEN.set(' ', { taste: ' ', umschalt: false, finger: 'daumen', reihe: 4 });

/**
 * Wie tippt man dieses Zeichen? { taste, umschalt, finger, umschaltSeite } — die Umschalttaste drückt die andere Hand
 * (Großbuchstaben der linken Hand: rechte Umschalttaste mit dem rechten kleinen Finger und umgekehrt).
 */
export function anschlag(zeichen) {
  const a = ZEICHEN.get(zeichen);
  if (!a) return null;
  return { ...a, umschaltSeite: a.umschalt ? (LINKS.has(a.finger) ? 'rechts' : 'links') : null };
}

/** Die Grundstellung: Auf diesen Tasten liegen die Finger in Ruhe. F und J haben fühlbare Erhebungen. */
export const GRUNDREIHE = ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ö'];
