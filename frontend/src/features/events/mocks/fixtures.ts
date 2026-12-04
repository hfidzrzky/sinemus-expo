import type { EventSummary, EventDetail, ScheduleSeatMap, SeatItem } from '../types';

export const MOCK_EVENTS: EventSummary[] = [
  {
    id: 1,
    slug: 'cinta-dan-sejarah-xxi-plaza-senayan',
    title: 'CAHAYA DI LANGIT CORDOBA (Special Cinema Premiere)',
    poster_url: '/images/movies/poster-101.jpg',
    backdrop_url: '/images/movies/backdrop-101.jpg',
    venue_name: 'Cinema XXI Plaza Senayan',
    city: 'Jakarta Pusat',
    earliest_show_time: '2026-11-28T19:00:00+07:00',
    starting_price: 50000,
    formatted_starting_price: 'Rp 50.000',
    event_type: 'regular',
    seating_type: 'assigned_seating',
    cinema_partner: 'Cinema 21 / XXI',
    remaining_seats_count: 12,
    is_featured: true,
    genre: ['Drama', 'Sejarah', 'Peradaban Islam'],
    duration_minutes: 115,
    release_year: 2026,
    age_rating: '13+',
  },
  {
    id: 2,
    slug: 'imtihan-ifi-thamrin',
    title: 'IMTIHAN: PENJAGA CAHAYA (Premiere + Q&A Sutradara)',
    poster_url: '/images/movies/poster-102.jpg',
    backdrop_url: '/images/movies/backdrop-102.jpg',
    venue_name: 'Auditorium IFI Thamrin',
    city: 'Jakarta Pusat',
    earliest_show_time: '2026-11-29T15:30:00+07:00',
    starting_price: 35000,
    formatted_starting_price: 'Rp 35.000',
    event_type: 'regular',
    seating_type: 'assigned_seating',
    remaining_seats_count: 6,
    is_featured: true,
    genre: ['Dokumenter', 'Religi', 'Pesantren'],
    duration_minutes: 95,
    release_year: 2025,
    age_rating: 'SU',
  },
  {
    id: 3,
    slug: 'mengejar-embun-cgv-gi',
    title: 'SAJADAH DI UJUNG SENJA (Gala Screening)',
    poster_url: '/images/movies/poster-103.jpg',
    backdrop_url: '/images/movies/backdrop-103.jpg',
    venue_name: 'CGV Grand Indonesia',
    city: 'Jakarta Pusat',
    earliest_show_time: '2026-12-05T18:45:00+07:00',
    starting_price: 50000,
    formatted_starting_price: 'Rp 50.000',
    event_type: 'regular',
    seating_type: 'assigned_seating',
    cinema_partner: 'CGV Cinemas',
    remaining_seats_count: 24,
    genre: ['Drama', 'Spiritual', 'Perjalanan'],
    duration_minutes: 105,
    release_year: 2025,
    age_rating: '13+',
  },
  {
    id: 4,
    slug: 'suara-dari-hilir-ifi-bandung',
    title: 'TASBIH MUARA (Dokumenter Spesial & Diskusi)',
    poster_url: '/images/movies/poster-104.jpg',
    backdrop_url: '/images/movies/backdrop-104.jpg',
    venue_name: 'Institut Français Indonesia',
    city: 'Bandung',
    earliest_show_time: '2026-12-06T16:00:00+07:00',
    starting_price: 30000,
    formatted_starting_price: 'Rp 30.000',
    event_type: 'regular',
    seating_type: 'general_admission',
    remaining_seats_count: 18,
    genre: ['Dokumenter', 'Ekologi Islam'],
    duration_minutes: 85,
    release_year: 2024,
    age_rating: 'SU',
  },
  {
    id: 5,
    slug: 'nyanyian-senja-misbar',
    title: 'GEMA ADZAN SUBUH (Screening Terbuka)',
    poster_url: '/images/movies/poster-105.jpg',
    backdrop_url: '/images/movies/backdrop-105.jpg',
    venue_name: 'Bioskop Mini Misbar',
    city: 'Purbalingga',
    earliest_show_time: '2026-12-10T19:30:00+07:00',
    starting_price: 25000,
    formatted_starting_price: 'Rp 25.000',
    event_type: 'regular',
    seating_type: 'general_admission',
    remaining_seats_count: 15,
    genre: ['Drama', 'Misteri', 'Keluarga'],
    duration_minutes: 90,
    release_year: 2026,
    age_rating: '13+',
  },
];

export const MOCK_EVENT_DETAILS: EventDetail[] = [
  {
    id: 1,
    slug: 'cinta-dan-sejarah-xxi-plaza-senayan',
    title: 'CAHAYA DI LANGIT CORDOBA (Special Cinema Premiere)',
    description:
      'Penayangan perdana sinema independen yang menelusuri jejak peradaban ilmu pengetahuan, toleransi, dan keindahan arsitektur Islam di Andalusia. Menghadirkan sinematografi 35mm yang puitis serta tata suara surround 7.1 yang dirancang khusus untuk pengalaman layar lebar.',
    synopsis_short:
      'Perjalanan seorang arsitek muda Nusantara menelusuri manuskrip kuno dan jejak keindahan peradaban ilmu Islam di Andalusia.',
    poster_url: '/images/movies/poster-101.jpg',
    backdrop_url: '/images/movies/backdrop-101.jpg',
    director: 'Baskara Mahendra Putra',
    cast: ['Reza Rahadian', 'Laura Basuki', 'Chicco Jerikho', 'Putri Marino'],
    genre: ['Drama', 'Sejarah', 'Peradaban Islam'],
    duration_minutes: 115,
    release_year: 2026,
    age_rating: '13+',
    cloudflare_teaser_uid: '5d5b376379fc387d9c9e32305193433d',
    venue_name: 'Cinema XXI Plaza Senayan',
    venue_address: 'Plaza Senayan Lantai 5, Jl. Asia Afrika No.8, Gelora, Tanah Abang',
    city: 'Jakarta Pusat',
    event_type: 'regular',
    seating_type: 'assigned_seating',
    cinema_partner: 'Cinema 21 / XXI',
    venues: [
      {
        id: 1,
        event_id: 1,
        venue_name: 'Cinema XXI Plaza Senayan',
        cinema_partner: 'Cinema 21 / XXI',
        venue_address: 'Plaza Senayan Lantai 5, Jl. Asia Afrika No.8, Gelora, Tanah Abang',
        city: 'Jakarta Pusat',
        google_maps_url: 'https://maps.google.com/?q=Cinema+XXI+Plaza+Senayan',
      },
      {
        id: 2,
        event_id: 1,
        venue_name: 'CGV Grand Indonesia',
        cinema_partner: 'CGV Cinemas',
        venue_address: 'Grand Indonesia West Mall Lt. 8, Jl. M.H. Thamrin No.1',
        city: 'Jakarta Pusat',
        google_maps_url: 'https://maps.google.com/?q=CGV+Grand+Indonesia',
      },
    ],
    schedules: [
      {
        id: 1001,
        event_venue_id: 1,
        venue: {
          id: 1,
          event_id: 1,
          venue_name: 'Cinema XXI Plaza Senayan',
          cinema_partner: 'Cinema 21 / XXI',
          venue_address: 'Plaza Senayan Lantai 5, Jl. Asia Afrika No.8, Gelora, Tanah Abang',
          city: 'Jakarta Pusat',
          google_maps_url: 'https://maps.google.com/?q=Cinema+XXI+Plaza+Senayan',
        },
        show_time: '2026-11-28T19:00:00+07:00',
        ticket_price: 50000,
        formatted_ticket_price: 'Rp 50.000',
        vip_ticket_price: 75000,
        formatted_vip_ticket_price: 'Rp 75.000',
        available_seats_count: 124,
        total_seats: 140,
        studio_name: 'Studio 1 (XXI)',
      },
      {
        id: 1002,
        event_venue_id: 1,
        venue: {
          id: 1,
          event_id: 1,
          venue_name: 'Cinema XXI Plaza Senayan',
          cinema_partner: 'Cinema 21 / XXI',
          venue_address: 'Plaza Senayan Lantai 5, Jl. Asia Afrika No.8, Gelora, Tanah Abang',
          city: 'Jakarta Pusat',
          google_maps_url: 'https://maps.google.com/?q=Cinema+XXI+Plaza+Senayan',
        },
        show_time: '2026-11-28T21:30:00+07:00',
        ticket_price: 50000,
        formatted_ticket_price: 'Rp 50.000',
        vip_ticket_price: 75000,
        formatted_vip_ticket_price: 'Rp 75.000',
        available_seats_count: 134,
        total_seats: 140,
        studio_name: 'Studio 1 (XXI)',
      },
      {
        id: 1003,
        event_venue_id: 1,
        venue: {
          id: 1,
          event_id: 1,
          venue_name: 'Cinema XXI Plaza Senayan',
          cinema_partner: 'Cinema 21 / XXI',
          venue_address: 'Plaza Senayan Lantai 5, Jl. Asia Afrika No.8, Gelora, Tanah Abang',
          city: 'Jakarta Pusat',
          google_maps_url: 'https://maps.google.com/?q=Cinema+XXI+Plaza+Senayan',
        },
        show_time: '2026-11-28T20:15:00+07:00',
        ticket_price: 55000,
        formatted_ticket_price: 'Rp 55.000',
        vip_ticket_price: 80000,
        formatted_vip_ticket_price: 'Rp 80.000',
        available_seats_count: 50,
        total_seats: 80,
        studio_name: 'Studio 2 (XXI)',
      },
      {
        id: 1004,
        event_venue_id: 1,
        venue: {
          id: 1,
          event_id: 1,
          venue_name: 'Cinema XXI Plaza Senayan',
          cinema_partner: 'Cinema 21 / XXI',
          venue_address: 'Plaza Senayan Lantai 5, Jl. Asia Afrika No.8, Gelora, Tanah Abang',
          city: 'Jakarta Pusat',
          google_maps_url: 'https://maps.google.com/?q=Cinema+XXI+Plaza+Senayan',
        },
        show_time: '2026-11-29T16:00:00+07:00',
        ticket_price: 55000,
        formatted_ticket_price: 'Rp 55.000',
        available_seats_count: 78,
        total_seats: 80,
        studio_name: 'Studio 2 (XXI)',
      },
      {
        id: 1005,
        event_venue_id: 2,
        venue: {
          id: 2,
          event_id: 1,
          venue_name: 'CGV Grand Indonesia',
          cinema_partner: 'CGV Cinemas',
          venue_address: 'Grand Indonesia West Mall Lt. 8, Jl. M.H. Thamrin No.1',
          city: 'Jakarta Pusat',
          google_maps_url: 'https://maps.google.com/?q=CGV+Grand+Indonesia',
        },
        show_time: '2026-11-29T19:00:00+07:00',
        ticket_price: 60000,
        formatted_ticket_price: 'Rp 60.000',
        vip_ticket_price: 90000,
        formatted_vip_ticket_price: 'Rp 90.000',
        available_seats_count: 65,
        total_seats: 80,
        studio_name: 'Audi 3 Starium',
      },
    ],
  },
  {
    id: 2,
    slug: 'imtihan-ifi-thamrin',
    title: 'IMTIHAN: PENJAGA CAHAYA (Premiere + Q&A Sutradara)',
    description:
      'Penayangan eksklusif dokumenter potret kehidupan pesantren di pedalaman Jawa Timur, diikuti sesi diskusi hangat dan tanya jawab interaktif bersama sutradara serta tokoh pengasuh pesantren.',
    synopsis_short:
      'Potret keteguhan para santri dan kiai di pedalaman Jawa Timur dalam menjaga tradisi keilmuan kitab kuning, adab, serta kelestarian alam pesantren.',
    poster_url: '/images/movies/poster-102.jpg',
    backdrop_url: '/images/movies/backdrop-102.jpg',
    director: 'Ahmad Fauzi Ridwan',
    cast: ['K.H. Syarifuddin', 'Nyai Siti Aminah', 'Gus Wildan'],
    cloudflare_teaser_uid: null,
    venue_name: 'Auditorium IFI Thamrin',
    venue_address: 'Jl. M.H. Thamrin No.20, Gondangdia, Menteng',
    city: 'Jakarta Pusat',
    event_type: 'regular',
    seating_type: 'assigned_seating',
    schedules: [
      {
        id: 2001,
        show_time: '2026-11-29T15:30:00+07:00',
        ticket_price: 35000,
        formatted_ticket_price: 'Rp 35.000',
        available_seats_count: 6,
        total_seats: 56,
        studio_name: 'Auditorium Utama',
      },
      {
        id: 2002,
        show_time: '2026-11-29T19:00:00+07:00',
        ticket_price: 35000,
        formatted_ticket_price: 'Rp 35.000',
        available_seats_count: 22,
        total_seats: 56,
        studio_name: 'Auditorium Utama',
      },
    ],
  },
  {
    id: 3,
    slug: 'mengejar-embun-cgv-gi',
    title: 'SAJADAH DI UJUNG SENJA (Gala Screening)',
    description:
      'Kisah perjalanan spiritual penuh kehangatan melintasi pesisir selatan Jawa mencari makna sabar, ikhlas, dan keindahan silaturahmi di setiap persinggahan masjid tua.',
    synopsis_short:
      'Perjalanan spiritual dua sahabat melintasi pesisir selatan Jawa yang menemukan makna sabar, ikhlas, dan keindahan silaturahmi.',
    poster_url: '/images/movies/poster-103.jpg',
    backdrop_url: '/images/movies/backdrop-103.jpg',
    director: 'Arya Wicaksono',
    cast: ['Angga Yunanda', 'Shenina Cinnamon', 'Dion Wiyoko'],
    cloudflare_teaser_uid: '5d5b376379fc387d9c9e32305193433d',
    venue_name: 'CGV Grand Indonesia',
    venue_address: 'Grand Indonesia West Mall Lt. 8, Jl. M.H. Thamrin No.1',
    city: 'Jakarta Pusat',
    event_type: 'regular',
    seating_type: 'assigned_seating',
    cinema_partner: 'CGV Cinemas',
    schedules: [
      {
        id: 3001,
        show_time: '2026-12-05T18:45:00+07:00',
        ticket_price: 50000,
        formatted_ticket_price: 'Rp 50.000',
        available_seats_count: 24,
        total_seats: 56,
        studio_name: 'Audi 3 Starium',
      },
    ],
  },
  {
    id: 4,
    slug: 'suara-dari-hilir-ifi-bandung',
    title: 'TASBIH MUARA (Dokumenter Spesial & Diskusi)',
    description:
      'Dokumenter puitis tentang komunitas nelayan muslim di muara sungai Citarum yang merawat ekosistem pesisir sebagai amanah khalifah di bumi, dilanjutkan diskusi sinema lingkungan bersama pegiat komunitas.',
    synopsis_short:
      'Kisah para nelayan muslim di muara sungai Citarum yang memaknai laut sebagai amanah Tuhan dengan doa dan kearifan lokal.',
    poster_url: '/images/movies/poster-104.jpg',
    backdrop_url: '/images/movies/backdrop-104.jpg',
    director: 'Maya Lestari',
    cast: ['Komunitas Nelayan Muara Gembong', 'Dr. Budi Santoso (Peneliti Ekologi Pesisir)'],
    cloudflare_teaser_uid: null,
    venue_name: 'Institut Français Indonesia',
    venue_address: 'Jl. Purnawarman No.32, Babakan Ciamis, Sumur Bandung',
    city: 'Bandung',
    event_type: 'regular',
    seating_type: 'general_admission',
    schedules: [
      {
        id: 4001,
        show_time: '2026-12-06T16:00:00+07:00',
        ticket_price: 30000,
        formatted_ticket_price: 'Rp 30.000',
        available_seats_count: 18,
        total_seats: 50,
        studio_name: 'Ruang Teater IFI',
      },
    ],
  },
  {
    id: 5,
    slug: 'nyanyian-senja-misbar',
    title: 'GEMA ADZAN SUBUH (Screening Terbuka)',
    description:
      'Pemutaran film layar tancap komunitas (Misbar) di bawah langit malam Purbalingga, menghadirkan kisah rekonsiliasi keluarga dan keajaiban memaafkan yang berawal dari rekaman adzan lama di surau tua.',
    synopsis_short:
      'Di sebuah desa berkabut, rekaman pita kaset adzan lama di surau tua membuka kisah rekonsiliasi keluarga dan keajaiban memaafkan.',
    poster_url: '/images/movies/poster-105.jpg',
    backdrop_url: '/images/movies/backdrop-105.jpg',
    director: 'Tito Pamungkas',
    cast: ['Whani Darmawan', 'Siti Fauziah'],
    cloudflare_teaser_uid: null,
    venue_name: 'Bioskop Mini Misbar',
    venue_address: 'Taman Kota Usman Janatin, Jl. Ahmad Yani No. 12',
    city: 'Purbalingga',
    event_type: 'regular',
    seating_type: 'general_admission',
    schedules: [
      {
        id: 5001,
        show_time: '2026-12-10T19:30:00+07:00',
        ticket_price: 25000,
        formatted_ticket_price: 'Rp 25.000',
        available_seats_count: 15,
        total_seats: 40,
        studio_name: 'Panggung Terbuka',
      },
    ],
  },
];

export function generateMockSeatMap(scheduleId: number): ScheduleSeatMap {
  const isSaturdayXXI = [1001, 1002].includes(scheduleId);
  const isSundayXXIorCGV = [1003, 1004, 3001].includes(scheduleId);

  const rows = isSaturdayXXI
    ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
    : isSundayXXIorCGV
      ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
      : ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  const cols = isSaturdayXXI ? 14 : isSundayXXIorCGV ? 10 : 8;
  const seats: SeatItem[] = [];

  let idCounter = scheduleId * 100;

  for (const row of rows) {
    for (let col = 1; col <= cols; col++) {
      idCounter++;
      const seatCode = `${row}${col}`;

      // Set some realistic booked/locked seats
      let status: 'available' | 'locked' | 'booked' | 'disabled' = 'available';

      if (scheduleId === 1001) {
        if (
          (row === 'D' && [5, 6, 7, 8, 9, 10].includes(col)) ||
          (row === 'E' && [6, 7, 8, 9].includes(col)) ||
          (row === 'F' && [7, 8].includes(col)) ||
          (row === 'C' && [3, 12].includes(col))
        ) {
          status = 'booked';
        } else if (row === 'C' && (col === 7 || col === 8)) {
          status = 'locked';
        }
      } else if (scheduleId === 1002) {
        if ((row === 'D' && [7, 8].includes(col)) || (row === 'E' && [6, 7, 8, 9].includes(col))) {
          status = 'booked';
        }
      } else if (isSundayXXIorCGV) {
        if (row === 'E' && (col === 4 || col === 5)) {
          status = 'booked';
        }
      }

      seats.push({
        id: idCounter,
        row_label: row,
        grid_column: col,
        seat_number: col,
        seat_code: seatCode,
        status,
        seat_type: (row === 'A' || row === 'B' ? 'vip' : 'standard') as 'standard' | 'vip',
      });
    }
  }

  return {
    schedule_id: scheduleId,
    rows,
    cols,
    ticket_price: scheduleId >= 1003 && scheduleId <= 1004 ? 55000 : 50000,
    seats,
  };
}
