import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BsGeoAlt, BsTelephone, BsWatch } from "react-icons/bs";
import "../assets/styles/HomePage.css";
import PanuozzoSpeciale from "../assets/images/PanuozzoSpeciale.jpg";
import { statoApertura } from "../utils/orari";
import useReveal from "../hooks/useReveal";

function BadgeApertura() {
  const [stato, setStato] = useState(() => statoApertura());

  useEffect(() => {
    const id = setInterval(() => setStato(statoApertura()), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p
      className={`badge-apertura ${stato.aperto ? "aperto" : "chiuso"}`}
      role="status"
    >
      <span className="badge-pallino" aria-hidden="true" />
      {stato.testo}
    </p>
  );
}

function HomePage() {
  useReveal();

  const apriPrenotazione = () =>
    window.dispatchEvent(new CustomEvent("apri-prenotazione"));

  return (
    <>
      <section
        className="hero"
        style={{ backgroundImage: `url(${PanuozzoSpeciale})` }}
      >
        <div className="hero-overlay" />
        <div className="hero-contenuto">
          <BadgeApertura />
          <h1 className="hero-titolo">
            Dal panuozzo alla pizza, il gusto è sempre una questione di{" "}
            <span>dettagli.</span>
          </h1>
          <div className="hero-cta">
            <Link to="/menù" className="btn-cta btn-cta-menu">
              Vedi il menù
            </Link>
            <button
              type="button"
              className="btn-cta btn-cta-prenota"
              onClick={apriPrenotazione}
            >
              Prenota un tavolo
            </button>
          </div>
          <a className="hero-telefono" href="tel:+390819759774">
            <BsTelephone className="me-2" />
            Chiama 081 975 9774
          </a>
        </div>
      </section>

      <section className="striscia-info reveal" aria-label="Informazioni utili">
        <div className="info-voce">
          <BsGeoAlt />
          <span>Via Roma 120-122, Gragnano (NA)</span>
        </div>
        <div className="info-voce">
          <BsWatch />
          <span>
            Lun, Mer–Dom 16:00–00:00 · Sab 15:30–01:00 · Martedì chiuso
          </span>
        </div>
        <div className="info-voce">
          <BsTelephone />
          <a href="tel:+390819759774">081 975 9774</a>
        </div>
      </section>
    </>
  );
}

export default HomePage;
