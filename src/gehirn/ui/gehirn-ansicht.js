import { esc, symbolHtml } from '../../shared/training/ansichten.js';
import { ALLGEMEIN, EHRLICH } from '../domain/wissen.js';

// Seite „Was im Gehirn passiert“: für jedes Spiel seine Karte mit der Rolle 'gehirn' (aus dessen Info), dazu das Allgemeine.
export function zeigeGehirn(ansicht, spiele) {
  const mitKarte = spiele.map(s => ({ spiel: s, karte: s.info?.karten?.find(k => k.rolle === 'gehirn') })).filter(x => x.karte);
  ansicht.innerHTML = `
    <div class="runde-kopf"><button class="link" data-aktion="front">‹ Zurück</button><span class="spiel-titel">${symbolHtml('🧠')} Was im Gehirn passiert</span></div>
    <p class="einleitung">Was jedes Training im Kopf anspricht, und was dem Gehirn darüber hinaus guttut.</p>
    <h3 class="abschnitt">Die Spiele</h3>
    <div class="wissen-liste">${mitKarte.map(({ spiel, karte }) => `
      <article class="wissen-karte">
        <span class="wissen-zeichen" aria-hidden="true">${esc(spiel.zeichen)}</span>
        <div><h4>${esc(spiel.name)}</h4><p>${esc(karte.text)}</p></div>
      </article>`).join('')}</div>
    <h3 class="abschnitt">Was dem Gehirn nachweislich guttut</h3>
    <div class="wissen-liste">${ALLGEMEIN.map(k => `
      <article class="wissen-karte">
        <span class="wissen-zeichen" aria-hidden="true">${k.symbol}</span>
        <div><h4>${esc(k.kopf)}</h4><p>${esc(k.text)}</p></div>
      </article>`).join('')}</div>
    <h3 class="abschnitt">Ehrlich gesagt</h3>
    <p class="wissen-ehrlich">${esc(EHRLICH)}</p>`;
  return { stoppe() {}, klick() {}, taste: () => false };
}
