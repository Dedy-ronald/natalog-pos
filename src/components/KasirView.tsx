import { useState } from 'react';
import type { CartItem, InfoPesanan, KategoriMenu, MenuItem } from '../types/kasir';
import { addOnUntuk, type AddOn } from '../data/addOnData';
import { hargaSatuan } from '../utils/harga';
import InfoPesananForm from './InfoPesananForm';

const DAFTAR_KATEGORI: ('Semua' | KategoriMenu)[] = [
  'Semua',
  'Kopi',
  'Non Coffee',
  'Mineral & Tea',
  'Mocktail Coffee',
  'Mocktail Non Coffee',
  'Risol',
  'Snacks',
  'Mie & Nasi',
  'Rice Bowl',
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
  onBuatPesanan: (e: React.FormEvent) => void;
  info: InfoPesanan;
  onInfoChange: (info: InfoPesanan) => void;
}

export default function KasirView({
  menuList,
  cart,
  namaPelanggan,
  nomorAntreanBerikutnya,
  onNamaChange,
  onTambahCart,
  onKurangiCart,
  onTambahQty,
  onUbahAddOn,
  onBuatPesanan,
  info,
  onInfoChange,
}: KasirViewProps) {
  const [selectedKategori, setSelectedKategori] = useState<'Semua' | KategoriMenu>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredMenu = menuList.filter((item) => {
    const cocokKategori =
      selectedKategori === 'Semua' || item.kategori === selectedKategori;
    const cocokNama = item.nama
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return cocokKategori && cocokNama;
  });

  const totalHarga = cart.reduce((sum, item) => sum + hargaSatuan(item) * item.qty, 0);

  return (
    <main className="kasir-layout">
      <section className="menu-section">
        <div className="menu-header-bar">
          <h2>Daftar Menu ({filteredMenu.length})</h2>

          <div className="search-filter-group">
            <input
              type="text"
              className="search-input"
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <div className="filter-wrapper">
              <button
                type="button"
                className={`filter-icon-btn ${
                  selectedKategori !== 'Semua' ? 'has-filter' : ''
                }`}
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                title="Filter Kategori"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <circle cx="8" cy="6" r="2.5" fill="currentColor" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <circle cx="16" cy="12" r="2.5" fill="currentColor" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                  <circle cx="10" cy="18" r="2.5" fill="currentColor" />
                </svg>
                {selectedKategori !== 'Semua' && (
                  <span className="active-filter-label">{selectedKategori}</span>
                )}
              </button>

              {isFilterOpen && (
                <div className="filter-dropdown">
                  {DAFTAR_KATEGORI.map((kat) => (
                    <button
                      key={kat}
                      type="button"
                      className={`dropdown-item ${
                        selectedKategori === kat ? 'active' : ''
                      }`}
                      onClick={() => {
                        setSelectedKategori(kat);
                        setIsFilterOpen(false);
                      }}
                    >
                      {kat}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {filteredMenu.length === 0 ? (
          <p>Menu tidak ditemukan. Coba kata kunci atau kategori lain.</p>
        ) : (
          <div className="menu-grid">
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                className="menu-card"
                onClick={() => onTambahCart(item)}
              >
                <span className="badge">{item.kategori}</span>
                <h3>{item.nama}</h3>
                <p>Rp {item.harga.toLocaleString('id-ID')}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <form className="cart-section" onSubmit={onBuatPesanan}>
        <h2>Pesanan Baru (Antrean #{nomorAntreanBerikutnya})</h2>
        <input
          type="text"
          placeholder="Masukkan nama pelanggan..."
          value={namaPelanggan}
          onChange={(e) => onNamaChange(e.target.value)}
          required
        />

        <div className="cart-items">
          {cart.length === 0 ? (
            <p>Klik menu di samping untuk menambah pesanan.</p>
          ) : (
              cart.map((item) => (
              <div key={item.key} className="cart-item">
                <div className="cart-row">
                  <div>
                    <strong>{item.nama}</strong>
                    <br />
                    <small>
                      Rp {(hargaSatuan(item) * item.qty).toLocaleString('id-ID')}
                    </small>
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

        <button
          type="submit"
          className="btn-primary"
          disabled={cart.length === 0 || !namaPelanggan.trim()}
        > <InfoPesananForm info={info} onChange={onInfoChange} />
          Buat Pesanan
        </button>
      </form>
    </main>
  );
}
