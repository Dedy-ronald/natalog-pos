export type KategoriMenu =
  | 'Kopi'
  | 'Non Coffee'
  | 'Mineral & Tea'
  | 'Mocktail Coffee'
  | 'Mocktail Non Coffee'
  | 'Risol'
  | 'Snacks'
  | 'Mie & Nasi'
  | 'Rice Bowl'
  | 'Add-ons';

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
  waktu: string;
}
