export type Tab = 'KASIR' | 'DAPUR' | 'OWNER';

export interface Pegawai {
  nama: string;
  jabatan: string;
  akses: Tab[];
}

export const PEGAWAI: Pegawai[] = [
  { nama: 'Zayy', jabatan: 'Owner & Kasir', akses: ['KASIR', 'DAPUR', 'OWNER'] },
  { nama: 'Paisal', jabatan: 'Barista', akses: ['DAPUR'] },
  { nama: 'Mawardi', jabatan: 'Dapur', akses: ['DAPUR'] },
  { nama: 'Ipah', jabatan: 'Dapur', akses: ['DAPUR'] },
];