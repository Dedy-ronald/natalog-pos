// src/components/OwnerView.tsx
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

  const perMetode = (m: 'TUNAI' | 'QRIS') => jumlah(sah.filter((o) => o.metodeBayar === m));
  const kotak = [
    ['Tunai', perMetode('TUNAI')], ['QRIS', perMetode('QRIS')],
    ['Pengeluaran', totalBiaya], ['Laba bersih', omzet - totalBiaya],
  ] as const;

  return (
    <main className="owner-layout">
      <h2>Rekap Penjualan</h2>
      <div className="addon-list">
        {(['HARI', 'BULAN'] as const).map((m) => (
          <button key={m} type="button" className={`cat-btn ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}>
            {m === 'HARI' ? 'Per hari' : 'Per bulan'}
          </button>
        ))}
        <input type={mode === 'HARI' ? 'date' : 'month'} className="search-input" value={periode}
          onChange={(e) => {
            const v = e.target.value;
            if (v) setTanggal(v.length === 7 ? `${v}-01` : v);
          }} />
      </div>

      <div className="omzet-card">
        <small>Omzet</small>
        <strong>{rupiah(omzet)}</strong>
        <small>{sah.length} transaksi</small>
      </div>
      <div className="stat-grid">
        {kotak.map(([label, nilai]) => (
          <div key={label}><small>{label}</small><strong>{rupiah(nilai)}</strong></div>
        ))}
      </div>
      <button type="button" className="cat-btn" onClick={() => unduhCsv(periode, pesanan, biaya)}>
        Unduh CSV
      </button>

      <h3>Pengeluaran</h3>
      <form className="summary-box form-biaya" onSubmit={simpanBiaya}>
        <input placeholder="Keterangan" value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)} />
        <input type="number" inputMode="numeric" placeholder="Nominal" value={nominal}
          onChange={(e) => setNominal(e.target.value)} />
        <button type="submit" className="btn-primary">Catat untuk hari ini</button>
      </form>
      {biaya.length > 0 && (
        <div className="history-list">
          {biaya.map((p) => (
            <div key={p.id} className="history-row">
              <span>{p.keterangan}<small>{p.tanggal}</small></span>
              <span className="kanan">
                <strong>{rupiah(p.nominal)}</strong>
                <button type="button" onClick={() => {
                  if (window.confirm('Hapus pengeluaran ini?')) pengeluaran.hapus(p.id);
                }}>Hapus</button>
              </span>
            </div>
          ))}
        </div>
      )}

      <h3>Riwayat Pesanan</h3>
      <div className="history-list">
        {pesanan.length === 0 && <p>Belum ada pesanan pada periode ini.</p>}
        {pesanan.map((o) => (
          <div key={o.id} className="history-row">
            <span>
              #{o.nomorAntrean} {o.namaPelanggan}
              <small>{o.tanggal} · {o.waktu} · {o.metodeBayar}</small>
              {o.status === 'BATAL' && <small>BATAL: {o.alasanBatal}</small>}
            </span>
            <span className="kanan">
              <strong>{rupiah(o.total)}</strong>
              {o.status !== 'BATAL' && (
                <button type="button" onClick={() => onBatal(o.id)}>Batalkan</button>
              )}
            </span>
          </div>
        ))}
      </div>

      <h3>Reset PIN Pegawai</h3>
      <div className="addon-list">
        {PEGAWAI.filter((p) => !p.akses.includes('OWNER')).map((p) => (
          <button key={p.nama} type="button" className="cat-btn"
            onClick={() => {
              if (window.confirm(`Reset PIN ${p.nama}?`))
                localStorage.removeItem(`notalog_pin_${p.nama}`);
            }}>
            {p.nama}
          </button>
        ))}
      </div>
    </main>
  );
}