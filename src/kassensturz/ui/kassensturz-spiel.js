import { ergebnisHtml, esc, sekunden } from '../../shared/training/ansichten.js';
import { alsCent, euro } from '../domain/geld.js';
import { INFO, SCHNELL_TIPPS } from '../domain/info.js';
import { KassensturzService } from '../application/kassensturz-service.js';

// Das Tipp-Fenster vor Stufe 1 erscheint einmal pro Besuch, damit „Nochmal“ nicht jedes Mal aufgehalten wird
let tippsGezeigt = false;

// Bildschirm von Kassensturz: ein Kassenbon, gefragt ist die Summe oder das Rückgeld.
export function erzeugeKassensturz({ bestwerte }) {
  const dienst = new KassensturzService({ bestwerte });

  return {
    schluessel: 'kassensturz',
    name: 'Kassensturz',
    zeichen: '€',
    beschreibung: 'Summe und Rückgeld an der Kasse im Kopf',
    einheit: 'sekunden',
    kleinerIstBesser: true,
    info: INFO,
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : sekunden(s.bestwert) })),

    zeige(ansicht, stufe, nav) {
      let runde = null;
      let eingabe = '';
      let gesperrt = false;
      let uhr = null;
      const $ = s => ansicht.querySelector(s);
      const stoppe = () => { clearInterval(uhr); uhr = null; };

      const zeigeTipps = () => {
        ansicht.innerHTML = `
          <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Zurück</button><span class="spiel-titel">€ Kassensturz</span></div>
          <section class="tipp-fenster" aria-label="Tipps zum schnelleren Rechnen">
            <h3>So rechnest du an der Kasse schneller</h3>
            <ol>${SCHNELL_TIPPS.map(t => `<li><b>${esc(t.kopf)}</b><span>${esc(t.text)}</span></li>`).join('')}</ol>
            <div class="row-knoepfe"><button class="btn gross" data-aktion="kasse-start">Los geht’s</button></div>
          </section>`;
        $('[data-aktion=kasse-start]').focus();
      };

      const bonHtml = a => `
        <div class="bon" aria-label="Kassenbon">
          ${a.posten.map(p => `<div class="bon-zeile"><span>${esc(p.name)}</span><span>${euro(p.cent)}</span></div>`).join('')}
          ${a.summe !== undefined ? `<div class="bon-zeile summe"><span>Summe</span><span>${euro(a.summe)}</span></div>` : ''}
        </div>
        <p class="bon-frage">${esc(a.frage)}</p>`;

      const zeigeEingabe = (klasse = '', text = eingabe ? `${eingabe} €` : '') => {
        const feld = $('#antwortfeld');
        feld.className = `antwort-feld ${klasse}`;
        feld.textContent = text || ' ';
      };
      const aktualisiere = () => {
        $('#nummer').textContent = `Einkauf ${runde.nummer} von ${runde.anzahl}`;
        $('#einkauf').innerHTML = bonHtml(runde.aktuelleAufgabe);
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        zeigeEingabe();
      };

      const beginne = () => {
        runde = dienst.starten(stufe);
        ansicht.innerHTML = `
          <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="zeit">0,0 s</span></div>
          <div class="laufbalken"><i id="balken"></i></div>
          <p class="aufgabe-nr" id="nummer"></p>
          <div id="einkauf"></div>
          <div class="antwort-feld" id="antwortfeld" aria-live="polite"></div>
          <div class="tastenfeld" role="group" aria-label="Zahlenfeld">
            ${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(z => `<button class="taste" data-aktion="ziffer" data-z="${z}">${z}</button>`).join('')}
            <button class="taste" data-aktion="komma" aria-label="Komma">,</button>
            <button class="taste" data-aktion="ziffer" data-z="0">0</button>
            <button class="taste" data-aktion="loeschen" aria-label="Letzte Ziffer löschen">⌫</button>
            <button class="taste ok ganze-zeile" data-aktion="pruefen" aria-label="Antwort prüfen">✓</button>
          </div>`;
        aktualisiere();
        uhr = setInterval(() => { const z = $('#zeit'); if (z) z.textContent = sekunden(dienst.vergangenMs(runde)); }, 100);
      };

      const weiter = () => {
        gesperrt = false;
        if (!runde.fertig) return aktualisiere();
        stoppe();
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Kassensturz · ${dienst.stufen().find(s => s.schluessel === e.stufe).name} · ${e.anzahl} Einkäufe`,
          haupt: sekunden(e.gesamtMs), bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Reine Zeit', sekunden(e.dauerMs)],
            ['Fehler', `${e.fehler}${e.fehler ? ' (+' + sekunden(e.strafMs) + ')' : ''}`],
            ['Bestwert', sekunden(Math.min(e.gesamtMs, e.bisher ?? e.gesamtMs))]
          ]
        });
        nav.beendet();
      };

      const pruefe = () => {
        if (!runde || gesperrt || eingabe === '') return;
        const gegeben = eingabe;
        const ergebnis = dienst.antworten(runde, alsCent(gegeben));
        eingabe = '';
        gesperrt = true;
        if (ergebnis.richtig) {
          zeigeEingabe('richtig', `${gegeben} €`);
          setTimeout(weiter, 160);
        } else {
          zeigeEingabe('falsch', `${gegeben} € ✗  ${euro(ergebnis.loesung)}`);
          setTimeout(weiter, 1300);
        }
      };
      // Höchstens vier Stellen vor und zwei nach dem Komma
      const tippe = zeichen => {
        if (!runde || gesperrt || runde.fertig) return;
        const [vorne, hinten] = eingabe.split(',');
        if (zeichen === ',') { if (hinten === undefined) eingabe = (eingabe || '0') + ','; }
        else if (hinten !== undefined ? hinten.length < 2 : vorne.length < 4) eingabe += zeichen;
        zeigeEingabe();
      };
      const loesche = () => {
        if (gesperrt) return;
        eingabe = eingabe.slice(0, -1);
        zeigeEingabe();
      };

      if (stufe === 'leicht' && !tippsGezeigt) { tippsGezeigt = true; zeigeTipps(); }
      else beginne();

      return {
        stoppe,
        klick(el) {
          const aktion = el.dataset.aktion;
          if (aktion === 'kasse-start' && !runde) beginne();
          else if (aktion === 'ziffer') tippe(el.dataset.z);
          else if (aktion === 'komma') tippe(',');
          else if (aktion === 'loeschen') loesche();
          else if (aktion === 'pruefen') pruefe();
        },
        taste(e) {
          if (!runde || runde.fertig) return;
          if (/^[0-9]$/.test(e.key)) tippe(e.key);
          else if (e.key === ',' || e.key === '.') tippe(',');
          else if (e.key === 'Backspace') loesche();
          else if (e.key === 'Enter') pruefe();
        }
      };
    }
  };
}
