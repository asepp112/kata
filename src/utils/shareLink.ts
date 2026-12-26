import {
  ARTWORK_OPTIONS,
  CARD_FORMATS,
  CARD_THEMES,
  DEFAULT_CARD_DRAFT,
  RELATIONSHIPS,
  WISH_TONES,
} from '../data/catalog';
import type {
  ArtworkId,
  CardDraft,
  CardFormat,
  Relationship,
  ThemeId,
  WishTone,
} from '../types/card';
import { calculateBirthdayInfo } from './cardLogic';

export const HASH_PREFIX = '#card=';
export const DEFAULT_CANDLE_COUNT = 5;
export const MAX_SAFE_SHARE_URL_LENGTH = 1800;

interface CompactSharePayload {
  /** version */
  v: 1;
  /** recipientName */
  n: string;
  /** senderName */
  s: string;
  /** age */
  a: string;
  /** birthDate (YYYY-MM-DD) */
  b?: string;
  /** headline */
  h: string;
  /** message */
  m: string;
  /** themeId */
  t: ThemeId;
  /** artworkId (never 'custom') */
  k: Exclude<ArtworkId, 'custom'>;
  /** format */
  f: CardFormat;
  /** relationship */
  r: Relationship;
  /** tone */
  o: WishTone;
  /** candlesLit bitmask string, e.g. "11111" or "00000" */
  c: string;
}

export interface DecodedShareCard {
  draft: CardDraft;
  candlesLit: boolean[];
}

export interface ShareLinkResult {
  hash: string;
  shareUrl: string;
  whatsAppText: string;
  whatsAppUrl: string;
  photoOmitted: boolean;
  exceededSafeLimit: boolean;
  urlLength: number;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function serializeCandles(candlesLit: boolean[]): string {
  const normalized =
    candlesLit.length === DEFAULT_CANDLE_COUNT
      ? candlesLit
      : Array.from({ length: DEFAULT_CANDLE_COUNT }, (_, i) => candlesLit[i] ?? true);
  return normalized.map((lit) => (lit ? '1' : '0')).join('');
}

export function parseCandles(raw: unknown): boolean[] {
  if (typeof raw !== 'string' || !/^[01]+$/.test(raw)) {
    return Array.from({ length: DEFAULT_CANDLE_COUNT }, () => true);
  }
  return Array.from(
    { length: DEFAULT_CANDLE_COUNT },
    (_, i) => (raw[i] ?? '1') === '1'
  );
}

function isValidThemeId(id: unknown): id is ThemeId {
  return typeof id === 'string' && CARD_THEMES.some((t) => t.id === id);
}

function isValidArtworkId(id: unknown): id is Exclude<ArtworkId, 'custom'> {
  if (id === 'none') return true;
  return typeof id === 'string' && ARTWORK_OPTIONS.some((a) => a.id === id);
}

function isValidFormat(id: unknown): id is CardFormat {
  return typeof id === 'string' && CARD_FORMATS.some((f) => f.id === id);
}

function isValidRelationship(id: unknown): id is Relationship {
  return typeof id === 'string' && RELATIONSHIPS.some((r) => r.id === id);
}

function isValidTone(id: unknown): id is WishTone {
  return typeof id === 'string' && WISH_TONES.some((t) => t.id === id);
}

export function encodeCardToHash(
  draft: CardDraft,
  candlesLit: boolean[] = Array.from({ length: DEFAULT_CANDLE_COUNT }, () => true)
): { hash: string; photoOmitted: boolean } {
  const photoOmitted = draft.artworkId === 'custom';
  const safeArtwork: Exclude<ArtworkId, 'custom'> =
    draft.artworkId === 'custom' ? 'cake' : draft.artworkId;

  const payload: CompactSharePayload = {
    v: 1,
    n: draft.recipientName.trim(),
    s: draft.senderName.trim(),
    a: draft.age.trim().replace(/[^0-9]/g, ''),
    h: draft.headline.trim() || 'Selamat Ulang Tahun',
    m: draft.message.trim(),
    t: draft.themeId,
    k: safeArtwork,
    f: draft.format,
    r: draft.relationship,
    o: draft.tone,
    c: serializeCandles(candlesLit),
  };

  if (draft.birthDate && draft.birthDate.trim()) {
    payload.b = draft.birthDate.trim();
  }

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  const encoded = bytesToBase64Url(bytes);
  return {
    hash: `${HASH_PREFIX}${encoded}`,
    photoOmitted,
  };
}

export function decodeCardFromHash(rawHash: string): DecodedShareCard | null {
  if (!rawHash || !rawHash.startsWith(HASH_PREFIX)) {
    return null;
  }
  const token = rawHash.slice(HASH_PREFIX.length).trim();
  if (!token) {
    return null;
  }

  try {
    const bytes = base64UrlToBytes(token);
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const obj = parsed as Partial<CompactSharePayload>;
    if (typeof obj.n !== 'string' || typeof obj.m !== 'string') {
      return null;
    }

    const birthDate = typeof obj.b === 'string' ? obj.b.trim() : '';
    const birthdayInfo = calculateBirthdayInfo(birthDate);
    const cleanAge =
      typeof obj.a === 'string' && obj.a.replace(/[^0-9]/g, '')
        ? obj.a.replace(/[^0-9]/g, '')
        : birthdayInfo
        ? String(birthdayInfo.turningAge)
        : '';

    const draft: CardDraft = {
      recipientName: obj.n.trim() || DEFAULT_CARD_DRAFT.recipientName,
      senderName: typeof obj.s === 'string' ? obj.s.trim() : '',
      age: cleanAge,
      birthDate,
      headline:
        typeof obj.h === 'string' && obj.h.trim()
          ? obj.h.trim()
          : 'Selamat Ulang Tahun',
      message: obj.m.trim(),
      themeId: isValidThemeId(obj.t) ? obj.t : DEFAULT_CARD_DRAFT.themeId,
      artworkId: isValidArtworkId(obj.k) ? obj.k : 'cake',
      customImageDataUrl: null,
      format: isValidFormat(obj.f) ? obj.f : 'portrait',
      relationship: isValidRelationship(obj.r) ? obj.r : 'sahabat',
      tone: isValidTone(obj.o) ? obj.o : 'hangat',
    };

    return {
      draft,
      candlesLit: parseCandles(obj.c),
    };
  } catch {
    return null;
  }
}

export function buildEnvelopeShareResult(
  draft: CardDraft,
  candlesLit: boolean[],
  baseUrl: string
): ShareLinkResult {
  const cleanBase = baseUrl.split('#')[0];
  let { hash, photoOmitted } = encodeCardToHash(draft, candlesLit);
  let shareUrl = `${cleanBase}${hash}`;
  let exceededSafeLimit = false;

  const recipient = draft.recipientName.trim() || 'Sahabat';
  const cleanAge = draft.age.trim().replace(/[^0-9]/g, '');
  const title = cleanAge
    ? `Selamat ulang tahun ke-${cleanAge}, ${recipient}!`
    : `Selamat ulang tahun, ${recipient}!`;

  const buildText = (url: string) =>
    `${title}\nAda amplop ucapan spesial untukmu — buka dan tiup lilinnya di sini:\n${url}`;

  let whatsAppText = buildText(shareUrl);
  let whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(whatsAppText)}`;

  if (whatsAppUrl.length > MAX_SAFE_SHARE_URL_LENGTH || shareUrl.length > MAX_SAFE_SHARE_URL_LENGTH) {
    exceededSafeLimit = true;
    const shortenedDraft: CardDraft = {
      ...draft,
      artworkId: draft.artworkId === 'custom' ? 'cake' : draft.artworkId,
      message: draft.message.trim().slice(0, 220).replace(/\s+\S*$/, '') + '…',
    };
    const retry = encodeCardToHash(shortenedDraft, candlesLit);
    hash = retry.hash;
    shareUrl = `${cleanBase}${hash}`;
    photoOmitted = photoOmitted || retry.photoOmitted;
    whatsAppText = buildText(shareUrl);
    whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(whatsAppText)}`;
  }

  return {
    hash,
    shareUrl,
    whatsAppText,
    whatsAppUrl,
    photoOmitted,
    exceededSafeLimit,
    urlLength: whatsAppUrl.length,
  };
}
