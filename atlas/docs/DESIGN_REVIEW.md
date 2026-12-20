# DESIGN_REVIEW — Drei Designrichtungen im Vergleich

Stand 20.12.2026. Alle drei Richtungen sind in der Anwendung gebaut und unter *Einstellungen → Erscheinungsbild*
umschaltbar. Die Aufnahmen unten zeigen dieselbe Szene (Europa bei Nacht, Länderdossier Deutschland, Ebenenliste,
Legende, Ereignisliste, Zeitleiste) bei 1600 × 900 Punkten mit doppelter Pixeldichte. Es sind echte Bildschirmfotos
der laufenden Anwendung mit echten Daten, keine Entwürfe.

| Richtung | Aufnahme | Akzent | Beschriftungen | Zahlen |
|---|---|---|---|---|
| **Orbital** (Standard) | `docs/design/orbital.jpg` | Cyan | schmale Versalien, gesperrt | IBM Plex Mono |
| **Terminal** | `docs/design/terminal.jpg` | Bernstein | durchgehend Festbreitenschrift | IBM Plex Mono |
| **Observatory** | `docs/design/observatory.jpg` | Blau | normale Schreibweise, Inter | IBM Plex Mono |

## Bewertungsmaßstab
Aus der Vorgabe abgeleitet: (1) Lesbarkeit bei hoher Informationsdichte, (2) klare Hierarchie zwischen Beschriftung,
Wert und Zustand, (3) Zustandsfarben dürfen nicht mit der Akzentfarbe verwechselt werden, (4) der Globus bleibt das
hellste und wichtigste Element, (5) Anmutung eines professionellen Lagezentrums ohne Neon, Verläufe, starke Rundungen
oder Zierelemente.

## Orbital
**Stärken.** Die schmalen Versalien trennen Beschriftungen eindeutig von Werten; dadurch trägt die Ebenenliste lange
Namen bei gleicher Breite am weitesten aus („Polarlicht-Wahrscheinlichkeit" passt vollständig). Cyan als einzige
Akzentfarbe ist von allen Zustandsfarben (Grün = live, Bernstein = verzögert, Blau = periodisch, Rot = Störung)
unterscheidbar. Die feinen Eckmarken der Fenster geben die gewünschte „Instrument"-Anmutung, ohne Fläche zu kosten.
**Schwächen.** Gesperrte Versalien sind bei sehr langen Gruppenüberschriften schwerer zu lesen als normale
Schreibweise; in Fließtexten (Hinweise, Quellenangaben) wird deshalb bewusst die normale Schrift verwendet. Der
Cyan-Akzent liegt farblich nahe am Ozeanblau des Tagglobus – Markierungen auf dem Globus nutzen darum Rot/Bernstein.
**Urteil.** Erfüllt alle fünf Maßstäbe; beste Dichte bei bester Hierarchie.

## Terminal
**Stärken.** Sehr eigenständig, erinnert am stärksten an ein Handelsterminal; Zahlenkolonnen stehen exakt
untereinander, was Tabellen mit vielen Kennzahlen ruhig macht.
**Schwächen.** Festbreitenschrift braucht rund 15 % mehr Breite: In der Ebenenliste werden mehr Namen abgeschnitten
(„Polarlicht-Wahrscheinlic…", „Raketenstarts: bevorste…"). Der Bernstein-Akzent ist von der Zustandsfarbe
„VERZÖGERT" kaum zu unterscheiden – ein aktiver Schalter und eine verzögerte Quelle sehen gleich aus; das verletzt
Maßstab 3. Bei der Prüfung fiel außerdem auf, dass der Fenstertitel „LÄNDERDOSSIER" seine Umlautpunkte verlor
(Zeilenhöhe 1 schnitt sie ab) – behoben (Zeilenhöhe der Fenstertitel erhöht, betrifft alle Richtungen).
**Urteil.** Als Alternative für zahlenlastige Arbeit sinnvoll, als Standard wegen der Farbverwechslung ungeeignet.

## Observatory
**Stärken.** Ruhigste Variante; normale Schreibweise liest sich am schnellsten, die Fenster wirken wie eine
wissenschaftliche Fachanwendung. Gut für lange Sitzungen und für den Kinomodus auf einem zweiten Bildschirm.
**Schwächen.** Beschriftungen und Werte liegen typografisch näher beieinander, die Hierarchie ist schwächer
(„Hauptstadt" und „Berlin" unterscheiden sich fast nur durch die Farbe). Der blaue Akzent ist der Zustandsfarbe
„PERIODISCH" ähnlich. Die Anmutung ist eher „Produkt" als „Lagezentrum".
**Urteil.** Gute, zurückhaltende Zweitvariante; für die verlangte Missionskontroll-Anmutung zu weich.

## Entscheidung
**Orbital ist Standard.** Terminal und Observatory bleiben als umschaltbare Varianten erhalten, weil sie für
bestimmte Arbeitsweisen (Zahlenarbeit bzw. ruhige Dauersicht) echte Vorteile haben.

## Aus der Prüfung abgeleitete Änderungen
- Fenstertitel: Zeilenhöhe erhöht, damit Umlaute in Versalien nicht abgeschnitten werden (erledigt).
- *Terminal*: Zustandsfarbe „verzögert" von Goldgelb nach Zitronengelb verschoben, damit sie sich vom
  Bernstein-Akzent abhebt (erledigt; die Aufnahme oben zeigt noch den Stand davor).
- Offen: In *Observatory* Beschriftungen eine Stufe kleiner und heller setzen, um die Hierarchie zu stärken.
- Offen: Prüfung auf echter Grafikhardware und auf einem 4K-Bildschirm (hier nur per Software-Darstellung möglich).
