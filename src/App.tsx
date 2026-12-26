import { useEffect, useState } from 'react';
import { BookOpen, Eye } from 'lucide-react';
import { CardEditor } from './components/CardEditor';
import { CardPreview } from './components/CardPreview';
import { EnvelopeRevealModal } from './components/EnvelopeRevealModal';
import { Header } from './components/Header';
import { SavedCardsView } from './components/SavedCardsView';
import { WishLibrary } from './components/WishLibrary';
import {
  ARTWORK_OPTIONS,
  CARD_THEMES,
  DEFAULT_CARD_DRAFT,
} from './data/catalog';
import type {
  ActiveTab,
  CardDraft,
  SavedCard,
  ValidationErrors,
  WishTemplate,
} from './types/card';
import {
  STORAGE_KEY,
  buildWhatsAppText,
  formatWishText,
  loadSavedCards,
  pickNextWish,
  upsertSavedCard,
  validateCardDraft,
} from './utils/cardLogic';
import { exportCardAsPng } from './utils/exportCanvas';
import {
  DEFAULT_CANDLE_COUNT,
  buildEnvelopeShareResult,
  decodeCardFromHash,
} from './utils/shareLink';
import type { DecodedShareCard } from './utils/shareLink';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [draft, setDraft] = useState<CardDraft>(DEFAULT_CARD_DRAFT);
  const [savedCards, setSavedCards] = useState<SavedCard[]>(() =>
    loadSavedCards(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [candlesLit, setCandlesLit] = useState<boolean[]>(() =>
    Array.from({ length: DEFAULT_CANDLE_COUNT }, () => true)
  );
  const [recipientShare, setRecipientShare] = useState<DecodedShareCard | null>(() =>
    typeof window !== 'undefined' ? decodeCardFromHash(window.location.hash) : null
  );
  const [envelopeDraft, setEnvelopeDraft] = useState<CardDraft | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const decoded = decodeCardFromHash(window.location.hash);
      setRecipientShare(decoded);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedCards));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [savedCards]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const handleDraftChange = (patch: Partial<CardDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      if (
        patch.age !== undefined &&
        patch.age !== prev.age &&
        patch.message === undefined &&
        prev.age
      ) {
        const cleanPrev = prev.age.replace(/[^0-9]/g, '');
        const cleanNext = patch.age.replace(/[^0-9]/g, '');
        if (cleanPrev && cleanNext && prev.message.includes(`ke-${cleanPrev}`)) {
          next.message = prev.message.replaceAll(`ke-${cleanPrev}`, `ke-${cleanNext}`);
        }
      }
      return next;
    });
    if (patch.recipientName !== undefined && errors.recipientName) {
      setErrors((prev) => ({ ...prev, recipientName: undefined }));
    }
    if (patch.message !== undefined && errors.message) {
      setErrors((prev) => ({ ...prev, message: undefined }));
    }
  };

  const handleShuffleWish = () => {
    const next = pickNextWish(draft.relationship, draft.tone, draft.message);
    const formatted = formatWishText(next.text, draft.recipientName, draft.age);
    handleDraftChange({
      message: formatted,
      headline: next.tone === 'doa' ? 'Barakallah fii Umrik' : draft.headline,
    });
  };

  const handleShuffleDesign = () => {
    const themeIdx = CARD_THEMES.findIndex((t) => t.id === draft.themeId);
    const nextTheme = CARD_THEMES[(themeIdx + 1) % CARD_THEMES.length];
    const artIdx = ARTWORK_OPTIONS.findIndex((a) => a.id === draft.artworkId);
    const nextArt = ARTWORK_OPTIONS[(artIdx + 1) % ARTWORK_OPTIONS.length];
    handleDraftChange({
      themeId: nextTheme.id,
      artworkId: nextArt.id,
    });
  };

  const validateAndScroll = (): boolean => {
    const nextErrors = validateCardDraft(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setActiveTab('studio');
      showToast('Lengkapi nama penerima dan isi pesan terlebih dahulu.');
      return false;
    }
    return true;
  };

  const copyRawToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  const handleCopyText = async (overrideText?: string) => {
    const text = overrideText ?? buildWhatsAppText(draft);
    await copyRawToClipboard(text);
    if (!overrideText) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
    showToast('Teks ucapan berhasil disalin.');
  };

  const baseShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}${window.location.search}`
      : 'https://kadokata.app/';

  const shareResult = buildEnvelopeShareResult(draft, candlesLit, baseShareUrl);

  const handleCopyEnvelopeLink = async () => {
    if (!validateAndScroll()) return;
    await copyRawToClipboard(shareResult.shareUrl);
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1800);
    if (shareResult.photoOmitted) {
      showToast('Link amplop disalin (foto tidak ikut di link).');
    } else {
      showToast('Link amplop berhasil disalin.');
    }
  };

  const handleSaveCard = () => {
    if (!validateAndScroll()) return;
    const { updatedCards, savedCard } = upsertSavedCard(
      savedCards,
      draft,
      new Date().toISOString()
    );
    setSavedCards(updatedCards);
    setDraft((prev) => ({ ...prev, id: savedCard.id }));
    showToast(`Kartu untuk ${savedCard.recipientName} tersimpan.`);
  };

  const handleDownloadPng = async () => {
    if (!validateAndScroll()) return;
    setIsExporting(true);
    try {
      await exportCardAsPng(draft);
      showToast('Kartu berhasil diunduh sebagai PNG.');
    } catch {
      showToast('Gagal mengunduh gambar. Coba lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenEnvelope = () => {
    if (!validateAndScroll()) return;
    setEnvelopeDraft(draft);
  };

  const handleUseWish = (wish: WishTemplate) => {
    const formatted = formatWishText(wish.text, draft.recipientName, draft.age);
    handleDraftChange({
      relationship: wish.relationship,
      tone: wish.tone,
      message: formatted,
      headline: wish.tone === 'doa' ? 'Barakallah fii Umrik' : 'Selamat Ulang Tahun',
    });
    setActiveTab('studio');
    showToast('Ucapan diterapkan ke kartu.');
  };

  const handleEditSavedCard = (card: SavedCard) => {
    setDraft(card);
    setErrors({});
    setActiveTab('studio');
  };

  const handleDeleteSavedCard = (id: string) => {
    setSavedCards((prev) => prev.filter((c) => c.id !== id));
    if (draft.id === id) {
      setDraft((prev) => ({ ...prev, id: undefined }));
    }
    showToast('Kartu dihapus dari daftar tersimpan.');
  };

  const handleCreateNew = () => {
    setDraft({
      ...DEFAULT_CARD_DRAFT,
      id: undefined,
      recipientName: '',
      senderName: draft.senderName,
      age: '',
      birthDate: '',
      message: '',
    });
    setErrors({});
    setActiveTab('studio');
  };

  const previewWidthClass =
    draft.format === 'landscape'
      ? 'max-w-[600px]'
      : draft.format === 'square'
      ? 'max-w-[460px]'
      : 'max-w-[420px]';

  if (recipientShare) {
    return (
      <EnvelopeRevealModal
        draft={recipientShare.draft}
        initialCandlesLit={recipientShare.candlesLit}
        isRecipientMode={true}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] flex flex-col">
      <Header
        activeTab={activeTab}
        savedCount={savedCards.length}
        isExporting={isExporting}
        onSelectTab={setActiveTab}
        onDownloadPng={handleDownloadPng}
      />

      <main className="flex-1">
        {activeTab === 'studio' && (
          <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {/* Editorial intro */}
            <div className="mb-6 max-w-2xl lg:mb-7">
              <h1 className="font-display text-3xl sm:text-[2.45rem] font-medium leading-[1.12] tracking-tight text-[#1C1917] text-balance">
                Buat ucapan ulang tahun yang terasa personal.
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#57534E]">
                Tulis sendiri atau pilih dari koleksi ucapan hangat, lucu, romantis, hingga doa—lalu kirim lewat WhatsApp, buka dalam amplop interaktif, atau unduh sebagai PNG.
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-12">
              {/* Left Column: Form Editor */}
              <div className="order-2 lg:order-1">
                <CardEditor
                  draft={draft}
                  errors={errors}
                  copied={copied}
                  linkCopied={linkCopied}
                  photoOmittedFromLink={shareResult.photoOmitted}
                  linkExceededSafeLimit={shareResult.exceededSafeLimit}
                  onChange={handleDraftChange}
                  onShuffleWish={handleShuffleWish}
                  onShuffleDesign={handleShuffleDesign}
                  onOpenEnvelope={handleOpenEnvelope}
                  onCopyText={() => handleCopyText()}
                  onCopyEnvelopeLink={handleCopyEnvelopeLink}
                  onSaveCard={handleSaveCard}
                  whatsAppUrl={shareResult.whatsAppUrl}
                />
              </div>

              {/* Right Column: Sticky Live Preview Stage */}
              <aside
                aria-label="Pratinjau langsung kartu"
                className="order-1 lg:order-2 lg:sticky lg:top-20"
              >
                <div className="paper-grain flex flex-col items-center rounded-lg border border-[#E7E5E0] bg-[#F2EFE9] px-5 py-6 sm:px-8 sm:py-7">
                  <div className={`w-full ${previewWidthClass}`}>
                    <CardPreview draft={draft} />
                  </div>

                  <div className="mt-4 flex w-full max-w-[420px] items-center justify-between gap-4 text-xs text-[#57534E]">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pratinjau langsung</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('koleksi')}
                      className="inline-flex items-center gap-1 font-medium text-[#1C1917] underline-offset-4 hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[#BE123C]" aria-hidden="true" />
                      <span>Lihat semua ucapan</span>
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        {activeTab === 'koleksi' && (
          <WishLibrary
            recipientName={draft.recipientName}
            age={draft.age}
            onUseWish={handleUseWish}
            onCopyWish={(text) => handleCopyText(text)}
          />
        )}

        {activeTab === 'tersimpan' && (
          <SavedCardsView
            cards={savedCards}
            onEditCard={handleEditSavedCard}
            onPreviewCard={(card) => setEnvelopeDraft(card)}
            onDeleteCard={handleDeleteSavedCard}
            onCreateNew={handleCreateNew}
          />
        )}
      </main>

      <footer className="border-t border-[#E7E5E0] bg-[#FAF9F6] py-6">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 text-xs text-[#78716C] sm:flex-row sm:px-6 lg:px-8">
          <span className="font-display text-sm text-[#1C1917]">KadoKata</span>
          <span>Kartu tersimpan secara lokal di peramban kamu.</span>
        </div>
      </footer>

      {envelopeDraft && (
        <EnvelopeRevealModal
          draft={envelopeDraft}
          initialCandlesLit={candlesLit}
          onCandlesChange={setCandlesLit}
          onClose={() => setEnvelopeDraft(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-70 -translate-x-1/2 rounded-md bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
