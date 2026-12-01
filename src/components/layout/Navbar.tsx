import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import LiquidLensLogo, {
  type LensPointerState,
} from "../ui/LiquidLensLogo";
import OrbitNav from "../ui/OrbitNav";

const links = [
  { to: "/projects", label: "Projects" },
  { to: "/lab", label: "Lab" },
  { to: "/about", label: "About" },
  { to: "/resume", label: "Resume" },
];

function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="6" fill="var(--color-ink)" />
      <ellipse
        cx="16"
        cy="16"
        rx="14"
        ry="6"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.4"
        transform="rotate(-24 16 16)"
      />
      <circle cx="27.5" cy="10.5" r="2.6" fill="var(--brand-crimson)" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const lensPointer = useRef<LensPointerState>({
    active: false,
    x: 0.5,
    y: 0.5,
  });

  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64.01rem)");
    const onDesktop = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onDesktop);
    return () => mq.removeEventListener("change", onDesktop);
  }, []);

  const updateLensPointer = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    lensPointer.current = { active: true, x, y };
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link
          to="/"
          className="wordmark wordmark--lens"
          aria-label="Johnson Pedia, home"
          onPointerEnter={updateLensPointer}
          onPointerMove={updateLensPointer}
          onPointerLeave={() => {
            lensPointer.current.active = false;
          }}
          onFocus={() => {
            lensPointer.current = { active: true, x: 0.5, y: 0.5 };
          }}
          onBlur={() => {
            lensPointer.current.active = false;
          }}
        >
          <span className="wordmark__ghost" aria-hidden="true">
            <Mark />
            <span>Johnson Pedia</span>
          </span>
          <LiquidLensLogo pointerRef={lensPointer} />
          <span className="visually-hidden">Johnson Pedia</span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className={`nav-toggle${open ? " is-open" : ""}`}
          aria-expanded={open}
          aria-controls="orbit-nav-overlay"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? (
            <X size={21} aria-hidden="true" />
          ) : (
            <Menu size={21} aria-hidden="true" />
          )}
          <span className="visually-hidden">
            {open ? "Close navigation menu" : "Open navigation menu"}
          </span>
        </button>

        <nav
          id="primary-nav"
          className="site-nav"
          aria-label="Primary"
        >
          <ul>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to}>{l.label}</NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/contact" className="btn btn--primary">
                Get in touch
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>

      <OrbitNav open={open} onClose={closeMenu} returnFocusRef={toggleRef} />
    </header>
  );
}
