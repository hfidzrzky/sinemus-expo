/**
 * Komponen TicketCard
 * Pembungkus (orchestrator) kartu tiket yang meneruskan rendering ke RegularTicketCard.
 */

// Pustaka React untuk mendefinisikan komponen fungsional
import React from 'react';
// Tipe data ringkasan tiket
import type { TicketItem } from '../types';
// Komponen kartu tiket screening fisik reguler
import { RegularTicketCard } from './RegularTicketCard';

// Properti komponen TicketCard
export interface TicketCardProps {
  ticket: TicketItem;
}

/**
 * Orchestrator kartu tiket:
 * Merender RegularTicketCard (screening fisik dengan QR Code mandiri Sinemus).
 */
// Ekspor komponen TicketCard sebagai titik masuk tampilan kartu tiket
export const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
  return (
    /* Render kartu tiket screening reguler */
    <RegularTicketCard ticket={ticket} />
  );
};
