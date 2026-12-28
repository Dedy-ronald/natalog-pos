import type { InfoPesanan } from '../types/kasir';

interface Props {
  info: InfoPesanan;
  onChange: (info: InfoPesanan) => void;
}

export default function InfoPesananForm({ info, onChange }: Props) {
  return (
    <div>
      <div className="addon-list">
        {(['DINE_IN', 'TAKE_AWAY'] as const).map((tipe) => (
          <button
            key={tipe}
            type="button"
            className={`cat-btn ${info.tipeLayanan === tipe ? 'active' : ''}`}
            onClick={() => onChange({ ...info, tipeLayanan: tipe })}
          >
            {tipe === 'DINE_IN' ? 'Dine-in' : 'Take away'}
          </button>
        ))}
      </div>

      {info.tipeLayanan === 'DINE_IN' && (
        <input
          type="text"
          placeholder="Nomor meja"
          value={info.nomorMeja}
          onChange={(e) => onChange({ ...info, nomorMeja: e.target.value })}
          required
        />
      )}

      <input
        type="text"
        placeholder="Catatan (misal: less sugar)"
        value={info.catatan}
        onChange={(e) => onChange({ ...info, catatan: e.target.value })}
      />
    </div>
  );
}