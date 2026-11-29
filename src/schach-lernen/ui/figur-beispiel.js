import { esc } from '../../shared/training/ansichten.js';
import { Figur } from '../domain/figur.js';
import { BEISPIELE } from '../domain/beispiele.js';
import { feldName, feldVon, zuege } from '../domain/zuege.js';

// Fenster „So zieht …“: Ein kleines Brett, auf dem die Figur ein paar Züge vormacht. Punkte zeigen alle erlaubten Felder.
// Mehrere Beispiele pro Figur, mit Weiter und Zurück. Das Fenster bedient sich selbst und gibt keine Tasten an das Spiel weiter.
const ABBRUCH = Symbol('abbruch');
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const artikel = f => (f.pronomen === 'sie' ? 'die' : 'der');
const zumZur = f => (f.pronomen === 'sie' ? 'zur' : 'zum');

export function oeffneBeispiel(schluessel) {
  const figur = Figur.von(schluessel);
  const szenen = BEISPIELE[schluessel];
  let index = 0;
  let lauf = 0; // jeder Szenenwechsel zählt hoch, damit die alte Animation aufhört

  const dlg = document.createElement('dialog');
  dlg.className = 'figur-beispiel';
  dlg.setAttribute('aria-label', `So zieht ${artikel(figur)} ${figur.name}`);
  dlg.innerHTML = `<div class="fb-innen">
    <div class="fb-kopf">
      <span class="fb-zeichen" aria-hidden="true">${figur.zeichen}</span>
      <div class="fb-titel"><h3>So zieht ${artikel(figur)} ${esc(figur.name)}</h3><p>${esc(figur.kurz)}</p></div>
      <button class="fb-zu" data-fb="zu" aria-label="Schließen">✕</button>
    </div>
    <div class="fb-brett" aria-hidden="true"></div>
    <p class="fb-text" aria-live="polite"></p>
    <div class="fb-nav">
      <button class="btn klein" data-fb="zurueck">‹ Zurück</button>
      <span class="fb-punkte"></span>
      <button class="btn klein" data-fb="weiter">Weiter ›</button>
    </div>
    <details class="fb-mehr">
      <summary>Mehr ${zumZur(figur)} ${esc(figur.name)}</summary>
      <p>${esc(figur.erklaerung)}</p>
      <ul>${figur.tipps.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    </details></div>`;
  document.body.append(dlg);

  const $ = s => dlg.querySelector(s);
  const brettEl = $('.fb-brett');
  const warte = (ms, id) => new Promise(r => setTimeout(r, ms)).then(() => { if (id !== lauf) throw ABBRUCH; });

  // Die ziehende Figur liegt als eigene Ebene über dem Brett und gleitet von Feld zu Feld
  const setze = (el, name, sofort = false) => {
    const { spalte, reihe } = feldVon(name);
    if (sofort) el.classList.add('sofort');
    el.style.left = `${spalte * 12.5}%`;
    el.style.top = `${(7 - reihe) * 12.5}%`;
    if (sofort) { void el.offsetWidth; el.classList.remove('sofort'); }
  };

  const zeichne = szene => {
    const brett = new Map(Object.entries(szene.andere).map(([feld, [art, farbe]]) => [feld, { figur: art, farbe }]));
    const ziele = new Set(zuege(schluessel, szene.von, brett));
    let html = '';
    for (let r = 7; r >= 0; r--) {
      for (let s = 0; s < 8; s++) {
        const name = feldName(s, r);
        const stein = brett.get(name);
        const klassen = ['fb-feld', (s + r) % 2 === 0 ? 'dunkel' : 'hell'];
        if (name === szene.von) klassen.push('start');
        if (ziele.has(name)) klassen.push(stein ? 'fb-schlag' : 'fb-ziel');
        html += `<div class="${klassen.join(' ')}" data-feld="${name}">${stein ? `<span class="figur ${stein.farbe}">${Figur.von(stein.figur).zeichen}</span>` : ''}${r === 0 ? `<i class="koord spalte">${'abcdefgh'[s]}</i>` : ''}${s === 0 ? `<i class="koord reihe">${r + 1}</i>` : ''}</div>`;
      }
    }
    brettEl.innerHTML = `${html}<span class="fb-figur figur weiss">${figur.zeichen}</span>`;
    setze(brettEl.querySelector('.fb-figur'), szene.von, true);
  };

  // Die Figur macht die Züge der Szene vor, kehrt nach jedem zurück und fängt danach von vorn an
  const vorfuehren = async (szene, id) => {
    const stueck = brettEl.querySelector('.fb-figur');
    const schritt = ruhig() ? 0 : 650;
    try {
      await warte(900, id);
      for (;;) {
        for (const weg of szene.zuege) {
          stueck.classList.toggle('springt', schluessel === 'springer');
          for (const feld of weg) { setze(stueck, feld); await warte(schritt + 50, id); }
          stueck.classList.remove('springt');
          const ziel = weg.at(-1);
          const geschlagen = brettEl.querySelector(`[data-feld="${ziel}"] .figur`);
          geschlagen?.classList.add('geschlagen');
          if (schluessel === 'bauer' && ziel.endsWith('8')) { stueck.textContent = Figur.von('dame').zeichen; stueck.classList.add('befoerdert'); }
          await warte(1100, id);
          stueck.classList.add('blass');
          await warte(300, id);
          setze(stueck, szene.von, true);
          stueck.textContent = figur.zeichen;
          stueck.classList.remove('befoerdert');
          geschlagen?.classList.remove('geschlagen');
          stueck.classList.remove('blass');
          await warte(650, id);
        }
        await warte(700, id);
      }
    } catch (e) {
      if (e !== ABBRUCH) throw e;
    }
  };

  const zeigeSzene = i => {
    index = i;
    const id = ++lauf;
    const szene = szenen[index];
    zeichne(szene);
    $('.fb-text').textContent = szene.text;
    $('.fb-punkte').innerHTML = szenen.map((_, k) => `<i class="${k === index ? 'aktiv' : ''}"></i>`).join('');
    $('.fb-punkte').setAttribute('aria-label', `Beispiel ${index + 1} von ${szenen.length}`);
    $('[data-fb=zurueck]').disabled = index === 0;
    $('[data-fb=weiter]').textContent = index === szenen.length - 1 ? 'Fertig' : 'Weiter ›';
    vorfuehren(szene, id);
  };

  const blaettern = richtung => {
    const ziel = index + richtung;
    if (ziel >= szenen.length) return dlg.close();
    if (ziel >= 0) zeigeSzene(ziel);
  };

  dlg.addEventListener('click', e => {
    if (e.target === dlg) return dlg.close(); // Tippen neben das Fenster (auf den Hintergrund) schließt es
    const aktion = e.target.closest('[data-fb]')?.dataset.fb;
    if (aktion === 'zu') dlg.close();
    else if (aktion === 'weiter') blaettern(1);
    else if (aktion === 'zurueck') blaettern(-1);
  });
  // Tasten gehören dem Fenster: Pfeile blättern, Escape schließt (macht der Browser selbst). Nichts davon erreicht das Spiel dahinter.
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && index < szenen.length - 1) { e.preventDefault(); blaettern(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); blaettern(-1); }
    e.stopPropagation();
  });
  dlg.addEventListener('close', () => { lauf++; dlg.remove(); });

  zeigeSzene(0);
  dlg.showModal();
  $('[data-fb=weiter]').focus();
  return dlg;
}

/** Sechs Knöpfe, einer pro Figur. Antippen öffnet das Beispiel (siehe bindeBeispielKnoepfe). */
export const figurenKnoepfeHtml = () => `
  <h3 class="abschnitt">So ziehen die Figuren</h3>
  <div class="figuren-raster">${Figur.ALLE.map(f => `
    <button class="figur-knopf" data-figur-beispiel="${f.schluessel}" aria-label="Beispiel: So zieht ${artikel(f)} ${esc(f.name)}">
      <span class="fk-zeichen" aria-hidden="true">${f.zeichen}</span>
      <b>${esc(f.name)}</b>
      <small>▶ Beispiel</small>
    </button>`).join('')}</div>`;

/** Einmal pro Seite: Jeder Knopf mit data-figur-beispiel öffnet das Beispiel seiner Figur. */
export function bindeBeispielKnoepfe() {
  document.addEventListener('click', e => {
    const knopf = e.target.closest('[data-figur-beispiel]');
    if (knopf) oeffneBeispiel(knopf.dataset.figurBeispiel);
  });
}
