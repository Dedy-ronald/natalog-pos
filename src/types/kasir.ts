export interface MenuItem {
  id: number;
  nama: string;
  harga: number;
  kategori: 'Kopi' | 'Non-Kopi' | 'Makanan';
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
