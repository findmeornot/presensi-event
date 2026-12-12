export function normalizePhone(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Nomor HP wajib diisi.' };
  }

  // Strip spaces, dashes, dots, parentheses
  let cleaned = trimmed.replace(/[\s\-().]/g, '');

  // Convert +628 or 628 prefix to 08; reject numbers not starting with 08/628
  if (cleaned.startsWith('+628')) {
    cleaned = '0' + cleaned.slice(3);
  } else if (cleaned.startsWith('628')) {
    cleaned = '0' + cleaned.slice(2);
  } else if (!cleaned.startsWith('08')) {
    return {
      valid: false,
      normalized: '',
      error: 'Nomor HP wajib diawali dengan 08 atau 628.'
    };
  }

  if (!/^\d+$/.test(cleaned)) {
    return {
      valid: false,
      normalized: '',
      error: 'Nomor HP hanya boleh berisi angka.'
    };
  }

  if (cleaned.length < 9 || cleaned.length > 15) {
    return {
      valid: false,
      normalized: '',
      error: 'Nomor HP harus terdiri dari 9 hingga 15 digit.'
    };
  }

  return { valid: true, normalized: cleaned };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 2 && slug.length <= 100;
}

export function parsePositiveInt(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number.parseInt(value.trim(), 10);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function cleanText(value: unknown, maxLength = 255): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}
