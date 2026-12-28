import type { Order } from '../types/kasir';

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
const jumlah = (daftar: Order[]) => daftar.reduce((sum, o) => sum + o.total, 0);

interface Props {
  pesananHariIni: Order[];
  onBatal: (id: string) => void;
}

export default function OwnerView({ pesananHariIni, onBatal }: Props) {
  const sah = pesananHariIni.filter((o) => o.status !== 'BATAL');

  return (
    <main className="owner-layout">
      <h2>Rekap Penjualan Hari Ini</h2>
      <div className="summary-box">
        <p>Transaksi: <strong>{sah.length}</strong></p>
        <p>Tunai: <strong>{rupiah(jumlah(sah.filter((o) => o.metodeBayar === 'TUNAI')))}</strong></p>
        <p>QRIS: <strong>{rupiah(jumlah(sah.filter((o) => o.metodeBayar === 'QRIS')))}</strong></p>
        <p>Total omzet: <strong>{rupiah(jumlah(sah))}</strong></p>
      </div>

      <h3>Riwayat Pesanan</h3>
      {pesananHariIni.length === 0 ? (
        <p>Belum ada pesanan hari ini.</p>
      ) : (
        <div className="history-list">
          {pesananHariIni.map((o) => (
            <div key={o.id} className="history-row">
              <span>
                #{o.nomorAntrean} — {o.namaPelanggan} ({o.waktu}, {o.metodeBayar})
                {o.status === 'BATAL' && ` — BATAL: ${o.alasanBatal}`}
              </span>
              <span>
                <strong>{rupiah(o.total)}</strong>{' '}
                {o.status !== 'BATAL' && (
                  <button type="button" onClick={() => onBatal(o.id)}>Batalkan</button>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}