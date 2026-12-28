import type { Order } from '../types/kasir';

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

export default function OwnerView({ pesananSelesai }: { pesananSelesai: Order[] }) {
  const jumlah = (daftar: Order[]) => daftar.reduce((sum, o) => sum + o.total, 0);
  const tunai = jumlah(pesananSelesai.filter((o) => o.metodeBayar === 'TUNAI'));
  const qris = jumlah(pesananSelesai.filter((o) => o.metodeBayar === 'QRIS'));

  return (
    <main className="owner-layout">
      <h2>Rekap Penjualan Hari Ini</h2>
      <div className="summary-box">
        <p>Pesanan selesai: <strong>{pesananSelesai.length} transaksi</strong></p>
        <p>Tunai: <strong>{rupiah(tunai)}</strong></p>
        <p>QRIS: <strong>{rupiah(qris)}</strong></p>
        <p>Total omzet: <strong>{rupiah(jumlah(pesananSelesai))}</strong></p>
      </div>

      <h3>Riwayat Pesanan Selesai</h3>
      {pesananSelesai.length === 0 ? (
        <p>Belum ada pesanan yang selesai hari ini.</p>
      ) : (
        <div className="history-list">
          {pesananSelesai.map((o) => (
            <div key={o.id} className="history-row">
              <span>#{o.nomorAntrean} — {o.namaPelanggan} ({o.waktu}, {o.metodeBayar})</span>
              <strong>{rupiah(o.total)}</strong>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}