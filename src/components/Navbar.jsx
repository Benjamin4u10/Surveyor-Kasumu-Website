import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Menu, X } from 'lucide-react';
import nisLogo from '../assets/nis-logo.jpg';

export default function Navbar({ onOpenModal, forceSolid = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.5, ease: 'expo.out', delay: 0.2 }
    );
  }, []);

  // Over the dark hero the bar is transparent, so its text must be light until it turns solid
  const solid = scrolled || mobileOpen || forceSolid;

  // Same order as the sections appear on the page, so each link scrolls further down than the one before
  const links = [
    { href: '#services', label: 'Services' },
    { href: '#b2b', label: 'Sub-Consultancy' },
    { href: '#tools', label: 'Tools' },
    { href: '#why-us', label: 'Why Us' },
    { href: '#about', label: 'The Surveyor' },
  ];

  return (
    <header
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        solid
          ? 'py-4 bg-white/80 backdrop-blur-xl border-b border-nis-dark/5 shadow-sm'
          : 'py-8 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-8 xl:px-12 flex items-center justify-between gap-6">
        {/* Brand / Logo */}
        <a href="#top" className="flex items-center gap-3 group relative overflow-hidden whitespace-nowrap shrink-0">
          <div className={`w-10 h-10 shrink-0 rounded-full overflow-hidden border group-hover:border-nis-green transition-colors duration-500 ${solid ? 'border-nis-dark/10' : 'border-nis-light/20'}`}>
            <img src={nisLogo} alt="NIS" className="w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 transition-all duration-700" />
          </div>
          <div className="flex flex-col">
            <span className={`font-display font-bold text-sm tracking-tight transition-colors duration-500 ${solid ? 'text-nis-dark' : 'text-nis-light'}`}>KASUMU TAIWO & CO. LTD</span>
            <span className={`text-[9px] font-sans font-semibold tracking-widest uppercase mt-0.5 transition-colors duration-500 ${solid ? 'text-nis-gray' : 'text-nis-light/60'}`}>Registered Surveyor · MNIS</span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8 whitespace-nowrap">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-xs font-sans font-semibold transition-colors duration-300 uppercase tracking-widest relative group ${solid ? 'text-nis-dark/70 hover:text-nis-dark' : 'text-nis-light/70 hover:text-white'}`}
            >
              {link.label}
              <span className={`absolute -bottom-1.5 left-0 w-0 h-[1px] transition-all duration-500 group-hover:w-full ease-out ${solid ? 'bg-nis-dark' : 'bg-nis-light'}`}></span>
            </a>
          ))}
        </nav>

        {/* Desktop CTA (from xl up: between lg and xl the five links need the room) */}
        <div className="hidden xl:block whitespace-nowrap">
          <button
            onClick={onOpenModal}
            className={`btn-premium px-6 py-3 text-[11px] uppercase tracking-widest border transition-colors duration-500 ${solid ? 'bg-nis-dark border-nis-dark text-nis-light shadow-2xl shadow-nis-dark/20 hover:shadow-nis-dark/30' : 'bg-transparent border-nis-light/30 text-nis-light'}`}
          >
            Initiate Consultation
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className={`lg:hidden p-2 -mr-2 transition-colors duration-500 ${solid ? 'text-nis-dark' : 'text-nis-light'}`}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full max-h-[calc(100vh-4.5rem)] overflow-y-auto bg-white border-b border-nis-dark/5 shadow-2xl" data-lenis-prevent>
          <div className="px-6 py-8 space-y-6 flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold tracking-tight text-nis-dark"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-6 border-t border-nis-dark/10">
              <button
                onClick={() => { setMobileOpen(false); onOpenModal(); }}
                className="w-full btn-premium py-4 bg-nis-dark text-nis-light text-xs uppercase tracking-widest"
              >
                Initiate Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
