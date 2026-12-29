import type { KategoriMenu } from '../types/kasir';

export interface AddOn {
  id: string;
  nama: string;
  harga: number;
  kategori: KategoriMenu[];
}

export const DAFTAR_ADDON: AddOn[] = [
  {
    id: 'saos-mentai',
    nama: 'Saos Mentai',
    harga: 5000,
    kategori: ['Risol', 'Snacks', 'Mie & Nasi', 'Rice Bowl'],
  },
  {
    id: 'extra-ice',
    nama: 'Extra Ice',
    harga: 2000,
    kategori: [
      'Kopi',
      'Non Coffee',
      'Mineral & Tea',
      'Mocktail Coffee',
      'Mocktail Non Coffee',
    ],
  },
];

export function addOnUntuk(kategori: KategoriMenu): AddOn[] {
  return DAFTAR_ADDON.filter((addOn) => addOn.kategori.includes(kategori));
}