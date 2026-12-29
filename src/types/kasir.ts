import type { AddOn } from '../data/addOnData';

export type KategoriMenu =
  | 'Kopi' | 'Non Coffee' | 'Mineral & Tea'
  | 'Mocktail Coffee' | 'Mocktail Non Coffee'
  | 'Risol' | 'Snacks' | 'Mie & Nasi' | 'Rice Bowl';

export interface MenuItem {
  id: number;
  nama: string;
  harga: number;
  kategori: KategoriMenu;
}

export interface CartItem extends MenuItem {
  qty: number;
  key: string;
  addOns: AddOn[];
}

export interface InfoPesanan {
  tipeLayanan: 'DINE_IN' | 'TAKE_AWAY';
  nomorMeja: string;
  catatan: string;
}

export interface Pembayaran {
  metodeBayar: 'TUNAI' | 'QRIS';
  uangDiterima: number;
  kembalian: number;
  kasir?: string;
}

export interface Order extends Partial<InfoPesanan>, Partial<Pembayaran> {
  id: string;
  nomorAntrean: number;
  namaPelanggan: string;
  items: CartItem[];
  total: number;
  status: 'BARU' | 'DIPROSES' | 'SELESAI' | 'BATAL';
  alasanBatal?: string;
  tanggal?: string;
  waktu: string;
  diantar?: boolean;
}