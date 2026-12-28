// src/components/DapurView.tsx
import type { Order } from '../types/kasir';

interface DapurViewProps {
  antreanAktif: Order[];
  onUbahStatus: (id: string, statusBaru: 'DIPROSES' | 'SELESAI') => void;
  onBatal: (id: string) => void
}

export default function DapurView({
  antreanAktif,
  onUbahStatus,
  onBatal,
}: DapurViewProps) {
  return (
    <main className="dapur-layout">
      <h2>Antrean Pesanan Dapur</h2>
      {antreanAktif.length === 0 ? (
        <p>Belum ada pesanan aktif saat ini.</p>
      ) : (
        <div className="order-grid">
          {antreanAktif.map((order) => (
            <div
              key={order.id}
              className={`order-card status-${order.status.toLowerCase()}`}
            >
              <div className="order-header">
                <strong>
                  Antrean #{order.nomorAntrean} — {order.namaPelanggan}
                </strong>
                <span>{order.waktu}</span>
              </div>
              <p>
                <strong>
                  {order.tipeLayanan === 'TAKE_AWAY'
                    ? 'Take away'
                    : `Dine-in, meja ${order.nomorMeja || '-'}`}
                </strong>
              </p>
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
                <button type="button" className="btn-batal" onClick={() => onBatal(order.id)}>
                  Batalkan
                </button>
                {order.status === 'BARU' && (
                  <button
                    type="button"
                    onClick={() => onUbahStatus(order.id, 'DIPROSES')}
                  >
                    Mulai Buat
                  </button>
                )}
                {order.status === 'DIPROSES' && (
                  <button
                    type="button"
                    className="btn-done"
                    onClick={() => onUbahStatus(order.id, 'SELESAI')}
                  >
                    Selesai Disajikan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
