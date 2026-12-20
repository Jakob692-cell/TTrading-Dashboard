// German labels for the fixed vocabularies of the Natural Earth country attributes.
// The English originals stay the source values; this is presentation only.
const DE: Record<string, string> = {
  // type
  'Sovereign country': 'Souveräner Staat', Country: 'Land (Teil eines Staatsverbands)', Dependency: 'Abhängiges Gebiet', Disputed: 'Umstrittenes Gebiet',
  Indeterminate: 'Status ungeklärt', Sovereignty: 'Souveräner Staat',
  // continents
  Africa: 'Afrika', Antarctica: 'Antarktis', Asia: 'Asien', Europe: 'Europa', 'North America': 'Nordamerika', Oceania: 'Ozeanien',
  'Seven seas (open ocean)': 'Offener Ozean', 'South America': 'Südamerika',
  // UN subregions
  'Australia and New Zealand': 'Australien und Neuseeland', Caribbean: 'Karibik', 'Central America': 'Mittelamerika', 'Central Asia': 'Zentralasien',
  'Eastern Africa': 'Ostafrika', 'Eastern Asia': 'Ostasien', 'Eastern Europe': 'Osteuropa', Melanesia: 'Melanesien', Micronesia: 'Mikronesien',
  'Middle Africa': 'Zentralafrika', 'Northern Africa': 'Nordafrika', 'Northern America': 'Nordamerika', 'Northern Europe': 'Nordeuropa',
  Polynesia: 'Polynesien', 'South-Eastern Asia': 'Südostasien', 'Southern Africa': 'Südliches Afrika', 'Southern Asia': 'Südasien',
  'Southern Europe': 'Südeuropa', 'Western Africa': 'Westafrika', 'Western Asia': 'Westasien', 'Western Europe': 'Westeuropa',
  // World Bank regions
  'East Asia & Pacific': 'Ostasien & Pazifik', 'Europe & Central Asia': 'Europa & Zentralasien', 'Latin America & Caribbean': 'Lateinamerika & Karibik',
  'Middle East & North Africa': 'Naher Osten & Nordafrika', 'South Asia': 'Südasien', 'Sub-Saharan Africa': 'Subsahara-Afrika',
  // income groups / economy types (numeric prefix removed before lookup)
  'High income: OECD': 'Hohes Einkommen (OECD)', 'High income: nonOECD': 'Hohes Einkommen (nicht OECD)', 'Upper middle income': 'Oberes mittleres Einkommen',
  'Lower middle income': 'Unteres mittleres Einkommen', 'Low income': 'Niedriges Einkommen',
  'Developed region: G7': 'Industrieland (G7)', 'Developed region: nonG7': 'Industrieland (nicht G7)', 'Emerging region: BRIC': 'Schwellenland (BRIC)',
  'Emerging region: MIKT': 'Schwellenland (MIKT)', 'Emerging region: G20': 'Schwellenland (G20)', 'Developing region': 'Entwicklungsland',
  'Least developed region': 'Am wenigsten entwickeltes Land',
  // alert levels used by event feeds
  Green: 'Grün', Orange: 'Orange', Red: 'Rot',
};

/** label of a vocabulary value in the given language (falls back to the source value) */
export function vocab(v: string | null | undefined, lang: 'de' | 'en'): string {
  if (!v) return '–';
  const key = v.replace(/^\d\.\s*/, '');
  return lang === 'de' ? DE[key] ?? key : key;
}
