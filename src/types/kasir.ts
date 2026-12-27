/* src/types/kasir.ts */
import type { AddOn } from '../data/addOnData';

export type KategoriMenu =
  | 'Kopi'
  | 'Non Coffee'
  | 'Mineral & Tea'
  | 'Mocktail Coffee'
  | 'Mocktail Non Coffee'
  | 'Risol'
  | 'Snacks'
  | 'Mie & Nasi'
  | 'Rice Bowl';

export interface MenuItem {
  id: number;
  nama: string;
  harga: number;
  kategori: KategoriMenu;
}

export interface CartItem extends MenuItem {
  qty: number;
}

export interface Order {
  id: string;
  nomorAntrean: number;
  namaPelanggan: string;
  items: CartItem[];
  total: number;
  status: 'BARU' | 'DIPROSES' | 'SELESAI';
  tanggal?: string; // format YYYY-MM-DD, data lama belum punya
  waktu: string;
}

export interface CartItem extends MenuItem {
  qty: number;
  key: string; // pembeda baris: produk + add-on
  addOns: AddOn[];
}