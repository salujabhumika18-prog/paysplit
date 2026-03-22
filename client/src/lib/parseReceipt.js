/**
 * Takes raw OCR text and returns { items, total }.
 *
 * STRATEGY: For each line, find the LAST number — that's the price.
 * On tabular receipts (Rate | Qty | Price), the rightmost column is always
 * the final price. Earlier numbers are rates, quantities, or percentages.
 *
 * items — array of { id, name, price }
 * total — the receipt total if found, or null
 */

// Skip patterns — lines starting with these are NOT items
const SKIP_PATTERNS = /^(sub\s?total|total|grand\s?total|tax|gst|cgst|sgst|vat|service\s?(charge|tax)|tip|discount|round\s?off|change|cash|card|balance|amount\s?due|net\s?amount|qty|quantity|table|bill\s?no|order|invoice|date|phone|tel|thank|welcome|paid|station|cashier|section|description|rate|price|time)\b/i;

// Total keywords — including common OCR misreadings
const TOTAL_KEYWORDS = /^(sub\s?total|subtotal|sbloal|sbtotal|sub\s?toal|total|grand\s?total|grandtotal|grandtoal|net\s?amount|amount\s?due)\b/i;

// Fuzzy: if the name contains "total" anywhere
function looksLikeTotal(name) {
  return /total|toal|t0tal/i.test(name);
}

// Fuzzy: if the name looks like a tax line (CGST, SGST, GST, VAT, SOST, etc.)
function looksLikeTax(name) {
  return /\b(c?g?s?t|sgst|cgst|vat|sost|s\.?g\.?s\.?t|c\.?g\.?s\.?t)\b/i.test(name)
    && /\d/.test(name); // must also contain a number (like "25%")
}

// Dates and times
const DATE_PATTERN = /^\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/;
const TIME_PATTERN = /^\d{1,2}:\d{2}/;

/**
 * Extract the LAST price-like number from a line.
 * Returns { name, price } or null.
 *
 * "THE PHAL  95.24  1.00  95.24"
 *   → name: "THE PHAL", price: 95.24 (last number)
 *
 * "Butter Chicken ₹350"
 *   → name: "Butter Chicken", price: 350
 */
function extractLastPrice(line) {
  // Find ALL numbers on the line (with optional decimals)
  // This captures: 95.24, 1.00, 350, 247.62, etc.
  const numberPattern = /(?:₹|Rs\.?\s*)?(\d+(?:\.\d{1,2})?)/g;
  const numbers = [];
  let m;

  while ((m = numberPattern.exec(line)) !== null) {
    numbers.push({
      value: parseFloat(m[1]),
      endIndex: m.index + m[0].length,
      startIndex: m.index,
    });
  }

  if (numbers.length === 0) return null;

  // The LAST number is the price (rightmost column on receipts)
  const lastNum = numbers[numbers.length - 1];
  const price = lastNum.value;

  // Everything before the first number is the item name
  // (or before the last number if there's only one)
  const nameEndIndex = numbers.length > 1
    ? numbers[0].startIndex  // before the first number (skip Rate/Qty columns)
    : lastNum.startIndex;    // before the only number

  let name = line.substring(0, nameEndIndex);

  // Clean up: remove trailing spaces, colons, dots, underscores, dashes
  name = name.replace(/[\s:_.\-;,]+$/, "").trim();
  // Clean up: remove leading junk characters
  name = name.replace(/^[=\-~*#|Cl\s]+/, "").trim();

  if (!name || name.length <= 1) return null;
  if (price <= 0) return null;

  return { name, price };
}

export function parseReceipt(text) {
  const items = [];
  let total = null;
  const lines = text.split("\n");

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    const extracted = extractLastPrice(line);
    if (!extracted) continue;

    const { name, price } = extracted;

    // Skip dates and times
    if (DATE_PATTERN.test(name) || TIME_PATTERN.test(name)) continue;

    // Check total lines
    if (TOTAL_KEYWORDS.test(name) || looksLikeTotal(name)) {
      if (total === null || price > total) {
        total = price;
      }
      continue;
    }

    // Skip tax lines (CGST 2.5% 6.19 → "CGST 2.5%" contains a number + tax keyword)
    if (looksLikeTax(name)) continue;

    // Skip known non-item lines
    if (SKIP_PATTERNS.test(name)) continue;

    // Skip prices that are suspiciously low (likely quantity: 1, 2, 3)
    // but allow prices like ₹10+ which could be real items (chai, water)
    if (price < 5) continue;

    items.push({
      id: crypto.randomUUID(),
      name,
      price,
    });
  }

  return { items, total };
}
