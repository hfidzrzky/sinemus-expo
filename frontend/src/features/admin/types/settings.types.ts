/**
 * Definisi tipe TypeScript untuk modul Pengaturan Sistem (System Settings) pada panel Admin.
 * Mencakup konfigurasi kebijakan bisnis, kontak publik, kontrol darurat, dan metadata audit.
 */

/** Konfigurasi aturan kebijakan bisnis platform (durasi lock kursi, sewa VoD, biaya layanan, batas tiket). */
export interface BusinessPoliciesConfig {
  seat_lock_duration_minutes: number;
  vod_rental_duration_hours: number;
  platform_service_fee: number;
  max_tickets_per_order: number;
  enable_ticket_cancellation: boolean;
}

/** Konfigurasi informasi kontak publik, WhatsApp admin, email pengirim tiket, media sosial, dan jam operasional. */
export interface PublicContactConfig {
  whatsapp_admin_number: string;
  whatsapp_prefill_template: string;
  support_email: string;
  ticket_sender_name: string;
  ticket_sender_email: string;
  social_media: {
    instagram: string;
    tiktok?: string;
    youtube?: string;
  };
  operating_hours: string;
}

/** Konfigurasi kontrol darurat sistem (mode pemeliharaan, pembekuan penjualan tiket/VoD, dan banner peringatan). */
export interface EmergencyControlsConfig {
  is_maintenance_mode: boolean;
  maintenance_message: string;
  freeze_cinema_ticket_sales: boolean;
  freeze_vod_rentals: boolean;
  emergency_alert_banner: {
    is_active: boolean;
    message?: string | null;
    type: 'warning' | 'danger' | 'info';
  };
}

/** Metadata audit pengaturan sistem yang mencatat versi aplikasi, waktu server, zona waktu, dan admin terakhir yang mengubah. */
export interface SystemSettingsAuditMeta {
  app_version: string;
  server_time: string;
  timezone: string;
  last_updated_at: string | null;
  last_updated_by_name: string | null;
}

/** Struktur data lengkap pengaturan sistem yang dikembalikan oleh API settings admin. */
export interface SystemSettingsData {
  business_policies: BusinessPoliciesConfig;
  public_contact: PublicContactConfig;
  emergency_controls: EmergencyControlsConfig;
  audit_meta: SystemSettingsAuditMeta;
}

/** Jenis tab aktif pada halaman pengaturan sistem admin. */
export type SettingsActiveTab = 'business' | 'support' | 'emergency';
