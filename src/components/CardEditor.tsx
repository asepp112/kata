import { useRef } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Link2,
  MailOpen,
  MessageCircle,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ARTWORK_OPTIONS,
  CARD_FORMATS,
  CARD_THEMES,
  HEADLINE_PRESETS,
  RELATIONSHIPS,
  WISH_TONES,
} from '../data/catalog';
import type {
  ArtworkId,
  CardDraft,
  CardFormat,
  Relationship,
  ThemeId,
  ValidationErrors,
  WishTone,
} from '../types/card';
import { calculateBirthdayInfo } from '../utils/cardLogic';

interface CardEditorProps {
  draft: CardDraft;
  errors: ValidationErrors;
  copied: boolean;
  linkCopied: boolean;
  photoOmittedFromLink: boolean;
  linkExceededSafeLimit: boolean;
  onChange: (patch: Partial<CardDraft>) => void;
  onShuffleWish: () => void;
  onShuffleDesign: () => void;
  onOpenEnvelope: () => void;
  onCopyText: () => void;
  onCopyEnvelopeLink: () => void;
  onSaveCard: () => void;
  whatsAppUrl: string;
}

export function CardEditor({
  draft,
  errors,
  copied,
  linkCopied,
  photoOmittedFromLink,
  linkExceededSafeLimit,
  onChange,
  onShuffleWish,
  onShuffleDesign,
  onOpenEnvelope,
  onCopyText,
  onCopyEnvelopeLink,
  onSaveCard,
  whatsAppUrl,
}: CardEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const birthdayInfo = calculateBirthdayInfo(draft.birthDate);

  const handleBirthDateChange = (nextDate: string) => {
    const info = calculateBirthdayInfo(nextDate);
    const patch: Partial<CardDraft> = { birthDate: nextDate };
    if (info && info.turningAge > 0) {
      patch.age = String(info.turningAge);
    }
    onChange(patch);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          customImageDataUrl: reader.result,
          artworkId: 'custom',
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div className="space-y-8">
      {/* Bagian 1: Identitas Penerima & Pengirim */}
      <section aria-labelledby="section-penerima" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#E7E5E0] pb-2.5">
          <h2 id="section-penerima" className="text-base font-semibold text-[#1C1917]">
            01. Detail Penerima
          </h2>
          <span className="text-xs text-[#57534E]">Wajib isi nama</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_110px]">
          <div>
            <label
              htmlFor="recipient-name"
              className="mb-1.5 block text-sm font-medium text-[#1C1917]"
            >
              Nama penerima
            </label>
            <input
              id="recipient-name"
              type="text"
              value={draft.recipientName}
              onChange={(e) => onChange({ recipientName: e.target.value })}
              placeholder="Contoh: Nadia Larasati"
              aria-invalid={Boolean(errors.recipientName)}
              aria-describedby={errors.recipientName ? 'recipient-error' : undefined}
              className={`h-11 w-full rounded-md border bg-white px-3.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:outline-none focus:ring-2 focus:ring-[#BE123C]/25 ${
                errors.recipientName
                  ? 'border-[#BE123C]'
                  : 'border-[#D6D3CD] focus:border-[#BE123C]'
              }`}
            />
            {errors.recipientName && (
              <p id="recipient-error" role="alert" className="mt-1.5 text-xs font-medium text-[#BE123C]">
                {errors.recipientName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="recipient-age"
              className="mb-1.5 block text-sm font-medium text-[#1C1917]"
            >
              Usia
            </label>
            <input
              id="recipient-age"
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={draft.age}
              onChange={(e) => onChange({ age: e.target.value.replace(/[^0-9]/g, '') })}
              placeholder="25"
              className="h-11 w-full rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm tabular-nums text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#BE123C] focus:outline-none focus:ring-2 focus:ring-[#BE123C]/25"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sender-name"
              className="mb-1.5 block text-sm font-medium text-[#1C1917]"
            >
              Nama pengirim
            </label>
            <input
              id="sender-name"
              type="text"
              value={draft.senderName}
              onChange={(e) => onChange({ senderName: e.target.value })}
              placeholder="Contoh: Fadli"
              className="h-11 w-full rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#BE123C] focus:outline-none focus:ring-2 focus:ring-[#BE123C]/25"
            />
          </div>

          <div>
            <label
              htmlFor="card-headline"
              className="mb-1.5 block text-sm font-medium text-[#1C1917]"
            >
              Judul sapaan
            </label>
            <select
              id="card-headline"
              value={draft.headline}
              onChange={(e) => onChange({ headline: e.target.value })}
              className="h-11 w-full rounded-md border border-[#D6D3CD] bg-white px-3 text-sm text-[#1C1917] transition-colors focus:border-[#BE123C] focus:outline-none focus:ring-2 focus:ring-[#BE123C]/25"
            >
              {HEADLINE_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="birth-date"
            className="mb-1.5 block text-sm font-medium text-[#1C1917]"
          >
            Tanggal lahir
          </label>
          <input
            id="birth-date"
            type="date"
            value={draft.birthDate ?? ''}
            onChange={(e) => handleBirthDateChange(e.target.value)}
            className="h-11 w-full rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm tabular-nums text-[#1C1917] transition-colors focus:border-[#BE123C] focus:outline-none focus:ring-2 focus:ring-[#BE123C]/25"
          />
          {birthdayInfo && (
            <p className="mt-1.5 text-xs text-[#57534E] tabular-nums">
              <span>{birthdayInfo.formattedDate}</span>
              <span aria-hidden="true" className="mx-1.5 text-[#A8A29E]">
                ·
              </span>
              <span>Ulang tahun ke-{birthdayInfo.turningAge}</span>
              <span aria-hidden="true" className="mx-1.5 text-[#A8A29E]">
                ·
              </span>
              <span>{birthdayInfo.countdownLabel}</span>
              <span aria-hidden="true" className="mx-1.5 text-[#A8A29E]">
                ·
              </span>
              <span>{birthdayInfo.zodiac}</span>
            </p>
          )}
        </div>
      </section>

      {/* Bagian 2: Pesan Ucapan */}
      <section aria-labelledby="section-ucapan" className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-[#E7E5E0] pb-2.5">
          <h2 id="section-ucapan" className="text-base font-semibold text-[#1C1917]">
            02. Pesan Ucapan
          </h2>
          <button
            type="button"
            onClick={onShuffleWish}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#BE123C] transition-colors hover:bg-[#BE123C]/8 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
          >
            <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Acak Ucapan</span>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#57534E]">
              Hubungan
            </span>
            <div className="flex flex-wrap gap-1.5">
              {RELATIONSHIPS.map((rel) => {
                const active = draft.relationship === rel.id;
                return (
                  <button
                    key={rel.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ relationship: rel.id as Relationship })}
                    className={`h-9 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                      active
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#E7E5E0] bg-white text-[#44403C] hover:border-[#C7C2B9] hover:text-[#1C1917]'
                    }`}
                  >
                    {rel.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#57534E]">
              Nada ucapan
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WISH_TONES.map((tone) => {
                const active = draft.tone === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ tone: tone.id as WishTone })}
                    className={`h-9 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                      active
                        ? 'border-[#BE123C] bg-[#BE123C] text-white'
                        : 'border-[#E7E5E0] bg-white text-[#44403C] hover:border-[#C7C2B9] hover:text-[#1C1917]'
                    }`}
                  >
                    {tone.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="wish-message" className="text-sm font-medium text-[#1C1917]">
              Isi pesan
            </label>
            <span className="text-xs text-[#57534E] tabular-nums">
              {draft.message.length} karakter
            </span>
          </div>
          <textarea
            id="wish-message"
            rows={4}
            value={draft.message}
            onChange={(e) => onChange({ message: e.target.value })}
            placeholder="Tulis harapan terbaik atau klik Acak Ucapan di atas…"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'message-error' : undefined}
            className={`w-full resize-y rounded-md border bg-white px-3.5 py-3 text-sm leading-relaxed text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:outline-none focus:ring-2 focus:ring-[#BE123C]/25 ${
              errors.message
                ? 'border-[#BE123C]'
                : 'border-[#D6D3CD] focus:border-[#BE123C]'
            }`}
          />
          {errors.message && (
            <p id="message-error" role="alert" className="mt-1.5 text-xs font-medium text-[#BE123C]">
              {errors.message}
            </p>
          )}
        </div>
      </section>

      {/* Bagian 3: Desain Kartu */}
      <section aria-labelledby="section-desain" className="space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-[#E7E5E0] pb-2.5">
          <h2 id="section-desain" className="text-base font-semibold text-[#1C1917]">
            03. Tampilan Kartu
          </h2>
          <button
            type="button"
            onClick={onShuffleDesign}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#EFECE6] hover:text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
          >
            <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Acak Tema</span>
          </button>
        </div>

        {/* Tema Warna */}
        <div>
          <span className="mb-2 block text-xs font-medium text-[#57534E]">
            Tema warna
          </span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {CARD_THEMES.map((theme) => {
              const active = draft.themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ themeId: theme.id as ThemeId })}
                  className={`flex h-11 items-center gap-2 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                    active
                      ? 'border-[#1C1917] bg-white text-[#1C1917] shadow-xs'
                      : 'border-[#E7E5E0] bg-white/70 text-[#57534E] hover:border-[#C7C2B9] hover:text-[#1C1917]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-sm border border-black/15"
                    style={{ backgroundColor: theme.swatch }}
                  />
                  <span className="truncate">{theme.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ilustrasi & Foto */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#57534E]">
              Ilustrasi atau foto
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="sr-only"
              aria-label="Unggah foto sendiri"
            />
            <div className="flex items-center gap-2">
              {draft.customImageDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      customImageDataUrl: null,
                      artworkId: draft.artworkId === 'custom' ? 'cake' : draft.artworkId,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#BE123C]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus foto</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#BE123C] hover:text-[#9F1239] whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unggah foto</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
            {ARTWORK_OPTIONS.map((art) => {
              const active = draft.artworkId === art.id;
              return (
                <button
                  key={art.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ artworkId: art.id as ArtworkId })}
                  className={`group overflow-hidden rounded-md border bg-white text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                    active ? 'border-[#1C1917] ring-1 ring-[#1C1917]' : 'border-[#E7E5E0] hover:border-[#C7C2B9]'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE6]">
                    <img
                      src={art.src}
                      alt={art.alt}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${art.cropClass}`}
                    />
                  </div>
                  <span className="block truncate px-2 py-1.5 text-[11px] font-medium text-[#1C1917]">
                    {art.name}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={draft.artworkId === 'none'}
              onClick={() => onChange({ artworkId: 'none' })}
              className={`flex flex-col justify-between overflow-hidden rounded-md border bg-white text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                draft.artworkId === 'none'
                  ? 'border-[#1C1917] ring-1 ring-[#1C1917]'
                  : 'border-[#E7E5E0] hover:border-[#C7C2B9]'
              }`}
            >
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#FAF6EE] px-2">
                <span className="font-display text-lg italic text-[#57534E]">Aa</span>
              </div>
              <span className="block truncate px-2 py-1.5 text-[11px] font-medium text-[#1C1917]">
                Teks saja
              </span>
            </button>
          </div>
        </div>

        {/* Ukuran Kartu */}
        <div>
          <span className="mb-2 block text-xs font-medium text-[#57534E]">
            Format ukuran
          </span>
          <div className="inline-flex w-full rounded-md border border-[#E7E5E0] bg-[#F2F0EB] p-1 sm:w-auto">
            {CARD_FORMATS.map((fmt) => {
              const active = draft.format === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ format: fmt.id as CardFormat })}
                  className={`flex-1 sm:flex-none rounded px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                    active
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {fmt.label} ({fmt.ratioLabel})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Aksi Utama */}
      <div className="space-y-3 border-t border-[#E7E5E0] pt-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenEnvelope}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md bg-[#1C1917] px-4 text-sm font-medium text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] focus-visible:ring-offset-2"
          >
            <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pratinjau Amplop</span>
          </button>

          <button
            type="button"
            onClick={onCopyEnvelopeLink}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
          >
            {linkCopied ? (
              <Check className="h-4 w-4 shrink-0 text-[#2F5E3F]" aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{linkCopied ? 'Link Disalin' : 'Salin Link Amplop'}</span>
          </button>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onSaveCard}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
          >
            <BookmarkPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Simpan</span>
          </button>

          <button
            type="button"
            onClick={onCopyText}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
          >
            {copied ? (
              <Check className="h-4 w-4 shrink-0 text-[#2F5E3F]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{copied ? 'Disalin' : 'Salin Teks'}</span>
          </button>
        </div>

        {photoOmittedFromLink && (
          <p className="text-xs text-[#57534E]">
            Foto tidak ikut di link, gunakan Unduh PNG untuk gambar.
          </p>
        )}
        {linkExceededSafeLimit && (
          <p className="text-xs text-[#57534E]">
            Pesan diringkas otomatis pada link WhatsApp agar ukuran tautan tetap aman.
          </p>
        )}
      </div>
    </div>
  );
}
