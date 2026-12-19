// Location string -> [{ iso, name, lat, lng }]
// Pins sit on each country's main hub city, not the geographic centroid,
// so they land where the jobs actually are.

export const COUNTRIES = {
  US: ['United States', 40.71, -74.0, ['usa', 'u.s.', 'u.s.a', 'united states', 'america', 'us']],
  CA: ['Canada', 43.65, -79.38, ['canada']],
  MX: ['Mexico', 19.43, -99.13, ['mexico', 'méxico']],
  BR: ['Brazil', -23.55, -46.63, ['brazil', 'brasil']],
  AR: ['Argentina', -34.6, -58.38, ['argentina']],
  CO: ['Colombia', 4.71, -74.07, ['colombia']],
  CL: ['Chile', -33.45, -70.67, ['chile']],
  PE: ['Peru', -12.05, -77.04, ['peru']],
  UY: ['Uruguay', -34.9, -56.16, ['uruguay']],
  SV: ['El Salvador', 13.69, -89.22, ['el salvador']],
  CR: ['Costa Rica', 9.93, -84.08, ['costa rica']],
  PA: ['Panama', 8.98, -79.52, ['panama']],
  KY: ['Cayman Islands', 19.31, -81.25, ['cayman', 'cayman islands']],
  BS: ['Bahamas', 25.05, -77.35, ['bahamas']],
  BM: ['Bermuda', 32.3, -64.78, ['bermuda']],
  VG: ['British Virgin Islands', 18.43, -64.62, ['bvi', 'british virgin islands']],
  PR: ['Puerto Rico', 18.47, -66.11, ['puerto rico']],
  GB: ['United Kingdom', 51.51, -0.13, ['uk', 'united kingdom', 'england', 'great britain', 'scotland', 'wales', 'britain']],
  IE: ['Ireland', 53.35, -6.26, ['ireland']],
  FR: ['France', 48.86, 2.35, ['france']],
  DE: ['Germany', 52.52, 13.4, ['germany', 'deutschland']],
  NL: ['Netherlands', 52.37, 4.9, ['netherlands', 'the netherlands', 'holland']],
  BE: ['Belgium', 50.85, 4.35, ['belgium']],
  LU: ['Luxembourg', 49.61, 6.13, ['luxembourg']],
  CH: ['Switzerland', 47.17, 8.52, ['switzerland', 'schweiz', 'suisse']],
  LI: ['Liechtenstein', 47.14, 9.52, ['liechtenstein']],
  AT: ['Austria', 48.21, 16.37, ['austria', 'österreich']],
  ES: ['Spain', 40.42, -3.7, ['spain', 'españa']],
  PT: ['Portugal', 38.72, -9.14, ['portugal']],
  IT: ['Italy', 45.46, 9.19, ['italy', 'italia']],
  MT: ['Malta', 35.9, 14.51, ['malta']],
  GI: ['Gibraltar', 36.14, -5.35, ['gibraltar']],
  GR: ['Greece', 37.98, 23.73, ['greece']],
  CY: ['Cyprus', 34.68, 33.04, ['cyprus']],
  DK: ['Denmark', 55.68, 12.57, ['denmark']],
  SE: ['Sweden', 59.33, 18.07, ['sweden']],
  NO: ['Norway', 59.91, 10.75, ['norway']],
  FI: ['Finland', 60.17, 24.94, ['finland']],
  EE: ['Estonia', 59.44, 24.75, ['estonia']],
  LV: ['Latvia', 56.95, 24.11, ['latvia']],
  LT: ['Lithuania', 54.69, 25.28, ['lithuania']],
  PL: ['Poland', 52.23, 21.01, ['poland', 'polska']],
  CZ: ['Czechia', 50.08, 14.44, ['czechia', 'czech republic']],
  SK: ['Slovakia', 48.15, 17.11, ['slovakia']],
  HU: ['Hungary', 47.5, 19.04, ['hungary']],
  RO: ['Romania', 44.43, 26.1, ['romania']],
  BG: ['Bulgaria', 42.7, 23.32, ['bulgaria']],
  RS: ['Serbia', 44.79, 20.45, ['serbia']],
  HR: ['Croatia', 45.81, 15.98, ['croatia']],
  SI: ['Slovenia', 46.06, 14.51, ['slovenia']],
  UA: ['Ukraine', 50.45, 30.52, ['ukraine']],
  GE: ['Georgia', 41.72, 44.79, ['tbilisi']],
  AM: ['Armenia', 40.18, 44.51, ['armenia']],
  TR: ['Türkiye', 41.01, 28.98, ['turkey', 'türkiye', 'turkiye']],
  IL: ['Israel', 32.09, 34.78, ['israel']],
  AE: ['UAE', 25.2, 55.27, ['uae', 'united arab emirates', 'u.a.e']],
  SA: ['Saudi Arabia', 24.71, 46.68, ['saudi arabia', 'ksa']],
  QA: ['Qatar', 25.29, 51.53, ['qatar']],
  BH: ['Bahrain', 26.23, 50.59, ['bahrain']],
  EG: ['Egypt', 30.04, 31.24, ['egypt']],
  MA: ['Morocco', 33.57, -7.59, ['morocco']],
  NG: ['Nigeria', 6.52, 3.38, ['nigeria']],
  GH: ['Ghana', 5.6, -0.19, ['ghana']],
  KE: ['Kenya', -1.29, 36.82, ['kenya']],
  ZA: ['South Africa', -26.2, 28.05, ['south africa']],
  MU: ['Mauritius', -20.16, 57.5, ['mauritius']],
  SC: ['Seychelles', -4.62, 55.45, ['seychelles']],
  IN: ['India', 12.97, 77.59, ['india']],
  PK: ['Pakistan', 24.86, 67.0, ['pakistan']],
  BD: ['Bangladesh', 23.81, 90.41, ['bangladesh']],
  LK: ['Sri Lanka', 6.93, 79.85, ['sri lanka']],
  SG: ['Singapore', 1.29, 103.85, ['singapore']],
  MY: ['Malaysia', 3.14, 101.69, ['malaysia']],
  TH: ['Thailand', 13.76, 100.5, ['thailand']],
  VN: ['Vietnam', 10.82, 106.63, ['vietnam', 'viet nam']],
  PH: ['Philippines', 14.6, 120.98, ['philippines']],
  ID: ['Indonesia', -6.21, 106.85, ['indonesia']],
  HK: ['Hong Kong', 22.32, 114.17, ['hong kong', 'hk', 'hong kong sar', 'hksar']],
  TW: ['Taiwan', 25.03, 121.57, ['taiwan']],
  CN: ['China', 31.23, 121.47, ['china', 'mainland china', 'prc']],
  JP: ['Japan', 35.68, 139.69, ['japan']],
  KR: ['South Korea', 37.57, 126.98, ['korea', 'south korea', 'republic of korea']],
  AU: ['Australia', -33.87, 151.21, ['australia']],
  NZ: ['New Zealand', -36.85, 174.76, ['new zealand']],
  KZ: ['Kazakhstan', 43.24, 76.89, ['kazakhstan']],
  JO: ['Jordan', 31.95, 35.93, ['jordan']],
  TN: ['Tunisia', 36.81, 10.18, ['tunisia']],
  LB: ['Lebanon', 33.89, 35.5, ['lebanon']],
  KW: ['Kuwait', 29.38, 47.99, ['kuwait']],
  OM: ['Oman', 23.59, 58.41, ['oman']],
  VE: ['Venezuela', 10.48, -66.9, ['venezuela']],
  EC: ['Ecuador', -0.18, -78.47, ['ecuador']],
  GT: ['Guatemala', 14.63, -90.51, ['guatemala']],
  DO: ['Dominican Republic', 18.49, -69.93, ['dominican republic']],
  IS: ['Iceland', 64.15, -21.94, ['iceland']],
  MN: ['Mongolia', 47.89, 106.91, ['mongolia']],
  NP: ['Nepal', 27.72, 85.32, ['nepal']],
  KH: ['Cambodia', 11.56, 104.92, ['cambodia']],
  UG: ['Uganda', 0.35, 32.58, ['uganda']],
  RW: ['Rwanda', -1.95, 30.06, ['rwanda']],
  ET: ['Ethiopia', 9.03, 38.74, ['ethiopia']],
  BY: ['Belarus', 53.9, 27.56, ['belarus']],
  MD: ['Moldova', 47.01, 28.86, ['moldova']],
  BA: ['Bosnia', 43.86, 18.41, ['bosnia']],
  AL: ['Albania', 41.33, 19.82, ['albania']],
  MK: ['North Macedonia', 41.99, 21.43, ['north macedonia', 'macedonia']],
  ME: ['Montenegro', 42.44, 19.26, ['montenegro']],
  AZ: ['Azerbaijan', 40.41, 49.87, ['azerbaijan']],
  UZ: ['Uzbekistan', 41.3, 69.24, ['uzbekistan']],
};

// city / sub-region -> ISO
const CITIES = {
  'new york': 'US', nyc: 'US', 'new york city': 'US', brooklyn: 'US', 'san francisco': 'US', sf: 'US', 'bay area': 'US',
  'los angeles': 'US', seattle: 'US', austin: 'US', chicago: 'US', miami: 'US', boston: 'US', denver: 'US', atlanta: 'US',
  dallas: 'US', 'washington': 'US', 'palo alto': 'US', 'menlo park': 'US', 'mountain view': 'US', 'san jose': 'US',
  'san diego': 'US', portland: 'US', 'salt lake': 'US', sioux: 'US', scottsdale: 'US', phoenix: 'US', jersey: 'US', 'east coast': 'US', 'west coast': 'US',
  toronto: 'CA', vancouver: 'CA', montreal: 'CA',
  london: 'GB', manchester: 'GB', edinburgh: 'GB', dublin: 'IE', paris: 'FR', berlin: 'DE', munich: 'DE', frankfurt: 'DE', hamburg: 'DE',
  amsterdam: 'NL', zug: 'CH', zurich: 'CH', 'zürich': 'CH', geneva: 'CH', lugano: 'CH', vienna: 'AT', madrid: 'ES', barcelona: 'ES',
  lisbon: 'PT', porto: 'PT', milan: 'IT', rome: 'IT', warsaw: 'PL', krakow: 'PL', prague: 'CZ', budapest: 'HU', bucharest: 'RO', sofia: 'BG',
  belgrade: 'RS', zagreb: 'HR', ljubljana: 'SI', kyiv: 'UA', kiev: 'UA', tallinn: 'EE', riga: 'LV', vilnius: 'LT', stockholm: 'SE',
  oslo: 'NO', copenhagen: 'DK', helsinki: 'FI', athens: 'GR', limassol: 'CY', nicosia: 'CY', valletta: 'MT', istanbul: 'TR',
  'tel aviv': 'IL', jerusalem: 'IL', dubai: 'AE', 'abu dhabi': 'AE', riyadh: 'SA', doha: 'QA', manama: 'BH', cairo: 'EG',
  lagos: 'NG', accra: 'GH', nairobi: 'KE', 'cape town': 'ZA', johannesburg: 'ZA',
  bangalore: 'IN', bengaluru: 'IN', mumbai: 'IN', delhi: 'IN', 'new delhi': 'IN', gurgaon: 'IN', gurugram: 'IN', hyderabad: 'IN', pune: 'IN', chennai: 'IN', noida: 'IN',
  karachi: 'PK', lahore: 'PK', dhaka: 'BD', 'kuala lumpur': 'MY', bangkok: 'TH', 'ho chi minh': 'VN', hanoi: 'VN', manila: 'PH', jakarta: 'ID', bali: 'ID',
  shanghai: 'CN', beijing: 'CN', shenzhen: 'CN', hangzhou: 'CN', taipei: 'TW', tokyo: 'JP', osaka: 'JP', seoul: 'KR', sydney: 'AU', melbourne: 'AU', brisbane: 'AU',
  auckland: 'NZ', 'mexico city': 'MX', 'são paulo': 'BR', 'sao paulo': 'BR', 'rio de janeiro': 'BR', 'buenos aires': 'AR', bogota: 'CO', 'bogotá': 'CO',
  medellin: 'CO', santiago: 'CL', lima: 'PE', montevideo: 'UY', 'san salvador': 'SV', 'george town': 'KY', almaty: 'KZ', selangor: 'MY', penang: 'MY', 'petaling jaya': 'MY', cebu: 'PH', 'da nang': 'VN', 'chiang mai': 'TH', phuket: 'TH', 'tbilisi': 'GE', yerevan: 'AM', baku: 'AZ', tashkent: 'UZ', kampala: 'UG', kigali: 'RW', 'addis ababa': 'ET', 'tirana': 'AL', 'podgorica': 'ME', 'sarajevo': 'BA', reykjavik: 'IS', 'panama city': 'PA', 'san juan': 'PR', 'nassau': 'BS', 'hamilton': 'BM',
};

const US_STATES = new Set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' '));
const US_STATE_NAMES = ['california', 'texas', 'florida', 'illinois', 'colorado', 'massachusetts', 'arizona', 'utah', 'georgia', 'virginia', 'north carolina', 'pennsylvania', 'oregon', 'new jersey', 'washington state'];

export const REGION_WORDS = /\b(remote|anywhere|worldwide|global|distributed|emea|apac|latam|europe|asia|americas|north america|south america|africa|middle east|mena|eu|eea|cet|est|pst|utc|gmt|timezone|time zone)\b/i;

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALIASES = [];
for (const [iso, [, , , al]] of Object.entries(COUNTRIES)) for (const a of al) ALIASES.push([a, iso]);
for (const [c, iso] of Object.entries(CITIES)) ALIASES.push([c, iso]);
ALIASES.sort((a, b) => b[0].length - a[0].length); // longest match first
const ALIAS_RES = ALIASES.map(([a, iso]) => [new RegExp(`(^|[^a-z])${esc(a)}([^a-z]|$)`, 'i'), iso, a]);

/** Parse a free-text location into ISO country codes (may be several). */
export function parseLocation(raw) {
  if (!raw) return [];
  const found = new Set();
  const parts = String(raw).split(/;|\||\/|\bor\b|\band\b|·|•|\n/i);
  for (let p of parts) {
    p = p.trim();
    if (!p) continue;
    let hit = null;
    for (const [re, iso, alias] of ALIAS_RES) {
      // bare 2-letter aliases ("us", "hk", "uk") must be standalone tokens, case-sensitive-ish
      if (alias.length <= 3 && !new RegExp(`(^|[\\s,(\\-])${esc(alias)}([\\s,)\\-]|$)`, 'i').test(p)) continue;
      if (re.test(p)) { hit = iso; break; }
    }
    if (!hit) {
      const m = p.match(/,\s*([A-Z]{2})\b/);
      if (m && US_STATES.has(m[1])) hit = 'US';
      else if (US_STATE_NAMES.some(s => p.toLowerCase().includes(s))) hit = 'US';
    }
    if (hit) found.add(hit);
  }
  return [...found];
}

export const isRemote = s => /remote|anywhere|worldwide|distributed|global/i.test(s || '');

export function countryInfo(iso) {
  const c = COUNTRIES[iso];
  return c ? { iso, name: c[0], lat: c[1], lng: c[2] } : null;
}

// City coordinates for finer pins on share images (globe clusters stay per-country).
export const CITY_LL = {
  'san francisco': [37.77, -122.42], 'bay area': [37.6, -122.2], 'palo alto': [37.44, -122.14], 'los angeles': [34.05, -118.24], seattle: [47.61, -122.33],
  austin: [30.27, -97.74], chicago: [41.88, -87.63], miami: [25.76, -80.19], boston: [42.36, -71.06], denver: [39.74, -104.99], 'new york': [40.71, -74.0], nyc: [40.71, -74.0],
  toronto: [43.65, -79.38], vancouver: [49.28, -123.12], london: [51.51, -0.13], dublin: [53.35, -6.26], paris: [48.86, 2.35], berlin: [52.52, 13.4], amsterdam: [52.37, 4.9],
  zug: [47.17, 8.52], zurich: [47.37, 8.54], lisbon: [38.72, -9.14], madrid: [40.42, -3.7], barcelona: [41.39, 2.17], vienna: [48.21, 16.37], warsaw: [52.23, 21.01],
  'tel aviv': [32.09, 34.78], dubai: [25.2, 55.27], 'abu dhabi': [24.45, 54.38], singapore: [1.29, 103.85], 'hong kong': [22.32, 114.17], 'kuala lumpur': [3.14, 101.69],
  taipei: [25.03, 121.57], tokyo: [35.68, 139.69], seoul: [37.57, 126.98], sydney: [-33.87, 151.21], melbourne: [-37.81, 144.96], bangalore: [12.97, 77.59], bengaluru: [12.97, 77.59],
  mumbai: [19.08, 72.88], 'buenos aires': [-34.6, -58.38], 'são paulo': [-23.55, -46.63], 'sao paulo': [-23.55, -46.63], 'mexico city': [19.43, -99.13], lagos: [6.52, 3.38],
  'cape town': [-33.92, 18.42], istanbul: [41.01, 28.98], bucharest: [44.43, 26.1], malta: [35.9, 14.51], 'cayman': [19.31, -81.25],
};
export function cityLatLng(raw) {
  const s = String(raw || '').toLowerCase();
  for (const [c, ll] of Object.entries(CITY_LL)) if (s.includes(c)) return ll;
  return null;
}
