import type { CartItem, KategoriMenu } from '../types/kasir';

// angka sementara, sesuaikan dengan jawaban barista dan dapur
const MENIT: Record<KategoriMenu, number> = {
  'Kopi': 5, 'Non Coffee': 5, 'Mineral & Tea': 3,
  'Mocktail Coffee': 7, 'Mocktail Non Coffee': 7,
  'Risol': 10, 'Snacks': 12, 'Mie & Nasi': 12, 'Rice Bowl': 12,
};

export function estimasiMenit(items: CartItem[]): number {
  const terlama = Math.max(...items.map((i) => MENIT[i.kategori] ?? 10));
  const porsi = items.reduce((n, i) => n + i.qty, 0);
  return terlama + (porsi - 1);
}