import { ARTWORK_OPTIONS, CARD_FORMATS } from '../data/catalog';
import type { CardDraft } from '../types/card';
import { calculateBirthdayInfo, getThemeById, wrapCanvasText } from './cardLogic';

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  focusY = 0.5
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = width / height;
  let drawWidth = width;
  let drawHeight = height;

  if (imgRatio > boxRatio) {
    drawHeight = height;
    drawWidth = drawHeight * imgRatio;
  } else {
    drawWidth = width;
    drawHeight = drawWidth / imgRatio;
  }

  const dx = x + (width - drawWidth) / 2;
  const dy = y + (height - drawHeight) * focusY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
  ctx.restore();
}

export async function exportCardAsPng(draft: CardDraft): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const format = CARD_FORMATS.find((f) => f.id === draft.format) ?? CARD_FORMATS[0];
  const theme = getThemeById(draft.themeId);
  const { width, height } = format;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas tidak tersedia di browser ini.');
  }

  // Outer card background
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper inset & hairline frame
  const outerPad = Math.round(Math.min(width, height) * 0.048);
  const innerX = outerPad;
  const innerY = outerPad;
  const innerW = width - outerPad * 2;
  const innerH = height - outerPad * 2;

  ctx.fillStyle = theme.surface;
  ctx.fillRect(innerX, innerY, innerW, innerH);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(innerX + 1, innerY + 1, innerW - 2, innerH - 2);

  // Determine image source
  let imageSrc: string | null = null;
  let focusY = 0.5;
  if (draft.artworkId === 'custom' && draft.customImageDataUrl) {
    imageSrc = draft.customImageDataUrl;
    focusY = 0.5;
  } else if (draft.artworkId !== 'none' && draft.artworkId !== 'custom') {
    const art = ARTWORK_OPTIONS.find((a) => a.id === draft.artworkId);
    if (art) {
      imageSrc = art.src;
      if (art.id === 'lanterns') focusY = 0.26;
      else if (art.id === 'cake') focusY = 0.44;
      else focusY = 0.5;
    }
  }

  const img = imageSrc ? await loadImageElement(imageSrc) : null;
  const cleanAge = draft.age.trim().replace(/[^0-9]/g, '');
  const birthdayInfo = calculateBirthdayInfo(draft.birthDate);
  const birthLine = birthdayInfo
    ? `${birthdayInfo.formattedDate}  ·  ${birthdayInfo.zodiac}`
    : '';
  const headline = draft.headline.trim() || 'Selamat Ulang Tahun';
  const recipient = draft.recipientName.trim() || 'Sahabat';
  const sender = draft.senderName.trim();
  const message = draft.message.trim();

  if (draft.format === 'landscape') {
    const contentPad = 64;
    if (img) {
      const imgW = Math.round(innerW * 0.44);
      drawCoverImage(ctx, img, innerX, innerY, imgW, innerH, focusY);

      const textX = innerX + imgW + contentPad;
      const textW = innerW - imgW - contentPad * 2;
      drawTextColumn(ctx, {
        x: textX,
        y: innerY + 64,
        width: textW,
        height: innerH - 128,
        align: 'left',
        theme,
        headline,
        recipient,
        age: cleanAge,
        message,
        sender,
        birthLine,
        headlineSize: 54,
        bodySize: 24,
      });
    } else {
      drawTextColumn(ctx, {
        x: innerX + 120,
        y: innerY + 96,
        width: innerW - 240,
        height: innerH - 192,
        align: 'center',
        theme,
        headline,
        recipient,
        age: cleanAge,
        message,
        sender,
        birthLine,
        headlineSize: 66,
        bodySize: 26,
      });
    }
  } else {
    const isPortrait = draft.format === 'portrait';
    const contentPad = isPortrait ? 76 : 64;
    const textW = innerW - contentPad * 2;

    if (img) {
      const imgH = Math.round(innerH * (isPortrait ? 0.39 : 0.37));
      drawCoverImage(ctx, img, innerX, innerY, innerW, imgH, focusY);

      // Subtle divider hairline below image
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(innerX, innerY + imgH);
      ctx.lineTo(innerX + innerW, innerY + imgH);
      ctx.stroke();

      drawTextColumn(ctx, {
        x: innerX + contentPad,
        y: innerY + imgH + (isPortrait ? 52 : 40),
        width: textW,
        height: innerH - imgH - (isPortrait ? 104 : 78),
        align: 'center',
        theme,
        headline,
        recipient,
        age: cleanAge,
        message,
        sender,
        birthLine,
        headlineSize: isPortrait ? 56 : 48,
        bodySize: isPortrait ? 25 : 22,
      });
    } else {
      drawTextColumn(ctx, {
        x: innerX + contentPad,
        y: innerY + (isPortrait ? 130 : 96),
        width: textW,
        height: innerH - (isPortrait ? 260 : 192),
        align: 'center',
        theme,
        headline,
        recipient,
        age: cleanAge,
        message,
        sender,
        birthLine,
        headlineSize: isPortrait ? 68 : 58,
        bodySize: isPortrait ? 28 : 25,
      });
    }
  }

  const safeSlug = recipient
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'kartu';

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `ucapan-${safeSlug}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface TextColumnOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  align: 'left' | 'center';
  theme: {
    textPrimary: string;
    textSecondary: string;
    accent: string;
    border: string;
  };
  headline: string;
  recipient: string;
  age: string;
  message: string;
  sender: string;
  birthLine: string;
  headlineSize: number;
  bodySize: number;
}

function drawTextColumn(ctx: CanvasRenderingContext2D, opts: TextColumnOptions) {
  const anchorX = opts.align === 'center' ? opts.x + opts.width / 2 : opts.x;
  ctx.textAlign = opts.align;
  ctx.textBaseline = 'top';

  // Kicker line (headline / age)
  let cursorY = opts.y;
  const kicker = opts.age ? `${opts.headline}  ·  Usia ${opts.age}` : opts.headline;
  ctx.fillStyle = opts.theme.accent;
  ctx.font = `600 18px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(kicker, anchorX, cursorY, opts.width);
  cursorY += 44;

  // Recipient name in editorial serif
  ctx.fillStyle = opts.theme.textPrimary;
  ctx.font = `500 ${opts.headlineSize}px "Fraunces", Georgia, serif`;
  const nameLines = wrapCanvasText(
    opts.recipient,
    opts.width,
    (str) => ctx.measureText(str).width
  ).slice(0, 2);

  for (const line of nameLines) {
    ctx.fillText(line, anchorX, cursorY, opts.width);
    cursorY += Math.round(opts.headlineSize * 1.15);
  }

  // Thin ornamental hairline
  cursorY += 16;
  ctx.strokeStyle = opts.theme.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (opts.align === 'center') {
    ctx.moveTo(anchorX - 36, cursorY);
    ctx.lineTo(anchorX + 36, cursorY);
  } else {
    ctx.moveTo(anchorX, cursorY);
    ctx.lineTo(anchorX + 64, cursorY);
  }
  ctx.stroke();
  cursorY += 32;

  // Body message
  const footerReserve = opts.sender || opts.birthLine ? 92 : 20;
  const maxBodyHeight = opts.y + opts.height - cursorY - footerReserve;
  let bodySize = opts.bodySize;
  let lineHeight = Math.round(bodySize * 1.56);
  let bodyLines: string[] = [];

  for (let attempt = 0; attempt < 4; attempt++) {
    ctx.font = `400 ${bodySize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    lineHeight = Math.round(bodySize * 1.56);
    bodyLines = wrapCanvasText(
      opts.message,
      opts.width,
      (str) => ctx.measureText(str).width
    );
    if (bodyLines.length * lineHeight <= maxBodyHeight || bodySize <= 18) {
      break;
    }
    bodySize -= 2;
  }

  ctx.fillStyle = opts.theme.textSecondary;
  const maxLines = Math.max(1, Math.floor(maxBodyHeight / lineHeight));
  const clippedLines = bodyLines.slice(0, maxLines);
  clippedLines.forEach((line, idx) => {
    const isLast = idx === maxLines - 1 && bodyLines.length > maxLines;
    const output = isLast ? `${line.replace(/[.,;:\s]+$/, '')}…` : line;
    ctx.fillText(output, anchorX, cursorY, opts.width);
    cursorY += lineHeight;
  });

  // Sender sign-off & optional birth date pinned cleanly near bottom of text zone
  if (opts.sender) {
    const bottomY = opts.y + opts.height - (opts.birthLine ? 56 : 34);
    ctx.fillStyle = opts.theme.textPrimary;
    ctx.font = `italic 500 26px "Fraunces", Georgia, serif`;
    ctx.fillText(`Dari, ${opts.sender}`, anchorX, bottomY, opts.width);
  }
  if (opts.birthLine) {
    const birthY = opts.y + opts.height - 22;
    ctx.fillStyle = opts.theme.textSecondary;
    ctx.font = `500 15px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(opts.birthLine, anchorX, birthY, opts.width);
  }
}
