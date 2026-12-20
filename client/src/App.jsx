import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Inventory from './pages/Inventory.jsx';
import VehicleDetail from './pages/VehicleDetail.jsx';
import Services from './pages/Services.jsx';
import Account from './pages/Account.jsx';
import { WHATSAPP } from './api';

export default function App() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {__WHEELHOUSE_DEMO__ && (
        <div className="demo-banner">
          DEMO PREVIEW <span>Sample inventory and illustrative stock images — not live availability</span>
        </div>
      )}

      <nav className={scrolled ? 'wheelhouse-nav is-compact' : 'wheelhouse-nav'}>
        <div className="wrap">
          <Link to="/" className="logo" aria-label="Wheelhouse home">
            <span className="logo-full">
              Wheel<span>house</span>
            </span>
            <span className="logo-mark" aria-hidden="true">W<span>H</span></span>
          </Link>

          <div className="links">
            <NavLink to="/inventory" aria-label="Inventory">
              <span className="nav-link-text">Inventory</span>
              <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 13.5 5 7h14l2 6.5V20h-3v-2H6v2H3v-6.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
                <path d="M5 13h14M7 16h.01M17 16h.01M7 7l1-3h8l1 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
              </svg>
            </NavLink>

            <NavLink to="/services" aria-label="Services">
              <span className="nav-link-text">Services</span>
              <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3.5 17.5a2.12 2.12 0 0 0 3 3l4.8-4.8a5 5 0 0 0 6.4-6.4l-3.1 3.1-3.5-3.5 3.6-2.6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </NavLink>

            <NavLink to="/account" className="nav-account" aria-label="Account">
              <span className="nav-link-icon account-nav-icon">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.7"/>
                  <path d="M5 20c.5-3.5 3.1-5.5 7-5.5s6.5 2 7 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                </svg>
              </span>
              <span className="nav-link-text">Account</span>
            </NavLink>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/vehicle/:id" element={<VehicleDetail />} />
        <Route path="/services" element={<Services />} />
        <Route path="/account" element={<Account />} />
      </Routes>

      <footer>
        <div className="wrap footer-inner">
          <span>© 2026 Wheelhouse · Nairobi, Kenya</span>
          <span className="footer-credit">Boniface | ÖMAE</span>
        </div>
      </footer>

      <nav className={`bottom-nav ${scrolled ? 'is-visible' : ''}`} aria-label="Quick navigation">
        <NavLink to="/inventory" className="bottom-nav-item" aria-label="Inventory" title="Inventory">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 13.5 5 7h14l2 6.5V20h-3v-2H6v2H3v-6.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
            <path d="M5 13h14M7 16h.01M17 16h.01M7 7l1-3h8l1 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
          </svg>
          <span>Inventory</span>
        </NavLink>

        <NavLink to="/services" className="bottom-nav-item" aria-label="Services" title="Services">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3.5 17.5a2.12 2.12 0 0 0 3 3l4.8-4.8a5 5 0 0 0 6.4-6.4l-3.1 3.1-3.5-3.5 3.6-2.6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>Services</span>
        </NavLink>

        <NavLink to="/" end className="bottom-nav-home" aria-label="Wheelhouse home" title="Home">
          <span>W<span>H</span></span>
        </NavLink>

        <NavLink to="/account" className="bottom-nav-item" aria-label="Account" title="Account">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.7"/>
            <path d="M5 20c.5-3.5 3.1-5.5 7-5.5s6.5 2 7 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
          </svg>
          <span>Account</span>
        </NavLink>

        <a className="bottom-nav-item" href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer" aria-label="Contact on WhatsApp" title="Contact">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
            <path d="M9 8.5c.5 2 2 3.5 4.5 4.5l1.2-1.2 2 1c-.2 1.5-1.2 2.2-2.5 2.2-3.5-.5-6.5-3.5-7-7 0-1.3.7-2.3 2.2-2.5l1 2L9 8.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
          </svg>
          <span>Contact</span>
        </a>
      </nav>

      <a className={`wa ${scrolled ? 'wa-hidden' : ''}`} href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer">💬</a>
    </>
  );
}
