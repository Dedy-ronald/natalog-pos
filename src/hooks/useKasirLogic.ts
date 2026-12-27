import { useState, useEffect } from 'react';
import type { CartItem, MenuItem, Order } from '../types/kasir';
import { tanggalKerja } from '../utils/tanggal';

export function useKasirLogic() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [namaPelanggan, setNamaPelanggan] = useState('');

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('notalog_orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('notalog_orders', JSON.stringify(orders));
  }, [orders]);

  const tambahKeKeranjang = (menu: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === menu.id);
      if (existing) {
        return prev.map((item) =>
          item.id === menu.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...menu, qty: 1 }];
    });
  };

  const kurangiDariKeranjang = (id: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const buatPesanan = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !namaPelanggan.trim()) return;

    const totalHarga = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const pesananBaru: Order = {
      id: Date.now().toString(),
      nomorAntrean: orders.length + 1,
      namaPelanggan: namaPelanggan.trim(),
      items: cart,
      total: totalHarga,
      status: 'BARU',
      tanggal: tanggalKerja(),
      waktu: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setOrders([...orders, pesananBaru]);
    setCart([]);
    setNamaPelanggan('');
    alert(
      `Pesanan Antrean #${pesananBaru.nomorAntrean} (${pesananBaru.namaPelanggan}) masuk ke Dapur!`
    );
  };

  const ubahStatusPesanan = (id: string, statusBaru: 'DIPROSES' | 'SELESAI') => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === id ? { ...ord, status: statusBaru } : ord))
    );
  };

  const resetHarian = () => {
    if (
      window.confirm(
        'Yakin ingin menutup kasir hari ini? Semua data transaksi akan dihapus dan nomor antrean direset ke #1.'
      )
    ) {
      setOrders([]);
      localStorage.removeItem('notalog_orders');
    }
  };

  const antreanAktif = orders.filter((o) => o.status !== 'SELESAI');
  const pesananSelesai = orders.filter((o) => o.status === 'SELESAI');

  return {
    cart,
    namaPelanggan,
    setNamaPelanggan,
    orders,
    antreanAktif,
    pesananSelesai,
    tambahKeKeranjang,
    kurangiDariKeranjang,
    buatPesanan,
    ubahStatusPesanan,
    resetHarian,
  };
}
