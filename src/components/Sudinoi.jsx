import React, { useEffect, useRef } from "react";
import "../assets/styles/Sudinoi.css";
import FotoStory from "../assets/images/PizzaPazzaStory1.jpg";
import FotoFamily from "../assets/images/FotoFamily.jpg";
import useReveal from "../hooks/useReveal";

const TAPPE = [
  {
    anno: "Anni '50",
    titolo: "Luigi “o' furnar”",
    immagine: FotoStory,
    alt: "Foto Storica",
    testo: (
      <>
        Cultura, tradizione, storia e gusto segnano tutta la nostra bella
        Italia. In ogni angolo si respirano nuovi odori e tradizioni. Tra i
        Monti Lattari c'è una città unica che si differenzia per i suoi nuovi e
        vecchi sapori: Gragnano. Situata nel cuore della costiera sorrentina,
        Gragnano ha radici storiche che risalgono all'epoca romana e, oltre a
        essere la capitale europea della pasta, è famosa anche per il suo Vino
        DOC, rosso frizzante, che viene prodotto nelle colline intorno alla
        città. Lì, proprio al centro di Gragnano, a fianco delle più rinomate
        piccole fabbriche di pasta artigianale, che ancora resistono sul
        territorio, troverete pane, pizza e panuozzo per i vostri denti. La
        famiglia Malafronte è composta da maestri fornai e panificatori, fin
        dagli inizi degli anni '50 a Gragnano. Luigi Malafronte, conosciuto
        come "Luigi o' furnar", è stato uno dei primi a iniziare il lavoro in
        pizzeria.
      </>
    ),
  },
  {
    anno: "1968",
    titolo: "La prima pizzeria in piazza Amendola",
    immagine: FotoFamily,
    alt: "Foto di Famiglia",
    testo: (
      <>
        Una delle prime pizzerie (1968) di Gragnano era situata in piazza
        Amendola (oggi Via Tommaso Sorrentino). Già da piccoli, all'età di 7
        anni, tutti i fratellini e le sorelline venivano introdotti dal papà
        nel mondo della farina. A volte questi piccoli si riposavano
        addirittura sui sacchi di farina.
      </>
    ),
  },
  {
    anno: "Il Panuozzo",
    titolo: "Nasce il Panuozzo",
    testo: (
      <>
        È stato anche lui ad ideare quello che sarà poi conosciuto nella zona e
        oltre i confini come il Panuozzo, un leggero pezzo di pane cotto nel
        forno a legna. Prese un pezzo di pane detto "Cafone", lo aprì e
        all'interno lo farcì con sugna e lardo, ricuocendolo nel forno,
        facendogli prendere un sapore croccante e morbido al tempo stesso.
      </>
    ),
  },
  {
    anno: "Oggi",
    titolo: "Leandro e Pizza Pazza a Via Roma",
    testo: (
      <>
        Tra nostalgia e tradizione, uno dei suoi nipoti,{" "}
        <b>Leandro Malafronte</b>, con la sua "Pizza Pazza", cerca di ammaliare
        palati in cerca di fantasia, gusto e passione.
      </>
    ),
  },
];

function Sudinoi() {
  useReveal();
  const timelineRef = useRef(null);

  // UNA sola palla che parte dal punto di inizio in cima alla timeline e
  // scende fluida con lo scroll (lerp con rAF): all'apertura della pagina
  // parte dall'alto anche se la pagina è già scrollata, poi segue la lettura.
  // Ai punti di intersezione (le tappe) la palla si ingrandisce e si accende
  // diventando tutt'uno col punto, poi torna normale proseguendo.
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return undefined;
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ridotto) {
      timeline.style.setProperty("--progresso", "1");
      timeline.querySelectorAll(".tappa").forEach((t) => t.classList.add("raggiunta"));
      return undefined;
    }
    let raf = null;
    let corrente = 0; // parte sempre dal punto di inizio, in alto
    let obiettivo = 0;
    let ingresso = true; // discesa iniziale più lenta, dall'alto alla lettura
    const calcolaObiettivo = () => {
      const rect = timeline.getBoundingClientRect();
      const lettura = window.innerHeight * 0.6;
      obiettivo = Math.min(1, Math.max(0, (lettura - rect.top) / rect.height));
    };
    const applica = () => {
      timeline.style.setProperty("--progresso", String(corrente));
      // La corsa va dal punto di inizio (18px dall'alto) al fondo della linea.
      const inizio = 18;
      const fine = timeline.offsetHeight - 18;
      const puntoY = inizio + corrente * (fine - inizio);
      timeline.style.setProperty("--punto-y", `${puntoY}px`);
      // Fusione coi punti di intersezione: vicino a una tappa la palla
      // cresce e si accende in modo continuo (0 lontano, 1 sul punto).
      let fusione = 0;
      timeline.querySelectorAll(".tappa").forEach((tappa) => {
        const punto = tappa.querySelector(".tappa-punto");
        const centro = tappa.offsetTop + punto.offsetTop + punto.offsetHeight / 2;
        const distanza = Math.abs(puntoY - centro);
        fusione = Math.max(fusione, Math.max(0, 1 - distanza / 90));
        tappa.classList.toggle("raggiunta", centro <= puntoY);
        tappa.classList.toggle("fusa", distanza < 45);
      });
      timeline.style.setProperty("--fusione", String(fusione * fusione * (3 - 2 * fusione)));
    };
    const passo = () => {
      raf = null;
      corrente += (obiettivo - corrente) * (ingresso ? 0.05 : 0.12);
      if (Math.abs(obiettivo - corrente) < 0.0005) {
        corrente = obiettivo;
        ingresso = false;
      }
      applica();
      if (corrente !== obiettivo) raf = requestAnimationFrame(passo);
    };
    const avvia = () => {
      calcolaObiettivo();
      if (raf === null) raf = requestAnimationFrame(passo);
    };
    calcolaObiettivo();
    applica(); // palla sul punto di inizio, in alto
    raf = requestAnimationFrame(passo); // poi scende fino alla posizione di lettura
    window.addEventListener("scroll", avvia, { passive: true });
    window.addEventListener("resize", avvia);
    return () => {
      window.removeEventListener("scroll", avvia);
      window.removeEventListener("resize", avvia);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="sudinoi">
      <h1 className="text-warning mb-5">Su di noi!</h1>
      <div className="timeline" ref={timelineRef}>
        <span className="timeline-progresso" aria-hidden="true" />
        <span className="timeline-inizio" aria-hidden="true" />
        <span className="timeline-punto-mobile" aria-hidden="true" />
        {TAPPE.map((tappa) => (
          <article key={tappa.anno} className="tappa reveal">
            <span className="tappa-punto" aria-hidden="true" />
            <div className="tappa-contenuto">
              <p className="tappa-anno">{tappa.anno}</p>
              <h2 className="tappa-titolo">{tappa.titolo}</h2>
              {tappa.immagine && (
                <img
                  src={tappa.immagine}
                  alt={tappa.alt}
                  className="tappa-immagine"
                  loading="lazy"
                />
              )}
              <p className="tappa-testo">{tappa.testo}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Sudinoi;
