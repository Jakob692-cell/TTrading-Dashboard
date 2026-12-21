# LAYER_REGISTRY — Datenebenen

> Automatisch erzeugt am 2026-12-21 18:33 UTC aus dem laufenden ATLAS-Server (`node scripts/gen-layer-registry.mjs`).
> Nicht von Hand bearbeiten – Ebenen werden in `server/sources/*.mjs` (`export const layers`) deklariert.

**292 Ebenen** aus 44 Quellen (zusätzlich berechnete Ebenen im Client, z. B. Tag-Nacht-Grenze).

Statusangaben: LIVE · VERZÖGERT · PERIODISCH AKTUALISIERT · HISTORISCH · GESCHÄTZT · PROGNOSE · OFFLINE · NICHT VERFÜGBAR. „Zuletzt erfolgreich" ist der tatsächlich letzte gelungene Abruf des Datensatzes auf dem Rechner, auf dem dieses Dokument erzeugt wurde.

| Kategorie | Ebenen |
|---|---:|
| · · Basis & Referenz | 33 |
| ! · Auffälligkeiten (Event Engine) | 1 |
| A · Weltraum | 5 |
| B · Zivile Luftfahrt | 8 |
| C · Schifffahrt & Handel | 19 |
| D · Wetter | 34 |
| E · Naturereignisse | 14 |
| F · Wirtschaft | 43 |
| G · Immobilien & Bauen | 10 |
| H · Bevölkerung | 26 |
| I · Geopolitik | 14 |
| J · Energie & Rohstoffe | 37 |
| K · Umwelt | 34 |
| L · Internet & Digitales | 5 |
| M · Nachrichten | 5 |
| O · Live-Kameras (Behörden) | 4 |

## · · Basis & Referenz

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Sentinel-2 wolkenfrei 2025 (EOX)<br>`eox-sentinel2-2025` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Sentinel-2 wolkenfrei 2022 (EOX)<br>`eox-sentinel2-2022` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | HISTORISCH | – | – |
| Sentinel-2 wolkenfrei 2019 (EOX)<br>`eox-sentinel2-2019` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | HISTORISCH | – | – |
| Sentinel-2 wolkenfrei 2016 (EOX)<br>`eox-sentinel2-2016` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | HISTORISCH | – | – |
| OpenStreetMap (Standardkarte)<br>`osm-standard` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| OpenTopoMap (topografische Karte)<br>`opentopomap` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| TopPlusOpen (BKG, weltweit)<br>`topplusopen` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| TopPlusOpen Graustufen (BKG, weltweit)<br>`topplusopen-grau` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Meeresboden und Relief (GEBCO, schattiert)<br>`gebco-relief` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Meerestiefen und Höhen (GEBCO, Farbstufen)<br>`gebco-hoehenfarben` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| basemap.de Web Raster (Deutschland, farbig)<br>`basemapde-farbe` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| basemap.de Web Raster (Deutschland, grau)<br>`basemapde-grau` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Hamburg Luftbilder (Frühjahr, Jahrgänge ab 2001)<br>`hamburg-luftbild` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Hamburg Luftbilder (Sommer, Jahrgänge ab 2005)<br>`hamburg-luftbild-sommer` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Hamburg Geobasiskarten (amtliche Stadtkarte)<br>`hamburg-stadtkarte` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Schleswig-Holstein Luftbilder (DOP20)<br>`sh-luftbild` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Satellitenbild VIIRS NOAA-20 (Echtfarben, täglich)<br>`gibs-viirs-noaa20-truecolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Satellitenbild VIIRS NOAA-21 (Echtfarben, täglich)<br>`gibs-viirs-noaa21-truecolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Satellitenbild MODIS Aqua (Echtfarben, täglich)<br>`gibs-modis-aqua-truecolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Satellitenbild MODIS Terra (Echtfarben, Archiv 2000–2026)<br>`gibs-modis-terra-truecolor` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Satellitenbild VIIRS Suomi NPP (Echtfarben, Archiv 2015–2026)<br>`gibs-viirs-snpp-truecolor` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Falschfarbenbild VIIRS NOAA-20 (Bänder M11-I2-I1)<br>`gibs-viirs-noaa20-falsecolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Falschfarbenbild MODIS Aqua (Bänder 7-2-1)<br>`gibs-modis-aqua-falsecolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Sentinel-2 hochaufgelöst (HLS S30, 30 m, täglich)<br>`gibs-hls-sentinel2` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Landsat 8/9 hochaufgelöst (HLS L30, 30 m, täglich)<br>`gibs-hls-landsat` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Blue Marble mit Relief und Meerestiefen (2004)<br>`gibs-bluemarble-relief` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Blue Marble (August 2004)<br>`gibs-bluemarble` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Erde bei Nacht – Black Marble 2016<br>`gibs-blackmarble-2016` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Erde bei Nacht – Black Marble 2012<br>`gibs-blackmarble-2012` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Nachtlichter täglich (VIIRS Day/Night-Band, NOAA-20)<br>`gibs-nightlights-daily` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Nachtlichter korrigiert und lückengefüllt (Black Marble, NOAA-20)<br>`gibs-nightlights-gapfilled` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Küstenlinien (Überlagerung)<br>`gibs-coastlines` | raster | NASA GIBS – Global Imagery Browse Services | PERIODISCH AKTUALISIERT | – | – |
| Wikipedia-Artikel in der Umgebung<br>`wiki-umgebung` | points | Wikipedia | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:29 UTC |

## ! · Auffälligkeiten (Event Engine)

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Auffälligkeiten<br>`atlas-auffaelligkeiten` | points | ATLAS Event Engine (berechnet aus integrierten Quellen) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:32 UTC |

## A · Weltraum

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Satelliten (berechnete Echtzeit-Positionen)<br>`satellites` | custom:satellites | CelesTrak (Dr. T.S. Kelso) — GP-Bahnelemente | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:22 UTC |
| Boliden (Feuerkugeln) seit 1988<br>`jpl-boliden` | points | NASA/JPL – Boliden und erdnahe Vorbeiflüge (SSD/CNEOS) | HISTORISCH | HISTORISCH | 2026-12-21 10:09 UTC |
| Raketenstarts: bevorstehend<br>`ll2-starts-bevorstehend` | points | Launch Library 2 (The Space Devs) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:27 UTC |
| Raketenstarts: zuletzt erfolgt<br>`ll2-starts-letzte` | points | Launch Library 2 (The Space Devs) | VERZÖGERT | VERZÖGERT | 2026-12-21 17:49 UTC |
| Polarlicht-Wahrscheinlichkeit<br>`aurora` | grid | NOAA Space Weather Prediction Center (SWPC) | PROGNOSE | PROGNOSE | 2026-12-21 18:32 UTC |

## B · Zivile Luftfahrt

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Flugverkehr live (Umkreis der Kameramitte)<br>`adsbfi-flugverkehr` | tracks | adsb.fi Open Data | LIVE | LIVE | 2026-12-21 18:33 UTC |
| Flugpassagiere (nationale Airlines)<br>`ind-air-passengers` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Abflüge (registrierte Carrier)<br>`ind-air-departures` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Luftfracht<br>`ind-air-freight` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Eisenbahnnetz<br>`ind-rail-lines` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Weltweiter Flugverkehr (Schnappschuss)<br>`opensky-weltflugverkehr` | tracks | OpenSky Network – weltweite Flugzeugpositionen | VERZÖGERT | noch nicht abgerufen | – |
| Großflughäfen<br>`ourairports-grossflughaefen` | points | OurAirports – offene Flughafendatenbank | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 09:20 UTC |
| Mittlere Flughäfen<br>`ourairports-mittlere-flughaefen` | points | OurAirports – offene Flughafendatenbank | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 09:20 UTC |

## C · Schifffahrt & Handel

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| OpenSeaMap Seezeichen (Überlagerung)<br>`openseamap-seezeichen` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Meerestiefen Europa (EMODnet Bathymetrie)<br>`emodnet-bathymetrie` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Schiffe live: Ostsee/Finnland (AIS)<br>`digitraffic-ais-schiffe` | tracks | Fintraffic Digitraffic – AIS-Schiffspositionen (Ostsee/Finnland) | LIVE | LIVE | 2026-12-21 18:03 UTC |
| Hauptseehäfen Europas (Eurostat)<br>`emodnet-haefen` | points | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC |
| Schiffsverkehrsdichte Europa: alle Schiffstypen<br>`emodnet-schiffsdichte` | raster | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | – | – |
| Schiffsverkehrsdichte Europa: Frachtschiffe<br>`emodnet-schiffsdichte-fracht` | raster | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | – | – |
| Schiffsverkehrsdichte Europa: Tanker<br>`emodnet-schiffsdichte-tanker` | raster | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | – | – |
| Meeresoberflächentemperatur (MUR, 1 km, täglich)<br>`gibs-meerestemperatur` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Meerestemperatur-Anomalie (MUR, täglich)<br>`gibs-meerestemperatur-anomalie` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Meereis-Konzentration (MUR25, täglich)<br>`gibs-meereis` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Meeresspiegel-Anomalie (Altimetrie, Archiv 1992–2019)<br>`gibs-meeresspiegel-anomalie` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Salzgehalt der Meeresoberfläche (SMAP, 8-Tage-Mittel)<br>`gibs-salzgehalt` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Containerumschlag der Häfen<br>`ind-container-traffic` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Linienschifffahrt-Konnektivität (LSCI)<br>`ind-liner-connectivity` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Logistikleistung (LPI)<br>`ind-logistics-performance` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Seegang (Wellenmodell, Punktgitter)<br>`openmeteo-seegang` | points | Open-Meteo (Wettermodelle, CAMS-Luftqualität, Wellenmodelle, ERA5, GloFAS) | GESCHÄTZT | GESCHÄTZT | 2026-12-21 17:20 UTC |
| Meerengen und Kanäle: Schiffsverkehr<br>`portwatch-meerengen` | points | IMF PortWatch – Meerengen und Häfen | VERZÖGERT | OFFLINE | 2026-12-20 20:19 UTC |
| Meerengen und Kanäle: Veränderung zum Vorjahr<br>`portwatch-meerengen-vorjahr` | points | IMF PortWatch – Meerengen und Häfen | VERZÖGERT | OFFLINE | 2026-12-20 20:19 UTC |
| Seehäfen weltweit (Schiffsanläufe)<br>`portwatch-haefen` | points | IMF PortWatch – Meerengen und Häfen | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:27 UTC |

## D · Wetter

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Meteosat GeoColour (Europa/Afrika, alle 10 Minuten)<br>`eumetsat-geocolour` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Meteosat Infrarot 10,5 µm (Europa/Afrika)<br>`eumetsat-infrarot` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Meteosat Infrarot 10,8 µm (Indischer Ozean)<br>`eumetsat-infrarot-indik` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Blitze aktuell (Meteosat Lightning Imager)<br>`eumetsat-blitze` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Wolken weltweit (Infrarot-Komposit, 3-stündlich)<br>`eumetsat-welt-infrarot` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Wolken weltweit (Naturfarben-Komposit, 3-stündlich)<br>`eumetsat-welt-naturfarben` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Wolken weltweit (NOAA-Infrarot-Mosaik, stündlich)<br>`noaa-satellit-infrarot` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Wasserdampf weltweit (NOAA-Mosaik, stündlich)<br>`noaa-satellit-wasserdampf` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Blitzdichte Amerika/Pazifik (NOAA, 15 Minuten)<br>`noaa-blitzdichte` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Regenradar USA (NOAA MRMS)<br>`noaa-radar-usa` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | LIVE | – | – |
| Amtliche Wetterwarnungen Deutschland (DWD)<br>`dwd-warnungen` | polygons | Deutscher Wetterdienst (DWD) – amtliche Warnungen | LIVE | LIVE | 2026-12-21 18:32 UTC |
| Tropische Wirbelstürme weltweit (GDACS)<br>`gdacs-tc-stuerme` | points | GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:02 UTC |
| Wirbelstürme – bisherige Zugbahn (GDACS)<br>`gdacs-tc-zugbahn` | lines | GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:02 UTC |
| Wirbelstürme – prognostizierte Zugbahn (GDACS)<br>`gdacs-tc-prognosebahn` | lines | GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder) | PROGNOSE | PROGNOSE | 2026-12-21 18:02 UTC |
| Wirbelstürme – Positionen mit Zeitangabe (GDACS)<br>`gdacs-tc-bahnpunkte` | points | GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder) | PROGNOSE | PROGNOSE | 2026-12-21 18:02 UTC |
| Wirbelstürme – Unsicherheitskegel (GDACS)<br>`gdacs-tc-kegel` | polygons | GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder) | PROGNOSE | PROGNOSE | 2026-12-21 18:02 UTC |
| Wirbelstürme – Windfelder (GDACS)<br>`gdacs-tc-windfelder` | polygons | GDACS – Tropische Wirbelstürme (Zugbahnen, Prognosekegel, Windfelder) | PROGNOSE | PROGNOSE | 2026-12-21 18:02 UTC |
| GOES-East GeoColor (Amerika, alle 10 Minuten)<br>`gibs-goes-east-geocolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| GOES-West GeoColor (Pazifik, alle 10 Minuten)<br>`gibs-goes-west-geocolor` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| GOES-East Infrarot 10,3 µm (Wolkentemperatur)<br>`gibs-goes-east-infrared` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| GOES-West Infrarot 10,3 µm (Wolkentemperatur)<br>`gibs-goes-west-infrared` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Himawari-9 Infrarot 10,3 µm (Asien/Pazifik)<br>`gibs-himawari-infrared` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Himawari-9 sichtbar 0,64 µm (Asien/Pazifik, nur tags)<br>`gibs-himawari-visible` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Niederschlag weltweit (IMERG, halbstündlich)<br>`gibs-niederschlag-30min` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Niederschlag weltweit (IMERG, Tagesmittel)<br>`gibs-niederschlag-taeglich` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Wolkenobergrenzen-Temperatur (MODIS Aqua, Tag)<br>`gibs-wolkenobergrenze-temperatur` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Wolkenobergrenzen-Druck (MODIS Aqua, Tag)<br>`gibs-wolkenobergrenze-druck` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Wasserdampf in der Luftsäule (MODIS Aqua, Tag)<br>`gibs-wasserdampf` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Blitzhäufigkeit – Klimatologie (TRMM LIS, 1998–2013)<br>`gibs-blitz-klimatologie` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Tropische Wirbelstürme – NHC (Atlantik, Ostpazifik)<br>`nhc-stuerme` | points | NOAA National Hurricane Center (NHC) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:49 UTC |
| Wetterwarnungen USA (NWS, Polygone)<br>`nws-warnungen` | polygons | US National Weather Service (NOAA/NWS) – aktive Warnungen | LIVE | LIVE | 2026-12-21 17:25 UTC |
| Städtewetter (Modell, aktuell)<br>`openmeteo-staedtewetter` | points | Open-Meteo (Wettermodelle, CAMS-Luftqualität, Wellenmodelle, ERA5, GloFAS) | GESCHÄTZT | GESCHÄTZT | 2026-12-21 17:19 UTC |
| Wind an Städten (Modell, aktuell)<br>`openmeteo-staedtewind` | points | Open-Meteo (Wettermodelle, CAMS-Luftqualität, Wellenmodelle, ERA5, GloFAS) | GESCHÄTZT | GESCHÄTZT | 2026-12-21 17:19 UTC |
| Regenradar (Bildfolge 2 Stunden)<br>`rainviewer-radar` | raster | RainViewer – Regenradar-Komposit | LIVE | – | – |

## E · Naturereignisse

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Erdbeben – EMSC (Europa/Mittelmeer, weltweit)<br>`emsc-erdbeben` | points | EMSC – European-Mediterranean Seismological Centre (SeismicPortal) | LIVE | LIVE | 2026-12-21 18:08 UTC |
| Naturereignisse (NASA EONET)<br>`eonet-events` | points | NASA EONET (Earth Observatory Natural Event Tracker) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:26 UTC |
| Aktive Feuer (Satellitendetektion)<br>`fires` | points | NASA FIRMS (Fire Information for Resource Management System) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:09 UTC |
| Katastrophenwarnungen (GDACS)<br>`gdacs-alerts` | points | GDACS (Global Disaster Alert and Coordination System) | LIVE | LIVE | 2026-12-21 18:30 UTC |
| Überflutungsflächen (VIIRS, 3-Tage-Fenster)<br>`gibs-ueberflutung` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Brände und Hitzequellen (VIIRS NOAA-20, 375 m)<br>`gibs-feuer-viirs-noaa20` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Brände und Hitzequellen (VIIRS NOAA-21, 375 m)<br>`gibs-feuer-viirs-noaa21` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Brände und Hitzequellen (MODIS, 1 km, Archiv ab 2002)<br>`gibs-feuer-modis` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Vulkane des Holozäns<br>`gvp-vulkane` | points | Smithsonian Global Volcanism Program (GVP) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 11:57 UTC |
| Laufende Vulkanausbrüche<br>`gvp-eruptionen` | points | Smithsonian Global Volcanism Program (GVP) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 09:52 UTC |
| Vulkanaktivität – Wochenbericht<br>`gvp-wochenbericht` | points | Smithsonian Global Volcanism Program (GVP) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 15:57 UTC |
| Wasserstände (PEGELONLINE)<br>`pegelonline-wasserstand` | points | PEGELONLINE – Wasserstraßen- und Schifffahrtsverwaltung des Bundes (WSV) | LIVE | LIVE | 2026-12-21 18:26 UTC |
| Katastrophenregister (ReliefWeb)<br>`reliefweb-katastrophen` | points | ReliefWeb (UN OCHA) | PERIODISCH AKTUALISIERT | noch nicht abgerufen | – |
| Erdbeben<br>`earthquakes` | points | USGS Earthquake Hazards Program | LIVE | LIVE | 2026-12-21 18:32 UTC |

## F · Wirtschaft

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Euro-Referenzkurse (EZB)<br>`ecb-referenzkurse` | points | Europäische Zentralbank – Euro-Referenzkurse | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:08 UTC |
| Bruttoinlandsprodukt<br>`ind-gdp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| BIP (Kaufkraftparität)<br>`ind-gdp-ppp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| BIP pro Kopf<br>`ind-gdp-pc` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| BIP pro Kopf (KKP)<br>`ind-gdp-pc-ppp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Wirtschaftswachstum (real)<br>`ind-gdp-growth` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Bruttonationaleinkommen pro Kopf<br>`ind-gni-pc` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Inflation (Verbraucherpreise)<br>`ind-inflation` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Arbeitslosenquote<br>`ind-unemployment` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Jugendarbeitslosigkeit (15–24)<br>`ind-youth-unemployment` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Schulden des Zentralstaats<br>`ind-gov-debt-central` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Realzins<br>`ind-real-interest` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Kreditzins (Banken)<br>`ind-lending-rate` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Wechselkurs (Landeswährung je US$)<br>`ind-exchange-rate` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Arbeitsproduktivität (BIP je Erwerbstätigem)<br>`ind-productivity` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Einkommensungleichheit (Gini-Index)<br>`ind-gini` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Einkommensanteil der obersten 10 %<br>`ind-income-top10` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Extreme Armut (internationale Armutsgrenze)<br>`ind-poverty` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Unternehmensgründungen (Dichte)<br>`ind-new-business-density` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Ausländische Direktinvestitionen (Zufluss)<br>`ind-fdi-inflow` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Direktinvestitionen (Zufluss, absolut)<br>`ind-fdi-inflow-usd` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Exporte<br>`ind-exports-gdp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Importe<br>`ind-imports-gdp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Exporte (absolut)<br>`ind-exports-usd` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Importe (absolut)<br>`ind-imports-usd` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Handelsoffenheit<br>`ind-trade-gdp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Leistungsbilanzsaldo<br>`ind-current-account` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Währungsreserven (inkl. Gold)<br>`ind-reserves` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Steuereinnahmen<br>`ind-tax-revenue` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Börsenkapitalisierung<br>`ind-market-cap` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Forschungs- und Entwicklungsausgaben<br>`ind-rd-spending` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Hochtechnologie-Exporte<br>`ind-hightech-exports` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Patentanmeldungen (Inländer)<br>`ind-patent-applications` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Internationale Touristenankünfte<br>`ind-tourism-arrivals` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Rücküberweisungen (empfangen)<br>`ind-remittances` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Bruttoersparnis<br>`ind-gross-savings` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Wirtschaftswachstum (IWF, mit Prognose)<br>`ind-imf-gdp-growth` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Inflation (IWF, mit Prognose)<br>`ind-imf-inflation` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Arbeitslosenquote (IWF, mit Prognose)<br>`ind-imf-unemployment` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Staatsverschuldung (brutto, IWF)<br>`ind-imf-gov-debt` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Staatlicher Finanzierungssaldo (IWF)<br>`ind-imf-budget-balance` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Leistungsbilanz (IWF, mit Prognose)<br>`ind-imf-current-account` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| BIP pro Kopf KKP (IWF, mit Prognose)<br>`ind-imf-gdp-pc-ppp` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |

## G · Immobilien & Bauen

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Hamburg Bodenrichtwertzonen 2026<br>`hamburg-bodenrichtwerte` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Hamburg Denkmalschutz (Denkmalliste)<br>`hamburg-denkmalschutz` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Hamburg Bebauungspläne (Geltungsbereiche)<br>`hamburg-bebauungsplaene` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | PERIODISCH AKTUALISIERT | – | – |
| Hamburg: Gebäude 3D (Liegenschaftskataster)<br>`hh-alkis-gebaeude-3d` | custom:buildings | Freie und Hansestadt Hamburg – Geodaten (LGV, Urban Data Platform) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC |
| Hamburg: Bodenrichtwerte (Zonen mit Wert)<br>`hh-bodenrichtwerte` | polygons | Freie und Hansestadt Hamburg – Geodaten (LGV, Urban Data Platform) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC |
| Hamburg: Denkmäler (mit Sachangaben)<br>`hh-denkmaeler` | polygons | Freie und Hansestadt Hamburg – Geodaten (LGV, Urban Data Platform) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC |
| Hamburg: Bebauungspläne (mit Plandokument)<br>`hh-bebauungsplaene` | polygons | Freie und Hansestadt Hamburg – Geodaten (LGV, Urban Data Platform) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:18 UTC |
| Gebäude 3D (OpenStreetMap)<br>`osm-buildings-3d` | custom:buildings | OpenStreetMap (Overpass API) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:20 UTC |
| Öffentliche Einrichtungen (OpenStreetMap)<br>`osm-einrichtungen` | points | OpenStreetMap (Overpass API) | PERIODISCH AKTUALISIERT | noch nicht abgerufen | – |
| Schleswig-Holstein: Gebäude 3D (Liegenschaftskataster)<br>`sh-alkis-gebaeude-3d` | custom:buildings | Schleswig-Holstein – Geobasisdaten (LVermGeo SH) und Open-Data-Portal | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:21 UTC |

## H · Bevölkerung

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Bebaute Fläche 2018 (GHSL, 10 m)<br>`ghsl-bebauung` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | HISTORISCH | – | – |
| Bevölkerungsdichte 2020 (GPWv4)<br>`gibs-bevoelkerungsdichte` | raster | NASA GIBS – Global Imagery Browse Services | GESCHÄTZT | – | – |
| Bevölkerung<br>`ind-population` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Bevölkerungsdichte<br>`ind-pop-density` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Bevölkerungswachstum<br>`ind-pop-growth` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Geburtenrate<br>`ind-birth-rate` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Sterberate<br>`ind-death-rate` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Fertilitätsrate<br>`ind-fertility` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Nettomigration<br>`ind-net-migration` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Im Ausland geborene Bevölkerung<br>`ind-migrant-stock` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Flüchtlinge nach Herkunftsland<br>`ind-refugees-by-origin` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Flüchtlinge nach Aufnahmeland<br>`ind-refugees-by-asylum` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Altersgruppe 0–14<br>`ind-age-0-14` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Altersgruppe 15–64<br>`ind-age-15-64` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Altersgruppe 65+<br>`ind-age-65-plus` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Lebenserwartung bei Geburt<br>`ind-life-expectancy` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Säuglingssterblichkeit<br>`ind-infant-mortality` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Urbanisierungsgrad<br>`ind-urban-population` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Wachstum der Stadtbevölkerung<br>`ind-urban-growth` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Anteil der größten Stadt<br>`ind-largest-city-share` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Alphabetisierungsrate (Erwachsene)<br>`ind-literacy` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Hochschulbildung (Bruttoeinschulung)<br>`ind-tertiary-enrollment` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Bildungsausgaben (Staat)<br>`ind-education-spending` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Gesundheitsausgaben<br>`ind-health-spending` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Ärztedichte<br>`ind-physicians` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Medianalter (mit UN-Projektion)<br>`ind-median-age` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |

## I · Geopolitik

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Politische Stabilität (WGI)<br>`ind-political-stability` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Regierungseffektivität (WGI)<br>`ind-gov-effectiveness` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Rechtsstaatlichkeit (WGI)<br>`ind-rule-of-law` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Korruptionskontrolle (WGI)<br>`ind-corruption-control` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Mitsprache und Verantwortlichkeit (WGI)<br>`ind-voice-accountability` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Regulierungsqualität (WGI)<br>`ind-regulatory-quality` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Militärausgaben<br>`ind-military-spending` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Militärausgaben (absolut)<br>`ind-military-spending-usd` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Streitkräfte (Personal)<br>`ind-armed-forces` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Frauenanteil im Parlament<br>`ind-women-parliament` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Tötungsdelikte<br>`ind-homicide-rate` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Demokratieindex (V-Dem, elektoral)<br>`ind-democracy-index` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Index der menschlichen Entwicklung (HDI)<br>`ind-human-development` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Reisehinweise der US-Regierung (Stufe 1–4)<br>`usgov-reisehinweise` | points | U.S. Department of State – Travel Advisories | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:22 UTC |

## J · Energie & Rohstoffe

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Offshore-Windparks Europa<br>`emodnet-windparks` | points | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC |
| Offshore-Windparks Europa (Flächen)<br>`emodnet-windpark-flaechen` | polygons | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC |
| Strom-Seekabel (Norwegen, Deutschland, Frankreich)<br>`emodnet-seekabel-strom` | lines | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC |
| Offshore-Pipelines Europa<br>`emodnet-pipelines` | lines | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC |
| Strom: Anteil Erneuerbarer an der Erzeugung (Europa)<br>`strom-ee-anteil-erzeugung` | custom:choropleth | Energy-Charts (Fraunhofer ISE) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:27 UTC |
| Strom: Anteil Erneuerbarer an der Last (Europa)<br>`strom-ee-anteil-last` | custom:choropleth | Energy-Charts (Fraunhofer ISE) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:27 UTC |
| Strom: Import und Export (Handelssaldo, Europa)<br>`strom-handel-saldo` | custom:choropleth | Energy-Charts (Fraunhofer ISE) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:27 UTC |
| Energieverbrauch pro Kopf<br>`ind-energy-use-pc` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Stromverbrauch pro Kopf<br>`ind-electricity-use-pc` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Erneuerbare am Endenergieverbrauch<br>`ind-renewables-share` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Energieimporte netto (Abhängigkeit)<br>`ind-energy-imports` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Fossile Energieträger<br>`ind-fossil-share` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Zugang zu Elektrizität<br>`ind-electricity-access` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Erneuerbare<br>`ind-elec-renewables` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Solar<br>`ind-elec-solar` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Wind<br>`ind-elec-wind` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Wasserkraft<br>`ind-elec-hydro` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Kernenergie<br>`ind-elec-nuclear` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Kohle<br>`ind-elec-coal` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Strommix: Erdgas<br>`ind-elec-gas` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| CO₂-Intensität der Stromerzeugung<br>`ind-elec-carbon-intensity` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Stromerzeugung<br>`ind-elec-generation` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Primärenergieverbrauch<br>`ind-primary-energy` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Erdölförderung<br>`ind-oil-production` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Erdgasförderung<br>`ind-gas-production` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Kohleförderung<br>`ind-coal-production` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Nachgewiesene Erdölreserven<br>`ind-oil-reserves` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Nachgewiesene Erdgasreserven<br>`ind-gas-reserves` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Rohstoffrenten gesamt<br>`ind-resource-rents` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Ölrenten<br>`ind-oil-rents` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Mineralienrenten<br>`ind-mineral-rents` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Brennstoffexporte<br>`ind-fuel-exports` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Erz- und Metallexporte<br>`ind-ores-metals-exports` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| CO₂-Emissionen pro Kopf<br>`ind-co2-per-capita` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| CO₂-Emissionen (jährlich)<br>`ind-co2-total` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| CO₂-Emissionen (kumuliert)<br>`ind-co2-cumulative` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Treibhausgasemissionen gesamt<br>`ind-ghg-total` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |

## K · Umwelt

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Meteosat Staub-RGB (Sahara-Staub, Asche)<br>`eumetsat-staub` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | VERZÖGERT | – | – |
| Oberflächenwasser – Häufigkeit 1984–2021 (JRC)<br>`jrc-oberflaechenwasser` | raster | Basiskarten und thematische Kacheldienste (offene Dienste ohne Schlüssel) | HISTORISCH | – | – |
| Aerosole – optische Dicke (VIIRS NOAA-20, Deep Blue)<br>`gibs-aerosol-aod` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Staub und Rauch – UV-Aerosolindex (OMPS NOAA-20)<br>`gibs-aerosol-index` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Kohlenmonoxid in 500 hPa (AIRS Aqua, Tag)<br>`gibs-kohlenmonoxid` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Stickstoffdioxid NO₂ (TROPOMI, Sentinel-5P)<br>`gibs-stickstoffdioxid` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Schwefeldioxid SO₂ (TROPOMI, Sentinel-5P)<br>`gibs-schwefeldioxid` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Ozon-Gesamtsäule (OMI Aura)<br>`gibs-ozon` | raster | NASA GIBS – Global Imagery Browse Services | PERIODISCH AKTUALISIERT | – | – |
| Methan in 400 hPa (AIRS Aqua, Tag)<br>`gibs-methan` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Landoberflächentemperatur am Tag (VIIRS NOAA-20)<br>`gibs-landtemperatur-tag` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Landoberflächentemperatur in der Nacht (VIIRS NOAA-20)<br>`gibs-landtemperatur-nacht` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Vegetationsindex NDVI (VIIRS NOAA-20, 8 Tage gleitend)<br>`gibs-vegetation-ndvi` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Vegetationsindex EVI (VIIRS NOAA-20, 8 Tage gleitend)<br>`gibs-vegetation-evi` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Schneebedeckung (VIIRS NOAA-20, täglich)<br>`gibs-schneebedeckung` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Landbedeckung (MODIS, IGBP-Klassen, jährlich 2001–2024)<br>`gibs-landbedeckung` | raster | NASA GIBS – Global Imagery Browse Services | HISTORISCH | – | – |
| Bodenfeuchte Oberboden (SMAP L4, Modellanalyse 9 km)<br>`gibs-bodenfeuchte-modell` | raster | NASA GIBS – Global Imagery Browse Services | GESCHÄTZT | – | – |
| Bodenfeuchte Oberboden (SMAP L3, Radiometer 36 km)<br>`gibs-bodenfeuchte-messung` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Oberflächenwasser hochaufgelöst (OPERA DSWx, 30 m)<br>`gibs-oberflaechenwasser` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Chlorophyll im Meer (VIIRS NOAA-20, täglich)<br>`gibs-chlorophyll` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Chlorophyll im Meer (PACE OCI, täglich)<br>`gibs-chlorophyll-pace` | raster | NASA GIBS – Global Imagery Browse Services | VERZÖGERT | – | – |
| Waldfläche<br>`ind-forest-area` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Feinstaubbelastung PM2.5 (Jahresmittel)<br>`ind-pm25` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Erneuerbare Süßwasserressourcen pro Kopf<br>`ind-freshwater-pc` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Wasserstress<br>`ind-water-stress` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Schutzgebiete (Land und Meer)<br>`ind-protected-areas` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Landwirtschaftliche Fläche<br>`ind-agri-land` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Getreideertrag<br>`ind-cereal-yield` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Zugang zu sicherem Trinkwasser<br>`ind-safe-water` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Temperaturabweichung (Jahresmittel)<br>`ind-temp-anomaly` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Jährliche Entwaldung<br>`ind-deforestation` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Baumbedeckungsverlust<br>`ind-tree-cover-loss` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Luftqualität in Städten (CAMS-Modell)<br>`openmeteo-luft-staedte` | points | Open-Meteo (Wettermodelle, CAMS-Luftqualität, Wellenmodelle, ERA5, GloFAS) | GESCHÄTZT | GESCHÄTZT | 2026-12-21 17:19 UTC |
| Feinstaub – Bürgermessungen (Sensor.Community)<br>`sensorcommunity-feinstaub` | points | Sensor.Community – Feinstaub-Bürgermessnetz | LIVE | LIVE | 2026-12-21 17:42 UTC |
| Luftqualität – amtliche Messstationen Deutschland (UBA)<br>`uba-luftmessnetz` | points | Umweltbundesamt – Luftmessnetze der Länder und des UBA | VERZÖGERT | VERZÖGERT | 2026-12-21 18:22 UTC |

## L · Internet & Digitales

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Telekommunikations-Seekabel (europäische Gewässer, offene Daten)<br>`emodnet-seekabel-telekom` | lines | EMODnet Human Activities – Meeresnutzung in Europa | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-20 07:24 UTC |
| Internetnutzung<br>`ind-internet-users` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Festnetz-Breitbandanschlüsse<br>`ind-broadband-subs` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Mobilfunkverträge<br>`ind-mobile-subs` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |
| Sichere Internetserver<br>`ind-secure-servers` | custom:choropleth | World Bank Open Data (WDI / WGI) | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 18:09 UTC |

## M · Nachrichten

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Nachrichtenlage je Land (GDELT, 15 min)<br>`gdelt-nachrichtenlage` | points | GDELT Project | GESCHÄTZT | GESCHÄTZT | 2026-12-21 18:03 UTC |
| Verortete Ereignismeldungen (GDELT)<br>`gdelt-ereignisse` | points | GDELT Project | GESCHÄTZT | GESCHÄTZT | 2026-12-21 18:03 UTC |
| Aktuelle Meldungen (verortet)<br>`rss-meldungen` | points | Nachrichten-Feeds (RSS/Atom, kuratiert) | LIVE | LIVE | 2026-12-21 18:29 UTC |
| Humanitäre Lageberichte (ReliefWeb)<br>`reliefweb-berichte` | points | ReliefWeb (UN OCHA) | LIVE | noch nicht abgerufen | – |
| WHO-Ausbruchsmeldungen<br>`who-ausbrueche` | points | WHO – Disease Outbreak News | PERIODISCH AKTUALISIERT | PERIODISCH AKTUALISIERT | 2026-12-21 17:22 UTC |

## O · Live-Kameras (Behörden)

| Ebene | Darstellung | Quelle | Nomineller Status | Aktueller Status | Zuletzt erfolgreich |
|---|---|---|---|---|---|
| Verkehrskameras Singapur (LTA)<br>`kameras-singapur` | points | Land Transport Authority (LTA) Singapur – Verkehrskameras über data.gov.sg | LIVE | LIVE | 2026-12-21 18:02 UTC |
| Straßenwetterkameras Finnland (Fintraffic)<br>`kameras-finnland` | points | Fintraffic Digitraffic – Straßenwetterkameras (Finnland) | VERZÖGERT | VERZÖGERT | 2026-12-21 18:04 UTC |
| Verkehrskameras Hongkong (Transport Department)<br>`kameras-hongkong` | points | Transport Department Hongkong – Verkehrskamera-Standbilder (DATA.GOV.HK) | LIVE | LIVE | 2026-12-21 15:48 UTC |
| Verkehrskameras Kalifornien (Caltrans, mit Live-Video)<br>`kameras-kalifornien` | points | Caltrans – Verkehrskameras (CCTV) des kalifornischen Verkehrsministeriums | LIVE | LIVE | 2026-12-21 15:48 UTC |

