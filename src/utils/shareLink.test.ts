import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CARD_DRAFT } from '../data/catalog';
import {
  MAX_SAFE_SHARE_URL_LENGTH,
  buildEnvelopeShareResult,
  decodeCardFromHash,
  encodeCardToHash,
} from './shareLink';

test('encodeCardToHash and decodeCardFromHash round-trip UTF-8 fields and candle state', () => {
  const input = {
    ...DEFAULT_CARD_DRAFT,
    recipientName: 'Nadia Larasati 🎉',
    senderName: 'Fadli',
    age: '24',
    birthDate: '2002-12-25',
    headline: 'Selamat Ulang Tahun',
    message: 'Semoga sehat selalu, penuh doa & kebahagiaan di usia baru!',
    themeId: 'malam' as const,
    artworkId: 'lanterns' as const,
    format: 'square' as const,
  };
  const candles = [true, false, true, false, true];

  const { hash, photoOmitted } = encodeCardToHash(input, candles);
  assert.equal(photoOmitted, false);
  assert.ok(hash.startsWith('#card='));

  const decoded = decodeCardFromHash(hash);
  assert.ok(decoded);
  assert.equal(decoded.draft.recipientName, input.recipientName);
  assert.equal(decoded.draft.senderName, input.senderName);
  assert.equal(decoded.draft.age, '24');
  assert.equal(decoded.draft.birthDate, '2002-12-25');
  assert.equal(decoded.draft.message, input.message);
  assert.equal(decoded.draft.themeId, 'malam');
  assert.equal(decoded.draft.artworkId, 'lanterns');
  assert.equal(decoded.draft.format, 'square');
  assert.deepEqual(decoded.candlesLit, candles);
});

test('encodeCardToHash omits custom uploaded photo and falls back to preset artwork', () => {
  const customDraft = {
    ...DEFAULT_CARD_DRAFT,
    artworkId: 'custom' as const,
    customImageDataUrl: 'data:image/png;base64,' + 'A'.repeat(5000),
  };

  const { hash, photoOmitted } = encodeCardToHash(customDraft);
  assert.equal(photoOmitted, true);
  assert.ok(hash.length < 1000);

  const decoded = decodeCardFromHash(hash);
  assert.ok(decoded);
  assert.equal(decoded.draft.artworkId, 'cake');
  assert.equal(decoded.draft.customImageDataUrl, null);
});

test('decodeCardFromHash safely rejects invalid or empty hashes', () => {
  assert.equal(decodeCardFromHash(''), null);
  assert.equal(decodeCardFromHash('#other=123'), null);
  assert.equal(decodeCardFromHash('#card='), null);
  assert.equal(decodeCardFromHash('#card=not-valid-base64!!!'), null);
});

test('buildEnvelopeShareResult includes #card= link in WhatsApp URL and enforces safe fallback for huge messages', () => {
  const normal = buildEnvelopeShareResult(
    DEFAULT_CARD_DRAFT,
    [true, true, true, true, true],
    'https://kadokata.example/'
  );
  assert.ok(normal.shareUrl.startsWith('https://kadokata.example/#card='));
  assert.ok(normal.whatsAppUrl.startsWith('https://wa.me/?text='));
  assert.ok(normal.whatsAppText.includes(normal.shareUrl));
  assert.equal(normal.exceededSafeLimit, false);

  const huge = buildEnvelopeShareResult(
    {
      ...DEFAULT_CARD_DRAFT,
      message: 'Selamat ulang tahun panjang sekali. '.repeat(80),
    },
    [true, true, true, true, true],
    'https://kadokata.example/'
  );
  assert.equal(huge.exceededSafeLimit, true);
  assert.ok(huge.whatsAppUrl.length <= MAX_SAFE_SHARE_URL_LENGTH);
  const decoded = decodeCardFromHash(huge.hash);
  assert.ok(decoded);
  assert.ok(decoded.draft.message.length < 250);
});
