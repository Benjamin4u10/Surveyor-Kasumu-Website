import React, { useRef } from 'react';

export default function ValueProps({ onOpenModal }) {
  const sectionRef = useRef(null);

  const services = [
    {
      num: "01",
      title: "Cadastral & Perimeter",
      desc: "Registered perimeter survey plans, layout demarcation, and record-copy lodgement with the Office of the Surveyor-General, as required for Certificate of Occupancy and Governor's Consent applications.",
      tags: ["Lodgement", "C of O", "Beaconing"],
    },
    {
      num: "02",
      title: "Topographic & Engineering",
      desc: "High-precision topographic and engineering surveys using RTK GNSS. We provide contour maps, volume computations, and construction setting-out.",
      tags: ["Elevation", "RTK GNSS", "Contours"],
    },
    {
      num: "03",
      title: "B2B Sub-Consultancy",
      desc: "A B2B service for practitioners who are not yet SURCON-registered. Submit your field data for technical vetting, a registered surveyor's signature and seal, and record-copy lodgement.",
      tags: ["B2B", "Vetting", "Record Copy"],
    }
  ];

  return (
    <section id="services" ref={sectionRef} className="py-16 sm:py-32 lg:py-48 relative bg-nis-light text-nis-dark bg-grid overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="flex flex-col lg:flex-row items-start gap-12 lg:gap-32">
          
          {/* Left: Sticky Headline */}
          <div className="lg:w-1/3 lg:sticky lg:top-40 shrink-0">
            <p className="fade-up text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-nis-green mb-6 flex items-center gap-4">
              <span className="w-8 h-px bg-nis-green"></span>
              Core Disciplines
            </p>
            <h2 className="fade-up text-display leading-[0.95] mb-8">
              Precision <br/>
              <span className="text-nis-gray">Engineered.</span>
            </h2>
            <p className="fade-up text-sm font-sans text-nis-slate font-light leading-relaxed mb-10 max-w-sm">
              We approach land surveying not as a bureaucratic hurdle, but as the technical record that protects your title to land.
            </p>
            <div className="fade-up">
              <button
                onClick={onOpenModal}
                className="btn-premium px-8 py-4 border border-nis-dark text-nis-dark text-xs uppercase tracking-widest hover:bg-nis-dark hover:text-nis-light"
              >
                Request Proposal
              </button>
            </div>
          </div>

          {/* Right: Scrolling Editorial Blocks */}
          <div className="lg:w-2/3 flex flex-col gap-12 sm:gap-32">
            {services.map((srv, idx) => (
              <div key={idx} className="relative group">
                <div className="flex flex-row gap-5 sm:gap-12">
                  <div className="fade-up shrink-0">
                    <span className="font-display text-4xl sm:text-8xl text-nis-dark/10 sm:text-nis-dark/5 font-bold group-hover:text-nis-gold transition-colors duration-700">
                      {srv.num}
                    </span>
                  </div>
                  <div className="fade-up pt-1 sm:pt-4">
                    <h3 className="font-display text-2xl sm:text-4xl mb-4 sm:mb-6 tracking-tight group-hover:text-nis-green transition-colors duration-500">
                      {srv.title}
                    </h3>
                    <p className="font-sans text-sm sm:text-base text-nis-slate font-light leading-relaxed max-w-lg mb-5 sm:mb-8">
                      {srv.desc}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {srv.tags.map((tag, tIdx) => (
                        <span key={tIdx} className="text-[10px] font-sans font-semibold uppercase tracking-wider px-3 py-1 border border-nis-dark/10 rounded-full text-nis-dark/60">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
