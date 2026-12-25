// Builds strictly factual pandit bio/detail strings from data already present
// on the vendor profile and their loaded services list. Never invents years of
// experience, credentials, gurukuls, or puja specializations when a field is
// missing or holds placeholder junk ("NA", "test", "veda", single letters, etc.).

const PLACEHOLDER_VALUES = new Set([
  'na', 'n/a', 'no', 'none', 'nil', 'null', 'undefined',
  'test', 'tesst', 'tset', 'teset', 'rest', 'demo',
  'veda', 'ved', 'bed', 'shakha', 'shakes', 'gotra', 'gotr', 'got',
  'program', 'pandit', 'pandit ji', 'others', 'other', 'rajya',
  'न', 'सखा'
]);

const cleanRaw = (value) =>
  String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[,.\-/\s]+|[,.\-/\s]+$/g, '')
    .trim();

export function cleanFact(value, forbiddenValues = []) {
  const text = cleanRaw(value);
  if (!text) return '';
  if (text.length <= 1) return '';
  if (/^[\d.\-/\s]+$/.test(text)) return '';
  const lower = text.toLowerCase();
  if (PLACEHOLDER_VALUES.has(lower)) return '';
  if (forbiddenValues.some((f) => f && lower === String(f).trim().toLowerCase())) return '';
  return text;
}

export function formatExperience(raw) {
  const text = cleanRaw(raw);
  if (!text) return '';
  const rangeMatch = text.match(/^(\d{1,2})\s*[-–to]+\s*(\d{1,2})\s*(?:yrs?|years?)?$/i);
  if (rangeMatch) return `${rangeMatch[1]}-${rangeMatch[2]} years`;
  const numMatch = text.match(/^(\d{1,2})\s*(?:\+?\s*(?:yrs?|years?))?$/i);
  if (numMatch) {
    const n = Number(numMatch[1]);
    if (n > 0 && n <= 80) return `${n} ${n === 1 ? 'year' : 'years'}`;
  }
  return '';
}

export function formatLanguages(languages) {
  if (!Array.isArray(languages)) return [];
  const seen = new Set();
  const out = [];
  for (const lang of languages) {
    const cleaned = cleanFact(lang);
    if (!cleaned) continue;
    const label = cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(label);
    }
  }
  return out;
}

function joinList(items) {
  if (items.length <= 1) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function extractServiceNames(services = [], fallbackServices = []) {
  const list = [...(Array.isArray(services) ? services : []), ...(Array.isArray(fallbackServices) ? fallbackServices : [])];
  const seen = new Set();
  const names = [];
  for (const svc of list) {
    const raw = typeof svc === 'string' ? svc : svc?.poojaType || svc?.name || '';
    const cleaned = cleanRaw(raw);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      names.push(cleaned);
    }
  }
  return names;
}

export function buildFactualPanditProfile(vendor = {}, loadedServices = []) {
  const fullName = cleanRaw(`${vendor.firstName || ''} ${vendor.lastName || ''}`) || 'This pandit';
  const city = cleanFact(vendor.city || vendor.address?.city);
  const state = cleanFact(vendor.state || vendor.address?.state);
  const forbidden = [city, state, fullName].filter(Boolean);

  const experience = formatExperience(vendor.experience);
  const languages = formatLanguages(vendor.language);
  const veda = cleanFact(vendor.veda, forbidden);
  const shakha = cleanFact(vendor.shakha, [...forbidden, veda]);
  const gotra = cleanFact(vendor.gotra, [...forbidden, veda, shakha]);
  const serviceNames = extractServiceNames(loadedServices, vendor.services);

  const locationParts = [];
  if (city) locationParts.push(city);
  if (state && state.toLowerCase() !== city.toLowerCase()) locationParts.push(state);
  const location = locationParts.join(', ');

  const sentences = [];
  let lead = `${fullName} is a verified Hindu priest on Adhyatmah`;
  if (location) lead += ` serving ${location}`;
  if (experience) lead += `, with ${experience} of listed experience`;
  lead += '.';
  sentences.push(lead);

  const detailClauses = [];
  if (languages.length) {
    detailClauses.push(`performs rituals in ${joinList(languages)}`);
  }
  const lineageParts = [];
  if (veda) lineageParts.push(`${veda} tradition`);
  if (shakha) lineageParts.push(`${shakha} shakha`);
  if (gotra) lineageParts.push(`${gotra} gotra`);
  if (lineageParts.length) {
    detailClauses.push(`follows the ${joinList(lineageParts)}`);
  }
  if (detailClauses.length) {
    sentences.push(`He ${joinList(detailClauses)}.`);
  }

  if (serviceNames.length) {
    const shown = serviceNames.slice(0, 4);
    const suffix = serviceNames.length > 4 ? ` and ${serviceNames.length - 4} more pujas` : '';
    sentences.push(`Listed services include ${joinList(shown)}${suffix}.`);
  }

  return {
    bio: sentences.join(' '),
    experienceLabel: experience,
    specializationLabel: serviceNames.length ? serviceNames.slice(0, 5).join(', ') : '',
    servicesCountLabel: serviceNames.length ? `${serviceNames.length} puja ${serviceNames.length === 1 ? 'service' : 'services'}` : '',
    locationLabel: location
  };
}
