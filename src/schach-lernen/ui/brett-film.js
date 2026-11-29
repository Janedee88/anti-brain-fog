import { esc } from '../../shared/training/ansichten.js';
import { Figur } from '../domain/figur.js';
import { ausFen } from '../domain/regeln.js';
import { feldName, feldVon } from '../domain/zuege.js';
import { pfeileSvg } from './brett-bild.js';

// Ein Fenster mit kleinem Brett, auf dem Züge vorgeführt werden: für die Beispiele der Figuren und die Regel-Lektionen.
// szenen: [{ fen, text, zuege?, punkte?, ringe?, kreuze?, pfeile?, schach? }] (Aufbau siehe domain/lektionen.js)
// Mehrere Szenen mit Weiter und Zurück. Das Fenster bedient sich selbst und gibt keine Tasten an das Spiel dahinter weiter.
const ABBRUCH = Symbol('abbruch');
const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function zeigeFilm({ titel, zeichen = '', kurz = '', szenen, mehr = null, beiEnde = null }) {
  let index = 0;
  let lauf = 0; // jeder Szenenwechsel zählt hoch, damit die alte Animation aufhört

  const dlg = document.createElement('dialog');
  dlg.className = 'figur-beispiel';
  dlg.setAttribute('aria-label', titel);
  dlg.innerHTML = `<div class="fb-innen">
    <div class="fb-kopf">
      ${zeichen ? `<span class="fb-zeichen" aria-hidden="true">${zeichen}</span>` : ''}
      <div class="fb-titel"><h3>${esc(titel)}</h3>${kurz ? `<p>${esc(kurz)}</p>` : ''}</div>
      <button class="fb-zu" data-fb="zu" aria-label="Schließen">✕</button>
    </div>
    <div class="fb-brett" aria-hidden="true"></div>
    <p class="fb-text" aria-live="polite"></p>
    <div class="fb-nav">
      <button class="btn klein" data-fb="zurueck">‹ Zurück</button>
      <span class="fb-punkte"></span>
      <button class="btn klein" data-fb="weiter">Weiter ›</button>
    </div>
    ${mehr ? `<details class="fb-mehr"><summary>${esc(mehr.titel)}</summary><p>${esc(mehr.text)}</p>${mehr.liste?.length ? `<ul>${mehr.liste.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</details>` : ''}
  </div>`;
  document.body.append(dlg);

  const $ = s => dlg.querySelector(s);
  const brettEl = $('.fb-brett');
  const warte = (ms, id) => new Promise(r => setTimeout(r, ms)).then(() => { if (id !== lauf) throw ABBRUCH; });
  const feldEl = name => brettEl.querySelector(`[data-feld="${name}"]`);

  // Eine ziehende Figur liegt als eigene Ebene über dem Brett und gleitet von Feld zu Feld
  const setze = (el, name, sofort = false) => {
    const { spalte, reihe } = feldVon(name);
    if (sofort) el.classList.add('sofort');
    el.style.left = `${spalte * 12.5}%`;
    el.style.top = `${(7 - reihe) * 12.5}%`;
    if (sofort) { void el.offsetWidth; el.classList.remove('sofort'); }
  };
  const ebene = (stein, feld) => {
    const el = document.createElement('span');
    el.className = `fb-figur figur ${stein.farbe}`;
    el.textContent = Figur.von(stein.figur).zeichen;
    brettEl.append(el);
    setze(el, feld, true);
    return el;
  };

  const zeichne = szene => {
    const { brett } = ausFen(szene.fen);
    const markiert = (liste, name) => liste?.includes(name);
    let html = '';
    for (let r = 7; r >= 0; r--) {
      for (let s = 0; s < 8; s++) {
        const name = feldName(s, r);
        const stein = brett.get(name);
        const klassen = ['fb-feld', (s + r) % 2 === 0 ? 'dunkel' : 'hell'];
        if (markiert(szene.punkte, name)) klassen.push('fb-ziel');
        if (markiert(szene.ringe, name)) klassen.push('fb-schlag');
        if (markiert(szene.kreuze, name)) klassen.push('fb-verboten');
        if (szene.schach === name) klassen.push('fb-schach');
        if (szene.start === name) klassen.push('start');
        html += `<div class="${klassen.join(' ')}" data-feld="${name}">${stein ? `<span class="figur ${stein.farbe}">${Figur.von(stein.figur).zeichen}</span>` : ''}${r === 0 ? `<i class="koord spalte">${'abcdefgh'[s]}</i>` : ''}${s === 0 ? `<i class="koord reihe">${r + 1}</i>` : ''}</div>`;
      }
    }
    brettEl.innerHTML = html + pfeileSvg(szene.pfeile ?? []);
    return brett;
  };

  // Die Szene führt ihre Züge vor: Figur gleitet hin, schlägt oder wird umgewandelt, kehrt zurück, und alles beginnt von vorn
  const vorfuehren = async (szene, brett, id) => {
    if (!szene.zuege?.length) return;
    const schritt = ruhig() ? 0 : 650;
    try {
      await warte(900, id);
      for (;;) {
        for (const zug of szene.zuege) {
          const von = zug.weg[0];
          const stein = brett.get(von);
          if (!stein) continue;
          const statisch = feldEl(von).querySelector('.figur');
          statisch.classList.add('versteckt');
          const stueck = ebene(stein, von);
          const begleiter = zug.mit ? { statisch: feldEl(zug.mit[0]).querySelector('.figur'), el: ebene(brett.get(zug.mit[0]), zug.mit[0]) } : null;
          begleiter?.statisch.classList.add('versteckt');
          await warte(30, id);
          stueck.classList.toggle('springt', stein.figur === 'springer');
          for (const feld of zug.weg.slice(1)) { setze(stueck, feld); await warte(schritt + 50, id); }
          stueck.classList.remove('springt');
          if (begleiter) { setze(begleiter.el, zug.mit[1]); await warte(schritt, id); }
          const geschlagen = feldEl(zug.schlag ?? zug.weg.at(-1))?.querySelector('.figur:not(.versteckt)');
          geschlagen?.classList.add('geschlagen');
          if (zug.wird) { stueck.textContent = Figur.von(zug.wird).zeichen; stueck.classList.add('befoerdert'); }
          await warte(1200, id);
          stueck.classList.add('blass');
          begleiter?.el.classList.add('blass');
          await warte(300, id);
          stueck.remove();
          begleiter?.el.remove();
          statisch.classList.remove('versteckt');
          begleiter?.statisch.classList.remove('versteckt');
          geschlagen?.classList.remove('geschlagen');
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
    const brett = zeichne(szene);
    $('.fb-text').textContent = szene.text;
    $('.fb-punkte').innerHTML = szenen.map((_, k) => `<i class="${k === index ? 'aktiv' : ''}"></i>`).join('');
    $('.fb-punkte').setAttribute('aria-label', `Bild ${index + 1} von ${szenen.length}`);
    $('[data-fb=zurueck]').disabled = index === 0;
    $('[data-fb=weiter]').textContent = index === szenen.length - 1 ? 'Fertig' : 'Weiter ›';
    vorfuehren(szene, brett, id);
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
  dlg.addEventListener('close', () => { lauf++; dlg.remove(); beiEnde?.(); });

  zeigeSzene(0);
  dlg.showModal();
  $('[data-fb=weiter]').focus();
  return dlg;
}
