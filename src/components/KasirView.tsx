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

  const filteredMenu = menuList.filter(
    (item) =>
      (selectedKategori === 'Semua' || item.kategori === selectedKategori) &&
      item.nama.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalHarga = cart.reduce((sum, item) => sum + hargaSatuan(item) * item.qty, 0);
  const diterima = metode === 'QRIS' ? totalHarga : Number(uang);
  const kembalian = diterima - totalHarga;
  const bisaBayar = cart.length > 0 && namaPelanggan.trim() !== '' && kembalian >= 0;

  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bisaBayar) return;
    if (metode === 'QRIS' && !window.confirm('Pembayaran QRIS sudah masuk?')) return;
    onBuatPesanan({ metodeBayar: metode, uangDiterima: diterima, kembalian });
    setMetode('TUNAI');
    setUang('');
  };

  return (
    <main className="kasir-layout">
      <section className="menu-section">
        <div className="menu-header-bar">
          <h2>Daftar Menu ({filteredMenu.length})</h2>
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
            {aturStok ? 'Selesai atur stok' : 'Atur stok'}
          </button>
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
        </div>

        {filteredMenu.length === 0 ? (
          <p>Menu tidak ditemukan.</p>
        ) : (
          <div className="menu-grid">
            {filteredMenu.map((item) => {
              const kosong = habis.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`menu-card ${kosong ? 'habis' : ''}`}
                  onClick={() => {
                    if (aturStok) ubahHabis(item.id);
                    else if (!kosong) onTambahCart(item);
                  }}
                >
                  <span className="badge">{kosong ? 'Habis' : item.kategori}</span>
                  <h3>{item.nama}</h3>
                  <p>Rp {item.harga.toLocaleString('id-ID')}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <form
        id="keranjang"
        className="cart-section"
        onSubmit={kirim}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault();
        }}
      >
        <h2>Pesanan Baru (Antrean #{nomorAntreanBerikutnya})</h2>
        <input
          type="text"
          placeholder="Masukkan nama pelanggan..."
          value={namaPelanggan}
          onChange={(e) => onNamaChange(e.target.value)}
          required
        />
        <InfoPesananForm info={info} onChange={onInfoChange} />

        <div className="cart-items">
          {cart.length === 0 ? (
            <p>Pilih menu untuk menambah pesanan.</p>
          ) : (
            cart.map((item) => (
              <div key={item.key}>
                <div className="cart-row">
                  <div>
                    <strong>{item.nama}</strong>
                    <br />
                    <small>Rp {(hargaSatuan(item) * item.qty).toLocaleString('id-ID')}</small>
                  </div>
                  <div className="qty-controls">
                    <button type="button" onClick={() => onKurangiCart(item.key)}>-</button>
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

        <div className="cart-total">
          <strong>Total:</strong>
          <strong>Rp {totalHarga.toLocaleString('id-ID')}</strong>
        </div>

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
          <>
            <input
              type="number"
              inputMode="numeric"
              placeholder="Uang diterima"
              value={uang}
              onChange={(e) => setUang(e.target.value)}
            />
            {uang !== '' && (
              <p>
                {kembalian >= 0 ? 'Kembalian' : 'Kurang'}: Rp{' '}
                {Math.abs(kembalian).toLocaleString('id-ID')}
              </p>
            )}
          </>
        )}

        <button type="submit" className="btn-primary" disabled={!bisaBayar}>
          Bayar & Buat Pesanan
        </button>
      </form>

      {cart.length > 0 && (
        <a href="#keranjang" className="cart-melayang">
          <span>{cart.reduce((n, item) => n + item.qty, 0)} item</span>
          <span>Rp {totalHarga.toLocaleString('id-ID')}</span>
        </a>
      )}
    </main>
  );
}