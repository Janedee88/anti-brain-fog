# Plan: Spiele zusammenlegen, Wissen bündeln, Maskottchen „Eselsohr“

Stand: 2026-11-01. Noch nichts davon ist umgesetzt. Vor dem Start warten, bis die Arbeit an `kassensturz/` committet ist.

## Ziel

Weniger Doppelungen: Was alle Spiele gemeinsam haben, steht nur an einer Stelle. Ändert man es dort, gilt es für alle Spiele.

## Was heute doppelt ist

- Sechs fast gleiche Application Services (`BlitzService`, `ZahlenMerkenService`, `KopfrechnenService`, `FarbwoerterService`, `SchachService`, `KassensturzService`).
- `kleinerIstBesser`, Name, Zeichen und Einheit eines Spiels stehen verstreut in Runde, Service und UI.
- Grundgerüst jeder Spiel-Oberfläche: Timer (`spaeter`, `stoppe`), `$`, Kopfzeile mit „‹ Abbrechen“.
- `esc` steht viermal im Code (`ui/app.js`, `shared/training/ansichten.js`, `zitate/ui/zitat-anzeige.js`, `karten-bilder/ui/bild-anzeige.js`).
- `tipps` und `zitate` sind gleich gebaut (feste Sammlung, rotierende Auswahl).
- Die Regel „jeder dritte Randeintrag ist ein Tipp“ steht in der UI (`zitat-anzeige.js`), gehört aber in die Domäne.

## Zielstruktur

```
src/
  training/                      ersetzt die Spiel-Ordner, shared/training und anti-brain-fog
    domain/
      stufe.js, bewertung.js, ergebnis-repository.js
      spiele/
        alle.js                  SPIELE = [KOPFRECHNEN, FARBWOERTER, ZAHLEN_MERKEN, BLITZ_ERKENNEN, SCHACH, KASSENSTURZ]
        kopfrechnen/             Runde, Konfig, Info, steckbrief.js
        farbwoerter/ …
        zahlen-merken/ …
        blitz-erkennen/ …
        schach/ …                Schach lernen gehört dazu
        kassensturz/ …
    application/
      spiel-service.js           EIN Service für alle Spiele
      bestwerte.js
    infrastructure/
      local-storage-ergebnis-repository.js
    ui/
      menue.js, landschaft.js, stil.css
      runden-geruest.js          Timer, Kopfzeile, Abbrechen: nur einmal
      ansichten.js
      spiele/<spiel>-spiel.js    nur noch das Besondere des Spiels

  wissen/                        ersetzt tipps und zitate
    domain/
      zitat.js, tipp.js          zwei Value Objects, bleiben getrennt
      randmischung.js            Regel „jeder dritte Eintrag ist ein Tipp“
      wissenssammlung.js         Port: zitate(), tipps()
    application/wissen-service.js   naechstesZitat(), naechsterTipp(), naechsterRandeintrag()
    infrastructure/feste-wissenssammlung.js
    ui/zitat-anzeige.js, stil.css

  maskottchen/                   neu, siehe unten
  shared/
    html.js                      esc, nur einmal
    rotierende-auswahl.js        bleibt hier (wissen und maskottchen nutzen sie)
```

### Steckbrief: jedes Spiel wird einmal beschrieben

```js
export const BLITZ_ERKENNEN = {
  schluessel: 'blitz-erkennen', name: 'Blitz-Erkennen', zeichen: '⚡',
  einheit: 'ms', kleinerIstBesser: true, info: INFO,
  beschreibung: stufe => KONFIG[stufe].beschreibung,
  neueRunde: ({ stufe, uhr }) => new Blitzrunde({ stufe, uhr }),
  regeln: ['…'], verstandenSpruch: '…'   // für das Maskottchen, Schritt 4
};
```

### Ein Service für alle Spiele

```js
export class SpielService {
  #spiel; #bestwerte; #uhr;
  constructor({ spiel, bestwerte, uhr = () => Date.now() }) { … }
  stufen()            // Stufe.ALLE mit Beschreibung und Bestwert aus dem Steckbrief
  starten(stufe)      // this.#spiel.neueRunde({ stufe: Stufe.von(stufe), uhr: this.#uhr })
  abschliessen(runde) // Ergebnis speichern, Bestwert melden
}
```

Die Uhr wird der Runde beim Start mitgegeben. So fallen die Sonderfunktionen `antworten(runde, x)` und `vergangenMs` in Kopfrechnen und Farbwörter weg.

Die gespeicherten Ergebnisse bleiben gültig: Die Spiel-Schlüssel (`'blitz-erkennen'` usw.) ändern sich nicht.

## Maskottchen „Eselsohr“

Eine eigene Figur nach dem Prinzip von Karl Klammer, aber keine Büroklammer und keine Kopie: eine kleine Karteikarte mit umgeknickter Ecke und zwei Punktaugen, im schlichten Linienstil der App. Sie soll nicht kitschig sein.

Verhalten:
- Erscheint beim ersten Start eines Spiels unten am Rand und erklärt in einer Sprechblase die Regeln (2 bis 3 Sätze).
- **✕** heißt „jetzt nicht“: Eselsohr kommt beim nächsten Start wieder.
- **„Verstanden“** heißt „nie wieder von selbst“: Eselsohr sagt einen trockenen Satz, knickt sein Ohr zum Gruß und rutscht weg.
  - Kopfrechnen: „Der Taschenrechner bleibt in der Tasche.“
  - Farbwörter: „Lies nicht, was da steht. Ich weiß, schwierig.“
  - Zahlen merken: „Ich hätte mir's aufgeschrieben. Aber gut.“
- Ein „?“-Knopf im Spielkopf holt es jederzeit zurück.
- Nie während einer Runde, nie ungefragt nach „Verstanden“. Bei „weniger Bewegung“ ohne Animation.

Struktur:
```
maskottchen/
  domain/
    begleitung.js             Aggregate Root: wann Eselsohr erscheint; je Spiel offen | verstanden
    kenntnis-repository.js    Port
  application/
    maskottchen-service.js    sollErscheinen(spiel), verstanden(spiel), spaeter(spiel)
  infrastructure/
    local-storage-kenntnis-repository.js
  ui/
    eselsohr.js               SVG-Figur, Posen: winkt, erklärt, knickt Ohr, rutscht weg
    sprechblase.js            Regeln, ✕, „Verstanden“
    stil.css
```

Die Regeltexte gehören den Spielen und stehen deshalb im Steckbrief. `maskottchen` kennt die Spiele nur per Schlüssel. Das Menü in `training/ui` verbindet beide über ihre Application Services.

## Reihenfolge

| Schritt | Was | Dauer (grob) |
|---|---|---|
| 0 | Warten, bis `kassensturz/` committet ist | – |
| 1 | Steckbrief pro Spiel, Uhr in die Runde, ein `SpielService`, Liste `SPIELE` (noch in den heutigen Ordnern) | 20–30 Min. |
| 2 | Runden-Gerüst für die UI, `esc` nach `shared/html.js` | 15–25 Min. |
| 3 | Ein Umzug mit `git mv` nach `training/` und `wissen/`, Imports, Testpfade, CLAUDE.md | 15–20 Min. |
| 4 | Regeltexte und Sprüche in die Steckbriefe (Entwürfe, Nutzerin prüft) | 15 Min. |
| 5 | `maskottchen`: Domain, Service, Repository | 20 Min. |
| 6 | Figur und Sprechblase, Animationen | 30–40 Min. |
| 7 | Einbau ins Menü, Test-Szenario „Maskottchen“ | 20 Min. |

Nach jedem Schritt laufen die Browser-Tests.

## Offen

- Passt „Eselsohr“ als Figur, oder lieber eine andere?
- Bewusst nicht geplant: Regeln und Info-Texte in eine Datei mischen; ein generisches „Super-Spiel“ für alle.
