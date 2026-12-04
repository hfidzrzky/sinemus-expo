import type { BannerItem } from '../types';

export const MOCK_BANNERS: BannerItem[] = [
  {
    id: 1,
    title: 'CAHAYA DI LANGIT CORDOBA',
    subtitle:
      'Penayangan Perdana November 2026 di Cinema XXI Plaza Senayan. Menelusuri jejak keindahan peradaban ilmu dan seni Islam di Andalusia.',
    badge_text: 'SPECIAL CINEMA PREMIERE',
    image_url: '/images/movies/backdrop-101.jpg',
    display_mode: 'rich_content',
    link_type: 'event',
    event_slug: 'cinta-dan-sejarah-xxi-plaza-senayan',
    button_text: 'Pesan Tiket Sekarang',
    order_priority: 1,
  },
  {
    id: 2,
    title: 'IMTIHAN: PENJAGA CAHAYA',
    subtitle:
      'Premiere Eksklusif + Sesi Diskusi Tanya Jawab (Q&A) langsung bersama Sutradara & Pengasuh Pesantren.',
    badge_text: 'COMMUNITY PREMIERE',
    image_url: '/images/movies/backdrop-102.jpg',
    display_mode: 'rich_content',
    link_type: 'event',
    event_slug: 'imtihan-ifi-thamrin',
    button_text: 'Reservasi Kursi',
    order_priority: 2,
  },
  {
    id: 3,
    title: 'Streaming Film: Cahaya di Langit Cordoba',
    subtitle:
      'Nikmati sinema independen bernapas keindahan Islam resmi di Sinemus Screen dengan kualitas Full HD dari mana saja.',
    badge_text: 'SEWA FILM ONLINE',
    image_url: '/images/movies/backdrop-103.jpg',
    display_mode: 'rich_content',
    link_type: 'movie',
    movie_slug: 'cinta-dan-sejarah',
    button_text: 'Sewa Film Sekarang',
    order_priority: 3,
  },
];
