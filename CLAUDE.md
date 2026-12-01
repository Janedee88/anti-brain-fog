# Karteikarten-App

Lern-App mit Karteikarten und Spaced Repetition. Sprache im Projekt: Deutsch.

## Ziel und Technik

- Läuft **offline** auf Mac und Handy: eine PWA (installierbare Web-App mit Service Worker), reines JavaScript, **kein Server**.
- Daten liegen lokal auf dem Gerät (Browser-Speicher). Abgleich zwischen Geräten erst einmal per Export/Import.
- Eine Cloud-Synchronisation mit Server kann später nachgerüstet werden. Deshalb Speicherzugriff immer über Repositories kapseln, damit sich die Infrastruktur austauschen lässt.
- Kein Build-Werkzeug, solange es nicht nötig ist. Lokal testen über `python3 server.py` (Port 8000, ohne Browser-Zwischenspeicher).

## Architektur: Domain-Driven Design

Die Fachlogik liegt in `src/` und ist nach Bounded Contexts sortiert:

```
src/
  <kontext>/
    domain/          Entities, Value Objects, Aggregate, Domain Services, Domain Events, Repository-Schnittstellen (Ports)
    application/     Anwendungsfälle (Application Services), orchestrieren die Domäne
    infrastructure/  Technik: Browser-Speicher, später Server-Sync; setzt die Ports um
    ui/              Bildschirme und Bedienung im Browser, spricht nur mit den Application Services
  shared/            nur technische Kleinigkeiten, die alle Kontexte teilen
```

Regeln:
- Abhängigkeiten zeigen nach innen: `ui` → `application` → `domain`. `infrastructure` implementiert Ports aus `domain`. Die Domäne importiert nichts aus den anderen Schichten.
- Fachregeln gehören in `domain/`, nie in `ui/` oder `infrastructure/`.
- Jedes Aggregate hat genau eine Aggregate Root; Änderungen laufen nur über sie.
- Ein Repository pro Aggregate Root: Schnittstelle in `domain/`, Umsetzung in `infrastructure/`.
- Kontexte greifen nicht in die Domänenklassen anderer Kontexte. Sie sprechen über Domain Events oder über Application Services und verweisen sich nur per ID.
- Namen aus der Fachsprache (Ubiquitous Language), auf Deutsch, z. B. Branche, Karteikarte, Stufe, Lernfortschritt.
- Welche Bounded Contexts es gibt, wird gemeinsam festgelegt, bevor Code entsteht.

## Arbeitsweise

- Kleine Schritte: pro Auftrag eine Sache. Nicht mehr bauen, als gefragt wurde.
- Vor größeren Umbauten kurz den Plan nennen und bestätigen lassen.

## Aktuelle Kontexte

- `kopfrechnen`, `farbwoerter`, `zahlen-merken`, `blitz-erkennen`, `kassensturz`, `blitz-brett`, `feldfarben`, `schach-lernen`: je ein Spiel mit eigener Domäne (vier Stufen, Ergebnis, Info-Text). Kassensturz rechnet Geld in ganzen Cent und zeigt vor Stufe 1 ein Tipp-Fenster. Blitz-Brett (Stellung kurz merken, Figur wiederfinden) und Feldfarben-Sprint (hell oder dunkel, von farbigem Brett bis blind) nutzen Figuren und Felder aus `schach-lernen/domain`.
- `schach-lernen`: vier Stufen vom Ziehen bis zum Mattsetzen (Bewegen · Schach! · Sonderzüge und Spielende · Matt setzen), Texte für Erwachsene ohne Schachkenntnis.
  - `domain/regeln.js`: die vollständigen Schachregeln (Schach, Fesselung, Rochade, en passant, Umwandlung, Matt, Patt), geprüft mit Perft. `domain/zuege.js` bleibt für Stufe 1 (eine Figur ohne Könige).
  - `domain/aufgaben.js` erzeugt jede Aufgabe zufällig und rechnet die Lösung mit den Regeln aus; `domain/erklaerung.js` bewertet die Antwort und erklärt sie (Text und Pfeile).
  - Eine Runde hat 8 Aufgaben, jede Stufe mischt eine der vorigen unter; Fehler kommen am Ende noch einmal (zählen nicht) und werden Karteikarten in der Kategorie „Schach“ (`infrastructure/karteikarten-ablage.js`, das Brett zeichnet `ui/brett-bild.js`).
  - Erst sehen, dann tun: vor einer neuen Stufe stehen ihre Lektionen (`domain/lektionen.js`), in jeder Aufgabe „📖 Regel“ bzw. „▶ Beispiel“ (`ui/brett-film.js` spielt beide ab).
  - Ergebnisse tragen `regelwerk: 2`. Ältere Runden der Stufen 2 bis 4 (damals nur Ziehen) zählt der Ergebnis-Speicher zu Stufe 1.
  - Rätsel des Tages (`application/tagesraetsel-service.js`, Kachel oben auf der Startseite von Anti Brain Fog): Das Datum ist der Startwert des Zufalls, also für alle gleich. Nur der erste Versuch zählt (Ergebnis `spiel: 'tagesraetsel'`, lichtet den Nebel); dazu eine Serie der Tage in Folge.
- `zehn-finger`: Zehn-Finger-Trainer unter „Zum Lernen“ (nur mit echter Tastatur). Deutsche Tastatur und Finger in `domain/tastatur.js`, Texte je Stufe in `domain/texte.js` (jede Stufe nur ihre Zeichen), falsche Anschläge halten den Cursor an. Schwächen (`zehn-finger.schwaechen`) machen schwache Buchstaben häufiger.
- `gehirn`: Seite „Was im Gehirn passiert“. Sie sammelt aus jedem Spiel die Info-Karte mit `rolle: 'gehirn'` (jedes neue Spiel braucht eine) und zeigt dazu das Allgemeine aus `domain/wissen.js`.
- `anti-brain-fog`: nur die Oberfläche (Menü), die die Spiele zusammenstellt. Der Hintergrund ist eine Nebel-Landschaft, die mit der Tagesklarheit (`--klarheit`, berechnet in `verlauf/domain/klarheit.js`) klarer wird.
- `tipps`: kleine Alltags-Hacks (Lernen, Schlaf, Fokus). Nur aufnehmen, was zur Forschung passt, sonst mit „kann“ formulieren.
- `zitate`: Zitate am Seitenrand. Nur Zitate aufnehmen, deren Urheber sicher ist; unbelegte als „sinngemäß“ kennzeichnen.
- `shared/training`: Stufen, Bewertung, Bestwerte und Ergebnis-Speicher, die alle Spiele teilen. Dazu der Rekord: Krone, Name des Rekordhalters (wird bei jedem neuen Rekord erfragt und im Ergebnis gespeichert) und eine zufällige Feier (`rekord-feier.js`).
- `verlauf`: ein Zettel pro Spiel und Stufe (Bestwert oben, kleines Diagramm, alle Runden mit Veränderung und Notiz); berechnet auch die Klarheit des Tages. Liest nur die Ergebnisse aus `shared/training`.
- `sicherung`: „Mac und iPhone abgleichen“ (unter Verwalten und unten auf der Startseite von Anti Brain Fog). Sichern packt alle Speicher-Schlüssel in eine JSON-Datei (iPhone: Teilen-Menü, Mac: Download); Laden führt zusammen statt zu überschreiben (Regeln in `domain/zusammenfuehren.js`) und behält den alten Stand als `sicherung.vor-dem-laden`. Neue Speicher-Schlüssel dort in `SCHLUESSEL` eintragen, sonst wandern sie nicht mit.
- Schach-Karteikarten: vorn lassen sich Felder antippen (`data-aktion="schach-feld"`), beim Aufdecken werden sie grün/rot/gelb bewertet.
- `karten-bilder`: Bilder und Sticker auf der unteren Kartenhälfte (verschieben, skalieren, drehen; „über dem Text“ oder „Text umfließt“). Fotos werden vor dem Speichern verkleinert.

## Tests

Browser-Tests mit WebKit (nur macOS): `swiftc -O tests/browser/harness.swift -o <ziel> -framework AppKit -framework WebKit`, dann `<ziel> <url> tests/browser/<szenario>.js <bilder-ordner> [breite] [höhe]`. Der Server (`python3 server.py`) muss laufen. Szenarien: Karteikarten, Bilder, Datensicherheit (auf index.html); Anti Brain Fog, Rekord, Schach-Regeln (Perft, Aufgaben-Erzeuger, Rätsel des Tages), Schach-Stufen (inklusive Rätsel des Tages), Neue Spiele (Blitz-Brett, Feldfarben) (auf anti-brain-fog.html); Zehn-Finger (inklusive Wissens-Seite und Hacks, Breite 1280) (auf anti-brain-fog.html); Sicherung (Zusammenführen, Laden, antippbare Schach-Karte, auf index.html).
