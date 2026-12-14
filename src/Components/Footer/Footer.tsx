import "./Footer.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <span>&copy; {new Date().getFullYear()} Tyler Csurilla</span>
        <span className="footer__sep" aria-hidden="true">
          ·
        </span>
        <a
          href="https://github.com/Tyler-Csurilla/tyler-csurilla.github.io"
          target="_blank"
          rel="noopener noreferrer"
        >
          Source
        </a>
        <span className="footer__sep" aria-hidden="true">
          ·
        </span>
        <button
          type="button"
          className="footer__top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          Back to top <span aria-hidden="true">↑</span>
        </button>
      </div>
    </footer>
  );
}
