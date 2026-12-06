/**
 * API Query & Mutation Hooks untuk Pengaturan Sistem Admin dan Konfigurasi Publik.
 * Mengelola pembacaan dan pembaruan kebijakan bisnis, kontak publik, dan kontrol darurat.
 */

// Impor hooks query, mutasi, query client, dan tipe hasil query dari TanStack Query
import { useQuery, useMutation, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe konfigurasi pengaturan sistem admin
import type {
  SystemSettingsData,
  BusinessPoliciesConfig,
  PublicContactConfig,
  EmergencyControlsConfig,
} from '../types';

/** Query key untuk cache konfigurasi pengaturan sistem lengkap di panel admin. */
export const ADMIN_SETTINGS_QUERY_KEY = ['admin', 'settings'] as const;
/** Query key untuk cache konfigurasi pengaturan publik yang dikonsumsi aplikasi penonton. */
export const PUBLIC_SETTINGS_QUERY_KEY = ['public', 'settings'] as const;

/** Mengambil seluruh konfigurasi pengaturan sistem beserta metadata audit dari endpoint `/admin/settings`. */
export async function fetchAdminSettings(): Promise<SystemSettingsData> {
  const response = await apiClient.get<ApiResponse<SystemSettingsData>>('/admin/settings');
  return response.data.data;
}

/** Custom React Query hook untuk memuat pengaturan sistem pada halaman Settings Admin. */
export function useAdminSettingsQuery(): UseQueryResult<SystemSettingsData, Error> {
  return useQuery({
    queryKey: ADMIN_SETTINGS_QUERY_KEY,
    queryFn: fetchAdminSettings,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

/** Mutation hook untuk menyimpan perubahan kebijakan bisnis dan menginvalidasi cache admin serta publik. */
export function useUpdateBusinessPoliciesMutation() {
  const queryClient = useQueryClient();

  return useMutation<BusinessPoliciesConfig, Error, BusinessPoliciesConfig>({
    mutationFn: async (payload) => {
      const response = await apiClient.put<ApiResponse<BusinessPoliciesConfig>>(
        '/admin/settings/business-policies',
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SETTINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_SETTINGS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk menyimpan perubahan informasi kontak publik, WhatsApp admin, dan helpdesk. */
export function useUpdatePublicContactMutation() {
  const queryClient = useQueryClient();

  return useMutation<PublicContactConfig, Error, PublicContactConfig>({
    mutationFn: async (payload) => {
      const response = await apiClient.put<ApiResponse<PublicContactConfig>>(
        '/admin/settings/public-contact',
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SETTINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_SETTINGS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk mengaktifkan atau menonaktifkan kontrol darurat (maintenance, freeze penjualan, dan alert banner). */
export function useUpdateEmergencyControlsMutation() {
  const queryClient = useQueryClient();

  return useMutation<EmergencyControlsConfig, Error, EmergencyControlsConfig>({
    mutationFn: async (payload) => {
      const response = await apiClient.put<ApiResponse<EmergencyControlsConfig>>(
        '/admin/settings/emergency-controls',
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_SETTINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_SETTINGS_QUERY_KEY });
    },
  });
}

/** Struktur data pengaturan publik aman yang diekspos tanpa data audit internal ke seluruh aplikasi. */
export interface PublicSettingsData {
  public_contact: {
    whatsapp_admin_number: string;
    whatsapp_prefill_template: string;
    support_email: string;
    social_media: {
      instagram?: string;
      tiktok?: string;
      youtube?: string;
    };
    operating_hours: string;
  };
  emergency_controls: {
    is_maintenance_mode: boolean;
    maintenance_message: string;
    freeze_cinema_ticket_sales: boolean;
    freeze_vod_rentals: boolean;
    emergency_alert_banner: {
      is_active: boolean;
      message: string | null;
      type: 'warning' | 'danger' | 'info';
    };
  };
  business_policies: {
    seat_lock_duration_minutes: number;
    vod_rental_duration_hours: number;
    platform_service_fee: number;
    max_tickets_per_order: number;
  };
  server_time: string;
}

/** Mengambil konfigurasi pengaturan publik dari endpoint `/public/settings`. */
export async function fetchPublicSettings(): Promise<PublicSettingsData> {
  const response = await apiClient.get<ApiResponse<PublicSettingsData>>('/public/settings');
  return response.data.data;
}

/** Custom React Query hook untuk membaca konfigurasi publik (status maintenance, kontak, kebijakan biaya) dengan cache 5 menit. */
export function usePublicSettingsQuery(): UseQueryResult<PublicSettingsData, Error> {
  return useQuery({
    queryKey: PUBLIC_SETTINGS_QUERY_KEY,
    queryFn: fetchPublicSettings,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
