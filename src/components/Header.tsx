import { TOKO_CONFIG } from '../config/tokoConfig';

interface HeaderProps {
  activeTab: 'KASIR' | 'DAPUR' | 'OWNER';
  jumlahAntrean: number;
  onTabChange: (tab: 'KASIR' | 'DAPUR' | 'OWNER') => void;
}

export default function Header({
  activeTab,
  jumlahAntrean,
  onTabChange,
}: HeaderProps) {
  return (
    <header className="header">
      <h1>
        {TOKO_CONFIG.ikonUsaha} Kasir {TOKO_CONFIG.namaUsaha}
      </h1>
      <nav className="nav-tabs">
        <button
          className={activeTab === 'KASIR' ? 'active' : ''}
          onClick={() => onTabChange('KASIR')}
        >
          1. Kasir
        </button>
        <button
          className={activeTab === 'DAPUR' ? 'active' : ''}
          onClick={() => onTabChange('DAPUR')}
        >
          2. Dapur ({jumlahAntrean})
        </button>
        <button
          className={activeTab === 'OWNER' ? 'active' : ''}
          onClick={() => onTabChange('OWNER')}
        >
          3. Owner
        </button>
      </nav>
    </header>
  );
}
