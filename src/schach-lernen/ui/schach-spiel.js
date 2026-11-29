import { ergebnisHtml, esc } from '../../shared/training/ansichten.js';
import { INFO } from '../domain/info.js';
import { LEKTIONEN } from '../domain/lektionen.js';
import { SchachService } from '../application/schach-service.js';
import { fehlerAlsKarten } from '../infrastructure/karteikarten-ablage.js';
import { bindeBeispielKnoepfe, figurenKnoepfeHtml } from './figur-beispiel.js';
import { aufgabeAnsicht, aufgabeHtml } from './aufgabe-ansicht.js';

// Schach lernen: vier Stufen vom Ziehen der Figuren bis zum Mattsetzen.
// Vor einer neuen Stufe stehen ihre Lektionen (erst sehen, dann tun). Falsch gelöste Aufgaben kommen am Ende der Runde
// noch einmal und landen als Karteikarten in der Kategorie „Schach“.
const GESEHEN = 'schach-lernen.einfuehrung-gesehen';
const gesehen = () => { try { return JSON.parse(localStorage.getItem(GESEHEN)) ?? []; } catch (e) { return []; } };
const merkeGesehen = stufe => { try { localStorage.setItem(GESEHEN, JSON.stringify([...new Set([...gesehen(), stufe])])); } catch (e) { /* dann eben nochmal */ } };

export function erzeugeSchach({ bestwerte }) {
  const dienst = new SchachService({ bestwerte, fehlerAblage: fehlerAlsKarten });
  bindeBeispielKnoepfe();

  return {
    schluessel: 'schach-lernen',
    name: 'Schach lernen',
    zeichen: '♞',
    beschreibung: 'Von den Zügen der Figuren bis zum Mattsetzen',
    eigenesMenue: true, // erscheint auf der Startseite unter den Etappen und hat seine eigenen vier Stufen
    einheit: 'richtig',
    kleinerIstBesser: false,
    info: INFO,
    menueZusatz: figurenKnoepfeHtml, // unter den Stufen: Beispiele der Figuren und alle Regeln zum Nachschlagen
    stufen: () => dienst.stufen().map(s => ({ ...s, bestwertText: s.bestwert === null ? null : `${s.bestwert} von 8` })),

    zeige(ansicht, stufe, nav) {
      const info = dienst.stufen().find(s => s.schluessel === stufe);
      let runde = null;
      let sicht = null;
      const $ = s => ansicht.querySelector(s);

      // Erst sehen, dann tun: die Lektionen der Stufe, bevor es losgeht
      const zeigeEinfuehrung = () => {
        ansicht.innerHTML = `
          <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Zurück</button><span class="spiel-titel">♞ ${esc(info.name)}</span></div>
          <section class="tipp-fenster" aria-label="Lektionen dieser Stufe">
            <h3>Neu in dieser Stufe</h3>
            <p class="muted">Schau dir die kurzen Lektionen an. Danach übst du genau das. In jeder Aufgabe holst du sie mit „📖 Regel“ wieder hervor.</p>
            <div class="regel-liste">${info.lektionen.map(k => `
              <button class="regel-knopf" data-lektion="${k}"><b>▶ ${esc(LEKTIONEN[k].titel)}</b><small>${esc(LEKTIONEN[k].kurz)}</small></button>`).join('')}</div>
            <div class="row-knoepfe" style="margin-top:16px"><button class="btn gross" data-aktion="schach-start">Los geht’s</button></div>
          </section>`;
      };

      const zeigeAktuelle = () => {
        $('#nummer').textContent = runde.inWiederholung ? `Nochmal ${runde.nummer} von ${runde.wiederholungen}` : `Aufgabe ${runde.nummer} von ${runde.anzahl}`;
        $('#balken').style.width = `${(runde.erledigt / runde.anzahl) * 100}%`;
        ansicht.classList.toggle('wiederholung', runde.inWiederholung);
        sicht.zeige(runde.aktuell);
      };

      const beende = () => {
        sicht.stoppe();
        ansicht.classList.remove('wiederholung');
        const e = dienst.abschliessen(runde);
        ansicht.innerHTML = ergebnisHtml({
          kopfzeile: `Schach lernen · ${info.name}`,
          haupt: `${e.wert} von ${e.anzahl}`, bewertung: e.bewertung, neuerBestwert: e.neuerBestwert, info: INFO,
          zeilen: [
            ['Richtig', `${e.wert} von ${e.anzahl}`],
            ['Daneben', String(e.fehler)],
            ['Bestwert', `${Math.max(e.wert, e.bisher ?? 0)} von ${e.anzahl}`]
          ]
        });
        if (e.neueKarten) {
          $('.row-knoepfe')?.insertAdjacentHTML('beforebegin', `<p class="karten-hinweis">📇 ${e.neueKarten === 1 ? 'Ein Fehler ist jetzt eine Karteikarte' : `${e.neueKarten} Fehler sind jetzt Karteikarten`} in der Kategorie „Schach“. So kommen sie wieder, bis sie sitzen. <a href="index.html">Zu den Karteikarten</a></p>`);
        }
        nav.beendet();
      };

      const beginne = () => {
        runde = dienst.starten(stufe);
        ansicht.innerHTML = `
          <div class="runde-kopf"><button class="link" data-aktion="abbrechen">‹ Abbrechen</button><span class="zeit" id="nummer"></span></div>
          <div class="laufbalken"><i id="balken"></i></div>
          ${aufgabeHtml()}`;
        sicht = aufgabeAnsicht(ansicht, {
          beiAntwort: antwort => {
            const ergebnis = runde.antworten(antwort);
            sicht.weiterText = runde.fertig ? 'Ergebnis' : runde.inWiederholung && runde.nummer === 1 ? 'Fehler nochmal üben' : 'Weiter';
            return ergebnis;
          },
          beiWeiter: () => (runde.fertig ? beende() : zeigeAktuelle())
        });
        zeigeAktuelle();
      };

      if (info.lektionen.length && !gesehen().includes(stufe)) zeigeEinfuehrung();
      else beginne();

      return {
        stoppe: () => sicht?.stoppe(),
        klick(el) {
          if (el.dataset.aktion === 'schach-start') { merkeGesehen(stufe); beginne(); return; }
          sicht?.klick(el);
        },
        taste: e => sicht?.taste(e) ?? false
      };
    }
  };
}
