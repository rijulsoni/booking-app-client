import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BedDouble, MapPin, WalletCards } from "lucide-react";

/** Shared responsive account layout used by sign-in, registration and recovery pages. */
const AuthShell = ({ title, subtitle, eyebrow = "YOUR NEXT STAY STARTS HERE", footer, children }: {
  title: string;
  subtitle?: ReactNode;
  eyebrow?: string;
  footer?: ReactNode;
  children: ReactNode;
}) => (
  <main className="auth-shell">
    <div className="auth-shell__layout">
      <aside className="auth-shell__visual">
        <Link to="/" className="auth-shell__brand"><span className="auth-shell__brand-mark"><BedDouble size={19} /></span>StayAweigh</Link>
        <div className="auth-shell__visual-copy">
          <span className="auth-shell__eyebrow"><MapPin size={14} /> {eyebrow}</span>
          <p className="auth-shell__headline">Make room for a better trip.</p>
          <p className="auth-shell__intro">Find a stay that fits your plans, then book with the details in view.</p>
          <div className="auth-shell__points">
            <span><MapPin size={16} /> Browse stays by destination</span>
            <span><WalletCards size={16} /> Review room prices before booking</span>
          </div>
        </div>
        <Link to="/hotels" className="auth-shell__browse">Explore available stays <ArrowUpRight size={16} /></Link>
      </aside>

      <section className="auth-shell__form-panel" aria-labelledby="auth-shell-title">
        <Link to="/" className="auth-shell__mobile-brand"><span className="auth-shell__brand-mark"><BedDouble size={18} /></span>StayAweigh</Link>
        <div className="auth-shell__form-content">
          <p className="auth-shell__form-eyebrow">{eyebrow}</p>
          <h1 id="auth-shell-title">{title}</h1>
          {subtitle && <p className="auth-shell__subtitle">{subtitle}</p>}
          {children}
          {footer && <div className="auth-shell__footer">{footer}</div>}
        </div>
        <p className="auth-shell__secure">Your account details are kept private and secure.</p>
      </section>
    </div>
  </main>
);

export default AuthShell;
