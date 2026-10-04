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

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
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
        anchors: true, // smooth-scroll in-page links (sections carry their own top padding to clear the header)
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

  // Freeze the page behind the consultation panel
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isModalOpen) lenis.stop();
    else lenis.start();
  }, [isModalOpen]);

  return (
    <div ref={mainRef} className="min-h-screen bg-nis-light text-nis-dark font-sans selection:bg-nis-green selection:text-white">
      <Navbar onOpenModal={() => setIsModalOpen(true)} />

      <main>
        <Hero onOpenModal={() => setIsModalOpen(true)} />
        <ValueProps onOpenModal={() => setIsModalOpen(true)} />
        <B2BPartnerPortal onOpenModal={() => setIsModalOpen(true)} />
        <FreeToolsSuite />
        <TelemetryComparison />
        <AboutSurveyor onOpenModal={() => setIsModalOpen(true)} />
        <InteractiveCTA />
      </main>

      <Footer />

      <MobileNav hidden={isModalOpen} />

      <SurveyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
