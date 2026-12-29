import type { Order } from '../types/kasir';
import type { Pengeluaran } from '../hooks/usePengeluaran';

const sel = (nilai: string | number) => {
  let teks = String(nilai);
  if (typeof nilai === 'string' && /^[=+\-@]/.test(teks)) teks = `'${teks}`;
  return `"${teks.replace(/"/g, '""')}"`;
};

export function unduhCsv(periode: string, pesanan: Order[], biaya: Pengeluaran[]) {
  const baris = [
    ['Jenis', 'Tanggal', 'Waktu', 'Nama/Keterangan', 'Item', 'Bayar', 'Status', 'Nominal'],
    ...pesanan.map((o) => [
      'Pesanan',
      o.tanggal ?? '',
      o.waktu,
      o.namaPelanggan,
      o.items
        .map((i) => `${i.qty}x ${i.nama}${(i.addOns ?? []).map((a) => ` + ${a.nama}`).join('')}`)
        .join(', '),
      o.metodeBayar ?? '',
      o.status === 'BATAL' ? `BATAL: ${o.alasanBatal}` : 'SAH',
      o.total,
    ]),
    ...biaya.map((p) => ['Pengeluaran', p.tanggal, '', p.keterangan, '', '', '', p.nominal]),
  ];

  const isi = '\uFEFF' + baris.map((b) => b.map(sel).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `notalog-${periode}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}