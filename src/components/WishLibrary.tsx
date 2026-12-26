import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Search } from 'lucide-react';
import { RELATIONSHIPS, WISH_TEMPLATES, WISH_TONES } from '../data/catalog';
import type { Relationship, WishTemplate, WishTone } from '../types/card';
import { filterWishes, formatWishText } from '../utils/cardLogic';

interface WishLibraryProps {
  recipientName: string;
  age: string;
  onUseWish: (wish: WishTemplate) => void;
  onCopyWish: (text: string) => void;
}

export function WishLibrary({
  recipientName,
  age,
  onUseWish,
  onCopyWish,
}: WishLibraryProps) {
  const [relationship, setRelationship] = useState<Relationship | 'semua'>('semua');
  const [tone, setTone] = useState<WishTone | 'semua'>('semua');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = filterWishes(WISH_TEMPLATES, relationship, tone, query);
  const relLabel = (id: Relationship) =>
    RELATIONSHIPS.find((r) => r.id === id)?.label ?? id;
  const toneLabel = (id: WishTone) =>
    WISH_TONES.find((t) => t.id === id)?.label ?? id;

  const handleCopy = (wish: WishTemplate, formatted: string) => {
    onCopyWish(formatted);
    setCopiedId(wish.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === wish.id ? null : prev));
    }, 1800);
  };

  return (
    <section aria-labelledby="library-heading" className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="max-w-2xl">
        <h1
          id="library-heading"
          className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1C1917] text-balance"
        >
          Koleksi Ucapan Siap Pakai
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#57534E]">
          Pilih nada dan hubungan yang sesuai. Nama penerima ({recipientName.trim() || 'Sahabat'}) akan otomatis disisipkan saat kamu memakai ucapan.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 space-y-4 border-y border-[#E7E5E0] py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="wish-search" className="sr-only">
              Cari kata kunci ucapan
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
              aria-hidden="true"
            />
            <input
              id="wish-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kata kunci, misal: doa, tawa, sehat…"
              className="h-10 w-full rounded-md border border-[#D6D3CD] bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#BE123C] focus:outline-none focus:ring-2 focus:ring-[#BE123C]/20"
            />
          </div>

          <div className="text-xs text-[#57534E] tabular-nums">
            Menampilkan {filtered.length} dari {WISH_TEMPLATES.length} ucapan
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={relationship === 'semua'}
              onClick={() => setRelationship('semua')}
              className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                relationship === 'semua'
                  ? 'border-[#1C1917] bg-[#1C1917] text-white'
                  : 'border-[#E7E5E0] bg-white text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Semua hubungan
            </button>
            {RELATIONSHIPS.map((rel) => (
              <button
                key={rel.id}
                type="button"
                aria-pressed={relationship === rel.id}
                onClick={() => setRelationship(rel.id)}
                className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  relationship === rel.id
                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                    : 'border-[#E7E5E0] bg-white text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {rel.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={tone === 'semua'}
              onClick={() => setTone('semua')}
              className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tone === 'semua'
                  ? 'border-[#BE123C] bg-[#BE123C] text-white'
                  : 'border-[#E7E5E0] bg-white text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Semua nada
            </button>
            {WISH_TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tone === t.id}
                onClick={() => setTone(t.id)}
                className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tone === t.id
                    ? 'border-[#BE123C] bg-[#BE123C] text-white'
                    : 'border-[#E7E5E0] bg-white text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-[#D6D3CD] bg-white px-6 py-14 text-center">
          <p className="font-display text-xl text-[#1C1917]">Tidak ada ucapan yang cocok</p>
          <p className="mt-2 text-sm text-[#57534E]">
            Coba ubah filter hubungan, nada, atau kata kunci pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setRelationship('semua');
              setTone('semua');
              setQuery('');
            }}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-[#D6D3CD] bg-white px-4 text-sm font-medium text-[#1C1917] hover:bg-[#F5F3EF]"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((wish) => {
            const formatted = formatWishText(wish.text, recipientName, age);
            const isCopied = copiedId === wish.id;
            return (
              <article
                key={wish.id}
                className="flex h-full flex-col justify-between rounded-md border border-[#E7E5E0] bg-white p-6 transition-colors hover:border-[#C7C2B9]"
              >
                <div>
                  <p className="text-xs font-medium text-[#57534E]">
                    <span>{toneLabel(wish.tone)}</span>
                    <span aria-hidden="true" className="mx-1.5 text-[#A8A29E]">
                      ·
                    </span>
                    <span>{relLabel(wish.relationship)}</span>
                  </p>
                  <p className="mt-3 text-[14.5px] leading-[1.68] text-[#1C1917]">
                    {formatted}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F0EEE9] pt-4">
                  <button
                    type="button"
                    onClick={() => onUseWish(wish)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#1C1917] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917]"
                  >
                    <span>Gunakan di Kartu</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(wish, formatted)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#F5F3EF] hover:text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-[#2F5E3F]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isCopied ? 'Disalin' : 'Salin'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
