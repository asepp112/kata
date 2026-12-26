import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Flame, Mic, MicOff, RotateCcw, X } from 'lucide-react';
import type { CardDraft } from '../types/card';
import { getThemeById } from '../utils/cardLogic';
import { exportCardAsPng } from '../utils/exportCanvas';
import { DEFAULT_CANDLE_COUNT } from '../utils/shareLink';
import { CardPreview } from './CardPreview';

interface EnvelopeRevealModalProps {
  draft: CardDraft;
  initialCandlesLit?: boolean[];
  isRecipientMode?: boolean;
  onCandlesChange?: (candlesLit: boolean[]) => void;
  onClose?: () => void;
}

export function EnvelopeRevealModal({
  draft,
  initialCandlesLit,
  isRecipientMode = false,
  onCandlesChange,
  onClose,
}: EnvelopeRevealModalProps) {
  const [opened, setOpened] = useState(false);
  const [candlesLit, setCandlesLit] = useState<boolean[]>(() => {
    if (initialCandlesLit && initialCandlesLit.length === DEFAULT_CANDLE_COUNT) {
      return initialCandlesLit;
    }
    return Array.from({ length: DEFAULT_CANDLE_COUNT }, () => true);
  });
  const [justExtinguished, setJustExtinguished] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const blowFramesRef = useRef(0);
  const confettiFiredRef = useRef(false);

  const theme = getThemeById(draft.themeId);
  const allOut = candlesLit.every((lit) => !lit);
  const recipient = draft.recipientName.trim() || 'Sahabat';
  const micSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    blowFramesRef.current = 0;
    setMicActive(false);
  }, []);

  useEffect(() => {
    return () => stopMic();
  }, [stopMic]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isRecipientMode && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isRecipientMode]);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await exportCardAsPng(draft);
    } finally {
      setIsDownloading(false);
    }
  };

  const fireConfetti = useCallback(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = ['#BE123C', '#E6B96D', '#2F5E3F', '#D97706', '#FAF6EE', '#1D4ED8'];
    const particles = Array.from({ length: 85 }, (_, i) => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 180,
      y: canvas.height * 0.58 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 11,
      vy: -7 - Math.random() * 8,
      size: 6 + Math.random() * 6,
      color: palette[i % palette.length],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      alpha: 1,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rotation += p.vr;
        p.alpha -= 0.012;
        if (p.alpha > 0 && p.y < canvas.height + 24) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        }
      }
      if (alive) {
        window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    window.requestAnimationFrame(tick);
  }, []);

  const updateCandles = useCallback(
    (next: boolean[]) => {
      setCandlesLit(next);
      onCandlesChange?.(next);
      if (next.every((lit) => !lit) && !confettiFiredRef.current) {
        confettiFiredRef.current = true;
        setJustExtinguished(true);
        stopMic();
        fireConfetti();
      }
    },
    [fireConfetti, onCandlesChange, stopMic]
  );

  const blowOutSingle = (index: number) => {
    if (!candlesLit[index]) return;
    const next = candlesLit.map((lit, i) => (i === index ? false : lit));
    updateCandles(next);
  };

  const blowOutAll = useCallback(() => {
    if (allOut) return;
    updateCandles(Array.from({ length: DEFAULT_CANDLE_COUNT }, () => false));
  }, [allOut, updateCandles]);

  const relight = () => {
    confettiFiredRef.current = false;
    setJustExtinguished(false);
    setMicError(null);
    updateCandles(Array.from({ length: DEFAULT_CANDLE_COUNT }, () => true));
  };

  const startMicBlow = async () => {
    setMicError(null);
    if (micActive) {
      stopMic();
      return;
    }
    if (!micSupported) {
      setMicError('Mikrofon tidak didukung di peramban ini.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = audioCtx;
      setMicActive(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const detectBlow = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          sum += data[i];
        }
        const avg = sum / data.length;
        if (avg > 48) {
          blowFramesRef.current += 1;
        } else {
          blowFramesRef.current = Math.max(0, blowFramesRef.current - 1);
        }

        if (blowFramesRef.current >= 5) {
          blowOutAll();
          return;
        }
        rafRef.current = window.requestAnimationFrame(detectBlow);
      };
      rafRef.current = window.requestAnimationFrame(detectBlow);
    } catch {
      setMicError('Akses mikrofon ditolak. Kamu tetap bisa klik lilin atau tombol Tiup Lilin.');
      stopMic();
    }
  };

  const content = (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-60"
      />

      {!isRecipientMode && onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau amplop"
          className="fixed right-4 top-4 z-60 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1C1917] shadow-md transition-colors hover:bg-[#F5F3EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {!opened ? (
        <div className="relative z-55 my-auto w-full max-w-lg animate-card-rise">
          <div className="overflow-hidden rounded-lg border border-[#D8CEBE] bg-[#F7F2E8] shadow-[0_30px_70px_-24px_rgba(28,25,23,0.35)]">
            <div
              className="relative flex h-44 items-end justify-center border-b border-[#DED4C4] bg-[#EFE8DA] px-8 pb-6"
              style={{
                backgroundImage:
                  'linear-gradient(155deg, #F6F0E4 0%, #ECE4D4 55%, #E5DBC8 100%)',
              }}
            >
              <button
                type="button"
                onClick={() => setOpened(true)}
                aria-label="Buka segel amplop"
                className="group flex h-20 w-20 translate-y-12 flex-col items-center justify-center rounded-full border-2 border-[#881337] bg-[#BE123C] text-white shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
              >
                <span className="font-display text-sm font-semibold tracking-wide">
                  Buka
                </span>
              </button>
            </div>

            <div className="px-8 pb-10 pt-16 text-center">
              <p className="text-xs font-medium tracking-wide text-[#78716C]">
                Sebuah kartu spesial untuk
              </p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl font-medium text-[#1C1917] text-balance">
                {recipient}
              </h2>
              {draft.senderName.trim() && (
                <p className="mt-2 text-sm text-[#57534E]">
                  Dari {draft.senderName.trim()}
                </p>
              )}

              <div className="mt-8 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOpened(true)}
                  className="inline-flex h-11 items-center justify-center rounded-md bg-[#1C1917] px-7 text-sm font-medium text-white transition-colors hover:bg-[#292524] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] focus-visible:ring-offset-2"
                >
                  Buka Kartu
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-55 my-auto flex w-full max-w-2xl flex-col items-center gap-6 py-8 animate-card-rise">
          <div
            className={`w-full ${
              draft.format === 'landscape'
                ? 'max-w-[660px]'
                : draft.format === 'square'
                ? 'max-w-[440px]'
                : 'max-w-[400px]'
            }`}
          >
            <CardPreview draft={draft} />
          </div>

          {/* Interactive Candle Strip */}
          <div className="w-full max-w-md rounded-lg border border-[#E7E5E0] bg-white px-6 py-5 text-center shadow-lg">
            <p className="text-sm font-medium text-[#1C1917]">
              {allOut
                ? `Selamat Ulang Tahun, ${recipient}!`
                : micActive
                ? 'Mendengarkan tiupan… tiup ke mikrofon.'
                : 'Buat harapan, lalu tiup lilinnya.'}
            </p>

            <div className="mt-5 flex items-end justify-center gap-5">
              {candlesLit.map((isLit, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => blowOutSingle(idx)}
                  aria-label={isLit ? `Tiup lilin ${idx + 1}` : `Lilin ${idx + 1} sudah padam`}
                  className="group relative flex flex-col items-center pt-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] rounded-sm px-1"
                >
                  {isLit ? (
                    <span
                      aria-hidden="true"
                      className="animate-flame absolute left-1/2 top-1 h-5 w-3 -translate-x-1/2 rounded-full bg-gradient-to-t from-[#EA580C] via-[#F59E0B] to-[#FEF08A]"
                    />
                  ) : justExtinguished ? (
                    <span
                      aria-hidden="true"
                      className="animate-smoke absolute left-1/2 top-2 h-4 w-2 -translate-x-1/2 rounded-full bg-[#A8A29E]/60"
                    />
                  ) : null}
                  <span aria-hidden="true" className="h-2 w-[2px] bg-[#44403C]" />
                  <span
                    aria-hidden="true"
                    className="h-11 w-3.5 rounded-t-sm border border-black/10"
                    style={{
                      backgroundColor: idx % 2 === 0 ? theme.accent : '#E7E0D3',
                    }}
                  />
                </button>
              ))}
            </div>

            {micError && (
              <p role="alert" className="mt-3 text-xs text-[#BE123C]">
                {micError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {!allOut ? (
                <>
                  <button
                    type="button"
                    onClick={blowOutAll}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#BE123C] px-4 text-sm font-medium text-white transition-colors hover:bg-[#9F1239] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
                  >
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    <span>Tiup Lilin</span>
                  </button>

                  {micSupported && (
                    <button
                      type="button"
                      onClick={startMicBlow}
                      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                        micActive
                          ? 'border-[#BE123C] bg-[#FCF2F3] text-[#BE123C]'
                          : 'border-[#D6D3CD] bg-white text-[#1C1917] hover:bg-[#F5F3EF]'
                      }`}
                    >
                      {micActive ? (
                        <MicOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Mic className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{micActive ? 'Hentikan Mic' : 'Tiup via Mic'}</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={relight}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#D6D3CD] bg-white px-4 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Nyalakan Lagi</span>
                </button>
              )}

              {isRecipientMode ? (
                <>
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#D6D3CD] bg-white px-3.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F3EF] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{isDownloading ? 'Menyimpan…' : 'Unduh PNG'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopMic();
                      setOpened(false);
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-md px-3.5 text-sm font-medium text-[#57534E] transition-colors hover:bg-[#EFECE6] hover:text-[#1C1917] whitespace-nowrap shrink-0"
                  >
                    Tutup Amplop
                  </button>
                </>
              ) : (
                onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium text-[#57534E] transition-colors hover:bg-[#EFECE6] hover:text-[#1C1917] whitespace-nowrap shrink-0"
                  >
                    Tutup
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (isRecipientMode) {
    return (
      <main
        aria-label={`Amplop ulang tahun untuk ${recipient}`}
        className="min-h-screen w-full flex items-center justify-center overflow-y-auto p-4 bg-[#FAF9F6] paper-grain"
      >
        {content}
      </main>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau amplop ulang tahun untuk ${recipient}`}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 bg-[#1C1917]/82"
    >
      {content}
    </div>
  );
}
