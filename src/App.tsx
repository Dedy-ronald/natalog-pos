import { useState, useEffect } from 'react';
import { TOKO_CONFIG } from './config/tokoConfig';
import { MENU_PROFITCO } from './data/menuData';
import type { CartItem, MenuItem, Order } from './types/kasir';
import './App.css';

export default function App() {
  // 1. State navigasi tab antar peran (Kasir / Dapur / Owner)
  const [activeTab, setActiveTab] = useState<'KASIR' | 'DAPUR' | 'OWNER'>('KASIR');

  // 2. State untuk keranjang belanja kasir saat ini
  const [cart, setCart] = useState<CartItem[]>([]);
  const [namaPelanggan, setNamaPelanggan] = useState('');

  // 3. State daftar pesanan (memuat data awal dari localStorage jika tersedia)
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('notalog_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // 4. useEffect: Simpan otomatis ke localStorage setiap kali state 'orders' berubah
  useEffect(() => {
    localStorage.setItem('notalog_orders', JSON.stringify(orders));
  }, [orders]);

  // --- LOGIKA KASIR ---
  const tambahKeKeranjang = (menu: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === menu.id);
      if (existing) {
        return prev.map((item) =>
          item.id === menu.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...menu, qty: 1 }];
    });
  };

  const kurangiDariKeranjang = (id: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalHarga = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);

  const buatPesanan = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !namaPelanggan.trim()) return;

    const pesananBaru: Order = {
      id: Date.now().toString(),
      nomorAntrean: orders.length + 1,
      namaPelanggan: namaPelanggan.trim(),
      items: cart,
      total: totalHarga,
      status: 'BARU',
      waktu: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setOrders([...orders, pesananBaru]);
    setCart([]);
    setNamaPelanggan('');
    alert(`Pesanan Antrean #${pesananBaru.nomorAntrean} (${pesananBaru.namaPelanggan}) masuk ke Dapur!`);
  };

  // --- LOGIKA DAPUR ---
  const ubahStatusPesanan = (id: string, statusBaru: 'DIPROSES' | 'SELESAI') => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === id ? { ...ord, status: statusBaru } : ord))
    );
  };

  // --- LOGIKA OWNER ---
  const pesananSelesai = orders.filter((o) => o.status === 'SELESAI');
  const totalOmzet = pesananSelesai.reduce((sum, o) => sum + o.total, 0);
  const antreanAktif = orders.filter((o) => o.status !== 'SELESAI');

  const resetHarian = () => {
    if (
      window.confirm(
        'Yakin ingin menutup kasir hari ini? Semua data transaksi akan dihapus dan nomor antrean direset ke #1.'
      )
    ) {
      setOrders([]);
      localStorage.removeItem('notalog_orders');
    }
  };

  return (
    <div className="container">
      {/* HEADER & NAVIGASI PERAN */}
      <header className="header">
        <h1>
          {TOKO_CONFIG.ikonUsaha} Kasir {TOKO_CONFIG.namaUsaha}
        </h1>
        <nav className="nav-tabs">
          <button
            className={activeTab === 'KASIR' ? 'active' : ''}
            onClick={() => setActiveTab('KASIR')}
          >
            1. Kasir
          </button>
          <button
            className={activeTab === 'DAPUR' ? 'active' : ''}
            onClick={() => setActiveTab('DAPUR')}
          >
            2. Dapur ({antreanAktif.length})
          </button>
          <button
            className={activeTab === 'OWNER' ? 'active' : ''}
            onClick={() => setActiveTab('OWNER')}
          >
            3. Owner
          </button>
        </nav>
      </header>

      {/* TAMPILAN 1: KASIR */}
      {activeTab === 'KASIR' && (
        <main className="kasir-layout">
          <section className="menu-section">
            <h2>Daftar Menu</h2>
            <div className="menu-grid">
              {MENU_PROFITCO.map((item) => (
                <div
                  key={item.id}
                  className="menu-card"
                  onClick={() => tambahKeKeranjang(item)}
                >
                  <span className="badge">{item.kategori}</span>
                  <h3>{item.nama}</h3>
                  <p>Rp {item.harga.toLocaleString('id-ID')}</p>
                </div>
              ))}
            </div>
          </section>

          <form className="cart-section" onSubmit={buatPesanan}>
            <h2>Pesanan Baru (Antrean #{orders.length + 1})</h2>
            <input
              type="text"
              placeholder="Masukkan nama pelanggan..."
              value={namaPelanggan}
              onChange={(e) => setNamaPelanggan(e.target.value)}
              required
            />

            <div className="cart-items">
              {cart.length === 0 ? (
                <p>Klik menu di samping untuk menambah pesanan.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="cart-row">
                    <div>
                      <strong>{item.nama}</strong>
                      <br />
                      <small>Rp {(item.harga * item.qty).toLocaleString('id-ID')}</small>
                    </div>
                    <div className="qty-controls">
                      <button type="button" onClick={() => kurangiDariKeranjang(item.id)}>
                        -
                      </button>
                      <span> {item.qty} </span>
                      <button type="button" onClick={() => tambahKeKeranjang(item)}>
                        +
                      </button>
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
            >
              Buat Pesanan
            </button>
          </form>
        </main>
      )}

      {/* TAMPILAN 2: DAPUR */}
      {activeTab === 'DAPUR' && (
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
                  <ul>
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.qty}x {item.nama}
                      </li>
                    ))}
                  </ul>
                  <div className="order-actions">
                    {order.status === 'BARU' && (
                      <button onClick={() => ubahStatusPesanan(order.id, 'DIPROSES')}>
                        Mulai Buat
                      </button>
                    )}
                    {order.status === 'DIPROSES' && (
                      <button
                        className="btn-done"
                        onClick={() => ubahStatusPesanan(order.id, 'SELESAI')}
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
      )}

      {/* TAMPILAN 3: OWNER */}
      {activeTab === 'OWNER' && (
        <main className="owner-layout">
          <h2>Rekap Penjualan Hari Ini</h2>
          <div className="summary-box">
            <p>
              Total Pesanan Selesai: <strong>{pesananSelesai.length} transaksi</strong>
            </p>
            <p>
              Total Omzet: <strong>Rp {totalOmzet.toLocaleString('id-ID')}</strong>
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

          <button className="btn-danger" onClick={resetHarian}>
            Tutup Kasir & Reset Harian
          </button>
        </main>
      )}

      {/* FOOTER: Branding Halus Sistem */}
      <footer className="footer">
        <p>
          Sistem Kasir Digital • Powered by <strong>{TOKO_CONFIG.brandSistem}</strong>
        </p>
      </footer>
    </div>
  );
}
