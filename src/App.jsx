import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

import Navbar from './components/Navbar';
import MobileNav from './components/MobileNav';
import Hero from './components/Hero';
import FreeToolsSuite from './components/FreeToolsSuite';
import ValueProps from './components/ValueProps';
import TelemetryComparison from './components/TelemetryComparison';
import B2BPartnerPortal from './components/B2BPartnerPortal';
import AboutSurveyor from './components/AboutSurveyor';
import InteractiveCTA from './components/InteractiveCTA';
import SurveyModal from './components/SurveyModal';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

// On phones and tablets the site is a set of separate screens, one per bottom-bar button,
// instead of one long scroll. Each section belongs to one screen; the address (#tools, #about...)
// decides which screen is showing, so the back button and shared links work.
// On desktop every section is on the page and these only act as scroll targets.
const SECTION_SCREEN = {
  top: 'home',
  'why-us': 'home',
  services: 'services',
  b2b: 'services',
  tools: 'tools',
  about: 'about',
  contact: 'contact',
};
const FIRST_SECTION = { home: 'top', services: 'services', tools: 'tools', about: 'about', contact: 'contact' };
const PHONE_QUERY = '(max-width: 1023px)';
const currentSectionId = () => window.location.hash.slice(1);

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [screen, setScreen] = useState(() => SECTION_SCREEN[currentSectionId()] || 'home');
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches);
  const mainRef = useRef(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Initialize Lenis for luxurious smooth scrolling (skipped when the visitor prefers reduced motion)
    let lenis = null;
    let raf = null;
    if (!reduceMotion) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
        touchMultiplier: 2,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', ScrollTrigger.update);

      raf = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    // Global GSAP Reveals
    const ctx = gsap.context(() => {
      // Fade-up elements
      gsap.utils.toArray('.fade-up').forEach((el) => {
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      // Clip-text (mask reveal)
      gsap.utils.toArray('.clip-text').forEach((el) => {
        gsap.to(el, {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          y: 0,
          opacity: 1,
          duration: 1.5,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        });
      });
    }, mainRef);

    // Tool results, tab switches and late-loading fonts change the page height;
    // re-measure so reveals further down still trigger at the right place
    let refreshTimer = null;
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    resizeObserver.observe(mainRef.current);

    return () => {
      clearTimeout(refreshTimer);
      resizeObserver.disconnect();
      if (lenis) {
        gsap.ticker.remove(raf);
        lenis.destroy();
        lenisRef.current = null;
      }
      ctx.revert();
    };
  }, []);

  // In-page links. A link to a section on the screen you are on scrolls to it; on phones a link to a
  // section on another screen opens that screen. Either way the address is updated, so Back works.
  useEffect(() => {
    const followAddress = () => {
      const next = SECTION_SCREEN[currentSectionId()];
      if (next) setScreen(next);
    };
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = e.target.closest?.('a[href^="#"]');
      const id = link ? link.getAttribute('href').slice(1) : '';
      const target = SECTION_SCREEN[id] ? document.getElementById(id) : null;
      if (!target) return;

      e.preventDefault();
      if (currentSectionId() !== id) window.history.pushState(null, '', `#${id}`);
      if (target.getClientRects().length === 0) {
        followAddress(); // the section is on another screen: open it (the effect below places the scroll)
      } else if (lenisRef.current) {
        lenisRef.current.scrollTo(target);
      } else {
        target.scrollIntoView();
      }
    };
    const phoneQuery = window.matchMedia(PHONE_QUERY);
    const onPhoneChange = (e) => setIsPhone(e.matches);

    // Desktop: a link straight to a section (e.g. shared as .../#tools) opens at that section
    const startId = currentSectionId();
    if (!phoneQuery.matches && SECTION_SCREEN[startId] && startId !== 'top') {
      document.getElementById(startId)?.scrollIntoView();
    }

    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', followAddress);
    window.addEventListener('popstate', followAddress);
    phoneQuery.addEventListener('change', onPhoneChange);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', followAddress);
      window.removeEventListener('popstate', followAddress);
      phoneQuery.removeEventListener('change', onPhoneChange);
    };
  }, []);

  // A newly opened screen starts at its top, or at the section that was asked for
  useEffect(() => {
    if (!isPhone) return;
    const id = currentSectionId();
    const target = SECTION_SCREEN[id] === screen && id !== FIRST_SECTION[screen] ? document.getElementById(id) : null;
    const y = target ? target.getBoundingClientRect().top + window.scrollY - 72 : 0;

    const lenis = lenisRef.current;
    if (lenis && !lenis.isStopped) {
      // End any scroll still animating on the previous screen so it cannot carry over
      lenis.stop();
      lenis.start();
    }
    window.scrollTo(0, y);
    if (lenis) lenis.resize(); // the new screen has a different length
    ScrollTrigger.refresh();
  }, [screen, isPhone]);

  // Freeze the page behind the consultation panel
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isModalOpen) lenis.stop();
    else lenis.start();
  }, [isModalOpen]);

  // Below the desktop breakpoint only the current screen's sections are shown.
  // Every screen except Home starts under the solid header, so it is pushed down by the header's height.
  const onScreen = (name) => (screen === name ? (name === 'home' ? '' : 'max-lg:pt-[72px]') : 'max-lg:hidden');

  return (
    <div ref={mainRef} className="min-h-screen bg-nis-light text-nis-dark font-sans selection:bg-nis-green selection:text-white">
      <Navbar onOpenModal={() => setIsModalOpen(true)} forceSolid={isPhone && screen !== 'home'} />

      <main>
        <div className={onScreen('home')}>
          <Hero onOpenModal={() => setIsModalOpen(true)} />
        </div>
        <div className={onScreen('services')}>
          <ValueProps onOpenModal={() => setIsModalOpen(true)} />
          <B2BPartnerPortal onOpenModal={() => setIsModalOpen(true)} />
        </div>
        <div className={onScreen('tools')}>
          <FreeToolsSuite />
        </div>
        <div className={onScreen('home')}>
          <TelemetryComparison />
        </div>
        <div className={onScreen('about')}>
          <AboutSurveyor onOpenModal={() => setIsModalOpen(true)} />
        </div>
        <div className={onScreen('contact')}>
          <InteractiveCTA />
        </div>
      </main>

      {/* On phones the footer closes the Home and Contact screens only */}
      <div className={screen === 'home' || screen === 'contact' ? '' : 'max-lg:hidden'}>
        <Footer />
      </div>

      <MobileNav screen={screen} hidden={isModalOpen} />

      <SurveyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
