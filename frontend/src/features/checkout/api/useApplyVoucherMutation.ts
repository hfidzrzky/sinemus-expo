/**
 * Berkas API dan TanStack Query mutation hook untuk memvalidasi dan menerapkan kode voucher diskon pada checkout.
 */

// Impor hook useMutation dan tipe hasil mutasi dari TanStack Query
import { useMutation, type UseMutationResult } from '@tanstack/react-query';
// Impor instance Axios yang terkonfigurasi untuk komunikasi API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe payload dan data respons penerapan voucher
import type { ApplyVoucherPayload, ApplyVoucherResponseData } from '../types';

/**
 * Fungsi asinkron untuk mengirim kode voucher ke endpoint `/checkout/voucher/apply`
 * guna menghitung besaran diskon dan harga bersih secara server-side.
 */
export async function applyVoucher(
  payload: ApplyVoucherPayload
): Promise<ApplyVoucherResponseData> {
  const response = await apiClient.post<ApiResponse<ApplyVoucherResponseData>>(
    '/checkout/voucher/apply',
    payload
  );
  return response.data.data;
}

/**
 * Hook mutasi React Query untuk memproses penerapan kode voucher saat checkout.
 */
export function useApplyVoucherMutation(): UseMutationResult<
  ApplyVoucherResponseData,
  Error,
  ApplyVoucherPayload
> {
  return useMutation({
    mutationFn: applyVoucher,
  });
}
