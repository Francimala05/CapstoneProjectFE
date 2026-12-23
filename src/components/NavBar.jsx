import React, { useEffect, useState } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import logo from "../assets/images/LogoPizzaPazzaGiallo.jpg";
import { Link } from "react-router-dom";
import { PersonCircle } from "react-bootstrap-icons";
import { Button } from "react-bootstrap";
import "../assets/styles/NavBar.css";
import { getRuolo } from "../utils/auth";

function NavBar() {
  const isLoggedIn = localStorage.getItem("authToken");
  const ruolo = getRuolo();
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("idUtente");
    localStorage.removeItem("ruolo");
    window.location.reload();
  };
  return (
    <>
      <Navbar
        expand="lg"
        sticky="top"
        className={`bg-warning navbar-pizzapazza ${scrolled ? "navbar-scrolled" : ""}`}
        expanded={expanded}
      >
        <Container>
          <Navbar.Brand className="d-flex justify-content-center justify-content-lg-start custom-navbar-brand">
            <Link to="/" onClick={() => setExpanded(false)}>
              <img src={logo} alt="Logo" style={{ height: "90px" }} />
            </Link>
          </Navbar.Brand>

          {ruolo !== "PROPRIETARIO" && (
          <Button
            variant="dark"
            href="tel:+390819759774"
            className="d-lg-none ms-auto me-2 navbar-chiama-mobile"
            onClick={() => setExpanded(false)}
          >
            Chiama ora
          </Button>
          )}

          <Navbar.Toggle
            aria-controls="responsive-navbar-nav"
            onClick={() => setExpanded(expanded ? false : "expanded")}
          />

          <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="mx-auto custom-nav">
              {ruolo === "PROPRIETARIO" ? (
                <>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/"
                    onClick={() => setExpanded(false)}
                  >
                    Home
                  </Nav.Link>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/prenotazioni"
                    onClick={() => setExpanded(false)}
                  >
                    Prenotazioni
                  </Nav.Link>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/gestione-menu"
                    onClick={() => setExpanded(false)}
                  >
                    Gestione Menù
                  </Nav.Link>
                </>
              ) : (
                <>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/"
                    onClick={() => setExpanded(false)}
                  >
                    Home
                  </Nav.Link>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/menù"
                    onClick={() => setExpanded(false)}
                  >
                    Menù
                  </Nav.Link>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/prenota"
                    onClick={() => setExpanded(false)}
                  >
                    Prenota un tavolo
                  </Nav.Link>
                  <Nav.Link
                    className="me-3"
                    as={Link}
                    to="/sudinoi"
                    onClick={() => setExpanded(false)}
                  >
                    Su di noi
                  </Nav.Link>
                </>
              )}
            </Nav>

            {ruolo !== "PROPRIETARIO" && (
              <Button
                variant="dark"
                href="tel:+390819759774"
                className="d-none d-lg-inline-flex ms-lg-3 navbar-chiama-desktop"
              >
                Chiama ora
              </Button>
            )}

            {isLoggedIn && ruolo === "PROPRIETARIO" && (
            <Nav className="ms-auto mt-auto mx-2 me-lg-5">
              {(
                <NavDropdown
                  title={<PersonCircle size={25} />}
                  id="nav-dropdown-profile"
                  className="text-center nav-dropdown-custom"
                >
                  <NavDropdown.Item
                    as={Link}
                    to="/profilo"
                    className="text-center bg-success custom-profile-button mb-1"
                    onClick={() => setExpanded(false)}
                  >
                    Il mio profilo
                  </NavDropdown.Item>
                  <NavDropdown.Item
                    as={Button}
                    className="text-center bg-danger custom-logout-button"
                    onClick={handleLogout}
                  >
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              )}
            </Nav>
            )}
          </Navbar.Collapse>
        </Container>
      </Navbar>

    </>
  );
}

export default NavBar;
