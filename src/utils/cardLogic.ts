import {
  CARD_THEMES,
  INITIAL_SAVED_CARDS,
  WISH_TEMPLATES,
} from '../data/catalog';
import type {
  CardDraft,
  CardTheme,
  Relationship,
  SavedCard,
  ValidationErrors,
  WishTemplate,
  WishTone,
} from '../types/card';

export const STORAGE_KEY = 'kadokata_saved_cards_v1';

export function getThemeById(themeId: string): CardTheme {
  return CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];
}

export function formatWishText(
  templateText: string,
  recipientName: string,
  age?: string
): string {
  const cleanName = recipientName.trim() || 'Sahabat';
  const cleanAge = (age ?? '').trim().replace(/[^0-9]/g, '');
  const agePhrase = cleanAge ? ` ke-${cleanAge}` : '';

  return templateText
    .replaceAll('{usia_frasa}', agePhrase)
    .replaceAll('{usia}', cleanAge || 'baru')
    .replaceAll('{nama}', cleanName);
}

export function filterWishes(
  wishes: WishTemplate[],
  relationship: Relationship | 'semua',
  tone: WishTone | 'semua',
  query: string
): WishTemplate[] {
  const normalizedQuery = query.trim().toLowerCase();
  return wishes.filter((wish) => {
    if (relationship !== 'semua' && wish.relationship !== relationship) {
      return false;
    }
    if (tone !== 'semua' && wish.tone !== tone) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = `${wish.text} ${wish.summary}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    }
    return true;
  });
}

export function pickNextWish(
  relationship: Relationship,
  tone: WishTone,
  currentRawText: string,
  wishes: WishTemplate[] = WISH_TEMPLATES
): WishTemplate {
  const exactMatches = wishes.filter(
    (w) => w.relationship === relationship && w.tone === tone
  );
  const pool =
    exactMatches.length > 0
      ? exactMatches
      : wishes.filter((w) => w.tone === tone);
  const finalPool = pool.length > 0 ? pool : wishes;

  if (finalPool.length === 1) {
    return finalPool[0];
  }

  const normalizedCurrent = currentRawText.trim();
  const currentIdx = finalPool.findIndex((w) => {
    const sampleCheck = w.text.slice(0, 28);
    return normalizedCurrent.includes(sampleCheck);
  });

  if (currentIdx === -1) {
    return finalPool[0];
  }
  return finalPool[(currentIdx + 1) % finalPool.length];
}

export function validateCardDraft(draft: Pick<CardDraft, 'recipientName' | 'message'>): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!draft.recipientName.trim()) {
    errors.recipientName = 'Nama penerima wajib diisi.';
  }
  if (!draft.message.trim()) {
    errors.message = 'Pesan ucapan belum ditulis.';
  }
  return errors;
}

export function buildWhatsAppText(draft: CardDraft): string {
  const headline = draft.headline.trim() || 'Selamat Ulang Tahun';
  const name = draft.recipientName.trim() || 'Sahabat';
  const ageNum = draft.age.trim().replace(/[^0-9]/g, '');
  const titleLine = ageNum ? `${headline} ke-${ageNum}, ${name}` : `${headline}, ${name}`;
  const message = draft.message.trim();
  const sender = draft.senderName.trim();

  const parts = [titleLine, '', message];
  if (sender) {
    parts.push('', `— ${sender}`);
  }
  return parts.join('\n');
}

export function buildWhatsAppUrl(draft: CardDraft): string {
  const encoded = encodeURIComponent(buildWhatsAppText(draft));
  return `https://wa.me/?text=${encoded}`;
}

export function wrapCanvasText(
  text: string,
  maxWidth: number,
  measureWidth: (str: string) => number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }

    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${currentLine} ${words[i]}`;
      if (measureWidth(candidate) <= maxWidth) {
        currentLine = candidate;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }

  return lines;
}

export function loadSavedCards(storage: Pick<Storage, 'getItem'> | null): SavedCard[] {
  if (!storage) {
    return INITIAL_SAVED_CARDS;
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      return INITIAL_SAVED_CARDS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_SAVED_CARDS;
    }
    return parsed.filter(
      (item): item is SavedCard =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as SavedCard).id === 'string' &&
        typeof (item as SavedCard).recipientName === 'string' &&
        typeof (item as SavedCard).message === 'string'
    );
  } catch {
    return INITIAL_SAVED_CARDS;
  }
}

export function upsertSavedCard(cards: SavedCard[], draft: CardDraft, nowIso: string): {
  updatedCards: SavedCard[];
  savedCard: SavedCard;
} {
  const id = draft.id && cards.some((c) => c.id === draft.id)
    ? draft.id
    : `card-${Date.now()}`;
  const savedCard: SavedCard = {
    ...draft,
    id,
    recipientName: draft.recipientName.trim(),
    senderName: draft.senderName.trim(),
    age: draft.age.trim().replace(/[^0-9]/g, ''),
    headline: draft.headline.trim() || 'Selamat Ulang Tahun',
    message: draft.message.trim(),
    updatedAt: nowIso,
  };

  const withoutOld = cards.filter((c) => c.id !== id);
  return {
    updatedCards: [savedCard, ...withoutOld],
    savedCard,
  };
}

export function formatIndonesianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export interface BirthdayInfo {
  formattedDate: string;
  turningAge: number;
  daysUntil: number;
  countdownLabel: string;
  zodiac: string;
}

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function getZodiacSign(month: number, day: number): string {
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Pisces';
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio';
  return 'Sagitarius';
}

export function calculateBirthdayInfo(
  birthDateIso: string | undefined,
  referenceDate: Date = new Date()
): BirthdayInfo | null {
  if (!birthDateIso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDateIso.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const check = new Date(year, month - 1, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== month - 1 ||
    check.getDate() !== day
  ) {
    return null;
  }

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  let targetYear = today.getFullYear();
  let nextBirthday = new Date(targetYear, month - 1, day);
  if (nextBirthday < today) {
    targetYear += 1;
    nextBirthday = new Date(targetYear, month - 1, day);
  }

  const diffMs = nextBirthday.getTime() - today.getTime();
  const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const turningAge = Math.max(0, targetYear - year);

  const countdownLabel =
    daysUntil === 0
      ? 'Hari ini'
      : daysUntil === 1
      ? 'Besok'
      : `${daysUntil} hari lagi`;

  return {
    formattedDate: `${day} ${INDONESIAN_MONTHS[month - 1]} ${year}`,
    turningAge,
    daysUntil,
    countdownLabel,
    zodiac: getZodiacSign(month, day),
  };
}

