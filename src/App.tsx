// src/App.tsx
import { useState } from 'react';
import { MENU_PROFITCO } from './data/menuData';
import { useKasirLogic } from './hooks/useKasirLogic';
import Header from './components/Header';
import Footer from './components/Footer';
import KasirView from './components/KasirView';
import DapurView from './components/DapurView';
import OwnerView from './components/OwnerView';
import './App.css';
import LoginView from './components/LoginView';
import { PEGAWAI, type Pegawai, type Tab } from './data/pegawaiData';
import NotifAntar from './components/NotifAntar';

export default function App() {
  const [user, setUser] = useState<Pegawai | null>(
    () => PEGAWAI.find((p) => p.nama === sessionStorage.getItem('notalog_user')) ?? null
  );
  const [activeTab, setActiveTab] = useState<Tab>(user?.akses[0] ?? 'KASIR');
  const kasir = useKasirLogic();

  const login = (p: Pegawai) => {
    sessionStorage.setItem('notalog_user', p.nama);
    setUser(p);
    setActiveTab(p.akses[0]);
  };
  const keluar = () => {
    sessionStorage.removeItem('notalog_user');
    setUser(null);
  };

  if (!user) return <LoginView onLogin={login} />;

  return (
    <div className="container">
      <Header
        activeTab={activeTab}
        jumlahAntrean={kasir.antreanAktif.length}
        onTabChange={setActiveTab}
        user={user}
        onKeluar={keluar}
      />

        <NotifAntar orders={kasir.orders} onDiantar={kasir.tandaiDiantar} />

        {activeTab === 'KASIR' && (
        <KasirView
          menuList={MENU_PROFITCO}
          cart={kasir.cart}
          namaPelanggan={kasir.namaPelanggan}
          nomorAntreanBerikutnya={kasir.nomorAntreanBerikutnya}
          onNamaChange={kasir.setNamaPelanggan}
          onTambahCart={kasir.tambahKeKeranjang}
          onKurangiCart={kasir.kurangiDariKeranjang}
          onTambahQty={kasir.tambahQty}
          onUbahAddOn={kasir.ubahAddOn}
                    onBuatPesanan={(bayar) => kasir.buatPesanan({ ...bayar, kasir: user.nama })}
          info={kasir.info}
          onInfoChange={kasir.setInfo}
        />
      )}

            {activeTab === 'DAPUR' && (
        <DapurView
          antreanAktif={kasir.antreanAktif}
          onUbahStatus={kasir.ubahStatusPesanan}
          onBatal={kasir.batalkanPesanan}
        />
      )}

      {activeTab === 'OWNER' && (
        <OwnerView orders={kasir.orders} onBatal={kasir.batalkanPesanan} />
      )}
      <Footer />
    </div>
  );
}
