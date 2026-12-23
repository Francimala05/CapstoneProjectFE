import React, { useEffect, useState } from "react";
import "../assets/styles/Menu.css";
import { Spinner } from "react-bootstrap";
import { CaretDownFill, CaretRightFill } from "react-bootstrap-icons";

const prezzo = (v) => `€${Number(v).toFixed(2)}`;
const CACHE_KEY = "pizzapazza-menu-cache-v2";

function raggruppa(items) {
  return Object.values(
    items.reduce((acc, item) => {
      if (!acc[item.name]) {
        acc[item.name] = { name: item.name, toppings: item.toppings || [], formati: {} };
      }
      const formato = item.formato === "650g" ? "700g" : item.formato;
      acc[item.name].formati[formato] = item.price;
      return acc;
    }, {})
  );
}

// Bibite/birre/vini: una riga per nome, formati e prezzi affiancati
// (formato vuoto = solo prezzo, es. vini).
function raggruppaBibite(items) {
  const gruppi = new Map();
  items.forEach((item) => {
    if (!gruppi.has(item.name)) gruppi.set(item.name, { name: item.name, varianti: [] });
    gruppi.get(item.name).varianti.push({ formato: item.formato || "", price: item.price });
  });
  gruppi.forEach((g) => g.varianti.sort((a, b) => Number(a.price) - Number(b.price)));
  // Ordine richiesto: prima acqua, poi gassate, poi birre, poi vini.
  // Birre e vini ordinati per prezzo crescente (prezzo minimo del gruppo);
  // la Tuborg alla spina resta sempre l'ultima birra.
  const categoria = (nome) => {
    const n = nome.toLowerCase();
    if (n.includes("acqua")) return 0;
    if (n.includes("vino")) return 3;
    if (n.includes("tuborg") || n.includes("spina")) return 2.5; // Tuborg ultima birra
    if (n.includes("birra")) return 2;
    return 1; // gassate e altre bibite
  };
  const prezzoMin = (g) => Math.min(...g.varianti.map((v) => Number(v.price)));
  return [...gruppi.values()]
    .map((g, i) => [categoria(g.name), i, g])
    .sort((a, b) => {
      if (a[0] !== b[0]) return a[0] - b[0];
      if (a[0] === 2 || a[0] === 3) return prezzoMin(a[2]) - prezzoMin(b[2]) || a[1] - b[1];
      return a[1] - b[1];
    })
    .map(([, , g]) => g);
}

function Prezzi({ prezzi }) {
  return (
    <div className="prodotto-prezzi">
      {prezzi.map(([formato, valore]) => (
        <span key={formato || "prezzo"} className="prezzo-blocco">
          {formato ? <span className="prezzo-etichetta">{formato}</span> : null}
          <span className="prodotto-prezzo">
            {valore != null && Number(valore) > 0 ? prezzo(valore) : "–"}
          </span>
        </span>
      ))}
    </div>
  );
}

// Due zone: sinistra nome + ingredienti sotto, destra prezzi.
function RigaProdotto({ nome, ingredienti, prezzi }) {
  return (
    <div className="prodotto-row">
      <div className="prodotto-info">
        <strong className="prodotto-nome">{nome}</strong>
        {ingredienti && ingredienti.length > 0 ? (
          <p className="prodotto-ingredienti">{ingredienti.join(", ")}</p>
        ) : null}
      </div>
      <Prezzi prezzi={prezzi} />
    </div>
  );
}

function Sezione({ titolo, aperta, onToggle, children }) {
  return (
    <section className="menu-sezione">
      <button
        type="button"
        className="menu-sezione-titolo"
        onClick={onToggle}
        aria-expanded={aperta}
      >
        <span className="menu-sezione-linea" aria-hidden="true" />
        <span className="menu-sezione-nome">
          {titolo} {aperta ? <CaretDownFill /> : <CaretRightFill />}
        </span>
        <span className="menu-sezione-linea" aria-hidden="true" />
      </button>
      {aperta && <div className="menu-card">{children}</div>}
    </section>
  );
}

function leggiCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const dati = JSON.parse(raw);
    if (!dati || !Array.isArray(dati.pizzas)) return null;
    return dati;
  } catch {
    return null;
  }
}

function Menu() {
  const [cacheIniziale] = useState(leggiCache);
  const [pizzas, setPizzas] = useState(cacheIniziale?.pizzas || []);
  const [panuozzi, setPanuozzi] = useState(cacheIniziale?.panuozzi || []);
  const [fritti, setFritti] = useState(cacheIniziale?.fritti || []);
  const [bibite, setBibite] = useState(cacheIniziale?.bibite || []);
  // Con la cache il menù compare subito; si aggiorna in background.
  const [loading, setLoading] = useState(!cacheIniziale);
  const [visibili, setVisibili] = useState({ pizze: true, panuozzi: true, fritti: true, bibite: true });

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL || "http://localhost:8085";
    Promise.all([
      fetch(`${base}/api/pizzas`).then((r) => r.json()).catch(() => null),
      fetch(`${base}/api/panuozzi`).then((r) => r.json()).catch(() => null),
      fetch(`${base}/api/fritti`).then((r) => r.json()).catch(() => null),
      fetch(`${base}/api/drinks`).then((r) => r.json()).catch(() => null),
    ]).then(([pz, pn, fr, bb]) => {
      const dati = {
        pizzas: Array.isArray(pz) ? pz : pizzas,
        panuozzi: Array.isArray(pn) ? pn : panuozzi,
        fritti: Array.isArray(fr) ? fr : fritti,
        bibite: Array.isArray(bb) ? bb : bibite,
      };
      setPizzas(dati.pizzas);
      setPanuozzi(dati.panuozzi);
      setFritti(dati.fritti);
      setBibite(dati.bibite);
      setLoading(false);
      if (Array.isArray(pz)) {
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(dati));
        } catch {
          // cache non disponibile: il menù resta quello appena scaricato
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (sezione) => setVisibili((prev) => ({ ...prev, [sezione]: !prev[sezione] }));

  const panuozziGruppi = raggruppa(panuozzi);
  const formatiPanuozzi = panuozziGruppi.some((p) => Number(p.formati.Mezzo) > 0)
    ? ["Intero", "Mezzo"]
    : ["Intero"];

  return (
    <div className="pagina-menu">
      <header className="menu-banner">
        <div className="menu-banner-testo">
          <h1 className="menu-banner-titolo">Il nostro Menù</h1>
          <p className="menu-banner-nota">Dai grandi classici alle rivisitazioni</p>
        </div>
      </header>

      {loading ? (
        <div className="menu-caricamento" role="status">
          <Spinner animation="border" variant="warning" />
          <p>Caricamento menù...</p>
        </div>
      ) : (
        <>
          <Sezione titolo="Pizze" aperta={visibili.pizze} onToggle={() => toggle("pizze")}>
            {raggruppa(pizzas).map((pizza) => (
              <RigaProdotto
                key={pizza.name}
                nome={pizza.name}
                ingredienti={pizza.toppings}
                prezzi={["Singola", "700g"].map((f) => [f, pizza.formati[f]])}
              />
            ))}
            <p className="menu-nota-cornicione">
              Pizza Pazza: cornicione ripieno di ricotta o crocchè{" "}
              <strong>+€1,00 singola / +€2,00 700g</strong>
            </p>
          </Sezione>

          <Sezione titolo="Panuozzi" aperta={visibili.panuozzi} onToggle={() => toggle("panuozzi")}>
            {panuozziGruppi.map((panuozzo) => (
              <RigaProdotto
                key={panuozzo.name}
                nome={panuozzo.name}
                ingredienti={panuozzo.toppings}
                prezzi={formatiPanuozzi.map((f) => [f, panuozzo.formati[f]])}
              />
            ))}
          </Sezione>

          <Sezione titolo="Rosticceria" aperta={visibili.fritti} onToggle={() => toggle("fritti")}>
            {fritti.map((fritto) => (
              <RigaProdotto
                key={fritto.id ?? fritto.name}
                nome={fritto.name}
                prezzi={[["", fritto.price]]}
              />
            ))}
          </Sezione>

          <Sezione titolo="Bibite" aperta={visibili.bibite} onToggle={() => toggle("bibite")}>
            {raggruppaBibite(bibite).map((bibita) => (
              <RigaProdotto
                key={bibita.name}
                nome={bibita.name}
                prezzi={bibita.varianti.map((v) => [v.formato, v.price])}
              />
            ))}
          </Sezione>

          <div className="menu-coperto">Coperto €1.50</div>
        </>
      )}
    </div>
  );
}

export default Menu;
