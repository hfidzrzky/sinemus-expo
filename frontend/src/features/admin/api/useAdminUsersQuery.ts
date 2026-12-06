/**
 * API Query Hook untuk mengambil daftar pengguna terdaftar beserta ringkasan statistik akun pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe respons paginasi dan metadata halaman API standar
import type { PaginatedApiResponse, PaginationMeta } from '@/types/api';
// Impor tipe item pengguna, parameter filter pengguna, dan ringkasan statistik pengguna
import type { AdminUserListItem, AdminUsersFilterParams, AdminUsersSummary } from '../types';

/** Prefix query key utama untuk cache daftar dan detail pengguna admin. */
export const ADMIN_USERS_QUERY_KEY = ['admin', 'users'] as const;

/** Struktur hasil query daftar pengguna beserta metadata paginasi dan ringkasan peran/telepon. */
export interface AdminUsersResult {
  users: AdminUserListItem[];
  meta: PaginationMeta & {
    summary?: AdminUsersSummary;
  };
}

/** Mengambil daftar pengguna terdaftar dari endpoint `/admin/users` dengan filter pencarian, peran, dan status telepon. */
export async function fetchAdminUsers(params?: AdminUsersFilterParams): Promise<AdminUsersResult> {
  // Susun parameter query hanya untuk filter yang aktif
  const queryParams: Record<string, string | number> = {};

  if (params?.search?.trim()) queryParams.search = params.search.trim();
  if (params?.role && params.role !== 'all') queryParams.role = params.role;
  if (params?.phone_locked && params.phone_locked !== 'all') {
    queryParams.phone_locked = params.phone_locked;
  }
  if (params?.page) queryParams.page = params.page;
  if (params?.per_page) queryParams.per_page = params.per_page;

  const response = await apiClient.get<PaginatedApiResponse<AdminUserListItem>>('/admin/users', {
    params: queryParams,
  });

  return {
    users: response.data.data,
    meta: response.data.meta,
  };
}

/** Custom React Query hook untuk memuat daftar pengguna terpaginasi pada halaman manajemen pengguna. */
export function useAdminUsersQuery(
  params?: AdminUsersFilterParams,
  enabled = true
): UseQueryResult<AdminUsersResult, Error> {
  return useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'list', params],
    queryFn: () => fetchAdminUsers(params),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
