import { useState, useEffect } from 'react';
import { tanggalKerja } from '../utils/tanggal';

export interface Pengeluaran {
  id: string;
  tanggal: string;
  keterangan: string;
  nominal: number;
}

export function usePengeluaran() {
  const [daftar, setDaftar] = useState<Pengeluaran[]>(() => {
    const saved = localStorage.getItem('notalog_pengeluaran');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('notalog_pengeluaran', JSON.stringify(daftar));
  }, [daftar]);

  const tambah = (keterangan: string, nominal: number) =>
    setDaftar((prev) => [
      ...prev,
      { id: Date.now().toString(), tanggal: tanggalKerja(), keterangan, nominal },
    ]);

  const hapus = (id: string) => setDaftar((prev) => prev.filter((p) => p.id !== id));

  return { daftar, tambah, hapus };
}