import type { CartItem } from '../types/kasir';

export function hargaSatuan(item: CartItem): number {
  return item.harga + item.addOns.reduce((sum, a) => sum + a.harga, 0);
}