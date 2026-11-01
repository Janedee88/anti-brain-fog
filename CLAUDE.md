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

- `kopfrechnen`, `farbwoerter`, `zahlen-merken`, `blitz-erkennen`, `schach-lernen`: je ein Spiel mit eigener Domäne (vier Stufen, Ergebnis, Info-Text).
- `anti-brain-fog`: nur die Oberfläche (Menü), die die Spiele zusammenstellt.
- `tipps`: kleine Alltags-Hacks (Lernen, Schlaf, Fokus). Nur aufnehmen, was zur Forschung passt, sonst mit „kann“ formulieren.
- `zitate`: Zitate am Seitenrand. Nur Zitate aufnehmen, deren Urheber sicher ist; unbelegte als „sinngemäß“ kennzeichnen.
- `shared/training`: Stufen, Bewertung, Bestwerte und Ergebnis-Speicher, die alle Spiele teilen.
- `verlauf`: alle gespielten Runden mit Veränderung, Notizen und Diagramm. Liest nur die Ergebnisse aus `shared/training`.
