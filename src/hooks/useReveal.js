import { useEffect } from "react";

/**
 * Reveal allo scroll: osserva gli elementi .reveal dentro il componente
 * e aggiunge .visibile quando entrano in viewport (una sola volta).
 */
export default function useReveal(deps = []) {
  useEffect(() => {
    const elementi = document.querySelectorAll(".reveal:not(.visibile)");
    if (!("IntersectionObserver" in window)) {
      elementi.forEach((el) => el.classList.add("visibile"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visibile");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    elementi.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
