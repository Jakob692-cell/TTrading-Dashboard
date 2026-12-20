// Layers that exist only in the client because they are computed locally (no remote source).
import type { LayerSpec } from '../app/types';

export const CLIENT_LAYERS: LayerSpec[] = [
  {
    id: 'astro-terminator', cat: 'space', kind: 'custom', custom: 'astro', computed: true, defaultOn: false,
    title: { de: 'Tag-Nacht-Grenze, Sonnen- und Mondstand', en: 'Day/night terminator, sun and moon position' },
    desc: {
      de: 'Berechnete Tag-Nacht-Grenze mit Dämmerungszonen (bürgerlich −6°, nautisch −12°, astronomisch −18°) sowie die Punkte, über denen Sonne und Mond im Zenit stehen. Astronomische Rechnung (astronomy-engine), keine Messung.',
      en: 'Calculated day/night terminator with twilight zones (civil −6°, nautical −12°, astronomical −18°) and the points where sun and moon are at zenith. Astronomical computation (astronomy-engine), not a measurement.',
    },
    options: [{ key: 'twilight', de: 'Dämmerungszonen', en: 'Twilight zones', type: 'toggle', style: 'twilight', default: true }],
    style: {},
    legend: { type: 'classes', items: [{ color: '#ffb020', de: 'Tag-Nacht-Grenze / Dämmerung', en: 'Terminator / twilight' }, { color: '#ffcc55', de: 'Sonne im Zenit', en: 'Subsolar point' }, { color: '#cfd6dd', de: 'Mond im Zenit', en: 'Sublunar point' }] },
    fields: [
      { key: 'declination', de: 'Deklination', en: 'Declination', unit: '°', fmt: '0.00' },
      { key: 'distKm', de: 'Entfernung zum Erdmittelpunkt', en: 'Distance to Earth centre', unit: 'km', fmt: 'int' },
      { key: 'phaseDeg', de: 'Mondphase (0° Neumond, 180° Vollmond)', en: 'Moon phase (0° new, 180° full)', unit: '°', fmt: '0.0' },
      { key: 'illuminated', de: 'Beleuchteter Anteil', en: 'Illuminated fraction', unit: '%', fmt: '0.0' },
    ],
    nominal: null,
  },
];
