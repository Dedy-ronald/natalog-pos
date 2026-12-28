import { useState, useEffect } from 'react';

export function useStokHabis() {
  const [habis, setHabis] = useState<number[]>(() => {
    const saved = localStorage.getItem('notalog_habis');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('notalog_habis', JSON.stringify(habis));
  }, [habis]);

  const ubahHabis = (id: number) => {
    setHabis((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return { habis, ubahHabis };
}