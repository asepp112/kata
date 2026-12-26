export type Relationship =
  | 'sahabat'
  | 'pasangan'
  | 'keluarga'
  | 'orang_tua'
  | 'rekan_kerja';

export type WishTone =
  | 'hangat'
  | 'lucu'
  | 'romantis'
  | 'doa'
  | 'formal'
  | 'singkat';

export type CardFormat = 'portrait' | 'square' | 'landscape';

export type ThemeId = 'gading' | 'botani' | 'mawar' | 'malam' | 'langit';

export type ActiveTab = 'studio' | 'koleksi' | 'tersimpan';

export type ArtworkId =
  | 'cake'
  | 'bouquet'
  | 'lanterns'
  | 'gift'
  | 'none'
  | 'custom';

export interface CardTheme {
  id: ThemeId;
  name: string;
  background: string;
  surface: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  swatch: string;
  isDark: boolean;
}

export interface ArtworkOption {
  id: Exclude<ArtworkId, 'custom' | 'none'>;
  name: string;
  src: string;
  alt: string;
  cropClass: string;
}

export interface WishTemplate {
  id: string;
  relationship: Relationship;
  tone: WishTone;
  text: string;
  summary: string;
}

export interface CardDraft {
  id?: string;
  recipientName: string;
  senderName: string;
  age: string;
  birthDate?: string;
  relationship: Relationship;
  tone: WishTone;
  message: string;
  themeId: ThemeId;
  artworkId: ArtworkId;
  customImageDataUrl: string | null;
  format: CardFormat;
  headline: string;
}

export interface SavedCard extends CardDraft {
  id: string;
  updatedAt: string;
}

export interface ValidationErrors {
  recipientName?: string;
  message?: string;
}
