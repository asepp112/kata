import { MailOpen, Pencil, Trash2 } from 'lucide-react';
import { RELATIONSHIPS, WISH_TONES } from '../data/catalog';
import type { SavedCard } from '../types/card';
import { formatIndonesianDate, getThemeById } from '../utils/cardLogic';

interface SavedCardsViewProps {
  cards: SavedCard[];
  onEditCard: (card: SavedCard) => void;
  onPreviewCard: (card: SavedCard) => void;
  onDeleteCard: (id: string) => void;
  onCreateNew: () => void;
}

export function SavedCardsView({
  cards,
  onEditCard,
  onPreviewCard,
  onDeleteCard,
  onCreateNew,
}: SavedCardsViewProps) {
  const toneLabel = (id: string) => WISH_TONES.find((t) => t.id === id)?.label ?? id;
  const relLabel = (id: string) => RELATIONSHIPS.find((r) => r.id === id)?.label ?? id;

  return (
    <section
      aria-labelledby="saved-heading"
      className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
    >
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="saved-heading"
            className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1C1917]"
          >
            Kartu Tersimpan
          </h1>
          <p className="mt-2 text-[15px] text-[#57534E]">
            Tersimpan di peramban ini agar kamu bisa membuka ulang atau mengeditnya kapan saja.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex h-10 items-center justify-center rounded-md bg-[#1C1917] px-4 text-sm font-medium text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917]"
        >
          Buat Kartu Baru
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-[#D6D3CD] bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl text-[#1C1917]">Belum ada kartu tersimpan</p>
          <p className="mt-2 text-sm text-[#57534E]">
            Simpan kartu dari halaman Buat Kartu agar muncul di sini.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-[#BE123C] px-5 text-sm font-medium text-white hover:bg-[#9F1239]"
          >
            Mulai Buat Kartu
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const theme = getThemeById(card.themeId);
            const dateText = formatIndonesianDate(card.updatedAt);
            return (
              <article
                key={card.id}
                className="flex h-full flex-col justify-between overflow-hidden rounded-md border border-[#E7E5E0] bg-white transition-colors hover:border-[#C7C2B9]"
              >
                <div
                  className="border-b px-5 py-4"
                  style={{
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  }}
                >
                  <p
                    className="text-xs font-medium"
                    style={{ color: theme.accent }}
                  >
                    <span>{card.headline || 'Selamat Ulang Tahun'}</span>
                    {card.age && (
                      <>
                        <span aria-hidden="true" className="mx-1.5 opacity-60">
                          ·
                        </span>
                        <span className="tabular-nums">Usia {card.age}</span>
                      </>
                    )}
                  </p>
                  <h2
                    className="font-display mt-1 text-2xl font-medium truncate"
                    style={{ color: theme.textPrimary }}
                  >
                    {card.recipientName}
                  </h2>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs text-[#57534E]">
                      <span>{toneLabel(card.tone)}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#A8A29E]">
                        ·
                      </span>
                      <span>{relLabel(card.relationship)}</span>
                      {dateText && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-[#A8A29E]">
                            ·
                          </span>
                          <span>{dateText}</span>
                        </>
                      )}
                    </p>
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-[#44403C]">
                      {card.message}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#F0EEE9] pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditCard(card)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D6D3CD] bg-white px-3 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] whitespace-nowrap shrink-0"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPreviewCard(card)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#1C1917] px-3 text-xs font-medium text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0"
                      >
                        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Buka</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label={`Hapus kartu untuk ${card.recipientName}`}
                      onClick={() => onDeleteCard(card.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#78716C] transition-colors hover:bg-[#FEE2E2] hover:text-[#BE123C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
