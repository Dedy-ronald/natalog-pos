import type { Order } from '../types/kasir';

interface Props {
  orders: Order[];
  onDiantar: (id: string) => void;
}

export default function NotifAntar({ orders, onDiantar }: Props) {
  const siap = orders.filter((o) => o.status === 'SELESAI' && o.diantar === false);

  return (
    <div role="status">
      {siap.map((o) => (
        <div key={o.id} className="notif">
          <span>
            🔔 <strong>#{o.nomorAntrean} {o.namaPelanggan}</strong> siap
            {o.tipeLayanan === 'TAKE_AWAY' ? ' (take away)' : `, meja ${o.nomorMeja || '-'}`}
          </span>
          <button type="button" onClick={() => onDiantar(o.id)}>Sudah diantar</button>
        </div>
      ))}
    </div>
  );
}