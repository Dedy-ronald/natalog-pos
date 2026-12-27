const JAM_GANTI_HARI = 3;

export function tanggalKerja(waktu: Date = new Date()): string {
  const geser = new Date(waktu.getTime() - JAM_GANTI_HARI * 60 * 60 * 1000);
  const tahun = geser.getFullYear();
  const bulan = String(geser.getMonth() + 1).padStart(2, '0');
  const hari = String(geser.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${hari}`;
}