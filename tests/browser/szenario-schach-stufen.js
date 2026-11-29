// Spielt die Stufen 2 bis 4 von Schach lernen über die Oberfläche durch (anti-brain-fog.html):
// Einführung mit Lektionen, jede Aufgabenart richtig beantwortet, eine bewusst falsch, Wiederholung, Ergebnis und Karteikarte.
// Die richtige Antwort rechnet der Test mit den Schachregeln aus der Stellung am Brett (data-fen) aus.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const bericht = [];
const pruefe = (name, bedingung, info) => bericht.push((bedingung ? 'OK      ' : 'FEHLER  ') + name + (bedingung ? '' : '  →  ' + (info ?? '')));
const klick = ziel => { const el = typeof ziel === 'string' ? $(ziel) : ziel; if (!el) throw new Error('nicht gefunden: ' + ziel); el.click(); };
const bis = async (bedingung, name, maxMs = 8000) => { const start = Date.now(); while (!bedingung()) { if (Date.now() - start > maxMs) throw new Error('Zeit abgelaufen: ' + name); await warte(30); } };
const bild = name => webkit.messageHandlers.bild.postMessage(name);
const prefix = innerWidth < 600 ? 'm' : 'd';

try {
  localStorage.clear();
  location.hash = '';
  await warte(800);
  const R = await import('/src/schach-lernen/domain/regeln.js');
  const { zuege } = await import('/src/schach-lernen/domain/zuege.js');
  const { zugSchluessel } = await import('/src/schach-lernen/domain/aufgaben.js');

  // Die richtige Antwort für die Aufgabe am Brett
  function loesung() {
    const { fen, typ } = $('#brett').dataset;
    const st = R.ausFen(fen);
    const kw = R.koenigsfeld(st.brett, 'weiss');
    switch (typ) {
      case 'bewegen': { const von = $('.feld.start').dataset.feld; const b = new Map(st.brett); const f = b.get(von).figur; b.delete(von); return { felder: zuege(f, von, b) }; }
      case 'schachgeber': return { felder: R.schachgeber(st.brett, 'weiss') };
      case 'flucht': return { felder: R.legaleZuege(st, kw).map(z => z.nach) };
      case 'fesselung': return { felder: R.gefesselt(st.brett, 'weiss') };
      case 'haengt': return { felder: R.haengend(st.brett, 'weiss') };
      case 'gratis': return { felder: R.haengend(st.brett, 'schwarz') };
      case 'status': return { wahl: R.status(st) };
      case 'rochade': {
        const seite = $('#frage').textContent.includes('kurz') ? 'kurz' : 'lang';
        if (R.legaleZuege(st, 'e1').some(z => z.rochade === seite)) return { wahl: 'erlaubt' };
        const zwischen = seite === 'kurz' ? ['f1', 'g1'] : ['b1', 'c1', 'd1'];
        if (zwischen.some(f => st.brett.has(f))) return { wahl: 'weg' };
        if (R.imSchach(st.brett, 'weiss')) return { wahl: 'schach' };
        return { wahl: 'feld' };
      }
      case 'retten': return { zug: R.legaleZuege(st)[0] };
      case 'enpassant': return { zug: R.legaleZuege(st).find(z => z.enPassant) };
      case 'umwandlung':
      case 'matt1': return { zug: R.legaleZuege(st).find(z => R.status(R.ziehe(st, z)) === 'matt') };
      default: throw new Error('Unbekannte Aufgabe ' + typ);
    }
  }

  async function beantworte(richtig) {
    const l = loesung();
    const typ = $('#brett').dataset.typ;
    if (l.felder) {
      const felder = richtig ? l.felder : l.felder.slice(1);
      felder.forEach(f => klick(`[data-feld=${f}]`));
      if (!richtig && !l.felder.slice(1).length) klick($$('.feld').find(f => !l.felder.includes(f.dataset.feld)));
      klick('#weiter');
    } else if (l.wahl) {
      const wert = richtig ? l.wahl : ['matt', 'patt', 'schach', 'normal', 'erlaubt', 'weg', 'feld'].find(w => w !== l.wahl && $(`[data-aktion=wahl][data-wert=${w}]`));
      klick(`[data-aktion=wahl][data-wert=${wert}]`);
    } else {
      let z = l.zug;
      if (!richtig) {
        // Ein Zug, den die Figur machen kann, der die Aufgabe aber nicht löst (bei „retten“: einer, der den König im Schach lässt)
        const st = R.ausFen($('#brett').dataset.fen);
        const gut = typ === 'retten' ? R.legaleZuege(st) : [l.zug];
        const pseudo = [...st.brett].filter(([, s]) => s.farbe === 'weiss').flatMap(([f]) => R.pseudoZuege(st, f));
        z = pseudo.find(p => !gut.some(g => zugSchluessel(g) === zugSchluessel(p)) && (typ !== 'matt1' || R.status(R.ziehe(st, p)) !== 'matt') && (typ !== 'umwandlung' || R.status(R.ziehe(st, p)) !== 'matt'));
      }
      klick(`[data-feld=${z.von}]`); await warte(50);
      klick(`[data-feld=${z.nach}]`); await warte(50);
      if (z.umwandlung) { pruefe(`Umwandlung: Figurenwahl erscheint`, $$('[data-aktion=umwandlung]').length === 4); klick(`[data-aktion=umwandlung][data-figur=${z.umwandlung}]`); }
    }
    await warte(150);
    return typ;
  }

  klick('[data-spiel=schach-lernen]'); await warte(300);
  pruefe('Menü: Stufen heißen nach ihrem Thema', $('[data-stufe=mittel]').textContent.includes('Schach!'));
  pruefe('Menü: Regeln zum Nachschlagen', $$('.regel-knopf').length === 9);
  klick('[data-lektion=rochade]'); await warte(1700);
  pruefe('Lektion Rochade öffnet sich', !!$('dialog.figur-beispiel[open]'));
  await bild(prefix + 'S1-lektion-rochade');
  $('dialog').close(); await warte(100);

  const gesehenTypen = new Set();
  for (const stufe of ['mittel', 'schwer', 'profi']) {
    klick(`[data-stufe=${stufe}]`); await warte(300);
    pruefe(`${stufe}: Einführung mit Lektionen`, !!$('[data-aktion=schach-start]') && $$('.regel-knopf').length >= 2);
    if (stufe === 'mittel') await bild(prefix + 'S2-einfuehrung');
    klick('[data-aktion=schach-start]'); await warte(300);
    for (let i = 1; i <= 8; i++) {
      await bis(() => $('#nummer')?.textContent.includes(`Aufgabe ${i} von`), `${stufe} Aufgabe ${i}`);
      const typ = $('#brett').dataset.typ;
      if (!gesehenTypen.has(typ)) { gesehenTypen.add(typ); await bild(`${prefix}S3-${typ}`); }
      const falsch = i === 3;
      await beantworte(!falsch);
      const ok = $('#tipp').classList.contains(falsch ? 'falsch' : 'gut');
      pruefe(`${stufe} ${i} (${typ}): ${falsch ? 'Fehler erkannt' : 'richtig erkannt'}`, ok, $('#tipp').textContent);
      if (falsch && !gesehenTypen.has(typ + '-falsch')) { gesehenTypen.add(typ + '-falsch'); await bild(`${prefix}S4-${typ}-falsch`); }
      klick('#weiter'); await warte(150);
    }
    await bis(() => $('#nummer')?.textContent.includes('Nochmal'), `${stufe} Wiederholung`);
    await beantworte(true);
    klick('#weiter');
    await bis(() => $('.ergebnis'), `${stufe} Ergebnis`);
    const e = JSON.parse(localStorage.getItem('anti-brain-fog.ergebnisse.v1')).at(-1);
    pruefe(`${stufe}: Ergebnis 7 von 8 gespeichert`, e.stufe === stufe && e.wert === 7 && e.regelwerk === 2, JSON.stringify(e));
    klick('[data-aktion=stufen]'); await warte(300);
  }
  // --- Rätsel des Tages auf der Startseite
  klick('[data-aktion=front]'); await warte(300);
  const sichtVorher = $('.sicht').textContent;
  pruefe('Tagesrätsel: Kachel ganz oben, noch offen', !!$('.grad.tagesraetsel.offen'));
  await bild(prefix + 'S5-start-mit-raetsel');
  klick('[data-aktion=tagesraetsel]'); await warte(300);
  await bild(prefix + 'S6-tagesraetsel');
  await beantworte(true);
  pruefe('Tagesrätsel: richtig gelöst, Serie 1 Tag', $('#tipp').classList.contains('gut') && $('#tipp').textContent.includes('1 Tag in Folge'), $('#tipp').textContent);
  const letztes = JSON.parse(localStorage.getItem('anti-brain-fog.ergebnisse.v1')).at(-1);
  pruefe('Tagesrätsel: zählt als Runde des Tages', letztes.spiel === 'tagesraetsel' && letztes.wert === 1);
  klick('#weiter'); await warte(300);
  pruefe('Tagesrätsel: Kachel zeigt „Gelöst“ und die Serie', $('.grad.tagesraetsel').textContent.includes('Gelöst') && $('.grad.tagesraetsel').textContent.includes('1 Tag'), $('.grad.tagesraetsel').textContent);
  pruefe('Tagesrätsel: der Nebel lichtet sich', $('.sicht').textContent !== sichtVorher, $('.sicht').textContent);
  klick('[data-aktion=tagesraetsel]'); await warte(300);
  pruefe('Tagesrätsel: zweiter Versuch zählt nicht', $('.aufgabe-nr').textContent.includes('zählt nicht'));
  klick('[data-aktion=front]'); await warte(200);

  pruefe('Alle Aufgabenarten kamen vor', ['schachgeber', 'flucht', 'retten', 'fesselung', 'rochade', 'status', 'enpassant', 'umwandlung', 'matt1', 'haengt', 'gratis'].every(t => gesehenTypen.has(t)), [...gesehenTypen].join(','));
  const karten = JSON.parse(localStorage.getItem('karteikarten.entwurf')).karten;
  pruefe('Drei Fehler wurden Karteikarten', karten.filter(k => k.schach).length === 3, karten.length);
  pruefe('Keine Fehler in der Konsole', window.__fehler.length === 0, window.__fehler.join('; '));
} catch (e) {
  bericht.push('ABBRUCH ' + e.message + '\n' + e.stack);
}
return bericht.join('\n');
