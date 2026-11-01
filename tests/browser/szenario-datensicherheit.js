// Datensicherheit: Tastenkürzel stören das Schreiben nicht, voller Speicher meldet keinen Erfolg, beschädigte Daten gehen nicht verloren.
const warte = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const bericht = [];
const pruefe = (name, ok, info) => bericht.push((ok ? 'OK      ' : 'FEHLER  ') + name + (ok ? '' : '  →  ' + (info ?? '')));
try {
  await warte(1200);
  // eine Karte anlegen, damit Random etwas ziehen kann
  const frage = $('#schreibkarte textarea[name=frage]'), antwort = $('#schreibkarte [data-feld=antwort]');
  frage.value = 'F1'; frage.dispatchEvent(new Event('input', { bubbles: true }));
  antwort.innerText = 'A1'; antwort.dispatchEvent(new Event('input', { bubbles: true }));
  $('#schreibkarte button[type=submit]').click(); await warte(300);
  // 1) Taste r im Antwortfeld
  const a2 = $('#schreibkarte [data-feld=antwort]');
  a2.focus(); a2.innerText = 'Ka'; a2.dispatchEvent(new Event('input', { bubbles: true }));
  a2.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
  await warte(300);
  pruefe('Taste r im Antwortfeld lässt die Schreibkarte stehen', !!$('#schreibkarte') && !$('#karte'), 'Schreibkarte weg, Lernkarte offen: ' + !!$('#karte'));
  // 2) Speicher voll
  if ($('#karte')) { $('[data-aktion=schliessen]').click(); await warte(300); }
  let n = 0; const block = 'x'.repeat(100000);
  try { for (; n < 200; n++) localStorage.setItem('fueller' + n, block); } catch (e) {}
  const f = $('#schreibkarte textarea[name=frage]'), a = $('#schreibkarte [data-feld=antwort]');
  f.value = 'F2'; f.dispatchEvent(new Event('input', { bubbles: true }));
  a.innerText = 'A2 ' + 'y'.repeat(200000); a.dispatchEvent(new Event('input', { bubbles: true }));
  $('#schreibkarte button[type=submit]').click(); await warte(200);
  const text = $('#hinweis').textContent;
  const gespeichert = JSON.parse(localStorage.getItem('karteikarten.entwurf')).karten.length;
  pruefe('Bei vollem Speicher meldet die App kein „gespeichert“', !/gespeichert/i.test(text) && /voll/.test(text), `Hinweis: "${text}"`);
  pruefe('Bei vollem Speicher bleibt der Entwurf stehen', $('#schreibkarte textarea[name=frage]').value === 'F2', $('#schreibkarte textarea[name=frage]').value);
  pruefe('Im Speicher steht weiter nur die erste Karte', gespeichert === 1, gespeichert);
  for (let i = 0; i < n; i++) localStorage.removeItem('fueller' + i);
  // 3) beschädigte Daten beim Laden
  const kaputt = '{"kategorien":[],"karten":[{"id":"x","frage":"Wichtig"'; // abgeschnitten
  localStorage.setItem('karteikarten.entwurf', kaputt);
  const rahmen = document.createElement('iframe'); rahmen.src = 'index.html'; rahmen.style.cssText = 'width:390px;height:600px';
  document.body.append(rahmen); await warte(1500);
  const kopie = Object.keys(localStorage).find(k => k.startsWith('karteikarten.entwurf.defekt-'));
  pruefe('Beschädigte Daten bleiben als Kopie erhalten', kopie && localStorage.getItem(kopie) === kaputt, 'Schlüssel: ' + Object.keys(localStorage).join(', '));
  pruefe('Hinweis auf beschädigte Daten erscheint', /beschädigt/.test(rahmen.contentDocument.querySelector('#hinweis').textContent), rahmen.contentDocument.querySelector('#hinweis').textContent);
  if (kopie) localStorage.removeItem(kopie);
  rahmen.remove();
  localStorage.removeItem('karteikarten.entwurf');
} catch (e) { bericht.push('ABBRUCH: ' + e.message); }
pruefe("Während des ganzen Durchlaufs keine Fehler im Browser", window.__fehler.length === 0, window.__fehler.join(" | "));
return bericht.join('\n');
