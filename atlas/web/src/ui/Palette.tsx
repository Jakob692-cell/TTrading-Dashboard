// Command palette / universal search: places, countries, layers, commands and the entities of the research store —
// one keyboard-driven entry point. Entities come from the local store only (no request to an outside source while
// typing); "search public registers" hands the term to the research window, which then asks the connected sources.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, useT } from '../app/store';
import { engineOrNull } from '../globe/engine';
import { countryIndex, loadPlaces, type Place } from '../globe/reference';
import { num } from '../app/format';
import { openLiveWindow, startLiveMode } from '../live/open';
import { askOrion } from '../orion/state';
import { getJson } from '../app/api';
import { typeLabel } from '../intel/vocab';
import { saveScreenshot, toggleRecording } from '../features/capture';
import { pickUserFiles } from '../layers/userfiles';
import { TEMPLATES, applyTemplate, applyWorkspace } from '../features/Workspaces';

interface Item { grp: string; label: string; hint?: string; run: () => void; score: number }
interface Ent { id: string; type: string; name: string; country?: string | null; descr?: string | null; via?: string }
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function Palette() {
  const t = useT();
  const open = useStore((s) => s.palette);
  const lang = useStore((s) => s.lang);
  const [q, setQ] = useState(''), [sel, setSel] = useState(0);
  const [places, setPlaces] = useState<Place[]>([]), [countries, setCountries] = useState<any[]>([]);
  const [ents, setEnts] = useState<{ q: string; list: Ent[]; error?: boolean }>({ q: '', list: [] });
  const inp = useRef<HTMLInputElement>(null), listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) { setQ(''); setSel(0); loadPlaces().then(setPlaces); countryIndex().then(setCountries); setTimeout(() => inp.current?.focus(), 30); } }, [open]);
  useEffect(() => {
    const term = q.trim();
    if (!open || term.length < 2) { setEnts({ q: term, list: [] }); return; }
    let live = true;
    const h = setTimeout(() => {
      getJson<{ local?: Ent[] }>('/api/osint/search', { q: term, local: '1', limit: 8 })
        .then((r) => { if (live) setEnts({ q: term, list: (r.local ?? []).slice(0, 7) }); })
        .catch(() => { if (live) setEnts({ q: term, list: [], error: true }); });
    }, 160);
    return () => { live = false; clearTimeout(h); };
  }, [open, q]);
  const close = () => useStore.setState({ palette: false });
  const items = useMemo<Item[]>(() => {
    if (!open) return [];
    const st = useStore.getState(), nq = norm(q.trim()), out: Item[] = [];
    const match = (s: string) => { const n = norm(s); if (!nq) return 1; if (n === nq) return 100; if (n.startsWith(nq)) return 60; const i = n.indexOf(nq); return i >= 0 ? 30 - Math.min(20, i) : 0; };
    const G = { orion: 'ORION', cmd: t('Befehle', 'Commands'), country: t('Staaten', 'Countries'), place: t('Orte', 'Places'), layer: t('Datenebenen', 'Data layers'), coord: t('Koordinate', 'Coordinate'), ent: t('Recherche', 'Research'), ws: t('Arbeitsbereiche', 'Workspaces') };
    // coordinates "lat, lon"
    const m = q.trim().match(/^(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/);
    if (m) { const lat = +m[1].replace(',', '.'), lon = +m[2].replace(',', '.'); if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) out.push({ grp: G.coord, label: `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`, hint: t('anfliegen', 'fly to'), score: 200, run: () => { engineOrNull()?.flyTo({ lon, lat, height: 250_000, duration: 2 }); st.select({ kind: 'point', lon, lat }); } }); }
    const cmds: [string, string, () => void, string?][] = [
      [t('Ebenen-Katalog öffnen', 'Open layer catalogue'), 'layers', () => st.openWin('layers')],
      [t('Datenquellen-Register öffnen', 'Open data source registry'), 'sources', () => st.openWin('sources')],
      [t('Einstellungen öffnen', 'Open settings'), 'settings', () => st.openWin('settings')],
      [t('Ereignisliste öffnen', 'Open event list'), 'events', () => st.openWin('events')],
      [t('ORION öffnen – Fragen an die Daten', 'Open ORION – ask the data'), 'orion frage fragen assistent ask question', () => st.openWin('orion'), 'O'],
      [t('Tagesbriefing: Lage aus allen Quellen, druckbar', 'Daily briefing: situation from all sources, printable'), 'tagesbriefing briefing lage lagebild tageslage weltlage bericht drucken pdf daily briefing situation report print', () => st.openWin('briefing'), 'T'],
      [t('Messen: Strecke und Fläche', 'Measure: distance and area'), 'messen messung strecke entfernung distanz flaeche measure distance area ruler lineal', () => st.openWin('measure'), 'M'],
      [t('Zeitvergleich: Bildebene vorher / nachher', 'Time comparison: image layer before / after'), 'zeitvergleich vorher nachher vergleich luftbild satellitenbild time machine before after split swipe', () => st.openWin('timecmp'), 'V'],
      [t('Kamerawand: Live-Kameras von Behörden', 'Camera wall: live cameras of authorities'), 'kamera kameras webcam webcams live kamerawand verkehrskamera verkehr strasse wetterkamera video livestream camera cameras traffic cctv wall', () => st.openWin('camwall'), 'K'],
      [t('Dokumente analysieren: PDF, HTML, CSV, XML, JSON', 'Analyse documents: PDF, HTML, CSV, XML, JSON'), 'dokument dokumente dokumentenanalyse pdf scan ocr texterkennung geschaftsbericht geschaeftsbericht jahresabschluss vertrag vertrage vertraege pressemitteilung parlament drucksache tabelle tabellen volltext kennzahlen document documents analysis annual report contract press release table', () => { st.openWin('workspace'); void import('../intel/state').then((m) => m.useIntel.getState().set({ tab: 'docs' })); }],
      [t('Beobachtungsliste: Länder im Blick', 'Watchlist: countries in view'), 'beobachtungsliste beobachten beobachtete laender watchlist watch reisehinweis warnungen lage', () => st.openWin('watch')],
      [t('Arbeitsbereiche: Anordnung speichern und wechseln', 'Workspaces: save and switch arrangements'), 'arbeitsbereich arbeitsbereiche layout anordnung dashboard vorlage vorlagen workspace workspaces template', () => st.openWin('layouts'), 'W'],
      [t('Gespeicherte Ansichten, Tour und Orbit', 'Saved views, tour and orbit'), 'ansichten lesezeichen tour orbit kreisen bookmarks views', () => st.openWin('views')],
      [t('Bildschirmfoto mit Quellenangaben speichern', 'Save screenshot with source credits'), 'bildschirmfoto screenshot foto bild export png speichern', () => { void saveScreenshot(); }, 'P'],
      [t('Videoaufnahme starten oder beenden', 'Start or stop video recording'), 'video aufnahme aufzeichnen film record recording export webm', () => toggleRecording()],
      [t('Eigene Datei als Ebene laden (GeoJSON, CSV, KML/KMZ, GPX)', 'Load own file as a layer (GeoJSON, CSV, KML/KMZ, GPX)'), 'datei laden importieren eigene ebene geojson csv kml kmz gpx upload import file own layer', () => pickUserFiles()],
      [t('Live-Modus starten (automatischer Lageüberblick)', 'Start live mode (automatic situation overview)'), 'live mode cinematic kino praesentation', () => startLiveMode()],
      [t('Live-Modus in eigenem Fenster (zweiter Bildschirm)', 'Live mode in its own window (second screen)'), 'live window second screen zweiter bildschirm', () => { openLiveWindow(); }],
      [t('Gesamtansicht', 'Home view'), 'home', () => engineOrNull()?.home(), 'H'],
      [t('Nach Norden ausrichten', 'Face north'), 'north', () => engineOrNull()?.north(), 'N'],
      [t('Zur Gegenwart (LIVE)', 'Return to the present (LIVE)'), 'live', () => { useStore.setState({ live: true, playing: false }); engineOrNull()?.setTime(null); }, 'L'],
      [t('Design: Orbital', 'Design: Orbital'), 'theme orbital', () => st.set({ theme: 'orbital' })],
      [t('Design: Terminal', 'Design: Terminal'), 'theme terminal', () => st.set({ theme: 'terminal' })],
      [t('Design: Observatory', 'Design: Observatory'), 'theme observatory', () => st.set({ theme: 'observatory' })],
      [t('Sprache: Deutsch', 'Language: German'), 'lang de', () => st.set({ lang: 'de' })],
      [t('Sprache: Englisch', 'Language: English'), 'lang en', () => st.set({ lang: 'en' })],
      [t('3D-Globus', '3D globe'), '3d', () => { st.set({ mode: '3d' }); engineOrNull()?.setMode('3d'); }],
      [t('2D-Karte', '2D map'), '2d', () => { st.set({ mode: '2d' }); engineOrNull()?.setMode('2d'); }],
      [t('Alle Ebenen ausschalten', 'Switch all layers off'), 'off', () => { for (const l of st.catalog) if (st.layers[l.id]?.on) st.toggleLayer(l.id, false); }],
    ];
    // a question (several words or a question mark) can go to ORION; question words put it first
    const words = q.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2 || /\?\s*$/.test(q)) {
      const asks = /\?\s*$/.test(q) || /^(wo|was|wie|wer|wann|welche[rsmn]?|wieviele?|zeige?|gibt|stärkste|starke|aktuelle|neueste|where|what|how|who|when|which|show|any|latest|strongest)\b/i.test(q.trim());
      out.push({ grp: G.orion, label: t(`ORION fragen: „${q.trim()}“`, `Ask ORION: "${q.trim()}"`), hint: 'Enter', score: asks ? 150 : 28, run: () => askOrion(q) });
    }
    for (const [label, key, run, k] of cmds) { const s = Math.max(match(label), match(key)); if (s) out.push({ grp: G.cmd, label, hint: k, run, score: nq ? s - 5 : 1 }); }
    // workspaces by name: templates and the user's own
    if (nq) {
      for (const tp of TEMPLATES) { const label = lang === 'de' ? tp.de : tp.en, s = Math.max(match(tp.de), match(tp.en)); if (s) out.push({ grp: G.ws, label, hint: t('Vorlage', 'template'), score: s + 4, run: () => applyTemplate(tp.id) }); }
      for (const w of st.workspaces) { const s = match(w.name); if (s) out.push({ grp: G.ws, label: w.name, hint: t('eigener Arbeitsbereich', 'own workspace'), score: s + 6, run: () => applyWorkspace(w, w.name) }); }
    }
    if (nq.length >= 1) {
      for (const c of countries) {
        const p = c.props, s = Math.max(match(p.nameDe), match(p.name), p.iso3.toLowerCase() === nq || p.iso2?.toLowerCase() === nq ? 90 : 0);
        if (s) out.push({ grp: G.country, label: lang === 'de' ? p.nameDe : p.name, hint: `${p.iso3} · ${num(p.pop)} ${t('Einw.', 'inh.')}`, score: s + Math.min(8, Math.log10(p.pop + 1)), run: () => { const [w, so, e, n] = c.bbox; if (e - w < 300) engineOrNull()?.flyToBounds(w, so, e, n, 2); else engineOrNull()?.flyTo({ lon: p.lx, lat: p.ly, height: 9e6, duration: 2 }); st.select({ kind: 'country', iso3: p.iso3 }); } });
      }
      if (nq.length >= 2) {
        let n = 0;
        for (const p of places) {
          const s = Math.max(match(p.name), p.nameDe ? match(p.nameDe) : 0);
          if (!s) continue;
          out.push({ grp: G.place, label: (lang === 'de' && p.nameDe) || p.name, hint: `${p.adm0}${p.pop ? ' · ' + num(p.pop) : ''}`, score: s + Math.min(9, Math.log10(p.pop + 1)) * 1.2, run: () => { engineOrNull()?.flyTo({ lon: p.lon, lat: p.lat, height: 120_000, duration: 2.2 }); st.select({ kind: 'place', name: (lang === 'de' && p.nameDe) || p.name, lon: p.lon, lat: p.lat, data: p }); } });
          if (++n > 400) break;
        }
      }
      for (const l of st.catalog) { const s = Math.max(match(l.title.de), match(l.title.en)); if (s) out.push({ grp: G.layer, label: l.title[lang], hint: st.layers[l.id]?.on ? t('ausschalten', 'switch off') : t('einschalten', 'switch on'), score: s - 2, run: () => { st.toggleLayer(l.id); st.openWin('layers'); } }); }
      // entities already in the research store (found by name, alias or identifier; at most 7, so that the hand-over to
      // the sources still fits into the group's 8 places)
      if (nq.length >= 2 && ents.q === q.trim()) {
        for (const e of ents.list) out.push({ grp: G.ent, label: e.name, hint: [typeLabel(e.type), e.country].filter(Boolean).join(' · '), score: Math.max(match(e.name), 25) + 3, run: () => { void import('../intel/state').then((m) => m.openEntity(e.id)); } });
      }
      if (nq.length >= 3) out.push({ grp: G.ent, label: t(`In öffentlichen Registern recherchieren: „${q.trim()}“`, `Search public registers: "${q.trim()}"`), hint: t('Recherche-Fenster', 'research window'), score: 14, run: () => { const term = q.trim(); st.openWin('workspace'); void import('../intel/state').then((m) => m.useIntel.getState().search(term)); } });
    }
    out.sort((a, b) => b.score - a.score);
    const per: Record<string, number> = {};
    return out.filter((i) => (per[i.grp] = (per[i.grp] ?? 0) + 1) <= (nq ? 8 : 20)).slice(0, 40);
  }, [open, q, places, countries, lang, ents]);
  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => { listRef.current?.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  if (!open) return null;
  const order = [...new Set(items.map((i) => i.grp))];
  const flat = order.flatMap((g) => items.filter((i) => i.grp === g));
  const go = (i: Item) => { close(); i.run(); };
  return (
    <div className="modal-bg" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="palette">
        <input ref={inp} value={q} placeholder={t('Ort, Land, Koordinate, Ebene, Befehl oder Organisation …', 'Place, country, coordinate, layer, command or organisation …')} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(flat.length - 1, s + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); } else if (e.key === 'Enter' && flat[sel]) go(flat[sel]); }} />
        <div className="palette-list" ref={listRef}>
          {!flat.length && <div className="empty">{t('Keine Treffer.', 'No results.')}</div>}
          {order.map((g) => (
            <div key={g}>
              <div className="palette-grp lbl">{g}</div>
              {flat.map((i, idx) => i.grp !== g ? null : (<div key={idx} className={`palette-it ${idx === sel ? 'sel' : ''}`} onMouseEnter={() => setSel(idx)} onClick={() => go(i)}><span className="ell">{i.label}</span>{i.hint && <span className="k">{i.hint}</span>}</div>))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
