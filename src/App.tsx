import { TOKO_CONFIG } from './config/tokoConfig';
import { MENU_PROFITCO } from './data/menuData';
import './App.css';

export default function App() {
  return (
    <div className="container">
      <header className="header">
        <h1>
          {TOKO_CONFIG.ikonUsaha} Kasir {TOKO_CONFIG.namaUsaha}
        </h1>
      </header>

      <main>
        <h2>Daftar Menu</h2>
        <div className="menu-grid">
          {MENU_PROFITCO.map((item) => (
            <div key={item.id} className="menu-card">
              <span className="badge">{item.kategori}</span>
              <h3>{item.nama}</h3>
              <p>Rp {item.harga.toLocaleString('id-ID')}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="footer">
        <p>
          Sistem Kasir Digital • Powered by <strong>{TOKO_CONFIG.brandSistem}</strong>
        </p>
      </footer>
    </div>
  );
}
