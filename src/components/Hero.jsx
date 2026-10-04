import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ArrowRight } from 'lucide-react';
import nisLogo from '../assets/nis-logo.jpg';
import PostNominal from './PostNominal';

export default function Hero({ onOpenModal }) {
  const containerRef = useRef(null);

  useEffect(() => {
    // Parallax on the background
    const ctx = gsap.context(() => {
      gsap.to('.hero-bg', {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={containerRef} className="relative min-h-screen flex flex-col justify-end pb-28 lg:pb-24 pt-32 overflow-hidden bg-topo-dark bg-grid-dark text-nis-light">
      {/* Background Parallax Layer */}
      <div className="hero-bg absolute inset-0 opacity-40 pointer-events-none mix-blend-overlay">
        <div className="absolute inset-0 bg-gradient-to-t from-[#031209] via-transparent to-[#031209]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-12 w-full relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
        
        {/* Left: Massive Typography */}
        <div className="max-w-4xl">
          <div className="overflow-hidden mb-6">
            <div className="clip-text flex items-center gap-4 text-nis-gold font-sans text-xs font-bold uppercase tracking-[0.2em]">
              <div className="w-8 h-px bg-nis-gold"></div>
              Ogun State & Nationwide
            </div>
          </div>

          <h1 className="text-hero mb-8">
            <div className="overflow-hidden"><div className="clip-text">Kasumu Taiwo</div></div>
            <div className="overflow-hidden flex items-center gap-4 sm:gap-6">
              <div className="clip-text text-nis-gold italic font-light">&</div>
              <div className="clip-text">Co. Ltd</div>
            </div>
          </h1>

          <div className="overflow-hidden max-w-xl">
            <p className="clip-text text-sm sm:text-base font-sans text-nis-light/70 font-light leading-relaxed mb-10">
              Surv. Kasumu Taiwo<PostNominal>MNIS</PostNominal> delivers registered survey plans, RTK GNSS topographic surveys, and record-copy lodgement with the Office of the Surveyor-General, as a surveyor registered by the Surveyors Council of Nigeria.
            </p>
          </div>

          <div className="overflow-hidden flex items-center gap-6">
            <div className="clip-text">
              <button
                onClick={onOpenModal}
                className="btn-premium px-8 py-4 bg-nis-green text-white text-xs uppercase tracking-widest shadow-nis-glow group"
              >
                <span className="flex items-center gap-3">
                  Engage Services
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Abstract Stats / Editorial Layout */}
        <div className="lg:w-72 shrink-0 flex flex-col gap-8 pb-4">
          <div className="overflow-hidden">
            <div className="clip-text border-l border-nis-light/20 pl-6">
              <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-gold mb-2">Registry</p>
              <p className="font-display text-4xl text-white">2,500+</p>
              <p className="text-xs font-sans text-nis-light/60 mt-1">Official lodgements processed</p>
            </div>
          </div>

          <div className="overflow-hidden">
            <div className="clip-text border-l border-nis-light/20 pl-6">
              <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-gold mb-2">Registration</p>
              <div className="flex items-center gap-3 mt-1">
                <img src={nisLogo} alt="NIS" className="w-8 h-8 rounded-full border border-nis-light/20 grayscale opacity-80" />
                <p className="font-sans text-xs text-white uppercase tracking-wider">SURCON Reg. No. 4895<br/><span className="text-[10px] text-nis-light/50">Member, NIS (MNIS)</span></p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
