// Prüft die Schachregeln (regeln.js) und die Aufgaben-Erzeuger von Schach lernen. Läuft auf anti-brain-fog.html.
// Perft zählt alle Zugfolgen bis zu einer Tiefe. Die Sollwerte sind für diese Stellungen veröffentlicht
// (Chess Programming Wiki, „Perft Results“) und decken Schach, Fesselung, Rochade, en passant und Umwandlung ab.
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));

try {
  const R = await import('/src/schach-lernen/domain/regeln.js');
  const FAELLE = [
    ['Grundstellung', R.GRUNDSTELLUNG, [20, 400, 8902]],
    ['Kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', [48, 2039, 97862]],
    ['Stellung 3 (en passant, Fesselung)', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', [14, 191, 2812, 43238]],
    ['Stellung 4 (Umwandlung, Rochade)', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
    ['Stellung 5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]]
  ];
  for (const [name, fen, soll] of FAELLE) {
    const st = R.ausFen(fen);
    const ist = soll.map((_, i) => R.perft(st, i + 1));
    pruefe(`Perft ${name}`, ist.every((n, i) => n === soll[i]), `ist ${ist.join(', ')} · soll ${soll.join(', ')}`);
  }

  // FEN hin und zurück
  pruefe('FEN lesen und schreiben', R.alsFen(R.ausFen(FAELLE[1][1])) === FAELLE[1][1]);

  // Einzelne Regeln, damit ein Fehler gleich zeigt, wo er steckt
  const s = fen => R.ausFen(fen);
  pruefe('Matt erkannt (Grundreihe)', R.status(s('R5k1/5ppp/8/8/8/8/8/6K1 b - -')) === 'matt');
  pruefe('Patt erkannt', R.status(s('7k/5Q2/6K1/8/8/8/8/8 b - -')) === 'patt');
  pruefe('Schach erkannt', R.status(s('4k3/8/8/8/8/8/8/4R1K1 b - -')) === 'schach');
  pruefe('Gefesselter Springer', R.gefesselt(s('4r1k1/8/8/8/8/8/4N3/4K3 w - -').brett, 'weiss').join() === 'e2');
  pruefe('Hängende Figur', R.haengend(s('6k1/8/8/3n4/8/8/8/3R2K1 w - -').brett, 'schwarz').join() === 'd5');
  pruefe('Gedeckte Figur hängt nicht', R.haengend(s('6k1/8/4p3/3n4/8/8/8/3R2K1 w - -').brett, 'schwarz').length === 0);
  const rochadeDurchSchach = R.legaleZuege(s('4k3/8/8/8/8/8/8/4K2R w K -'), 'e1').some(z => z.rochade);
  const rochadeVerboten = R.legaleZuege(s('4k3/8/8/8/8/8/5r2/4K2R w K -'), 'e1').some(z => z.rochade);
  pruefe('Rochade erlaubt / über angegriffenes Feld verboten', rochadeDurchSchach && !rochadeVerboten);
  pruefe('En passant', R.legaleZuege(s('4k3/8/8/3pP3/8/8/8/4K3 w - d6'), 'e5').some(z => z.enPassant && z.nach === 'd6'));

  // Aufgaben-Erzeuger: je 25 Aufgaben. Jede muss eine Lösung haben, die die Regeln bestätigen,
  // fast nie auf die feste Ersatz-Stellung ausweichen und schnell genug für das Handy sein.
  const A = await import('/src/schach-lernen/domain/aufgaben.js');
  let saat = 7;
  const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
  const ERZEUGER = {
    bewegen: z => A.bewegen('dame', 2, z), schachgeber: A.schachgeberFinden, flucht: A.koenigsflucht, retten: A.koenigRetten,
    fesselung: A.fesselungFinden, rochade: A.rochadeFrage, enpassant: A.enPassantAufgabe, umwandlung: A.umwandlungAufgabe,
    status: A.stellungsStatus, matt1: A.mattInEins, haengt: z => A.haengtAufgabe(z, 'weiss'), gratis: z => A.haengtAufgabe(z, 'schwarz')
  };
  for (const [name, erzeuge] of Object.entries(ERZEUGER)) {
    const start = performance.now();
    const liste = Array.from({ length: 25 }, () => erzeuge(zufall));
    const ms = (performance.now() - start) / liste.length;
    const ersatz = liste.filter(a => a.ersatz).length;
    const fehler = liste.filter(a => {
      const st = R.ausFen(a.fen);
      if (a.eingabe === 'zug') {
        const legal = R.legaleZuege(st).map(A.zugSchluessel);
        if (!a.loesung.length || !a.loesung.every(z => legal.includes(z))) return true;
        if (a.typ === 'matt1' || a.typ === 'umwandlung') return !a.loesung.every(k => R.status(R.ziehe(st, R.legaleZuege(st).find(z => A.zugSchluessel(z) === k))) === 'matt');
        return false;
      }
      if (a.typ === 'status') return R.status(st) !== a.loesung;
      if (a.typ === 'schachgeber') return R.schachgeber(st.brett, 'weiss').join() !== a.loesung.join();
      return !(Array.isArray(a.loesung) ? a.loesung.length : a.loesung);
    }).length;
    const verteilung = a => (typeof a.loesung === 'string' ? a.loesung : '');
    const arten = [...new Set(liste.map(verteilung))].filter(Boolean).join('/');
    pruefe(`Aufgaben ${name}: ${Math.round(ms)} ms je Aufgabe, ${ersatz}× Ersatz${arten ? ', Antworten ' + arten : ''}`, fehler === 0 && ersatz <= 2 && ms < 250, `${fehler} falsch, ${ersatz}× Ersatz, ${Math.round(ms)} ms`);
  }

  // Rätsel des Tages: dasselbe Datum ergibt dasselbe Rätsel, 60 Tage hintereinander ohne Ersatz-Stellung
  const T = await import('/src/schach-lernen/application/tagesraetsel-service.js');
  pruefe('Tagesrätsel: gleiches Datum, gleiches Rätsel', T.raetselFuer('2026-11-29').aufgabe.fen === T.raetselFuer('2026-11-29').aufgabe.fen);
  const tage = Array.from({ length: 60 }, (_, i) => T.raetselFuer(new Date(Date.UTC(2026, 10, 1) + i * 86400000).toISOString().slice(0, 10)));
  pruefe('Tagesrätsel: 60 Tage, alle verschieden, keine Ersatz-Stellung', new Set(tage.map(t => t.aufgabe.fen)).size === 60 && !tage.some(t => t.aufgabe.ersatz), tage.filter(t => t.aufgabe.ersatz).length);
} catch (e) {
  bericht.push('ABBRUCH ' + e.message + '\n' + e.stack);
}
return bericht.join('\n');
