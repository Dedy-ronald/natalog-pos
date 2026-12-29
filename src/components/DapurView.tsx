// src/components/DapurView.tsx
import { useState, useEffect } from 'react';
import type { Order } from '../types/kasir';
import { estimasiMenit } from '../data/estimasiData';

interface DapurViewProps {
  antreanAktif: Order[];
  onUbahStatus: (id: string, statusBaru: 'DIPROSES' | 'SELESAI') => void;
  onBatal: (id: string) => void;
}

const MAKANAN = ['Risol', 'Snacks', 'Mie & Nasi', 'Rice Bowl'];

function Animasi({ makanan }: { makanan: boolean }) {
  return (
    <svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" className={makanan ? 'wajan' : ''}>
      <path className="uap" d="M17 16c-3-4 3-5 0-10M27 16c-3-4 3-5 0-10" />
      <path d={makanan ? 'M6 24h28a14 12 0 0 1-28 0zm28 2l12-4'
        : 'M10 22h24v10a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10zm24 3h3a5 5 0 0 1 0 10h-3'} />
    </svg>
  );
}

export default function DapurView({ antreanAktif, onUbahStatus, onBatal }: DapurViewProps) {
  const [sekarang, setSekarang] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setSekarang(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  return (
    <main className="dapur-layout">
      <h2>Antrean Dapur</h2>
      {antreanAktif.length === 0 && <p>Belum ada pesanan aktif saat ini.</p>}
      <div className="order-grid">
        {antreanAktif.map((order) => {
          const menit = Math.max(0, Math.floor((sekarang - Number(order.id)) / 60000));
          const estimasi = estimasiMenit(order.items);
          const dibuat = order.status === 'DIPROSES';
          const adaMakanan = order.items.some((i) => MAKANAN.includes(i.kategori));
          const adaMinuman = order.items.some((i) => !MAKANAN.includes(i.kategori));

          return (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <strong>#{order.nomorAntrean} {order.namaPelanggan}</strong>
                <span className={menit >= 15 ? 'lama' : ''}>{menit} menit</span>
              </div>

              <div className="jalur">
                <span className="lewat">Masuk</span>
                <span className={menit > estimasi ? 'lama' : ''}>{menit} / ±{estimasi} menit</span>
                <span>Selesai</span>
              </div>

              {dibuat && (
                <div className="animasi">
                  {adaMinuman && <Animasi makanan={false} />}
                  {adaMakanan && <Animasi makanan />}
                </div>
              )}

              <p><strong>
                {order.tipeLayanan === 'TAKE_AWAY' ? 'Take away' : `Dine-in, meja ${order.nomorMeja || '-'}`}
              </strong></p>
              <ul>
                {order.items.map((item, i) => (
                  <li key={item.key ?? i}>
                    {item.qty}x {item.nama}
                    {item.addOns?.map((a) => ` + ${a.nama}`)}
                  </li>
                ))}
              </ul>
              {order.catatan && <p>Catatan: {order.catatan}</p>}

              <div className="order-actions">
                <button type="button" onClick={() => onUbahStatus(order.id, dibuat ? 'SELESAI' : 'DIPROSES')}>
                  {dibuat ? 'Selesai Disajikan' : 'Mulai Buat'}
                </button>
                <button type="button" className="btn-batal" onClick={() => onBatal(order.id)}>
                  Batalkan
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}