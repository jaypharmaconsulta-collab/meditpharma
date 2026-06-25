/**
 * CBP Manufacturer Identification (MID) Code Calculator
 * Formula: CountryCode(2) + Mfr(3) + StreetNum(4 max) + City(3)
 * Reference: https://www.fedex.com/en-gb/customer-support/faq/customs/customs-codes/how-to-generate-mid-code.html
 */

const SKIP_WORDS = ['THE', 'A', 'AN', 'AND', 'OF', 'DE', 'DI', 'DU', 'LA', 'LE', 'LES', 'LOS', 'EL'];
const SKIP_CITY_PREFIXES = ['SAINT', 'SAINTE', 'ST', 'SAN', 'SANTA', 'MONTE'];

function extractAlpha(str) {
  return str.replace(/[^A-Z]/g, '');
}

function firstAlphaChars(str, n) {
  return extractAlpha(str.toUpperCase()).slice(0, n);
}

function skipLeadingArticles(words) {
  let i = 0;
  while (i < words.length - 1 && SKIP_WORDS.includes(words[i].toUpperCase())) i++;
  return words.slice(i);
}

function mfrPart(name) {
  const words = name.trim().split(/\s+/);
  const meaningful = skipLeadingArticles(words);
  return firstAlphaChars(meaningful.join(''), 3);
}

function streetNumPart(address) {
  // Extract leading numeric portion (up to 4 digits)
  const match = address.trim().match(/^(\d{1,4})/);
  return match ? match[1] : '';
}

function cityPart(city) {
  const words = city.trim().split(/\s+/);
  // Skip saint/san prefixes
  const meaningful = words[0] && SKIP_CITY_PREFIXES.includes(words[0].toUpperCase())
    ? words.slice(1)
    : words;
  return firstAlphaChars(meaningful.join(''), 3);
}

export function calculateMID({ country, manufacturer, street, city }) {
  const c = country.trim().toUpperCase().slice(0, 2);
  const m = mfrPart(manufacturer);
  const s = streetNumPart(street);
  const ci = cityPart(city);
  return { mid: c + m + s + ci, parts: { country: c, manufacturer: m, street: s, city: ci } };
}

export function renderMidCalculator(document) {
  const section = document.getElementById('mid-calculator-section');
  if (!section) return;

  const inputs = {
    country: document.getElementById('mid-country'),
    manufacturer: document.getElementById('mid-manufacturer'),
    street: document.getElementById('mid-street'),
    city: document.getElementById('mid-city'),
  };
  const resultEl = document.getElementById('mid-result');
  const breakdownEl = document.getElementById('mid-breakdown');
  const copyBtn = document.getElementById('mid-copy-btn');

  function recalc() {
    const vals = {
      country: inputs.country.value,
      manufacturer: inputs.manufacturer.value,
      street: inputs.street.value,
      city: inputs.city.value,
    };
    if (!vals.country || !vals.manufacturer || !vals.city) {
      resultEl.textContent = '—';
      breakdownEl.textContent = '';
      copyBtn.disabled = true;
      return;
    }
    const { mid, parts } = calculateMID(vals);
    resultEl.textContent = mid;
    breakdownEl.textContent =
      `Country(${parts.country}) + Mfr(${parts.manufacturer}) + Street#(${parts.street || '—'}) + City(${parts.city})`;
    copyBtn.disabled = false;
  }

  Object.values(inputs).forEach(el => el && el.addEventListener('input', recalc));

  copyBtn && copyBtn.addEventListener('click', () => {
    const mid = resultEl.textContent;
    if (mid && mid !== '—') {
      navigator.clipboard.writeText(mid).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
      });
    }
  });

  recalc();
}
