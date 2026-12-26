import type {
  ArtworkOption,
  CardDraft,
  CardFormat,
  CardTheme,
  Relationship,
  SavedCard,
  WishTemplate,
  WishTone,
} from '../types/card';

export const RELATIONSHIPS: { id: Relationship; label: string }[] = [
  { id: 'sahabat', label: 'Sahabat' },
  { id: 'pasangan', label: 'Pasangan' },
  { id: 'keluarga', label: 'Keluarga' },
  { id: 'orang_tua', label: 'Orang Tua' },
  { id: 'rekan_kerja', label: 'Rekan Kerja' },
];

export const WISH_TONES: { id: WishTone; label: string }[] = [
  { id: 'hangat', label: 'Hangat' },
  { id: 'lucu', label: 'Lucu' },
  { id: 'romantis', label: 'Romantis' },
  { id: 'doa', label: 'Doa & Islami' },
  { id: 'formal', label: 'Formal' },
  { id: 'singkat', label: 'Singkat' },
];

export const CARD_FORMATS: {
  id: CardFormat;
  label: string;
  ratioLabel: string;
  aspectClass: string;
  width: number;
  height: number;
}[] = [
  {
    id: 'portrait',
    label: 'Potret',
    ratioLabel: '4:5',
    aspectClass: 'aspect-[4/5]',
    width: 1080,
    height: 1350,
  },
  {
    id: 'square',
    label: 'Persegi',
    ratioLabel: '1:1',
    aspectClass: 'aspect-square',
    width: 1080,
    height: 1080,
  },
  {
    id: 'landscape',
    label: 'Lanskap',
    ratioLabel: '16:9',
    aspectClass: 'aspect-[16/9]',
    width: 1600,
    height: 900,
  },
];

export const CARD_THEMES: CardTheme[] = [
  {
    id: 'gading',
    name: 'Gading',
    background: '#FAF6EE',
    surface: '#FFFFFF',
    border: '#DDD5C7',
    textPrimary: '#231F1B',
    textSecondary: '#655D53',
    accent: '#9F1239',
    swatch: '#EFE6D5',
    isDark: false,
  },
  {
    id: 'botani',
    name: 'Botani',
    background: '#F0F4EF',
    surface: '#FAFCF9',
    border: '#C9D6C6',
    textPrimary: '#1D2B20',
    textSecondary: '#4E6052',
    accent: '#2F5E3F',
    swatch: '#CFDEC9',
    isDark: false,
  },
  {
    id: 'mawar',
    name: 'Mawar',
    background: '#FCF2F3',
    surface: '#FFFFFF',
    border: '#E9CCD1',
    textPrimary: '#361A20',
    textSecondary: '#734B53',
    accent: '#BE123C',
    swatch: '#F1D4DA',
    isDark: false,
  },
  {
    id: 'malam',
    name: 'Malam',
    background: '#111C2D',
    surface: '#18263C',
    border: '#2E415E',
    textPrimary: '#F8F4EC',
    textSecondary: '#C2CDD9',
    accent: '#E6B96D',
    swatch: '#16253B',
    isDark: true,
  },
  {
    id: 'langit',
    name: 'Langit',
    background: '#EFF3F8',
    surface: '#FFFFFF',
    border: '#CAD5E2',
    textPrimary: '#182433',
    textSecondary: '#516278',
    accent: '#1D4ED8',
    swatch: '#CFE0F2',
    isDark: false,
  },
];

export const ARTWORK_OPTIONS: ArtworkOption[] = [
  {
    id: 'cake',
    name: 'Kue & Lilin',
    src: '/src/assets/images/card_botanical_cake_1798032852331.jpg',
    alt: 'Ilustrasi kue ulang tahun krim gading dengan buah ara, daun eukaliptus, dan lilin menyala',
    cropClass: 'object-[center_44%] scale-100',
  },
  {
    id: 'bouquet',
    name: 'Buket Mawar',
    src: '/src/assets/images/card_floral_bouquet_1798032852094.jpg',
    alt: 'Ilustrasi buket mawar taman, bunga kamomil, dan daun zaitun berikat pita merah marun',
    cropClass: 'object-center scale-100',
  },
  {
    id: 'lanterns',
    name: 'Lentera Malam',
    src: '/src/assets/images/card_midnight_lanterns_1798032853428.jpg',
    alt: 'Lukisan lentera kertas hangat dan bulan sabit emas di langit malam biru tua',
    cropClass: 'object-[50%_26%] scale-100',
  },
  {
    id: 'gift',
    name: 'Kado Linen',
    src: '/src/assets/images/card_morning_ribbon_1798032851795.jpg',
    alt: 'Foto kotak kado berlapis linen krem dengan pita mawar redup dan segel lilin marun',
    cropClass: 'object-center scale-100',
  },
];

export const HEADLINE_PRESETS = [
  'Selamat Ulang Tahun',
  'Bahagia di Hari Lahirmu',
  'Barakallah fii Umrik',
  'Menuju Babak Baru',
  'Rayakan Harimu',
];

export const WISH_TEMPLATES: WishTemplate[] = [
  {
    id: 'w-sahabat-hangat-1',
    relationship: 'sahabat',
    tone: 'hangat',
    summary: 'Apresiasi persahabatan dan harapan baik',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Terima kasih sudah selalu jadi tempat pulang cerita dan tawa yang jujur. Semoga tahun ini membawa ketenangan, kesehatan, dan langkah-langkah ringan ke segala hal yang sedang kamu perjuangkan.',
  },
  {
    id: 'w-sahabat-hangat-2',
    relationship: 'sahabat',
    tone: 'hangat',
    summary: 'Doa sederhana penuh kehangatan',
    text: 'Untuk {nama}, semoga hari ini terasa hangat dan menyenangkan. Semoga setiap lelahmu dibalas kemudahan, mimpi-mimpi baikmu segera menemukan jalannya, dan kita masih punya banyak waktu untuk merayakan hal-hal kecil bersama.',
  },
  {
    id: 'w-sahabat-lucu-1',
    relationship: 'sahabat',
    tone: 'lucu',
    summary: 'Candaan ringan soal umur dan traktiran',
    text: 'Selamat bertambah usia{usia_frasa}, {nama}! Tenang, kamu tidak makin tua, cuma versi perangkat lunaknya saja yang baru diperbarui. Jangan lupa jaga kesehatan, kurangi begadang, dan jadwal makan-makan masih ditunggu ya.',
  },
  {
    id: 'w-sahabat-lucu-2',
    relationship: 'sahabat',
    tone: 'lucu',
    summary: 'Ucapan santai penuh tawa',
    text: 'HBD {nama}! Semoga makin bijak walau kadang masih suka lupa taruh kunci di mana. Semoga rezeki lancar, drama berkurang drastis, dan semua rencana besar tahun ini benar-benar kejadian bukan cuma wacana.',
  },
  {
    id: 'w-sahabat-doa-1',
    relationship: 'sahabat',
    tone: 'doa',
    summary: 'Doa keberkahan untuk sahabat',
    text: 'Barakallah fii umrik, {nama}. Semoga di usia{usia_frasa} ini Allah selalu melapangkan rezekimu, menjaga kesehatanmu, meneguhkan hati dalam kebaikan, dan mempertemukanmu dengan orang-orang yang tulus.',
  },
  {
    id: 'w-sahabat-singkat-1',
    relationship: 'sahabat',
    tone: 'singkat',
    summary: 'Padat, hangat, cocok untuk status',
    text: 'Selamat ulang tahun, {nama}. Sehat selalu, panjang umur, dan semoga hari-harimu penuh hal baik.',
  },
  {
    id: 'w-sahabat-romantis-1',
    relationship: 'sahabat',
    tone: 'romantis',
    summary: 'Puitis dan lembut untuk teman terdekat',
    text: 'Selamat ulang tahun, {nama}. Di antara riuhnya hari-hari, kehadiranmu selalu membawa rasa tenang yang jarang ditemukan. Semoga semesta memeluk setiap harapanmu dengan lembut tahun ini.',
  },
  {
    id: 'w-sahabat-formal-1',
    relationship: 'sahabat',
    tone: 'formal',
    summary: 'Sopan namun tetap akrab',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Semoga senantiasa diberikan kesehatan, kebijaksanaan, serta kelancaran dalam setiap rencana dan karya yang sedang dijalani.',
  },

  {
    id: 'w-pasangan-romantis-1',
    relationship: 'pasangan',
    tone: 'romantis',
    summary: 'Ungkapan syukur penuh cinta',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Terima kasih sudah menjadi alasan begitu banyak tawa dan rasa aman di hari-hariku. Semoga aku bisa terus menemanimu merayakan banyak musim baik yang masih menanti di depan.',
  },
  {
    id: 'w-pasangan-romantis-2',
    relationship: 'pasangan',
    tone: 'romantis',
    summary: 'Pesan intim dan tulus',
    text: 'Untuk {nama} yang paling kusayangi, tidak banyak kata yang cukup menggambarkan betapa berartinya kamu. Semoga tahun barumu penuh cahaya, langkahmu selalu diringankan, dan cinta kita tetap tumbuh dengan tenang.',
  },
  {
    id: 'w-pasangan-hangat-1',
    relationship: 'pasangan',
    tone: 'hangat',
    summary: 'Hangat dan menenangkan',
    text: 'Selamat ulang tahun, {nama}. Semoga di usia yang baru ini kamu lebih sering tersenyum, lebih ringan dalam melangkah, dan selalu ingat bahwa kamu tidak pernah sendiri menghadapi apa pun.',
  },
  {
    id: 'w-pasangan-lucu-1',
    relationship: 'pasangan',
    tone: 'lucu',
    summary: 'Godaan manis untuk pasangan',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}! Terima kasih sudah bertahan dengan tingkah ajaibku selama ini. Sebagai hadiah, hari ini semua pilihan makan siang dan malam resmi ada di tanganmu.',
  },
  {
    id: 'w-pasangan-doa-1',
    relationship: 'pasangan',
    tone: 'doa',
    summary: 'Doa kebaikan untuk pasangan',
    text: 'Barakallah fii umrik, {nama}. Semoga Allah senantiasa melimpahkan kesehatan, keberkahan, serta kemudahan di setiap langkahmu. Semoga doa-doa baik kita dimudahkan dan dijaga selalu.',
  },
  {
    id: 'w-pasangan-singkat-1',
    relationship: 'pasangan',
    tone: 'singkat',
    summary: 'Ringkas dan manis',
    text: 'Selamat ulang tahun, {nama}. Terima kasih sudah hadir dan membuat segalanya terasa lebih utuh.',
  },
  {
    id: 'w-pasangan-formal-1',
    relationship: 'pasangan',
    tone: 'formal',
    summary: 'Elegan seperti surat klasik',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Semoga tahun ini menghadirkan kesehatan yang paripurna, ketenangan hati, serta pencapaian indah yang telah lama kamu nantikan.',
  },

  {
    id: 'w-keluarga-hangat-1',
    relationship: 'keluarga',
    tone: 'hangat',
    summary: 'Penuh kasih untuk saudara atau sepupu',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Rumah selalu terasa lebih hangat karena ada kamu. Semoga kesehatan, keceriaan, dan segala kebaikan senantiasa menyertai setiap langkahmu tahun ini.',
  },
  {
    id: 'w-keluarga-doa-1',
    relationship: 'keluarga',
    tone: 'doa',
    summary: 'Doa tulus untuk anggota keluarga',
    text: 'Barakallah fii umrik, {nama}. Semoga Allah melimpahkan umur yang berkah, kesehatan jasmani dan rohani, kelapangan rezeki, serta kebahagiaan yang tak pernah putus bersama keluarga.',
  },
  {
    id: 'w-keluarga-lucu-1',
    relationship: 'keluarga',
    tone: 'lucu',
    summary: 'Candaan akrab kakak atau adik',
    text: 'Selamat ulang tahun, {nama}! Tambah besar berarti tambah tanggung jawab, termasuk tanggung jawab mentraktir keluarga akhir pekan ini. Semoga makin sukses dan tetap jadi versi terbaik yang suka bikin heboh rumah.',
  },
  {
    id: 'w-keluarga-singkat-1',
    relationship: 'keluarga',
    tone: 'singkat',
    summary: 'Sederhana untuk grup keluarga',
    text: 'Selamat ulang tahun, {nama}. Sehat selalu, panjang umur, dan bahagia terus ya.',
  },
  {
    id: 'w-keluarga-formal-1',
    relationship: 'keluarga',
    tone: 'formal',
    summary: 'Santun untuk kerabat yang dihormati',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Semoga senantiasa diberi kesehatan, keberkahan usia, serta kemudahan dalam setiap urusan dan pengabdian bagi keluarga.',
  },
  {
    id: 'w-keluarga-romantis-1',
    relationship: 'keluarga',
    tone: 'romantis',
    summary: 'Syukur puitis atas kebersamaan',
    text: 'Selamat ulang tahun, {nama}. Betapa beruntungnya kami tumbuh dan berbagi begitu banyak kenangan bersamamu. Semoga hari-hari ke depan membalas kebaikan hatimu dengan kedamaian yang sama.',
  },

  {
    id: 'w-orangtua-hangat-1',
    relationship: 'orang_tua',
    tone: 'hangat',
    summary: 'Rasa terima kasih tulus untuk ayah atau ibu',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Terima kasih untuk setiap doa yang tak pernah terputus, kesabaran yang luas, dan kasih sayang yang selalu menjadi rumah bagi kami. Semoga selalu sehat dan berbahagia.',
  },
  {
    id: 'w-orangtua-doa-1',
    relationship: 'orang_tua',
    tone: 'doa',
    summary: 'Doa panjang umur dan keberkahan orang tua',
    text: 'Barakallah fii umrik, {nama}. Semoga Allah senantiasa menganugerahkan kesehatan yang prima, ketenangan batin, umur yang panjang dalam keberkahan, dan membalas setiap pengorbananmu dengan kebahagiaan di dunia dan akhirat.',
  },
  {
    id: 'w-orangtua-formal-1',
    relationship: 'orang_tua',
    tone: 'formal',
    summary: 'Hormat dan penuh penghargaan',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Dengan penuh rasa hormat dan terima kasih atas segala bimbingan serta keteladanan selama ini, kami mendoakan semoga selalu sehat, damai, dan sejahtera.',
  },
  {
    id: 'w-orangtua-singkat-1',
    relationship: 'orang_tua',
    tone: 'singkat',
    summary: 'Singkat penuh bakti',
    text: 'Selamat ulang tahun, {nama}. Terima kasih atas segalanya. Semoga selalu sehat, panjang umur, dan bahagia.',
  },
  {
    id: 'w-orangtua-lucu-1',
    relationship: 'orang_tua',
    tone: 'lucu',
    summary: 'Sapaan ceria untuk orang tua',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}! Tahun ini tolong jangan terlalu sering bekerja keras, waktunya lebih banyak istirahat, jalan-jalan, dan menerima kasih sayang dari anak-anak.',
  },

  {
    id: 'w-rekan-formal-1',
    relationship: 'rekan_kerja',
    tone: 'formal',
    summary: 'Profesional untuk atasan atau kolega',
    text: 'Selamat ulang tahun{usia_frasa}, {nama}. Terima kasih atas kerja sama dan kontribusi yang luar biasa selama ini. Semoga senantiasa diberi kesehatan, kesuksesan, serta pencapaian yang gemilang di tahun mendatang.',
  },
  {
    id: 'w-rekan-hangat-1',
    relationship: 'rekan_kerja',
    tone: 'hangat',
    summary: 'Ramah dan suportif untuk rekan satu tim',
    text: 'Selamat ulang tahun, {nama}. Bekerja bersama kamu selalu membuat hari-hari kantor terasa lebih ringan. Semoga tahun ini membawa banyak proyek menyenangkan, keseimbangan hidup yang baik, dan kesehatan yang selalu terjaga.',
  },
  {
    id: 'w-rekan-lucu-1',
    relationship: 'rekan_kerja',
    tone: 'lucu',
    summary: 'Candaan ringan dunia kerja',
    text: 'Selamat ulang tahun, {nama}! Semoga hari ini minim rapat mendadak, kotak masuk bersih dari tugas tambahan, dan rezeki melimpah secepat pesan masuk menjelang jam pulang.',
  },
  {
    id: 'w-rekan-doa-1',
    relationship: 'rekan_kerja',
    tone: 'doa',
    summary: 'Doa keberkahan untuk kolega',
    text: 'Barakallah fii umrik, {nama}. Semoga di usia yang baru ini Allah mudahkan setiap pekerjaan, limpahkan rezeki yang berkah, serta karuniakan kesehatan dan kebahagiaan untukmu beserta keluarga.',
  },
  {
    id: 'w-rekan-singkat-1',
    relationship: 'rekan_kerja',
    tone: 'singkat',
    summary: 'Ringkas dan sopan',
    text: 'Selamat ulang tahun, {nama}. Semoga sehat selalu, sukses dalam setiap rencana, dan bahagia di hari istimewa ini.',
  },
];

export const DEFAULT_CARD_DRAFT: CardDraft = {
  recipientName: 'Nadia Larasati',
  senderName: 'Fadli',
  age: '24',
  birthDate: '2002-12-25',
  relationship: 'sahabat',
  tone: 'hangat',
  headline: 'Selamat Ulang Tahun',
  message:
    'Selamat ulang tahun ke-24, Nadia Larasati. Terima kasih sudah selalu jadi tempat pulang cerita dan tawa yang jujur. Semoga tahun ini membawa ketenangan, kesehatan, dan langkah-langkah ringan ke segala hal yang sedang kamu perjuangkan.',
  themeId: 'gading',
  artworkId: 'cake',
  customImageDataUrl: null,
  format: 'portrait',
};

export const INITIAL_SAVED_CARDS: SavedCard[] = [
  {
    ...DEFAULT_CARD_DRAFT,
    id: 'sample-nadia',
    updatedAt: '2026-12-23T08:00:00.000Z',
  },
  {
    id: 'sample-ibu',
    recipientName: 'Ibu',
    senderName: 'Keluarga Kecilmu',
    age: '',
    relationship: 'orang_tua',
    tone: 'doa',
    headline: 'Barakallah fii Umrik',
    message:
      'Barakallah fii umrik, Ibu. Semoga Allah senantiasa menganugerahkan kesehatan yang prima, ketenangan batin, umur yang panjang dalam keberkahan, dan membalas setiap pengorbananmu dengan kebahagiaan di dunia dan akhirat.',
    themeId: 'botani',
    artworkId: 'bouquet',
    customImageDataUrl: null,
    format: 'portrait',
    updatedAt: '2026-12-22T14:30:00.000Z',
  },
];
