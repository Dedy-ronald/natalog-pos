import { TOKO_CONFIG } from '../config/tokoConfig';
import type { Pegawai, Tab } from '../data/pegawaiData';

interface HeaderProps {
  user: Pegawai;
  activeTab: Tab;
  jumlahAntrean: number;
  onTabChange: (tab: Tab) => void;
  onKeluar: () => void;
}

export default function Header({ user, activeTab, jumlahAntrean, onTabChange, onKeluar }: HeaderProps) {
  const label = { KASIR: 'Kasir', DAPUR: `Dapur (${jumlahAntrean})`, OWNER: 'Owner' };
  return (
    <header className="header">
      <h1 className="brand">
        <img src={TOKO_CONFIG.logo} alt="Logo" />
        <span>Kasir {TOKO_CONFIG.namaUsaha}</span>
      </h1>
      <nav className="nav-tabs">
        {user.akses.map((tab) => (
          <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => onTabChange(tab)}>
            {label[tab]}
          </button>
        ))}
        <button onClick={onKeluar}>Keluar ({user.nama})</button>
      </nav>
    </header>
  );
}