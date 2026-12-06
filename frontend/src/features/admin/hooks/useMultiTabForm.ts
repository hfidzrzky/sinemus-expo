/**
 * Custom headless hook untuk mengelola navigasi, status selesai, dan status perubahan (dirty)
 * pada form bertipe multi-tab di panel admin (misal form Event dan form Film VoD).
 */

// Impor hook React useState untuk menyimpan state dan useCallback untuk memoize fungsi navigasi tab
import { useState, useCallback } from 'react';

/** Konfigurasi metadata satu tab pada form multi-tab. */
export interface TabConfig<T extends string> {
  id: T;
  label: string;
  isOptional?: boolean;
}

/** Hook pengelola navigasi tab, penanda tab selesai, dan status perubahan form. */
export function useMultiTabForm<T extends string>(tabs: TabConfig<T>[], initialTab?: T) {
  // State tab yang sedang aktif ditampilkan
  const [activeTab, setActiveTab] = useState<T>(initialTab || tabs[0].id);
  // State himpunan ID tab yang sudah ditandai selesai diisi
  const [completedTabs, setCompletedTabs] = useState<Set<T>>(new Set());
  // State penanda apakah ada perubahan input yang belum disimpan
  const [isDirty, setIsDirty] = useState(false);

  // Menandai atau menghapus status selesai untuk suatu tab tertentu
  const markTabCompleted = useCallback((tabId: T, completed = true) => {
    setCompletedTabs((prev) => {
      const next = new Set(prev);
      if (completed) {
        next.add(tabId);
      } else {
        next.delete(tabId);
      }
      return next;
    });
  }, []);

  // Berpindah langsung ke tab berdasarkan ID
  const goToTab = useCallback((tabId: T) => {
    setActiveTab(tabId);
  }, []);

  // Menghitung posisi tab saat ini serta ketersediaan tab berikutnya/sebelumnya
  const currentIndex = tabs.findIndex((t) => t.id === activeTab);
  const hasNext = currentIndex < tabs.length - 1;
  const hasPrevious = currentIndex > 0;

  // Berpindah ke tab selanjutnya jika masih tersedia
  const goToNextTab = useCallback(() => {
    if (hasNext) {
      setActiveTab(tabs[currentIndex + 1].id);
    }
  }, [hasNext, currentIndex, tabs]);

  // Berpindah ke tab sebelumnya jika bukan tab pertama
  const goToPreviousTab = useCallback(() => {
    if (hasPrevious) {
      setActiveTab(tabs[currentIndex - 1].id);
    }
  }, [hasPrevious, currentIndex, tabs]);

  // Kembalikan state dan kontrol navigasi tab untuk dikonsumsi komponen form
  return {
    tabs,
    activeTab,
    setActiveTab: goToTab,
    completedTabs,
    markTabCompleted,
    isDirty,
    setIsDirty,
    hasNext,
    hasPrevious,
    goToNextTab,
    goToPreviousTab,
  };
}
