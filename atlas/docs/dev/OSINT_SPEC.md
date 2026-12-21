# ATLAS – Recherche-Erweiterung (Public Intelligence): verbindliche Bauanleitung

Der Globus ist die räumliche Oberfläche eines verknüpften Informationssystems über **Unternehmen, Organisationen,
Behörden, Institutionen, öffentliche Funktionsträger, Gebäude, Projekte, öffentliche Aufträge und Dokumente**.
Diese Datei legt Datenmodell, Konnektor-Vertrag und HTTP-Schnittstelle fest. Sie ist für Server, Oberfläche und
Unteragenten bindend.

## 1. Unverrückbare Regeln

1. **Nichts erfinden.** Jede Angabe (Fakt) und jede Beziehung trägt Quelle, Quell-URL und Abrufzeit. Ohne Quelle kein
   Eintrag. Keine Beispiel- oder Platzhalterdaten.
2. **Nur rechtmäßig zugängliche Quellen über erlaubte Wege** (dokumentierte APIs, offene Downloads). Verbietet eine
   Quelle automatisierte Nutzung oder verlangt sie Vertrag/Entgelt, wird sie **nur verlinkt** (`access: 'link-only'`).
   Keine Umgehung technischer Schranken, keine vorgetäuschten Browser-Kennungen, Rate-Limits einhalten.
3. **Personen nur in öffentlicher beruflicher oder institutioneller Funktion** (Mandat, Amt, Organfunktion,
   veröffentlichte Nebentätigkeit, Autorenschaft, Erfinderbenennung). **Nie:** private Wohnadressen, private
   Kontaktdaten, Geburtsdaten, Familienbeziehungen, Fotos/Gesichtserkennung, Bewegungsprofile, geleakte Daten.
   Der Speicher erzwingt das technisch (Abschnitt 3, „Personenfilter").
4. **Personen werden nie allein über den Namen zusammengeführt.** Zusammenführung nur über identische starke
   Kennung (Abschnitt 2). Namensgleichheit erzeugt höchstens einen **offenen Abgleichsvorschlag**, den der Nutzer
   bestätigt oder verwirft.
5. **Eine Verbindung ist kein Hinweis auf Fehlverhalten.** Texte der Oberfläche und Berichte bleiben beschreibend;
   keine wertenden Bezeichnungen, keine Kausalbehauptungen.
6. **Belegt und unbestätigt bleiben getrennt** (`verification`), sichtbar in Graph, Dossier und Bericht.
7. **Datenminimierung und Korrektur:** nur speichern, was der Nutzer öffnet/anheftet; Einträge lassen sich lokal
   löschen, ausblenden und mit eigener Anmerkung versehen; jede Angabe zeigt ihr Abrufdatum (Aktualitätsprüfung).
8. Wohngebäude: nur sachliche Gebäudeangaben. **Keine Zuordnung von Bewohnern.**

## 2. Datenmodell (SQLite, `server/lib/db.mjs`)

Tabellen: `entity`, `entity_alias`, `entity_xref`, `entity_fact`, `relation`, `entity_fts`, `match_candidate`,
`doc`, `doc_page`, `doc_fts`, `doc_claim`, `project`, `project_item`, `watch`, `change_log`.

**Entitätstypen** (`entity.type`): `company`, `organisation` (Verband, Verein, Partei, Stiftung, NGO), `authority`
(Behörde, Gebietskörperschaft, öffentliche Stelle), `institution` (Hochschule, Forschungseinrichtung), `person`
(nur öffentliche Funktion), `building`, `project` (Bau-/öffentliches Projekt), `place` (Stadt, Land), `patent`,
`contract` (öffentlicher Auftrag/Bekanntmachung), `publication`, `event`.

**Interne ID:** `e_` + 12 Hex-Zeichen, stabil. **Starke Kennungen** (`entity_xref.scheme`): `lei`, `wikidata`,
`ror`, `openalex`, `sec-cik`, `isin`, `de-hr` (Form `HRB 6684@München`), `lobbyregister-de`, `eu-tr`,
`aw-politician`, `aw-party`, `dip-person`, `bundestag-fraktion`, `ted-notice`, `ted-org`, `usaspending-recipient`,
`crossref-doi`, `osm`, `alkis-hh`, `iso3166-1`, `geonames`. Neue Schemata nur mit eindeutiger, amtlich oder vom
Register vergebener Kennung.

**Fakt** (`entity_fact`): `prop`, `value` (Text oder JSON), `unit`, `lang`, `source`, `source_url`, `stated_on`
(Stand laut Quelle), `valid_from`, `valid_to`, `retrieved_at`. Gebräuchliche `prop`: `legalName`, `legalForm`,
`status`, `jurisdiction`, `registeredAddress`/`hqAddress` (nur Geschäftsadressen juristischer Personen),
`foundingDate`, `website`, `industry`, `employees`, `revenue`, `totalAssets`, `description`, `registerEntry`,
`lobbyBudget`, `fieldsOfInterest`; für Personen ausschließlich `role`, `mandate`, `party`, `fraction`, `committee`,
`publicOffice`, `sidejob`, `profileUrl`, `description`, `occupation`.

**Beziehung** (`relation`): `type`, `src`, `dst`, `source`, `source_url`, `source_ref`, `stated_on`, `valid_from`,
`valid_to`, `verification`, `confidence` (0–1), `note`, `data`, `retrieved_at`.
Typen: `LEITET`, `GRUENDETE`, `IST_BETEILIGT_AN`, `IST_TOCHTER_VON`, `BESITZT`, `INVESTIERTE_IN`, `ENTWICKELTE`,
`FINANZIERTE`, `BEAUFTRAGTE`, `ERHIELT_AUFTRAG`, `GEHOERT_ZU`, `VERTRITT`, `VEROEFFENTLICHTE`, `PATENTIERTE`,
`SITZ_IN`. Richtung: `src` –TYP→ `dst` (z. B. Tochter –IST_TOCHTER_VON→ Mutter; Auftraggeber –BEAUFTRAGTE→
Auftragnehmer; Person –LEITET→ Organisation; Mitglied –GEHOERT_ZU→ Organisation).
`verification`: `belegt` (Primärquelle: Register, Behörde, Parlament), `berichtet` (Sekundärquelle mit Nachweis,
z. B. Wikidata mit Referenz), `unbestaetigt` (ohne Nachweis oder nur möglicher Treffer).

## 3. Speicher (`server/osint/store.mjs`)

- `upsertBundle(bundle)` → `{id, created, candidates}`: Zusammenführung **nur** über `xrefs`. Zeigen die Kennungen
  eines Bündels auf zwei verschiedene vorhandene Entitäten, wird nicht zusammengeführt, sondern ein
  Abgleichsvorschlag angelegt. Nach dem Anlegen werden Vorschläge berechnet (gleicher Typ, normalisierter Name
  sehr ähnlich, Land gleich oder unbekannt) – nie automatisch zusammengeführt.
- **Personenfilter:** für `type: 'person'` werden nur die oben genannten `prop` gespeichert; Adressen, Koordinaten,
  Geburtsdaten, Kontaktdaten und Bild-URLs werden verworfen; als Beziehungstypen sind nur `LEITET`, `GRUENDETE`,
  `GEHOERT_ZU`, `VERTRITT`, `VEROEFFENTLICHTE`, `PATENTIERTE`, `IST_BETEILIGT_AN` (nur mit `belegt`) zulässig.
- Suche über `entity_fts` (Trigramm: unscharf, Teilwörter) plus exakte Kennungssuche.

## 4. Konnektor-Vertrag (`server/osint/connectors/<id>.mjs`)

```js
export const connector = {
  id: 'gleif', name: 'GLEIF – Global LEI Index', homepage: 'https://www.gleif.org/',
  license: 'CC0 1.0', attribution: 'GLEIF', access: 'api',      // 'api' | 'link-only'
  types: ['company'],           // Entitätstypen, die er findet
  schemes: ['lei'],             // Kennungen, über die fetch() arbeitet
  personal: false,              // true, wenn Personen (öffentliche Funktion) geliefert werden
  hosts: { 'api.gleif.org': { minIntervalMs: 1100, concurrency: 1 } },   // Höflichkeitsgrenzen
  config: [],                   // optionale Einstellungen wie bei source.config
  async search(ctx, q, { limit = 10, types } = {}) { return [/* Hit */]; },
  async fetch(ctx, ref) { return {/* Bundle */}; },             // ref = {scheme, value}
  async expand(ctx, ref, what) { return {/* Bundle */}; },      // optional, z. B. what = 'children'
  links(q) { return [{ label, url }]; },                        // optional: Direktverweise (link-only-Quellen)
};
```
`ctx = { fetchJson, fetchText, fetchUp, config, log }` (wie bei Datensätzen; nie an `fetcher.mjs` vorbei).

**Hit:** `{ ref:{scheme,value}, type, name, subtitle?, country?, lat?, lon?, url, source }` – `url` ist die
öffentliche Seite des Eintrags bei der Quelle.

**Bundle:**
```js
{ source, sourceUrl, retrievedAt,
  entity: { type, name, descr?, country?, lat?, lon?, aliases?: [{alias, lang?}], xrefs: [{scheme, value}] },
  facts: [{ prop, value, unit?, lang?, statedOn?, validFrom?, validTo?, sourceUrl? }],
  relations: [{ type, dir: 'out'|'in', other: { type, name, country?, descr?, xrefs: [{scheme, value}] },
                statedOn?, validFrom?, validTo?, verification, confidence?, sourceUrl?, sourceRef?, note? }],
  documents: [{ title, url, kind, date? }],     // nur Verweise auf öffentliche Dokumente
  links: [{ label, url }] }
```
`other` wird als Stummel angelegt (Name, Typ, Kennungen) und erst beim Öffnen vollständig geladen. `other` ohne
starke Kennung ist erlaubt, wird dann aber nur über exakt denselben Quellverweis wiedererkannt
(`xrefs: [{scheme: '<connector>-ref', value: '<stabile Quell-ID>'}]` verwenden, wenn die Quelle eine ID vergibt).

Test eines Konnektors ohne Server: `NODE_USE_ENV_PROXY=1 node scripts/try-osint.mjs <id> search "Siemens"` bzw.
`… <id> fetch <scheme> <value>`; die Ausgabe zeigt Treffer, Fakten und Beziehungen und prüft die Form.

## 5. HTTP-Schnittstelle (`server/api/osint.mjs`)

| Route | Zweck |
|---|---|
| `GET /api/osint/connectors` | Konnektoren mit Zugang, Lizenz, Typen |
| `GET /api/osint/search?q&types&sources&limit` | `{q, local:[Hit+id], remote:[{source, hits, error?}], links:[{source,label,url}]}` |
| `POST /api/osint/import` `{source, ref}` | Eintrag holen und speichern → `{id}` |
| `GET /api/osint/entity/:id` | Dossier: Entität, Kennungen, Fakten, Beziehungen, Vorschläge, Dokumente, Links |
| `POST /api/osint/entity/:id/refresh` | erneut aus allen passenden Quellen laden |
| `POST /api/osint/entity/:id/expand` `{source, what}` | Knoten erweitern |
| `POST /api/osint/entity/:id/note` `{text}` | eigene Anmerkung/Korrektur (Quelle „Nutzer") |
| `DELETE /api/osint/entity/:id` | lokal löschen |
| `GET /api/osint/graph?ids&depth&types&at` | `{nodes, edges}` für den Beziehungsgraphen |
| `GET /api/osint/path?from&to&max` | kürzeste Verbindungen zwischen zwei Entitäten |
| `GET /api/osint/matches`, `POST /api/osint/matches` `{a,b,decision}` | Abgleichsvorschläge: `merge` / `reject` |
| `GET/POST /api/osint/projects`, `…/:id`, `…/:id/items`, `…/:id/report` | Recherche-Arbeitsbereich und Bericht |
| `GET/POST/DELETE /api/osint/watches`, `GET /api/osint/changes` | Beobachtung und Änderungsprotokoll |
| `GET /api/osint/stats` | Zähler |

## 6. Oberfläche (`web/src/intel/`)

Fenster „Recherche": Suche (alle Quellen, mit Quellenfilter) · Dossier einer Entität (Fakten mit Quelle und Datum,
Beziehungen, Dokumente, Direktverweise) · Beziehungsgraph (Cytoscape; Filter nach Typ, Nachweisstufe, Stichtag;
Knoten erweitern; gemeinsame Verbindungen) · Arbeitsbereich (Projekte, angeheftete Entitäten, Notizen, Quellen,
Bericht drucken/PDF) · Änderungen. Entitäten mit Koordinaten erscheinen zugleich als Marker auf dem Globus.

## 7. Kennungsschemata der Konnektoren für den öffentlichen Sektor (DE/EU)

Ergänzt §2 um die Schemata der Konnektoren `abgeordnetenwatch`, `lobbyregister-de`, `bundestag-dip`, `ted`
(`registers` ist nur ein Verweis-Konnektor und hat keine Kennungen). abgeordnetenwatch.de vergibt je Entitätsart
eigene Nummernkreise, deshalb gibt es kein gemeinsames Schema `abgeordnetenwatch`, sondern eines je Art.

| Schema | Wert (Beispiel) | Art |
|---|---|---|
| `aw-parliament` | Parlaments-ID bei abgeordnetenwatch.de (`5` = Bundestag) | stark |
| `aw-committee` | Ausschuss-ID je Wahlperiode (`6113`) | stark |
| `aw-fraction` | Fraktions-ID je Wahlperiode (`421`) | stark |
| `bundestag-mdb` | Abgeordneten-ID der Bundestagsverwaltung (`11002735`) | stark |
| `dip-drucksache` | DIP-Dokument-ID einer Drucksache (`223842`) | stark |
| `dip-plenarprotokoll` | DIP-Dokument-ID eines Plenarprotokolls (`5835`) | stark |
| `bt-drucksache` | Drucksachennummer des Bundestages, Wahlperiode/Nummer (`19/6329`) | stark |
| `br-drucksache` | Drucksachennummer des Bundesrates, Nummer/Jahr (`312/24`) | stark |
| `ted-org` | Kennung aus TED-Bekanntmachungen, nur `VAT:<USt-IdNr. ohne Leerzeichen>` (Muster des Landes der Stelle, Griechenland `EL`) oder `LEITWEG:<Leitweg-ID>` (nur DE) – anderes freies Kennungsfeld wird verworfen | stark |
| `abgeordnetenwatch-ref` | `sidejob-organization/<id>` (Organisation aus veröffentlichten Nebentätigkeiten) | Quellverweis |
| `lobbyregister-de-ref` | `<R-Nr>:<Nachname, Vorname>` (gesetzliche Vertretung), `<R-Nr>:vertretung:<Name>`, `<R-Nr>:auftraggeber:<Name>`, `<R-Nr>:auftragnehmer:<Name>` | Quellverweis |
| `bundestag-dip-ref` | `urheber:<Bezeichnung>`, `ressort:<Bezeichnung>` (Urheber bzw. federführendes Ressort laut DIP) | Quellverweis |
| `ted-ref` | `<Bekanntmachungsnr.>:buyer:<Name>` bzw. `…:winner:<Name>` (Stelle ohne eindeutige Kennung) | Quellverweis |
| `ror` | ROR-ID ohne URL, 9 Zeichen, Kleinbuchstaben (`00g30e956`; Form wie Wikidata P6782) – `ror`, `openalex`, `crossref`, `wikidata` | stark |
| `openalex` | OpenAlex-Schlüssel ohne URL (`I159176309`, `F4320320879`; Form wie Wikidata P10283), bei Einrichtungen und Förderern zusätzlich zum typisierten Schema – `openalex`, `wikidata` | stark |
| `openalex-institution` | OpenAlex-Einrichtung (`I159176309`) | stark |
| `openalex-funder` | OpenAlex-Förderer (`F4320320879`) | stark |
| `openalex-author` | OpenAlex-Autorenprofil (`A5011461272`); algorithmisch gebildet – Personen nur über identische ID oder ORCID iD zusammengeführt | stark |
| `openalex-work` | OpenAlex-Werk (`W2159974629`) | stark |
| `doi` | DOI in Kleinbuchstaben ohne `https://doi.org/` (`10.1038/nature12373`) – `openalex`, `crossref` | stark |
| `orcid` | ORCID iD mit gültiger Prüfziffer (`0000-0001-7923-0519`) – `openalex`, `crossref` | stark |
| `crossref-funder` | Funder ID der Open Funder Registry in DOI-Form (`10.13039/501100001659`) – `ror`, `openalex`, `crossref` | stark |
| `isni` | ISNI, 16 Zeichen ohne Leerzeichen (`0000000122872617`) – `ror` | stark |
| `grid` | GRID-ID (`grid.9026.d`; Bestand seit 2021 eingefroren) – `ror`, `openalex`, `wikidata` | stark |
| `uei` | Unique Entity ID aus SAM.gov, 12 Zeichen (`XFJMYSYFJEK4`); die frühere DUNS-Nummer ist nur ein Fakt – `usaspending` | stark |
| `usaspending-award` | von USAspending gebildete Auftrags-ID (`CONT_AWD_W31P4Q24C0022_9700_-NONE-_-NONE-`), nur Beschaffung (Aufträge, Rahmenverträge) | stark |
| `usaspending-ref` | `agency:<Kürzel>` (US-Bundesbehörde, `agency:department-of-defense`), `recipient:<Empfänger-ID>` (Empfänger ohne UEI, `recipient:870ec9da-4d74-f60f-0ae9-096b45a391d7-R`) | Quellverweis |

Quellverweise (`-ref`) gelten nur innerhalb ihrer Quelle und werden nie über den Namen mit anderen Einträgen
zusammengeführt; Personen aus dem Lobbyregister sind immer an die Registernummer des Eintrags gebunden.
