export interface ComboKeyPair {
  label1: string;
  key1: string;
  label2: string;
  key2: string;
}

const MAX_LABEL_LEN = 44;
const MAX_MYSQL_KEY_LEN = 250;

function trimLabel(raw: string): string {
  const cleaned = String(raw || '').replace(/[|:]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Key';
  return cleaned.length > MAX_LABEL_LEN ? `${cleaned.slice(0, MAX_LABEL_LEN - 1).trim()}…` : cleaned;
}

/**
 * Returns true if a product is a Super Saver Combo (2 software keys sold together as 1 unit).
 */
export function isComboProduct(
  product: { name?: string; brandCategory?: string; specs?: Record<string, string> } | null | undefined
): boolean {
  if (!product) return false;
  const cat = String(product.brandCategory || product.specs?.['Category'] || '').toLowerCase();
  const name = String(product.name || '');
  if (cat.includes('combo')) return true;
  if (name.includes('+')) {
    const parts = name.split('+').map(s => s.trim()).filter(Boolean);
    return parts.length >= 2;
  }
  return false;
}

/**
 * Extracts the two software names for a combo product.
 * Example: "K7 Total Security + Windows 10 Pro" -> ["K7 Total Security", "Windows 10 Pro"]
 */
export function getComboPartLabels(
  product: { name?: string; brandCategory?: string } | null | undefined
): [string, string] {
  const name = String(product?.name || '').trim();
  if (name.includes('+')) {
    const parts = name.split('+').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return [parts[0], parts.slice(1).join(' + ')];
    }
  }
  return ['Key 1 (Software 1)', 'Key 2 (Software 2)'];
}

/**
 * Formats two activation keys as a single combined record that fits cleanly inside
 * Hostinger MySQL `license_keys.license_key` (VARCHAR(255)), keeping 1 pair = 1 stock unit.
 */
export function formatComboKeyPair(
  label1: string,
  key1: string,
  label2: string,
  key2: string
): string {
  const k1 = String(key1 || '').replace(/\s+/g, ' ').trim();
  const k2 = String(key2 || '').replace(/\s+/g, ' ').trim();
  const l1 = trimLabel(label1);
  const l2 = trimLabel(label2);
  let combined = `${l1}: ${k1} | ${l2}: ${k2}`;
  if (combined.length > MAX_MYSQL_KEY_LEN) {
    combined = `Key 1: ${k1} | Key 2: ${k2}`;
  }
  return combined.slice(0, MAX_MYSQL_KEY_LEN);
}

/**
 * Parses a stored combo key pair string back into structured parts.
 * Returns null for regular single-software keys.
 */
export function parseComboKeyPair(rawKey: string | null | undefined): ComboKeyPair | null {
  const s = String(rawKey || '').trim();
  if (!s.includes(' | ')) return null;
  const parts = s.split(' | ').map(p => p.trim()).filter(Boolean);
  if (parts.length !== 2) return null;

  const extract = (segment: string, fallbackLabel: string): { label: string; key: string } => {
    const colonIdx = segment.indexOf(':');
    if (colonIdx > 0 && colonIdx < segment.length - 1) {
      const label = segment.slice(0, colonIdx).trim();
      const key = segment.slice(colonIdx + 1).trim();
      if (label && key) return { label, key };
    }
    return { label: fallbackLabel, key: segment };
  };

  const p1 = extract(parts[0], 'Key 1');
  const p2 = extract(parts[1], 'Key 2');
  if (!p1.key || !p2.key) return null;
  return {
    label1: p1.label,
    key1: p1.key,
    label2: p2.label,
    key2: p2.key
  };
}

/**
 * Checks whether an existing stored key string (single or combo pair) already contains a given token.
 */
export function keyPoolContainsToken(existingStoredKey: string, candidateKey: string): boolean {
  const needle = String(candidateKey || '').trim().toLowerCase();
  if (!needle) return false;
  const stored = String(existingStoredKey || '').trim();
  if (stored.toLowerCase() === needle) return true;
  const parsed = parseComboKeyPair(stored);
  if (parsed) {
    return parsed.key1.toLowerCase() === needle || parsed.key2.toLowerCase() === needle;
  }
  return false;
}

/**
 * Formats a stored license key (single or combo pair) cleanly for WhatsApp delivery messages.
 */
export function formatKeyForWhatsApp(rawKey: string): string {
  const parsed = parseComboKeyPair(rawKey);
  if (!parsed) return String(rawKey || '').trim();
  return `Key 1 (${parsed.label1}): ${parsed.key1} | Key 2 (${parsed.label2}): ${parsed.key2}`;
}
