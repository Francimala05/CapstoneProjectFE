import React, { useCallback, useEffect, useRef, useState } from "react";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";
import "../assets/styles/CaroselloFoto.css";
import PanuozzoForno from "../assets/images/PanuozzoForno.jpg";
import PizzaMargherita from "../assets/images/PizzaMargherita.jpg";
import PizzaSpeciale from "../assets/images/PizzaSpeciale.jpg";
import Carosello1 from "../assets/images/Carosello1.jpg";
import Carosello2 from "../assets/images/Carosello2.jpg";
import PizzaNerano from "../assets/images/PizzaNerano.jpg";

const FOTO_HOME = [
  {
    src: PizzaMargherita,
    alt: "Pizza margherita con pomodoro, mozzarella e basilico",
    didascalia: "La regina Margherita",
  },
  {
    src: PanuozzoForno,
    alt: "Panuozzo Capri appena sfornato davanti al forno acceso",
    didascalia: "Panuozzo Capri",
  },
  {
    src: PizzaSpeciale,
    alt: "Pizza Siciliana con melanzane e salsiccia",
    didascalia: "Pizza Siciliana",
  },
  {
    src: Carosello1,
    alt: "Pizza Vulcano appena sfornata",
    didascalia: "Pizza Vulcano",
  },
  {
    src: Carosello2,
    alt: "Pizza Napoletana pronta da servire",
    didascalia: "Pizza Napoletana",
  },
  {
    src: PizzaNerano,
    alt: "Pizza Nerano con zucchine, pancetta e scaglie di formaggio",
    didascalia: "Pizza Nerano",
  },
];

const INTERVALLO_AUTOPLAY = 4000;

function CaroselloFoto({ titolo = "Dal nostro forno", foto = FOTO_HOME, adattivo = false }) {
  const [indice, setIndice] = useState(0);
  const [inPausa, setInPausa] = useState(false);
  // Solo carosello adattivo: rapporto naturale (larghezza/altezza) di ogni
  // foto e larghezza della pista, per far seguire al contenitore l'altezza
  // della foto corrente senza spazi neri né tagli.
  const [rapporti, setRapporti] = useState({});
  const [larghezzaPista, setLarghezzaPista] = useState(0);
  const pistaRef = useRef(null);
  const indiceRef = useRef(0);
  const scorrimentoProgrammatico = useRef(false);

  useEffect(() => {
    if (!adattivo || !pistaRef.current) return undefined;
    const pista = pistaRef.current;
    const aggiorna = () => setLarghezzaPista(pista.clientWidth);
    aggiorna();
    const osservatore = new ResizeObserver(aggiorna);
    osservatore.observe(pista);
    return () => osservatore.disconnect();
  }, [adattivo]);

  const rapportoCorrente = rapporti[indice];
  const altezzaPista =
    adattivo && rapportoCorrente && larghezzaPista
      ? larghezzaPista / rapportoCorrente
      : undefined;

  const vaiA = useCallback((nuovoIndice, comportamento = "smooth") => {
    const pista = pistaRef.current;
    const totale = foto.length;
    const destinazione = ((nuovoIndice % totale) + totale) % totale;
    indiceRef.current = destinazione;
    setIndice(destinazione);
    if (pista) {
      scorrimentoProgrammatico.current = true;
      pista.scrollTo({
        left: destinazione * pista.clientWidth,
        behavior: comportamento,
      });
      window.setTimeout(() => {
        scorrimentoProgrammatico.current = false;
      }, 700);
    }
  }, []);

  // Autoplay ogni ~4s, mai con prefers-reduced-motion o mentre è in pausa
  useEffect(() => {
    if (inPausa) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      vaiA(indiceRef.current + 1);
    }, INTERVALLO_AUTOPLAY);
    return () => window.clearInterval(timer);
  }, [inPausa, vaiA]);

  // Sincronizza puntini e indice quando l'utente scorre/swipa a mano
  const onScroll = () => {
    const pista = pistaRef.current;
    if (!pista || scorrimentoProgrammatico.current) return;
    const nuovo = Math.round(pista.scrollLeft / pista.clientWidth);
    if (nuovo !== indiceRef.current) {
      indiceRef.current = nuovo;
      setIndice(nuovo);
    }
  };

  return (
    <section className="carosello-sezione reveal" aria-label={`Foto: ${titolo}`}>
      <h2 className="carosello-titolo">{titolo}</h2>

      <div
        className="carosello"
        onMouseEnter={() => setInPausa(true)}
        onMouseLeave={() => setInPausa(false)}
        onFocus={() => setInPausa(true)}
        onBlur={() => setInPausa(false)}
        onTouchStart={() => setInPausa(true)}
        onTouchEnd={() => setInPausa(false)}
      >
        <div
          className={`carosello-pista${adattivo ? " carosello-pista-adattiva" : ""}`}
          ref={pistaRef}
          onScroll={onScroll}
          aria-live="off"
          style={altezzaPista ? { height: `${altezzaPista}px` } : undefined}
        >
          {foto.map((f, i) => (
            <figure className="carosello-slide" key={`${f.alt}-${i}`}>
              <img
                src={f.src}
                alt={f.alt}
                className={`carosello-foto${f.intera ? " carosello-foto-intera" : ""}${adattivo ? " carosello-foto-adattiva" : ""}`}
                loading={i === 0 ? "eager" : "lazy"}
                draggable="false"
                onLoad={
                  adattivo
                    ? (e) => {
                        const { naturalWidth, naturalHeight } = e.currentTarget;
                        if (naturalWidth && naturalHeight) {
                          setRapporti((prev) =>
                            prev[i] === naturalWidth / naturalHeight
                              ? prev
                              : { ...prev, [i]: naturalWidth / naturalHeight }
                          );
                        }
                      }
                    : undefined
                }
              />
              {f.didascalia && (
                <figcaption className="carosello-didascalia">
                  {f.didascalia}
                </figcaption>
              )}
            </figure>
          ))}
        </div>

        <button
          type="button"
          className="carosello-freccia carosello-freccia-sinistra"
          onClick={() => vaiA(indiceRef.current - 1)}
          aria-label="Foto precedente"
        >
          <BsChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="carosello-freccia carosello-freccia-destra"
          onClick={() => vaiA(indiceRef.current + 1)}
          aria-label="Foto successiva"
        >
          <BsChevronRight aria-hidden="true" />
        </button>
      </div>

      <div className="carosello-puntini" role="tablist" aria-label="Scegli la foto">
        {foto.map((f, i) => (
          <button
            key={`${f.alt}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === indice}
            aria-label={`Vai alla foto ${i + 1}: ${f.didascalia || f.alt}`}
            className={`carosello-puntino${i === indice ? " attivo" : ""}`}
            onClick={() => vaiA(i)}
          />
        ))}
      </div>
    </section>
  );
}

export default CaroselloFoto;
