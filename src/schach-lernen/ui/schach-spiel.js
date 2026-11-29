import { ergebnisHtml, esc } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { feldName, feldVon } from '../domain/zuege.js';
import { Figur } from '../domain/figur.js';
import { SchachService } from '../application/schach-service.js';
import { bindeBeispielKnoepfe, figurenKnoepfeHtml } from './figur-beispiel.js';

const TIPP_LAMPE_NACH_MS = 15000; // so lange ohne Antippen, dann beginnt die Lampe zu leuchten

// Bildschirm von Schach lernen: Auf dem Brett stehen eine Figur und ein paar andere. Tippe alle Felder an, auf die sie ziehen darf.
export function erzeugeSchach({ bestwerte }) {
  const dienst = new SchachService({ bestwerte });
  bindeBeispielKnoepfe();

  return {
    schluessel: 'schach-lernen',
    name: 'Schach lernen',
    zeichen: '♞',
    beschreibung: 'Wie ziehen die Figuren? Einfach erklärt, mit Tipps',
    eigenesMenue: true, // erscheint auf der Startseite unter den Etappen und hat seine eigenen vier Stufen
    einheit: 'richtig',
    kleinerIstBesser: false,
    info: INFO,
    menueZusatz: figurenKnoepfeHtml, // unter den Stufen: ein Beispiel-Knopf pro Figur
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : `${s.bestwert} von 8` })),

    zeige(ansicht, stufe, nav) {
      const runde = dienst.starten(stufe);
      let gewaehlt = new Set();
      let geprueft = false;
      let tippNummer = 0;
      let aktuelleAufgabe = null;
      let lampenTimer = null;
      let cursor = null;        // Feld der Tastatur-Steuerung (Spalte, Reihe)
      let letztesErgebnis = null;
      const timer = new Set();
      const $ = s => ansicht.querySelector(s);
      const spaeter = (fn, ms) => { const t = setTimeout(() => { timer.delete(t); fn(); }, ms); timer.add(t); };
      const stoppe = () => { timer.forEach(clearTimeout); timer.clear(); clearTimeout(lampenTimer); };

      ansicht.innerHTML = `
        <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="nummer"></span></div>
        <div class="laufbalken"><i id="balken"></i></div>
        <p class="schach-frage" id="frage"></p>
        <div class="brett" id="brett" role="group" aria-label="Schachbrett"></div>
        <p class="tipp-text" id="tipp" aria-live="polite"></p>
        <div class="schach-leiste">
          <button class="tipp-lampe" id="lampe" data-aktion="tipp" aria-label="Tipp anzeigen">💡 Tipp</button>
          <button class="beispiel-knopf" id="beispiel" data-figur-beispiel="">▶ Beispiel</button>
          <button class="btn gross" id="weiter" data-aktion="pruefen">Prüfen</button>
        </div>`;

      const zeichneBrett = (ergebnis = null) => {
        const { figur, von, brett } = aktuelleAufgabe;
        let html = '';
        for (let r = 7; r >= 0; r--) {
          for (let s = 0; s < 8; s++) {
            const name = feldName(s, r);
            const stein = name === von ? { figur: figur.schluessel, farbe: 'weiss' } : brett.get(name);
            const klassen = ['feld', (s + r) % 2 === 0 ? 'dunkel' : 'hell'];
            if (name === von) klassen.push('start');
            if (cursor && cursor.spalte === s && cursor.reihe === r) klassen.push('cursor');
            if (ergebnis) {
              if (gewaehlt.has(name) && ergebnis.ziele.includes(name)) klassen.push('richtig');
              else if (gewaehlt.has(name)) klassen.push('falsch');
              else if (ergebnis.fehlende.includes(name)) klassen.push('fehlt');
            } else if (gewaehlt.has(name)) klassen.push('gewaehlt');
            html += `<button class="${klassen.join(' ')}" data-aktion="feld" data-feld="${name}" aria-label="${name}${stein ? ' ' + Figur.von(stein.figur).name : ''}">
              ${stein ? `<span class="figur ${stein.farbe}">${Figur.von(stein.figur).zeichen}</span>` : ''}
              ${r === 0 ? `<i class="koord spalte">${'abcdefgh'[s]}</i>` : ''}${s === 0 ? `<i class="koord reihe">${r + 1}</i>` : ''}</button>`;
          }
        }
        $('#brett').innerHTML = html;
      };

      const lampeWecken = () => {
        $('#lampe').classList.remove('puls');
        clearTimeout(lampenTimer);
        lampenTimer = setTimeout(() => $('#lampe')?.classList.add('puls'), TIPP_LAMPE_NACH_MS);
      };

      const naechsteAufgabe = () => {
        aktuelleAufgabe = runde.aktuell;
        gewaehlt = new Set();
        geprueft = false;
        letztesErgebnis = null;
        cursor = cursor ? feldVon(aktuelleAufgabe.von) : null;
        tippNummer = 0;
        $('#nummer').textContent = `Aufgabe ${runde.nummer} von ${runde.anzahl}`;
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        $('#frage').innerHTML = `<b>${esc(aktuelleAufgabe.figur.name)}</b>: Tippe alle Felder an, auf die ${aktuelleAufgabe.figur.pronomen} ziehen darf.`;
        $('#beispiel').dataset.figurBeispiel = aktuelleAufgabe.figur.schluessel;
        $('#beispiel').setAttribute('aria-label', `Beispiel: So zieht ${aktuelleAufgabe.figur.pronomen === 'sie' ? 'die' : 'der'} ${aktuelleAufgabe.figur.name}`);
        $('#tipp').textContent = '';
        $('#tipp').classList.remove('falsch');
        $('#weiter').textContent = 'Prüfen';
        $('#weiter').dataset.aktion = 'pruefen';
        zeichneBrett();
        lampeWecken();
      };

      const zeigeTipp = () => {
        const f = aktuelleAufgabe.figur;
        const tipps = [f.erklaerung, ...f.tipps];
        $('#tipp').textContent = tipps[tippNummer % tipps.length];
        tippNummer++;
        lampeWecken();
      };

      const beende = () => {
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Schach lernen · ${dienst.stufen().find(s => s.schluessel === e.stufe).name}`,
          haupt: `${e.wert} von ${e.anzahl}`, bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Richtig', `${e.wert} von ${e.anzahl}`],
            ['Daneben', String(e.fehler)],
            ['Bestwert', `${Math.max(e.wert, e.bisher ?? 0)} von ${e.anzahl}`]
          ]
        });
        nav.beendet();
      };

      const pruefe = () => {
        if (geprueft) return;
        geprueft = true;
        const ergebnis = runde.antworten([...gewaehlt]);
        letztesErgebnis = ergebnis;
        zeichneBrett(ergebnis);
        stoppe();
        const text = $('#tipp');
        if (ergebnis.richtig) {
          text.textContent = 'Richtig! Alle Felder gefunden.';
        } else {
          text.classList.add('falsch');
          text.textContent = `${ergebnis.fehlende.length ? `Übersehen (gelb): ${ergebnis.fehlende.length}. ` : ''}${ergebnis.falsche.length ? `Zu viel (rot): ${ergebnis.falsche.length}.` : ''} Der Tipp-Knopf hilft.`;
          $('#lampe').classList.add('puls'); // Aufmerksamkeit auf den Tipp lenken
        }
        $('#weiter').textContent = runde.fertig ? 'Ergebnis' : 'Weiter';
        $('#weiter').dataset.aktion = 'weiter';
      };

      const waehle = name => {
        if (geprueft) return;
        if (gewaehlt.has(name)) gewaehlt.delete(name); else gewaehlt.add(name);
        zeichneBrett();
        lampeWecken();
      };

      naechsteAufgabe();

      return {
        stoppe,
        klick(el) {
          switch (el.dataset.aktion) {
            case 'feld': waehle(el.dataset.feld); break;
            case 'tipp': zeigeTipp(); break;
            case 'pruefen': pruefe(); break;
            case 'weiter': runde.fertig ? beende() : naechsteAufgabe(); break;
          }
        },
        // Tastatur: Pfeile bewegen den Cursor, Leertaste wählt das Feld, Enter prüft oder geht weiter, T zeigt einen Tipp
        taste(e) {
          if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return false;
          if (document.querySelector('dialog[open]')) return false; // das Beispiel-Fenster ist offen
          const schritte = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
          if (schritte[e.key]) {
            e.preventDefault();
            document.activeElement?.blur();
            const [ds, dr] = schritte[e.key];
            cursor = cursor ?? feldVon(aktuelleAufgabe.von);
            cursor = { spalte: Math.max(0, Math.min(7, cursor.spalte + ds)), reihe: Math.max(0, Math.min(7, cursor.reihe + dr)) };
            zeichneBrett(letztesErgebnis);
            return true;
          }
          if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return false; // ein fokussierter Knopf bedient sich selbst
          if (e.key === ' ' && cursor) { e.preventDefault(); waehle(feldName(cursor.spalte, cursor.reihe)); return true; }
          if (e.key === 'Enter') { e.preventDefault(); if (geprueft) { runde.fertig ? beende() : naechsteAufgabe(); } else pruefe(); return true; }
          if (e.key === 't' || e.key === 'T') { zeigeTipp(); return true; }
          return false;
        }
      };
    }
  };
}
