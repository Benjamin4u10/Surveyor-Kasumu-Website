import React from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function B2BPartnerPortal({ onOpenModal }) {
  const steps = [
    {
      num: '01',
      title: 'Submit Data',
      desc: 'Send your field book, traverse data and coordinates to our office.',
    },
    {
      num: '02',
      title: 'Technical Audit',
      desc: 'Verification of angular and linear misclosure, coordinates, and datum.',
    },
    {
      num: '03',
      title: 'Record-Copy Seal',
      desc: 'Plan is signed and sealed, and the record copy lodged with the Office of the Surveyor-General.',
    },
  ];

  return (
    <section id="b2b" className="py-16 sm:py-32 lg:py-48 relative bg-brand-green text-nis-light overflow-hidden">
      
      {/* Editorial Background image/texture placeholder */}
      <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center mix-blend-luminosity grayscale pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-nis-darkgreen via-nis-darkgreen/80 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
        
        <div className="lg:w-2/3">
          <p className="fade-up text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-nis-gold mb-8 flex items-center gap-4">
            <span className="w-8 h-px bg-nis-gold"></span>
            B2B Sub-Consultancy
          </p>
          
          <h2 className="fade-up text-display leading-[0.95] mb-10 text-white">
            Not Yet Registered? <br/>
            <span className="text-nis-gold italic font-light">Partner With Us.</span>
          </h2>
          
          <p className="fade-up text-sm sm:text-base font-sans text-nis-light/80 font-light leading-relaxed mb-10 sm:mb-16 max-w-lg">
            We provide a confidential vetting and lodgement service for survey practitioners who are not yet SURCON-registered. You keep your client relationship; the plan is checked, signed and sealed by a registered surveyor, and its record copy is lodged.
          </p>

          <div className="fade-up swipe-row sm:grid sm:grid-cols-3 gap-4 sm:gap-12 mb-10 sm:mb-16 pt-8 sm:pt-12 border-t border-nis-light/15">
            {steps.map((step, idx) => (
              <div key={idx} className="swipe-item w-[72%] sm:w-auto border border-nis-light/15 sm:border-0 p-5 sm:p-0">
                <p className="font-mono text-xs text-nis-gold mb-4 border-b border-nis-gold/20 pb-3 inline-block">
                  PHASE {step.num}
                </p>
                <h4 className="font-display text-xl text-white mb-3 tracking-tight">
                  {step.title}
                </h4>
                <p className="font-sans text-[13px] text-nis-light/70 font-light leading-relaxed pr-4">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="fade-up flex flex-col sm:flex-row items-center gap-6">
            <button
              onClick={onOpenModal}
              className="btn-premium px-8 py-4 bg-nis-gold text-nis-deep text-xs uppercase tracking-widest font-bold w-full sm:w-auto"
            >
              Initiate Lodgement
            </button>
            <a
              href="https://wa.me/2348038453471"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 text-xs font-sans uppercase tracking-widest font-bold text-nis-light hover:text-nis-gold transition-colors"
            >
              B2B WhatsApp Hotline
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
