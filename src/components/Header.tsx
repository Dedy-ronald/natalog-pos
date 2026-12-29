import { TOKO_CONFIG } from '../config/tokoConfig';
import type { Pegawai, Tab } from '../data/pegawaiData';

interface HeaderProps {
  user: Pegawai;
  activeTab: Tab;
  jumlahAntrean: number;
  onTabChange: (tab: Tab) => void;
  onKeluar: () => void;
}

const MENU_TAB: Record<Tab, { label: string; ikon: string }> = {
  KASIR: { label: 'Kasir', ikon: 'M6 8h12l-1 12H7L6 8zm3 0V6a3 3 0 0 1 6 0v2' },
  DAPUR: { label: 'Dapur', ikon: 'M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5zm12 1h2a2.5 2.5 0 0 1 0 5h-2M8 3v3m4-3v3' },
  OWNER: { label: 'Owner', ikon: 'M4 20V11m6 9V4m6 16v-6m4 6H2' },
};

export default function Header({ user, activeTab, jumlahAntrean, onTabChange, onKeluar }: HeaderProps) {
  return (
    <>
      <header className="header">
        <div className="brand">
          <img src={TOKO_CONFIG.logo} alt="Logo" />
          <div>
            <h1>{TOKO_CONFIG.namaUsaha}</h1>
            <small>{user.nama} · {user.jabatan}</small>
          </div>
        </div>
        <button type="button" className="btn-keluar" onClick={onKeluar}>Keluar</button>
      </header>

      <nav className="bottom-nav">
        {user.akses.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? 'active' : ''}
            onClick={() => onTabChange(tab)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={MENU_TAB[tab].ikon} />
            </svg>
            <span>{MENU_TAB[tab].label}</span>
            {tab === 'DAPUR' && jumlahAntrean > 0 && <b>{jumlahAntrean}</b>}
          </button>
        ))}
      </nav>
    </>
  );
}