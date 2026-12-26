import { useState } from 'react';
import { Gift } from 'lucide-react';
import { ARTWORK_OPTIONS, CARD_FORMATS } from '../data/catalog';
import type { CardDraft } from '../types/card';
import { calculateBirthdayInfo, getThemeById } from '../utils/cardLogic';

interface CardPreviewProps {
  draft: CardDraft;
  className?: string;
}

export function CardPreview({ draft, className = '' }: CardPreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const theme = getThemeById(draft.themeId);
  const format = CARD_FORMATS.find((f) => f.id === draft.format) ?? CARD_FORMATS[0];
  const isLandscape = format.id === 'landscape';
  const cleanAge = draft.age.trim().replace(/[^0-9]/g, '');
  const birthdayInfo = calculateBirthdayInfo(draft.birthDate);

  const artwork =
    draft.artworkId !== 'none' && draft.artworkId !== 'custom'
      ? ARTWORK_OPTIONS.find((a) => a.id === draft.artworkId) ?? null
      : null;

  const imageSrc =
    draft.artworkId === 'custom'
      ? draft.customImageDataUrl
      : artwork?.src ?? null;

  const imageAlt =
    draft.artworkId === 'custom'
      ? `Foto kartu untuk ${draft.recipientName || 'penerima'}`
      : artwork?.alt ?? 'Ilustrasi kartu ulang tahun';

  const hasImage = Boolean(imageSrc && failedSrc !== imageSrc);
  const displayHeadline = draft.headline.trim() || 'Selamat Ulang Tahun';
  const displayRecipient = draft.recipientName.trim() || 'Nama Penerima';
  const displayMessage =
    draft.message.trim() || 'Tulis ucapan terbaikmu untuk merayakan hari istimewa ini.';
  const displaySender = draft.senderName.trim();

  return (
    <article
      data-testid="card-preview"
      data-theme={theme.id}
      data-format={format.id}
      aria-label={`Pratinjau kartu ulang tahun untuk ${displayRecipient}`}
      className={`w-full overflow-hidden p-3 sm:p-4 transition-colors duration-200 shadow-[0_18px_45px_-28px_rgba(28,25,23,0.28)] ${
        format.id === 'portrait'
          ? 'sm:aspect-[4/5]'
          : format.id === 'square'
          ? 'sm:aspect-square'
          : 'sm:aspect-[16/9]'
      } ${className}`}
      style={{ backgroundColor: theme.background }}
    >
      <div
        className={`flex h-full w-full overflow-hidden border ${
          isLandscape ? 'flex-col sm:flex-row' : 'flex-col'
        }`}
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
        }}
      >
        {imageSrc && (
          <div
            className={`relative shrink-0 overflow-hidden ${
              isLandscape
                ? 'aspect-[16/10] w-full border-b sm:aspect-auto sm:h-full sm:w-[44%] sm:border-b-0 sm:border-r'
                : format.id === 'portrait'
                ? 'aspect-[16/10] w-full border-b sm:aspect-auto sm:h-[39%]'
                : 'aspect-[16/9] w-full border-b sm:aspect-auto sm:h-[37%]'
            }`}
            style={{
              borderColor: theme.border,
              backgroundColor: theme.background,
            }}
          >
            {hasImage ? (
              <img
                src={imageSrc}
                alt={imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setFailedSrc(imageSrc)}
                className={`h-full w-full object-cover ${
                  draft.artworkId === 'custom'
                    ? 'object-center'
                    : artwork?.cropClass ?? 'object-center'
                }`}
              />
            ) : (
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center"
                style={{ color: theme.textSecondary }}
              >
                <Gift className="h-7 w-7 opacity-60" aria-hidden="true" />
                <span className="text-xs font-medium">{artwork?.name ?? 'Ilustrasi'}</span>
              </div>
            )}
          </div>
        )}

        <div
          className={`flex flex-1 flex-col justify-between gap-4 ${
            isLandscape
              ? 'items-start text-left px-5 py-5 sm:px-7 sm:py-5'
              : hasImage
              ? 'items-center text-center px-5 py-5 sm:px-7 sm:py-5'
              : 'items-center justify-center text-center px-7 py-10 sm:px-10 sm:py-12'
          }`}
        >
          <div
            className={`flex flex-col ${
              isLandscape ? 'items-start' : 'items-center'
            } ${!hasImage ? 'my-auto' : ''}`}
          >
            <p
              className="text-[11px] font-semibold tracking-wide"
              style={{ color: theme.accent }}
            >
              <span>{displayHeadline}</span>
              {cleanAge && (
                <>
                  <span aria-hidden="true" className="mx-1.5 opacity-60">
                    ·
                  </span>
                  <span className="tabular-nums">Usia {cleanAge}</span>
                </>
              )}
            </p>

            <h2
              className={`font-display mt-1.5 font-medium leading-[1.12] tracking-tight text-balance ${
                isLandscape
                  ? 'text-xl sm:text-2xl'
                  : hasImage
                  ? 'text-2xl sm:text-[1.75rem]'
                  : 'text-3xl sm:text-[2.25rem]'
              }`}
              style={{ color: theme.textPrimary }}
            >
              {displayRecipient}
            </h2>

            <span
              aria-hidden="true"
              className="my-2.5 block h-px w-9 shrink-0"
              style={{ backgroundColor: theme.border }}
            />

            <p
              className={`whitespace-pre-line ${
                isLandscape
                  ? 'text-[12.5px] leading-[1.55] sm:line-clamp-7'
                  : hasImage
                  ? 'text-[13px] leading-[1.55] sm:text-[13px] sm:leading-[1.52]'
                  : 'text-[14px] sm:text-[15px] leading-[1.6] max-w-[34ch]'
              }`}
              style={{ color: theme.textSecondary }}
            >
              {displayMessage}
            </p>
          </div>

          {(displaySender || birthdayInfo) && (
            <div
              className={`shrink-0 flex flex-col ${
                isLandscape ? 'items-start' : 'items-center'
              } ${!hasImage ? 'mt-4' : 'pt-1'}`}
            >
              {displaySender && (
                <p
                  className="font-display italic text-sm sm:text-[15px]"
                  style={{ color: theme.textPrimary }}
                >
                  Dari, {displaySender}
                </p>
              )}
              {birthdayInfo && (
                <p
                  className="mt-0.5 text-[11px] tabular-nums opacity-75"
                  style={{ color: theme.textSecondary }}
                >
                  <span>{birthdayInfo.formattedDate}</span>
                  <span aria-hidden="true" className="mx-1.5 opacity-60">
                    ·
                  </span>
                  <span>{birthdayInfo.zodiac}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
