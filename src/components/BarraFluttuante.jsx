import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BsCalendarCheck, BsJournalText, BsTelephone } from "react-icons/bs";

/**
 * Barra azioni fissa in basso, solo mobile (<992px via CSS).
 * Appare dopo ~300px di scroll.
 */
function BarraFluttuante() {
  const [visibile, setVisibile] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisibile(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const apriPrenotazione = () =>
    window.dispatchEvent(new CustomEvent("apri-prenotazione"));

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
      <Link className="barra-azione" to="/menù">
        <BsJournalText />
        Menù
      </Link>
      <button
        type="button"
        className="barra-azione barra-azione-prenota"
        onClick={apriPrenotazione}
      >
        <BsCalendarCheck />
        Prenota
      </button>
    </nav>
  );
}

export default BarraFluttuante;
