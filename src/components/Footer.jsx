import { Link } from "react-router-dom";
import { GeoAlt } from "react-bootstrap-icons";
import { BsFacebook, BsInstagram, BsTiktok, BsTelephone, BsWatch } from "react-icons/bs";

const ORARI_FOOTER = [
  ["Lunedì", "16:00 – 00:00"],
  ["Martedì", "Chiuso"],
  ["Mercoledì", "16:00 – 00:00"],
  ["Giovedì", "16:00 – 00:00"],
  ["Venerdì", "16:00 – 00:00"],
  ["Sabato", "15:30 – 01:00"],
  ["Domenica", "16:00 – 00:00"],
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="footer-pizzapazza mt-5">
      <div className="footer-colonne">
        <div>
          <h6 className="footer-titolo">Contatti</h6>
          <p className="footer-contatto">
            <BsTelephone size={17} className="footer-icon" />
            <a href="tel:+390819759774">081 975 9774</a>
          </p>
          <p className="footer-contatto">
            <GeoAlt size={17} className="footer-icon" />
            <a
              href="https://maps.app.goo.gl/vzkzoswJDMDy3wjC9"
              target="_blank"
              rel="noopener noreferrer"
            >
              Via Roma 120-122, Gragnano 80054 (NA)
            </a>
          </p>
        </div>

        <div>
          <h6 className="footer-titolo">
            <BsWatch size={16} className="footer-icon me-2" />
            Orari di apertura
          </h6>
          <ul className="footer-orari">
            {ORARI_FOOTER.map(([giorno, orario]) => (
              <li key={giorno}>
                <span>{giorno}</span>
                <span className={orario === "Chiuso" ? "chiuso" : undefined}>
                  {orario}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h6 className="footer-titolo">Seguici</h6>
          <div className="footer-social">
            <a
              href="https://www.facebook.com/share/1QwXXgYp1A/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Pizza Pazza"
            >
              <BsFacebook />
            </a>
            <a
              href="https://www.instagram.com/pizzapazzadimalafronteleandro?igsh=MTEwaHQ2ODFmdGM0dw=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Pizza Pazza"
            >
              <BsInstagram />
            </a>
            <a
              href="https://www.tiktok.com/@pizza_pazzaleandro"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Pizza Pazza"
            >
              <BsTiktok />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-fondo">
        © {currentYear} Pizza Pazza di Malafronte Leandro · V 1.5.1
        <br />
        Designed by Francesco Malafronte
        <br />
        <span className="footer-privacy">Privacy: nome e telefono raccolti solo per gestire la prenotazione, non ceduti a terzi. Cookie tecnici, nessun tracciamento pubblicitario.</span>
        <br />
        <Link to="/proprietario" className="footer-area-proprietario">
          Area proprietario
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
