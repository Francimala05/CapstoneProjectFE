import React from "react";
import { Link } from "react-router-dom";
import "../assets/styles/HomePage.css";
import PanuozzoSpeciale from "../assets/images/PanuozzoSpeciale.jpg";
import InterruttoreLocale from "./InterruttoreLocale";
import CaroselloFoto from "./CaroselloFoto";
import BadgeApertura from "./BadgeApertura";
import useReveal from "../hooks/useReveal";
import { isProprietario } from "../utils/auth";

function HomePage() {
  useReveal();
  const proprietario = isProprietario();
  const nomiProprietari = { Francimala05: "Francesco", Leomala: "Leandro", Azzurranap: "Azzurra" };
  const nomeProprietario = nomiProprietari[localStorage.getItem("username")] || localStorage.getItem("username");

  return (
    <>
    <section className="hero">
      <div className="hero-foto-wrap" aria-hidden="true">
        <img src={PanuozzoSpeciale} alt="" className="hero-foto" />
      </div>
      <div className="hero-overlay" />
      <div className="hero-contenuto">
        <BadgeApertura />
        {proprietario && nomeProprietario && (
          <p className="hero-ciao-proprietario">Ciao, {nomeProprietario}</p>
        )}
        <h1 className="hero-titolo">
          Dal panuozzo alla pizza, il gusto è sempre una questione di{" "}
          <span>dettagli.</span>
        </h1>
        <div className="hero-cta">
          {proprietario ? (
            <>
              <Link to="/gestione-menu" className="btn-cta btn-cta-menu">
                Gestione Menù
              </Link>
              <Link to="/prenotazioni" className="btn-cta btn-cta-prenota">
                Prenotazioni
              </Link>
            </>
          ) : (
            <>
              <Link to="/menù" className="btn-cta btn-cta-menu">
                Vedi il menù
              </Link>
              <Link to="/prenota" className="btn-cta btn-cta-prenota">
                Prenota un tavolo
              </Link>
            </>
          )}
        </div>
        {proprietario && (
          <div className="hero-interruttore">
            <InterruttoreLocale id="interruttore-chiusura-home" />
          </div>
        )}
      </div>
    </section>
    {!proprietario && <CaroselloFoto />}
    </>
  );
}

export default HomePage;
