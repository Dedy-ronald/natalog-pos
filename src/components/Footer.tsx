import { TOKO_CONFIG } from '../config/tokoConfig';

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        Sistem Kasir Digital • Powered by{' '}
        <strong>{TOKO_CONFIG.brandSistem}</strong>
      </p>
    </footer>
  );
}
