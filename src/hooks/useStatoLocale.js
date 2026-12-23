import { useCallback, useEffect, useState } from "react";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8085";

/**
 * Stato chiusura manuale del locale dal backend.
 * Ritorna { chiusoManualmente: boolean|null, ricarica }.
 * null = non ancora noto / endpoint non risponde: chi usa fa fallback agli orari.
 */
export default function useStatoLocale() {
  const [chiusoManualmente, setChiusoManualmente] = useState(null);

  const ricarica = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/api/stato-locale`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setChiusoManualmente(Boolean(data.chiusoManualmente));
    } catch {
      setChiusoManualmente(null);
    }
  }, []);

  useEffect(() => {
    ricarica();
    const id = setInterval(ricarica, 60 * 1000);
    return () => clearInterval(id);
  }, [ricarica]);

  return { chiusoManualmente, ricarica };
}
