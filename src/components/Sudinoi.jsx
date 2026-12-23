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

  // Linea che si riempie e punto luminoso che scende con lo scroll:
  // il progresso segue la "posizione di lettura" (60% dell'altezza schermo).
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
    const aggiorna = () => {
      raf = null;
      const rect = timeline.getBoundingClientRect();
      const lettura = window.innerHeight * 0.6;
      const progresso = Math.min(1, Math.max(0, (lettura - rect.top) / rect.height));
      timeline.style.setProperty("--progresso", String(progresso));
      const puntoY = progresso * rect.height;
      timeline.querySelectorAll(".tappa").forEach((tappa) => {
        tappa.classList.toggle("raggiunta", tappa.offsetTop + 20 <= puntoY);
      });
    };
    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(aggiorna);
    };
    aggiorna();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="sudinoi">
      <h1 className="text-warning mb-5">Su di noi!</h1>
      <div className="timeline" ref={timelineRef}>
        <span className="timeline-progresso" aria-hidden="true" />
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
