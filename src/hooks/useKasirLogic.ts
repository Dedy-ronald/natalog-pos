// src/hooks/useKasirLogic.ts
import { useState, useEffect } from 'react';
import type { CartItem, InfoPesanan, MenuItem, Order, Pembayaran } from '../types/kasir';
import { tanggalKerja } from '../utils/tanggal';
import type { AddOn } from '../data/addOnData';
import { hargaSatuan } from '../utils/harga';


const buatKey = (id: number, addOns: AddOn[]) =>
  [id, ...addOns.map((a) => a.id).sort()].join('|');
const INFO_AWAL: InfoPesanan = { tipeLayanan: 'DINE_IN', nomorMeja: '', catatan: '' };

export function useKasirLogic() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [namaPelanggan, setNamaPelanggan] = useState('');
  const [info, setInfo] = useState<InfoPesanan>(INFO_AWAL);
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('notalog_orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('notalog_orders', JSON.stringify(orders));
  }, [orders]);

    const tambahKeKeranjang = (menu: MenuItem) => {
    const key = buatKey(menu.id, []);
    setCart((prev) =>
      prev.some((item) => item.key === key)
        ? prev.map((item) =>
            item.key === key ? { ...item, qty: item.qty + 1 } : item
          )
        : [...prev, { ...menu, key, addOns: [], qty: 1 }]
    );
  };

  const tambahQty = (key: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  const kurangiDariKeranjang = (key: string) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  };

  // memindahkan 1 porsi ke baris dengan add-on yang baru
  const ubahAddOn = (key: string, addOn: AddOn) => {
    setCart((prev) => {
      const asal = prev.find((item) => item.key === key);
      if (!asal) return prev;

      const sudahAda = asal.addOns.some((a) => a.id === addOn.id);
      const addOns = sudahAda
        ? asal.addOns.filter((a) => a.id !== addOn.id)
        : [...asal.addOns, addOn];
      const keyBaru = buatKey(asal.id, addOns);
      const barisSudahAda = prev.some((item) => item.key === keyBaru);

      return prev.flatMap((item) => {
        if (item.key === key) {
          const sisa = item.qty > 1 ? [{ ...item, qty: item.qty - 1 }] : [];
          return barisSudahAda
            ? sisa
            : [...sisa, { ...asal, key: keyBaru, addOns, qty: 1 }];
        }
        if (item.key === keyBaru) return [{ ...item, qty: item.qty + 1 }];
        return [item];
      });
    });
  };
  const pesananHariIni = orders.filter((o) => o.tanggal === tanggalKerja());
  const nomorAntreanBerikutnya = pesananHariIni.length + 1;

  const buatPesanan = (bayar: Pembayaran) => {
    if (cart.length === 0 || !namaPelanggan.trim()) return;

    const totalHarga = cart.reduce((sum, item) => sum + hargaSatuan(item) * item.qty, 0);
    const pesananBaru: Order = {
      id: Date.now().toString(),
      nomorAntrean: nomorAntreanBerikutnya,
      namaPelanggan: namaPelanggan.trim(),
      ...info,
      nomorMeja: info.tipeLayanan === 'DINE_IN' ? info.nomorMeja.trim() : '',
      ...bayar,
      items: cart,
      total: totalHarga,
      status: 'BARU',
      tanggal: tanggalKerja(),
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    setOrders([...orders, pesananBaru]);
    setCart([]);
    setNamaPelanggan('');
    setInfo(INFO_AWAL);
    alert(`Pesanan Antrean #${pesananBaru.nomorAntrean} (${pesananBaru.namaPelanggan}) masuk ke Dapur!`);
  };

  const ubahStatusPesanan = (id: string, statusBaru: 'DIPROSES' | 'SELESAI') => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: statusBaru, diantar: statusBaru === 'SELESAI' ? false : o.diantar }
          : o
      )
    );
  };

  const tandaiDiantar = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, diantar: true } : o)));
  };
    
    const batalkanPesanan = (id: string) => {
    const alasan = window.prompt('Alasan pembatalan?')?.trim();
    if (!alasan) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: 'BATAL', alasanBatal: alasan } : o))
    );
  };

  const antreanAktif = orders.filter((o) => o.status === 'BARU' || o.status === 'DIPROSES');

  return {
    cart, namaPelanggan, setNamaPelanggan, info, setInfo,
    nomorAntreanBerikutnya, antreanAktif, pesananHariIni,
    tambahKeKeranjang, tambahQty, kurangiDariKeranjang, ubahAddOn,
    buatPesanan, ubahStatusPesanan, batalkanPesanan, orders, tandaiDiantar,
  };
}