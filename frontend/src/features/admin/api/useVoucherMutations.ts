/**
 * API Mutation Hooks untuk manajemen Voucher & Kode Promo pada panel Admin.
 * Mencakup pembuatan, pembaruan, penghapusan/pengarsipan, toggle status aktif, dan pemulihan arsip voucher.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item voucher dan payload pembuatan/pembaruan voucher
import type { AdminVoucherItem, CreateVoucherPayload, UpdateVoucherPayload } from '../types';
// Impor query key daftar voucher agar tabel voucher otomatis diperbarui setelah mutasi
import { ADMIN_VOUCHERS_QUERY_KEY } from './useAdminVouchersQuery';

/** Mutation hook untuk membuat voucher atau promo diskon baru. */
export function useCreateVoucherMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminVoucherItem, Error, CreateVoucherPayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<AdminVoucherItem>>(
        '/admin/vouchers',
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_VOUCHERS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk memperbarui detail konfigurasi voucher berdasarkan ID. */
export function useUpdateVoucherMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminVoucherItem, Error, { id: number; payload: UpdateVoucherPayload }>({
    mutationFn: async ({ id, payload }) => {
      const response = await apiClient.put<ApiResponse<AdminVoucherItem>>(
        `/admin/vouchers/${id}`,
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_VOUCHERS_QUERY_KEY });
    },
  });
}

/** Struktur respons penghapusan voucher yang menunjukkan mode hard delete atau pindah ke arsip. */
export interface DeleteVoucherResponse {
  voucher_id: number;
  mode: 'hard_deleted' | 'archived';
  deleted: boolean;
  deactivated: boolean;
}

/** Mutation hook untuk menghapus voucher (permanen jika belum dipakai, atau diarsipkan jika sudah ada pemakaian). */
export function useDeleteVoucherMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ data: DeleteVoucherResponse; message: string }, Error, number>({
    mutationFn: async (id) => {
      const response = await apiClient.delete<ApiResponse<DeleteVoucherResponse>>(
        `/admin/vouchers/${id}`
      );
      return {
        data: response.data.data,
        message: response.data.message,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_VOUCHERS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk mengaktifkan atau menonaktifkan status voucher secara instan. */
export function useToggleVoucherStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminVoucherItem, Error, number>({
    mutationFn: async (id) => {
      const response = await apiClient.patch<ApiResponse<AdminVoucherItem>>(
        `/admin/vouchers/${id}/toggle-status`
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_VOUCHERS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk memulihkan voucher yang sebelumnya diarsipkan agar dapat digunakan kembali. */
export function useRestoreVoucherMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminVoucherItem, Error, number>({
    mutationFn: async (id) => {
      const response = await apiClient.post<ApiResponse<AdminVoucherItem>>(
        `/admin/vouchers/${id}/restore`
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_VOUCHERS_QUERY_KEY });
    },
  });
}
