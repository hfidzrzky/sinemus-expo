/**
 * Barrel file untuk modul mocking fitur Admin (MSW).
 * Mengekspor data fixture tiruan dan daftar request handler API admin.
 */

// Ekspor seluruh data dummy/fixture untuk pengujian dan mode mock UI admin
export * from './admin.fixture';
// Ekspor kumpulan MSW HTTP handlers untuk mensimulasikan endpoint backend admin
export * from './admin.handler';
