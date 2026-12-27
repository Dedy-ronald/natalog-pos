import type { Order } from '../types/kasir';

interface OwnerViewProps {
  pesananSelesai: Order[];
  onResetHarian: () => void;
}

export default function OwnerView({
  pesananSelesai,
  onResetHarian,
}: OwnerViewProps) {
  const totalOmzet = pesananSelesai.reduce((sum, o) => sum + o.total, 0);

  return (
    <main className="owner-layout">
      <h2>Rekap Penjualan Hari Ini</h2>
      <div className="summary-box">
        <p>
          Total Pesanan Selesai:{' '}
          <strong>{pesananSelesai.length} transaksi</strong>
        </p>
        <p>
          Total Omzet:{' '}
          <strong>Rp {totalOmzet.toLocaleString('id-ID')}</strong>
        </p>
      </div>

      <h3>Riwayat Pesanan Selesai</h3>
      {pesananSelesai.length === 0 ? (
        <p>Belum ada pesanan yang selesai hari ini.</p>
      ) : (
        <div className="history-list">
          {pesananSelesai.map((order) => (
            <div key={order.id} className="history-row">
              <span>
                #{order.nomorAntrean} — {order.namaPelanggan} ({order.waktu})
              </span>
              <strong>Rp {order.total.toLocaleString('id-ID')}</strong>
            </div>
          ))}
        </div>
      )}

      <button type="button" className="btn-danger" onClick={onResetHarian}>
        Tutup Kasir &amp; Reset Harian
      </button>
    </main>
  );
}
