import { esc } from '../../shared/training/ansichten.js';
import { Figur } from '../domain/figur.js';
import { LEKTION_FUER, TIPPS } from '../domain/lektionen.js';
import { ausFen, ziehe } from '../domain/regeln.js';
import { moeglicheZiele, pseudoZug } from '../domain/erklaerung.js';
import { feldName, feldVon } from '../domain/zuege.js';
import { pfeileSvg } from './brett-bild.js';
import { oeffneBeispiel, oeffneLektion } from './figur-beispiel.js';

// Eine Schach-Aufgabe auf dem Bildschirm: Frage, Brett, Eingabe und die Rückmeldung danach.
// Drei Arten der Eingabe: Felder antippen und prüfen, einen Zug machen (Figur, dann Ziel) oder eine Antwort wählen.
// Wird von der Übungsrunde und vom Rätsel des Tages benutzt.
const TIPP_LAMPE_NACH_MS = 15000;
const UMWANDLUNG = ['dame', 'turm', 'laeufer', 'springer'];

export const aufgabeHtml = () => `
  <p class="schach-frage" id="frage"></p>
  <div class="brett-rahmen"><div class="brett" id="brett" role="group" aria-label="Schachbrett"></div></div>
  <div class="schach-wahl" id="wahl"></div>
  <p class="tipp-text" id="tipp" aria-live="polite"></p>
  <div class="schach-leiste">
    <button class="tipp-lampe" id="lampe" data-aktion="tipp" aria-label="Tipp anzeigen">💡 Tipp</button>
    <button class="beispiel-knopf" id="regel" data-aktion="regel">▶ Beispiel</button>
    <button class="btn gross" id="weiter" data-aktion="pruefen">Prüfen</button>
  </div>`;

/**
 * ansicht: Element, das aufgabeHtml() enthält. beiAntwort(antwort) prüft und liefert die Rückmeldung (domain/erklaerung.js).
 * beiWeiter(): nach der Rückmeldung. Liefert { zeige, klick, taste, stoppe, weiterText }.
 */
export function aufgabeAnsicht(ansicht, { beiAntwort, beiWeiter }) {
  const $ = s => ansicht.querySelector(s);
  let aufgabe = null;
  let st = null;
  let gewaehlt = new Set();   // Felder (bei 'felder')
  let figurFeld = null;       // gewählte eigene Figur (bei 'zug')
  let umwandlungZug = null;   // wartet auf die Wahl der neuen Figur
  let ergebnis = null;        // Rückmeldung, sobald geantwortet
  let antwortZug = null;
  let gewaehlteWahl = null;
  let cursor = null;
  let tippNummer = 0;
  let lampenTimer = null;
  let weiterText = 'Weiter';

  const geprueft = () => ergebnis !== null;
  const lampeWecken = () => {
    $('#lampe').classList.remove('puls');
    clearTimeout(lampenTimer);
    lampenTimer = setTimeout(() => $('#lampe')?.classList.add('puls'), TIPP_LAMPE_NACH_MS);
  };

  // Nach einem Zug zeigt das Brett die Stellung danach
  const angezeigteStellung = () => {
    if (!antwortZug) return st;
    const zug = pseudoZug(st, antwortZug);
    return zug ? ziehe(st, zug) : st;
  };

  const zeichneBrett = () => {
    const { brett } = angezeigteStellung();
    const pfeile = [...(ergebnis?.pfeile ?? [])];
    if (aufgabe.letzterZug && !ergebnis) pfeile.push([...aufgabe.letzterZug, 'blau']);
    const [zugVon, zugNach] = ergebnis?.zug ?? [];
    let html = '';
    for (let r = 7; r >= 0; r--) {
      for (let s = 0; s < 8; s++) {
        const name = feldName(s, r);
        const stein = brett.get(name);
        const klassen = ['feld', (s + r) % 2 === 0 ? 'dunkel' : 'hell'];
        if (name === aufgabe.start && !antwortZug) klassen.push('start');
        if (name === aufgabe.schach && !antwortZug) klassen.push('schach');
        if (cursor && cursor.spalte === s && cursor.reihe === r) klassen.push('cursor');
        if (name === figurFeld) klassen.push('figur-gewaehlt');
        if (name === zugVon || name === zugNach) klassen.push('zug-feld');
        if (ergebnis && aufgabe.eingabe === 'felder') {
          if (gewaehlt.has(name) && !ergebnis.falsche.includes(name)) klassen.push('richtig');
          else if (gewaehlt.has(name)) klassen.push('falsch');
          else if (ergebnis.fehlende.includes(name)) klassen.push('fehlt');
        } else if (gewaehlt.has(name)) klassen.push('gewaehlt');
        const figurName = stein ? ` ${stein.farbe === 'weiss' ? 'weiß' : 'schwarz'} ${Figur.von(stein.figur).name}` : '';
        html += `<button class="${klassen.join(' ')}" data-aktion="feld" data-feld="${name}" aria-label="${name}${figurName}">
          ${stein ? `<span class="figur ${stein.farbe}">${Figur.von(stein.figur).zeichen}</span>` : ''}
          ${r === 0 ? `<i class="koord spalte">${'abcdefgh'[s]}</i>` : ''}${s === 0 ? `<i class="koord reihe">${r + 1}</i>` : ''}</button>`;
      }
    }
    $('#brett').innerHTML = html + pfeileSvg(pfeile);
  };

  const zeichneWahl = () => {
    const wahl = $('#wahl');
    if (umwandlungZug) {
      wahl.innerHTML = `<p class="wahl-titel">Wähle die neue Figur:</p><div class="wahl-knoepfe umwandlung">${UMWANDLUNG.map(f => `
        <button class="wahl-knopf" data-aktion="umwandlung" data-figur="${f}"><span class="wahl-zeichen" aria-hidden="true">${Figur.von(f).zeichen}</span>${esc(Figur.von(f).name)}</button>`).join('')}</div>`;
      return;
    }
    if (aufgabe.eingabe !== 'wahl') { wahl.innerHTML = ''; return; }
    wahl.innerHTML = `<div class="wahl-knoepfe">${aufgabe.optionen.map((o, i) => {
      const k = ['wahl-knopf'];
      if (ergebnis && o.wert === aufgabe.loesung) k.push('richtig');
      else if (ergebnis && o.wert === gewaehlteWahl) k.push('falsch');
      return `<button class="${k.join(' ')}" data-aktion="wahl" data-wert="${o.wert}" ${ergebnis ? 'disabled' : ''}><span class="wahl-nr">${i + 1}</span>${esc(o.text)}</button>`;
    }).join('')}</div>`;
  };

  const zeigeLeiste = () => {
    const knopf = $('#weiter');
    if (ergebnis) { knopf.hidden = false; knopf.textContent = weiterText; knopf.dataset.aktion = 'weiter'; return; }
    knopf.textContent = 'Prüfen';
    knopf.dataset.aktion = 'pruefen';
    knopf.hidden = aufgabe.eingabe !== 'felder'; // Züge und Antworten werden sofort geprüft
  };

  const antworte = antwort => {
    if (geprueft()) return;
    ergebnis = beiAntwort(antwort);
    clearTimeout(lampenTimer);
    const text = $('#tipp');
    text.textContent = ergebnis.text;
    text.classList.toggle('falsch', !ergebnis.richtig);
    text.classList.toggle('gut', ergebnis.richtig);
    if (!ergebnis.richtig) $('#lampe').classList.add('puls');
    figurFeld = null;
    zeichneBrett();
    zeichneWahl();
    zeigeLeiste();
    $('#weiter').focus({ preventScroll: true });
  };

  // Zug-Eingabe: eigene Figur antippen, dann ein Feld, auf das sie nach den Zugregeln ziehen kann
  const zugFeld = name => {
    const stein = st.brett.get(name);
    if (stein?.farbe === st.amZug) { figurFeld = figurFeld === name ? null : name; return zeichneBrett(); }
    if (!figurFeld) return;
    if (!moeglicheZiele(aufgabe.fen, figurFeld).includes(name)) { // so kann die Figur nicht ziehen: kurz wackeln
      const el = $(`[data-feld="${name}"]`);
      el.classList.remove('nein'); void el.offsetWidth; el.classList.add('nein');
      return;
    }
    const bauer = st.brett.get(figurFeld).figur === 'bauer';
    const schluessel = `${figurFeld}-${name}`;
    if (bauer && (feldVon(name).reihe === 7 || feldVon(name).reihe === 0)) { umwandlungZug = schluessel; return zeichneWahl(); }
    antwortZug = schluessel;
    antworte(schluessel);
  };

  const feld = name => {
    if (geprueft() || umwandlungZug) return;
    if (aufgabe.eingabe === 'felder') {
      if (gewaehlt.has(name)) gewaehlt.delete(name); else gewaehlt.add(name);
      zeichneBrett();
    } else if (aufgabe.eingabe === 'zug') zugFeld(name);
    lampeWecken();
  };

  const tipp = () => {
    const liste = aufgabe.typ === 'bewegen' ? [Figur.von(aufgabe.figur).erklaerung, ...Figur.von(aufgabe.figur).tipps] : TIPPS[aufgabe.typ] ?? [];
    if (!liste.length) return;
    const text = $('#tipp');
    if (!geprueft()) text.classList.remove('falsch', 'gut');
    text.textContent = liste[tippNummer % liste.length];
    tippNummer++;
    if (!geprueft()) lampeWecken();
  };

  const frageHtml = () => {
    if (aufgabe.typ === 'bewegen') {
      const f = Figur.von(aufgabe.figur);
      return `<b>${esc(f.name)}</b>: Tippe alle Felder an, auf die ${f.pronomen} ziehen darf.`;
    }
    const zug = aufgabe.typ === 'status' ? '' : `<span class="am-zug">Du spielst Weiß${aufgabe.eingabe === 'zug' ? ' und bist am Zug' : ''}.</span> `;
    return `${zug}${esc(aufgabe.frage)}`;
  };

  return {
    get weiterText() { return weiterText; },
    set weiterText(t) { weiterText = t; if (ergebnis) $('#weiter').textContent = t; },

    zeige(neu) {
      aufgabe = neu;
      st = ausFen(aufgabe.fen);
      gewaehlt = new Set();
      figurFeld = null;
      umwandlungZug = null;
      ergebnis = null;
      antwortZug = null;
      gewaehlteWahl = null;
      tippNummer = 0;
      cursor = cursor ? feldVon(aufgabe.start ?? 'e4') : null;
      $('#frage').innerHTML = frageHtml();
      Object.assign($('#brett').dataset, { fen: aufgabe.fen, typ: aufgabe.typ }); // für die Browser-Tests
      const text = $('#tipp');
      text.textContent = aufgabe.eingabe === 'zug' ? 'Tippe erst deine Figur an, dann das Zielfeld.' : '';
      text.classList.remove('falsch', 'gut');
      const regel = $('#regel');
      // Eigene Attribute (nicht data-figur-beispiel/data-lektion), sonst öffnete der Menü-Knopf-Helfer das Fenster ein zweites Mal
      if (aufgabe.typ === 'bewegen') { regel.textContent = '▶ Beispiel'; regel.dataset.regelFigur = aufgabe.figur; delete regel.dataset.regelLektion; }
      else { regel.textContent = '📖 Regel'; regel.dataset.regelLektion = LEKTION_FUER[aufgabe.typ]; delete regel.dataset.regelFigur; }
      zeichneBrett();
      zeichneWahl();
      zeigeLeiste();
      lampeWecken();
    },

    klick(el) {
      switch (el.dataset.aktion) {
        case 'feld': feld(el.dataset.feld); return true;
        case 'tipp': tipp(); return true;
        case 'regel': el.dataset.regelFigur ? oeffneBeispiel(el.dataset.regelFigur) : oeffneLektion(el.dataset.regelLektion); return true;
        case 'pruefen': antworte([...gewaehlt]); return true;
        case 'wahl': gewaehlteWahl = el.dataset.wert; antworte(el.dataset.wert); return true;
        case 'umwandlung': {
          const schluessel = `${umwandlungZug}-${el.dataset.figur}`;
          umwandlungZug = null;
          antwortZug = schluessel;
          antworte(schluessel);
          return true;
        }
        case 'weiter': beiWeiter(); return true;
        default: return false;
      }
    },

    // Tastatur: Pfeile bewegen den Cursor, Leertaste wählt, Enter prüft oder geht weiter, T zeigt einen Tipp, 1 bis 4 wählen eine Antwort
    taste(e) {
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return false;
      if (document.querySelector('dialog[open]')) return false; // ein Beispiel- oder Regel-Fenster ist offen
      const schritte = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
      if (schritte[e.key] && aufgabe.eingabe !== 'wahl') {
        e.preventDefault();
        document.activeElement?.blur();
        const [ds, dr] = schritte[e.key];
        cursor = cursor ?? feldVon(aufgabe.start ?? 'e4');
        cursor = { spalte: Math.max(0, Math.min(7, cursor.spalte + ds)), reihe: Math.max(0, Math.min(7, cursor.reihe + dr)) };
        zeichneBrett();
        return true;
      }
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return false; // ein fokussierter Knopf bedient sich selbst
      if (e.key === ' ' && cursor) { e.preventDefault(); feld(feldName(cursor.spalte, cursor.reihe)); return true; }
      if (/^[1-4]$/.test(e.key) && !geprueft()) {
        const knoepfe = [...ansicht.querySelectorAll('#wahl .wahl-knopf')];
        knoepfe[Number(e.key) - 1]?.click();
        return true;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (geprueft()) beiWeiter(); else if (aufgabe.eingabe === 'felder') antworte([...gewaehlt]);
        return true;
      }
      if (e.key === 't' || e.key === 'T') { tipp(); return true; }
      return false;
    },

    stoppe() { clearTimeout(lampenTimer); }
  };
}
