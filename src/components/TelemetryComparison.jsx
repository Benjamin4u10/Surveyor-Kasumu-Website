import React from 'react';
import { X, Check } from 'lucide-react';

export default function TelemetryComparison() {
  const features = [
    {
      title: "Title Readiness",
      bad: "Rejected by the Bureau of Lands and Survey",
      good: "Accepted for Certificate of Occupancy and mortgage processing",
    },
    {
      title: "Record-Copy Lodgement",
      bad: "No record at the Office of the Surveyor-General",
      good: "Record copy lodged with the Surveyor-General",
    },
    {
      title: "Encroachment Protection",
      bad: "High risk — court litigation & demolition",
      good: "Signed and sealed by a SURCON-registered surveyor",
    }
  ];

  return (
    <section id="why-us" className="py-16 sm:py-32 relative bg-[#031209] text-nis-light overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-dark opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-10 mb-10 md:mb-20 border-b border-nis-light/10 pb-8 md:pb-12">
          <div className="max-w-2xl">
            <h2 className="fade-up text-display leading-tight mb-6">
              The Cost of <br/>
              <span className="text-nis-gold">Compromise.</span>
            </h2>
            <p className="fade-up text-sm font-sans text-nis-light/60 font-light leading-relaxed max-w-md">
              In Ogun State and across Nigeria, a survey plan that is not signed by a registered surveyor and lodged with the Surveyor-General cannot support a title application. Protect your land with a SURCON-registered surveyor.
            </p>
          </div>
          <div className="fade-up shrink-0 pb-2">
            <p className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-nis-light/40">
              Risk Mitigation Analysis
            </p>
          </div>
        </div>

        {/* Bento Grid: each card's four rows (title, risk, divider, outcome) sit on rows shared by all
            three cards, so the same row lines up across the cards however many lines the text wraps to.
            On phones the cards sit in one row that swipes sideways. */}
        <div className="swipe-row md:grid md:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {features.map((feat, idx) => (
            <div
              key={idx}
              className="fade-up group swipe-item w-[84%] md:w-auto grid content-start md:row-span-4 md:grid-rows-subgrid gap-y-6 md:gap-y-8 border border-nis-light/10 bg-[#0A0E0B]/50 backdrop-blur-sm p-8 sm:p-10 transition-colors duration-500 hover:bg-nis-light/[0.03]"
            >
              <h3 className="font-display text-2xl mb-4 tracking-tight group-hover:text-nis-gold transition-colors duration-500">
                {feat.title}
              </h3>

              {/* The Risk */}
              <div className="opacity-50 group-hover:opacity-100 transition-opacity duration-500">
                <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-red-400 mb-3 flex items-center gap-2">
                  <X className="w-3 h-3" /> Unregistered Plan
                </p>
                <p className="font-sans text-sm text-nis-light/80 font-light leading-relaxed">
                  {feat.bad}
                </p>
              </div>

              <div className="w-full h-px bg-nis-light/10"></div>

              {/* The Guarantee */}
              <div>
                <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-green mb-3 flex items-center gap-2">
                  <Check className="w-3 h-3" /> With Kasumu Taiwo & Co.
                </p>
                <p className="font-sans text-sm text-white font-light leading-relaxed">
                  {feat.good}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
