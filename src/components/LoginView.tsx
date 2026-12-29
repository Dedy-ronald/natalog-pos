import { useState } from 'react';
import { PEGAWAI, type Pegawai } from '../data/pegawaiData';
import { TOKO_CONFIG } from '../config/tokoConfig';

export default function LoginView({ onLogin }: { onLogin: (p: Pegawai) => void }) {
  const [dipilih, setDipilih] = useState<Pegawai | null>(null);
  const [pin, setPin] = useState('  ');
  const [pin2, setPin2] = useState('');
  const [pesan, setPesan] = useState('');

  const kunci = `notalog_pin_${dipilih?.nama}`;
  const pinTersimpan = dipilih ? localStorage.getItem(kunci) : null;

  const masuk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dipilih) return;
    if (!pinTersimpan) {
        if (pin.length < 4) return setPesan('PIN minimal 4 karakter');
    if (pin !== pin2) return setPesan('Kedua PIN tidak sama');
      localStorage.setItem(kunci, pin);
    } else if (pin !== pinTersimpan) {
      setPin('');
      return setPesan('PIN salah, coba lagi');
    }
    onLogin(dipilih);
  };

  return (
    <main className="login">
      <div className="login-box">
        <img src={TOKO_CONFIG.logo} alt="Logo" />
        <h2>Siapa yang bertugas?</h2>
        <div className="addon-list">
          {PEGAWAI.map((p) => (
            <button
              key={p.nama}
              type="button"
              className={`cat-btn ${dipilih?.nama === p.nama ? 'active' : ''}`}
              onClick={() => { setDipilih(p); setPin(''); setPin2('');setPesan(''); }}
            >
              {p.nama} · {p.jabatan}
            </button>
          ))}
        </div>
        {dipilih && (
          <form onSubmit={masuk}>
            {pesan && <div className="peringatan" role="alert">⚠ {pesan}</div>}
            <input
              type="password"
              className="search-input"
              placeholder={pinTersimpan ? 'Masukkan PIN' : 'Buat PIN baru'}
              value={pin}
              onChange={(e) => { setPin(e.target.value); setPesan(''); }}
            />
            {!pinTersimpan && (
              <input
                type="password"
                className="search-input"
                placeholder="Ulangi PIN baru"
                value={pin2}
                onChange={(e) => setPin2(e.target.value)}
              />
            )}
            <button type="submit" className="btn-primary">Masuk</button>
          </form>
        )}
      </div>
    </main>
  );
}