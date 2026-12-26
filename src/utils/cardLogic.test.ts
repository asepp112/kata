import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppText,
  buildWhatsAppUrl,
  calculateBirthdayInfo,
  filterWishes,
  formatWishText,
  getZodiacSign,
  loadSavedCards,
  pickNextWish,
  upsertSavedCard,
  validateCardDraft,
  wrapCanvasText,
} from './cardLogic';
import { DEFAULT_CARD_DRAFT, INITIAL_SAVED_CARDS, WISH_TEMPLATES } from '../data/catalog';

test('formatWishText interpolates name and age correctly', () => {
  const result = formatWishText(
    'Selamat ulang tahun{usia_frasa}, {nama}.',
    'Dina',
    '24'
  );
  assert.equal(result, 'Selamat ulang tahun ke-24, Dina.');
});

test('formatWishText omits age phrase when age is blank', () => {
  const result = formatWishText(
    'Selamat ulang tahun{usia_frasa}, {nama}.',
    'Budi',
    ''
  );
  assert.equal(result, 'Selamat ulang tahun, Budi.');
});

test('formatWishText falls back to Sahabat when name is whitespace', () => {
  const result = formatWishText('Halo {nama}', '   ', '');
  assert.equal(result, 'Halo Sahabat');
});

test('filterWishes filters by relationship, tone, and search query', () => {
  const byTone = filterWishes(WISH_TEMPLATES, 'sahabat', 'lucu', '');
  assert.ok(byTone.length >= 2);
  assert.ok(byTone.every((w) => w.relationship === 'sahabat' && w.tone === 'lucu'));

  const byQuery = filterWishes(WISH_TEMPLATES, 'semua', 'semua', 'barakallah');
  assert.ok(byQuery.length >= 3);
  assert.ok(byQuery.every((w) => w.text.toLowerCase().includes('barakallah')));
});

test('pickNextWish cycles through matching templates', () => {
  const first = pickNextWish('sahabat', 'hangat', '');
  assert.equal(first.relationship, 'sahabat');
  assert.equal(first.tone, 'hangat');

  const second = pickNextWish('sahabat', 'hangat', first.text.replace('{nama}', 'Dina'));
  assert.notEqual(second.id, first.id);
});

test('validateCardDraft flags empty recipient and message', () => {
  const invalid = validateCardDraft({ recipientName: '   ', message: '' });
  assert.ok(invalid.recipientName);
  assert.ok(invalid.message);

  const valid = validateCardDraft({ recipientName: 'Rani', message: 'Selamat ulang tahun!' });
  assert.equal(Object.keys(valid).length, 0);
});

test('buildWhatsAppText and buildWhatsAppUrl format and encode message', () => {
  const text = buildWhatsAppText({
    ...DEFAULT_CARD_DRAFT,
    recipientName: 'Ayu & Bima',
    senderName: 'Raka',
    age: '27',
    headline: 'Selamat Ulang Tahun',
    message: 'Sehat selalu!',
  });
  assert.match(text, /Selamat Ulang Tahun ke-27, Ayu & Bima/);
  assert.match(text, /— Raka/);

  const url = buildWhatsAppUrl({
    ...DEFAULT_CARD_DRAFT,
    recipientName: 'Ayu & Bima',
    senderName: 'Raka',
    age: '27',
    headline: 'Selamat Ulang Tahun',
    message: 'Sehat selalu!',
  });
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(url.includes(encodeURIComponent('Ayu & Bima')));
});

test('wrapCanvasText wraps long paragraphs and preserves blank lines', () => {
  const lines = wrapCanvasText('satu dua tiga empat\n\nlima enam', 10, (s) => s.length);
  assert.deepEqual(lines, ['satu dua', 'tiga empat', '', 'lima enam']);
});

test('loadSavedCards recovers gracefully from corrupt storage JSON', () => {
  const corruptStorage = { getItem: () => '{not-valid-json' };
  const loaded = loadSavedCards(corruptStorage);
  assert.equal(loaded.length, INITIAL_SAVED_CARDS.length);

  const emptyStorage = { getItem: () => '[]' };
  assert.deepEqual(loadSavedCards(emptyStorage), []);
});

test('upsertSavedCard inserts new card at top and updates existing card', () => {
  const created = upsertSavedCard([], DEFAULT_CARD_DRAFT, '2026-12-23T10:00:00.000Z');
  assert.equal(created.updatedCards.length, 1);
  assert.equal(created.savedCard.recipientName, 'Nadia Larasati');

  const updated = upsertSavedCard(
    created.updatedCards,
    { ...created.savedCard, recipientName: 'Nadia Putri' },
    '2026-12-23T11:00:00.000Z'
  );
  assert.equal(updated.updatedCards.length, 1);
  assert.equal(updated.updatedCards[0].recipientName, 'Nadia Putri');
});

test('calculateBirthdayInfo calculates exact turning age, countdown, and Capricorn for 2002-12-25', () => {
  const info = calculateBirthdayInfo('2002-12-25', new Date(2026, 11, 23));
  assert.ok(info);
  assert.equal(info.formattedDate, '25 Desember 2002');
  assert.equal(info.turningAge, 24);
  assert.equal(info.daysUntil, 2);
  assert.equal(info.countdownLabel, '2 hari lagi');
  assert.equal(info.zodiac, 'Capricorn');
});

test('calculateBirthdayInfo handles birthday today and passed birthdays', () => {
  const todayInfo = calculateBirthdayInfo('2002-12-25', new Date(2026, 11, 25));
  assert.ok(todayInfo);
  assert.equal(todayInfo.daysUntil, 0);
  assert.equal(todayInfo.countdownLabel, 'Hari ini');
  assert.equal(todayInfo.turningAge, 24);

  const passedInfo = calculateBirthdayInfo('2002-12-25', new Date(2026, 11, 26));
  assert.ok(passedInfo);
  assert.equal(passedInfo.turningAge, 25);
  assert.ok(passedInfo.daysUntil > 300);

  assert.equal(calculateBirthdayInfo(''), null);
  assert.equal(calculateBirthdayInfo('2002-02-31'), null);
  assert.equal(getZodiacSign(12, 25), 'Capricorn');
});
