import React, { useEffect, useState } from "react";
import { isProprietario } from "../utils/auth";
import { Link, useLocation } from "react-router-dom";
import { BsCalendarCheck, BsJournalText, BsTelephone } from "react-icons/bs";

/**
 * Barra azioni fissa in basso, solo mobile (<992px via CSS).
 * Appare dopo ~300px di scroll.
 */
function BarraFluttuante() {
  const [visibile, setVisibile] = useState(false);
  const proprietario = isProprietario();
  const location = useLocation();
  const vaiSuSeStessa = (path) => (e) => { if (decodeURIComponent(location.pathname) === path) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); } };

  useEffect(() => {
    const onScroll = () => setVisibile(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (proprietario) return null;

  return (
    <nav
      className={`barra-fluttuante ${visibile ? "visibile" : ""}`}
      aria-label="Azioni rapide"
      aria-hidden={!visibile}
    >
      <a className="barra-azione" href="tel:+390819759774">
        <BsTelephone />
        Chiama
      </a>
      <Link className="barra-azione" to="/menù" onClick={vaiSuSeStessa("/menù")}>
        <BsJournalText />
        Menù
      </Link>
      <Link className="barra-azione barra-azione-prenota" to="/prenota" onClick={vaiSuSeStessa("/prenota")}>
        <BsCalendarCheck />
        Prenota
      </Link>
    </nav>
  );
}

export default BarraFluttuante;
