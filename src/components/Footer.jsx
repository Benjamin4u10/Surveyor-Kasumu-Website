import React from 'react';
import { ShieldCheck, ArrowUp } from 'lucide-react';
import nisLogo from '../assets/nis-logo.jpg';
import PostNominal from './PostNominal';
import { OFFICE_MAP_LINK } from '../utils/whatsapp';

export default function Footer() {
  return (
    <footer className="bg-[#0A0E0B] text-nis-light relative overflow-hidden pt-16 lg:pt-32 pb-28 lg:pb-12">
      <div className="absolute inset-0 bg-grid-dark opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 pb-12 lg:pb-32 border-b border-nis-light/10">
          
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-8">
              <img src={nisLogo} alt="NIS" className="w-12 h-12 rounded-full border border-nis-light/20 grayscale" />
              <div>
                <h3 className="font-display text-xl text-white tracking-tight">KASUMU TAIWO & CO. LTD</h3>
                <p className="font-sans text-[9px] text-nis-gold font-bold tracking-[0.2em] uppercase mt-1">Registered Surveyor · MNIS</p>
              </div>
            </div>
            <p className="font-sans text-sm text-nis-light/50 font-light leading-relaxed max-w-sm mb-8">
              Surv. Kasumu Taiwo<PostNominal>MNIS</PostNominal> is registered by the Surveyors Council of Nigeria and is a Member of the Nigerian Institution of Surveyors. Registered survey plans, topographic and engineering surveys, and record-copy lodgement.
            </p>
            <div className="inline-flex items-center gap-3 px-4 py-2 border border-nis-light/10 bg-white/5">
              <ShieldCheck className="w-4 h-4 text-nis-gold" />
              <span className="font-sans text-[10px] uppercase tracking-widest text-nis-light/80">SURCON Reg. No. 4895</span>
            </div>
          </div>

          {/* Desktop only: on phones the consultation section directly above already shows the office details */}
          <div className="hidden lg:block lg:col-span-3 lg:col-start-7">
            <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-nis-light/30 mb-8 border-b border-nis-light/10 pb-4">Office</p>
            <ul className="space-y-4 font-sans text-xs text-nis-light/70 uppercase tracking-widest">
              <li>Abeokuta, Ogun State</li>
              <li className="leading-relaxed">4, Balogun Parapo Street, Oke-iro Adatan Junction, Abeokuta</li>
              <li><a href={OFFICE_MAP_LINK} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors border-b border-nis-light/20 pb-1">Get Directions</a></li>
              <li className="pt-4"><a href="tel:+2348038453471" className="text-nis-gold hover:text-nis-goldlight transition-colors">+234 803 845 3471</a></li>
              <li><a href="mailto:kasumutaiwo.co@gmail.com" className="normal-case tracking-normal text-sm text-nis-light/70 hover:text-white transition-colors break-all">kasumutaiwo.co@gmail.com</a></li>
            </ul>
          </div>

          {/* Desktop only: on phones the bottom bar and the menu already do this job */}
          <div className="hidden lg:block lg:col-span-3">
            <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-nis-light/30 mb-8 border-b border-nis-light/10 pb-4">Navigation</p>
            <ul className="space-y-4 font-sans text-xs text-nis-light/70 uppercase tracking-widest">
              <li><a href="#services" className="hover:text-white transition-colors">Services</a></li>
              <li><a href="#b2b" className="hover:text-white transition-colors">Sub-Consultancy</a></li>
              <li><a href="#tools" className="hover:text-white transition-colors">Tools</a></li>
              <li><a href="#why-us" className="hover:text-white transition-colors">Why Us</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">The Surveyor</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Consultation</a></li>
            </ul>
          </div>

        </div>

        <div className="pt-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <p className="font-display text-[clamp(2rem,10vw,8rem)] leading-none text-nis-light/5 select-none uppercase tracking-tighter">
            Precision
          </p>
          <div className="flex items-center gap-6 text-[10px] font-sans font-bold uppercase tracking-widest text-nis-light/40">
            <p>© {new Date().getFullYear()} Kasumu Taiwo & Co. Ltd.</p>
            <a href="#top" className="hover:text-nis-gold transition-colors flex items-center gap-2">
              Top <ArrowUp className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
