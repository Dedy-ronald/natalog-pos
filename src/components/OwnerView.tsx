import { useState } from 'react';
import type { Order } from '../types/kasir';
import { usePengeluaran } from '../hooks/usePengeluaran';
import { tanggalKerja } from '../utils/tanggal';
import { unduhCsv } from '../utils/csv';
import { PEGAWAI } from '../data/pegawaiData';

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
const jumlah = (daftar: Order[]) => daftar.reduce((sum, o) => sum + o.total, 0);

interface Props {
  orders: Order[];
  onBatal: (id: string) => void;
}

export default function OwnerView({ orders, onBatal }: Props) {
  const [mode, setMode] = useState<'HARI' | 'BULAN'>('HARI');
  const [tanggal, setTanggal] = useState(tanggalKerja());
  const [keterangan, setKeterangan] = useState('');
  const [nominal, setNominal] = useState('');
  const pengeluaran = usePengeluaran();

  const periode = mode === 'HARI' ? tanggal : tanggal.slice(0, 7);
  const pesanan = orders.filter((o) => o.tanggal?.startsWith(periode));
  const sah = pesanan.filter((o) => o.status !== 'BATAL');
  const biaya = pengeluaran.daftar.filter((p) => p.tanggal.startsWith(periode));
  const omzet = jumlah(sah);
  const totalBiaya = biaya.reduce((sum, p) => sum + p.nominal, 0);

  const simpanBiaya = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keterangan.trim() || Number(nominal) <= 0) return;
    pengeluaran.tambah(keterangan.trim(), Number(nominal));
    setKeterangan('');
    setNominal('');
  };

  return (
    <main className="owner-layout">
      <h2>Rekap Penjualan</h2>
      <div className="addon-list">
        {(['HARI', 'BULAN'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={`cat-btn ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}
          >
            {m === 'HARI' ? 'Per hari' : 'Per bulan'}
          </button>
        ))}
        <input
          type={mode === 'HARI' ? 'date' : 'month'}
          className="search-input"
          value={periode}
          onChange={(e) => {
            const v = e.target.value;
            if (v) setTanggal(v.length === 7 ? `${v}-01` : v);
          }}
        />
      </div>

      <div className="summary-box">
        <p>Transaksi: <strong>{sah.length}</strong></p>
        <p>Tunai: <strong>{rupiah(jumlah(sah.filter((o) => o.metodeBayar === 'TUNAI')))}</strong></p>
        <p>QRIS: <strong>{rupiah(jumlah(sah.filter((o) => o.metodeBayar === 'QRIS')))}</strong></p>
        <p>Omzet: <strong>{rupiah(omzet)}</strong></p>
        <p>Pengeluaran: <strong>{rupiah(totalBiaya)}</strong></p>
        <p>Laba bersih: <strong>{rupiah(omzet - totalBiaya)}</strong></p>
      </div>

      <button type="button" className="cat-btn" onClick={() => unduhCsv(periode, pesanan, biaya)}>
        Unduh CSV
      </button>
      
      <h3>Pengeluaran</h3>
      <form className="summary-box addon-list" onSubmit={simpanBiaya}>
        <input className="search-input" placeholder="Keterangan" value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)} />
        <input className="search-input" type="number" placeholder="Nominal" value={nominal}
          onChange={(e) => setNominal(e.target.value)} />
        <button type="submit" className="cat-btn">Catat untuk hari ini</button>
      </form>
      <div className="history-list">
        {biaya.map((p) => (
          <div key={p.id} className="history-row">
            <span>{p.tanggal} — {p.keterangan}</span>
            <span>
              <strong>{rupiah(p.nominal)}</strong>{' '}
              <button type="button" onClick={() => {
                if (window.confirm('Hapus pengeluaran ini?')) pengeluaran.hapus(p.id);
              }}>Hapus</button>
            </span>
          </div>
        ))}
      </div>
      
      <h3>Reset PIN Pegawai</h3>
      <div className="addon-list">
          {PEGAWAI.filter((p) => !p.akses.includes('OWNER')).map((p) => (
          <button
            key={p.nama}
            type="button"
            className="cat-btn"
            onClick={() => {
              if (window.confirm(`Reset PIN ${p.nama}?`))
                localStorage.removeItem(`notalog_pin_${p.nama}`);
            }}
          >
            {p.nama}
          </button>
        ))}
      </div>

      <h3>Riwayat Pesanan</h3>
      <div className="history-list">
        {pesanan.length === 0 && <p>Belum ada pesanan pada periode ini.</p>}
        {pesanan.map((o) => (
          <div key={o.id} className="history-row">
            <span>
              {o.tanggal} #{o.nomorAntrean} — {o.namaPelanggan} ({o.waktu}, {o.metodeBayar})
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
    </main>
  );
}