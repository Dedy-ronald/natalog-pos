import { useState } from 'react';
import { MENU_PROFITCO } from './data/menuData';
import { useKasirLogic } from './hooks/useKasirLogic';
import Header from './components/Header';
import Footer from './components/Footer';
import KasirView from './components/KasirView';
import DapurView from './components/DapurView';
import OwnerView from './components/OwnerView';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState<'KASIR' | 'DAPUR' | 'OWNER'>('KASIR');
  const kasir = useKasirLogic();

  return (
    <div className="container">
      <Header
        activeTab={activeTab}
        jumlahAntrean={kasir.antreanAktif.length}
        onTabChange={setActiveTab}
      />

      {activeTab === 'KASIR' && (
        <KasirView
          menuList={MENU_PROFITCO}
          cart={kasir.cart}
          namaPelanggan={kasir.namaPelanggan}
          nomorAntreanBerikutnya={kasir.orders.length + 1}
          onNamaChange={kasir.setNamaPelanggan}
          onTambahCart={kasir.tambahKeKeranjang}
          onKurangiCart={kasir.kurangiDariKeranjang}
          onBuatPesanan={kasir.buatPesanan}
          onTambahQty={kasir.tambahQty}
          onUbahAddOn={kasir.ubahAddOn}
          info={kasir.info}
          onInfoChange={kasir.setInfo}
        />
      )}

      {activeTab === 'DAPUR' && (
        <DapurView
          antreanAktif={kasir.antreanAktif}
          onUbahStatus={kasir.ubahStatusPesanan}
        />
      )}

      {activeTab === 'OWNER' && (
        <OwnerView
          pesananSelesai={kasir.pesananSelesai}
          onResetHarian={kasir.resetHarian}
        />
      )}

      <Footer />
    </div>
  );
}
