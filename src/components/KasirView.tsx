// src/components/Kasirview.tsx
import { useState } from 'react';
import type { CartItem, InfoPesanan, KategoriMenu, MenuItem, Pembayaran } from '../types/kasir';
import { addOnUntuk, type AddOn } from '../data/addOnData';
import { hargaSatuan } from '../utils/harga';
import InfoPesananForm from './InfoPesananForm';
import { useStokHabis } from '../hooks/useStokHabis';

const DAFTAR_KATEGORI: ('Semua' | KategoriMenu)[] = [
  'Semua', 'Kopi', 'Non Coffee', 'Mineral & Tea', 'Mocktail Coffee',
  'Mocktail Non Coffee', 'Risol', 'Snacks', 'Mie & Nasi', 'Rice Bowl',
];

const MAKANAN: KategoriMenu[] = ['Risol', 'Snacks', 'Mie & Nasi', 'Rice Bowl'];
const IKON_MINUMAN = 'M6 8h12l-2 13H8L6 8zm-1 0h14M12 8l2-6h3';
const IKON_MAKANAN = 'M3 12h18a9 9 0 0 1-18 0zm5-4c0-2 2-2 2-4m4 4c0-2 2-2 2-4';

const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

interface KasirViewProps {
  menuList: MenuItem[];
  cart: CartItem[];
  namaPelanggan: string;
  nomorAntreanBerikutnya: number;
  onNamaChange: (nama: string) => void;
  onTambahCart: (menu: MenuItem) => void;
  onKurangiCart: (key: string) => void;
  onTambahQty: (key: string) => void;
  onUbahAddOn: (key: string, addOn: AddOn) => void;
  onBuatPesanan: (bayar: Pembayaran) => void;
  info: InfoPesanan;
  onInfoChange: (info: InfoPesanan) => void;
}

export default function KasirView({
  menuList, cart, namaPelanggan, nomorAntreanBerikutnya, onNamaChange,
  onTambahCart, onKurangiCart, onTambahQty, onUbahAddOn, onBuatPesanan,
  info, onInfoChange,
}: KasirViewProps) {
  const [selectedKategori, setSelectedKategori] = useState<'Semua' | KategoriMenu>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [metode, setMetode] = useState<'TUNAI' | 'QRIS'>('TUNAI');
  const [uang, setUang] = useState('');
  const { habis, ubahHabis } = useStokHabis();
  const [aturStok, setAturStok] = useState(false);
  const [panelBuka, setPanelBuka] = useState(false);

  const filteredMenu = menuList.filter(
    (item) =>
      (selectedKategori === 'Semua' || item.kategori === selectedKategori) &&
      item.nama.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const jumlahItem = cart.reduce((n, item) => n + item.qty, 0);
  const totalHarga = cart.reduce((sum, item) => sum + hargaSatuan(item) * item.qty, 0);
  const diterima = metode === 'QRIS' ? totalHarga : Number(uang);
  const kembalian = diterima - totalHarga;
  const bisaBayar = cart.length > 0 && namaPelanggan.trim() !== '' && kembalian >= 0;

  const kurangi = (item: CartItem) => {
    if (jumlahItem === 1) setPanelBuka(false);
    onKurangiCart(item.key);
  };

  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bisaBayar) return;
    if (metode === 'QRIS' && !window.confirm('Pembayaran QRIS sudah masuk?')) return;
    onBuatPesanan({ metodeBayar: metode, uangDiterima: diterima, kembalian });
    setMetode('TUNAI');
    setUang('');
    setPanelBuka(false);
  };

  return (
    <main className="kasir-layout">
      <section className="menu-section">
        <div className="menu-header-bar">
          <div className="cari-baris">
            <input
              type="text"
              className="search-input"
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="button"
              className={`cat-btn ${aturStok ? 'active' : ''}`}
              onClick={() => setAturStok(!aturStok)}
            >
              {aturStok ? 'Selesai' : 'Atur stok'}
            </button>
          </div>
          <div className="category-bar">
            {DAFTAR_KATEGORI.map((kat) => (
              <button
                key={kat}
                type="button"
                className={`cat-btn ${selectedKategori === kat ? 'active' : ''}`}
                onClick={() => setSelectedKategori(kat)}
              >
                {kat}
              </button>
            ))}
          </div>
          {aturStok && <small>Ketuk menu untuk menandai habis atau tersedia.</small>}
        </div>

        {filteredMenu.length === 0 ? (
          <p>Menu tidak ditemukan.</p>
        ) : (
          <div className="menu-list">
            {filteredMenu.map((item) => {
              const kosong = habis.includes(item.id);
              const dipesan = cart
                .filter((c) => c.id === item.id)
                .reduce((n, c) => n + c.qty, 0);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`menu-row ${kosong ? 'habis' : ''}`}
                  onClick={() => {
                    if (aturStok) ubahHabis(item.id);
                    else if (!kosong) onTambahCart(item);
                  }}
                >
                  <span className="menu-ikon">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d={MAKANAN.includes(item.kategori) ? IKON_MAKANAN : IKON_MINUMAN} />
                    </svg>
                  </span>
                  <span className="menu-info">
                    <strong>{item.nama}</strong>
                    <small>{kosong ? 'Habis' : item.kategori}</small>
                    <b>{rupiah(item.harga)}</b>
                  </span>
                  <span className="menu-plus">{dipesan || '+'}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {panelBuka && <div className="panel-gelap" onClick={() => setPanelBuka(false)} />}

      <form
        className={`cart-section ${panelBuka ? 'buka' : ''}`}
        onSubmit={kirim}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault();
        }}
      >
        <div className="panel-judul">
          <h2>Pesanan #{nomorAntreanBerikutnya}</h2>
          <button type="button" className="panel-tutup" aria-label="Tutup"
            onClick={() => setPanelBuka(false)}>✕</button>
        </div>

        <div>
          {cart.length === 0 ? (
            <p>Pilih menu untuk menambah pesanan.</p>
          ) : (
            cart.map((item) => (
              <div key={item.key}>
                <div className="cart-row">
                  <div>
                    <strong>{item.nama}</strong>
                    <br />
                    <small>{rupiah(hargaSatuan(item) * item.qty)}</small>
                  </div>
                  <div className="qty-controls">
                    <button type="button" onClick={() => kurangi(item)}>-</button>
                    <span> {item.qty} </span>
                    <button type="button" onClick={() => onTambahQty(item.key)}>+</button>
                  </div>
                </div>
                <div className="addon-list">
                  {addOnUntuk(item.kategori).map((addOn) => {
                    const aktif = item.addOns.some((a) => a.id === addOn.id);
                    return (
                      <button
                        key={addOn.id}
                        type="button"
                        className={`cat-btn ${aktif ? 'active' : ''}`}
                        onClick={() => onUbahAddOn(item.key, addOn)}
                      >
                        {aktif ? '✓' : '+'} {addOn.nama}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <h3>Pelanggan</h3>
        <input
          type="text"
          placeholder="Nama pelanggan"
          value={namaPelanggan}
          onChange={(e) => onNamaChange(e.target.value)}
          required
        />
        <InfoPesananForm info={info} onChange={onInfoChange} />

        <h3>Pembayaran</h3>
        <div className="addon-list">
          {(['TUNAI', 'QRIS'] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={`cat-btn ${metode === m ? 'active' : ''}`}
              onClick={() => setMetode(m)}
            >
              {m === 'TUNAI' ? 'Tunai' : 'QRIS'}
            </button>
          ))}
        </div>
        {metode === 'TUNAI' && (
          <input
            type="number"
            inputMode="numeric"
            placeholder="Uang diterima"
            value={uang}
            onChange={(e) => setUang(e.target.value)}
          />
        )}

        <div className="panel-bawah">
          <div className="cart-total">
            <strong>Total</strong>
            <strong>{rupiah(totalHarga)}</strong>
          </div>
          {metode === 'TUNAI' && uang !== '' && (
            <p>{kembalian >= 0 ? 'Kembalian' : 'Kurang'}: {rupiah(Math.abs(kembalian))}</p>
          )}
          {cart.length > 0 && !namaPelanggan.trim() && <p>Isi nama pelanggan dulu.</p>}
          <button type="submit" className="btn-primary" disabled={!bisaBayar}>
            Bayar & Buat Pesanan
          </button>
        </div>
      </form>

      {cart.length > 0 && !panelBuka && (
        <button type="button" className="cart-melayang" onClick={() => setPanelBuka(true)}>
          <span>{jumlahItem} item · Lihat pesanan</span>
          <span>{rupiah(totalHarga)}</span>
        </button>
      )}
    </main>
  );
}