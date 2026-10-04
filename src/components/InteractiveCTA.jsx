import React, { useState } from 'react';
import { MessageSquare, MapPin } from 'lucide-react';
import { buildConsultationLink, CONSULTATION_SERVICES, OFFICE_MAP_LINK } from '../utils/whatsapp';

export default function InteractiveCTA() {
  const [form, setForm] = useState({
    name: '', phone: '', service: CONSULTATION_SERVICES[0], location: '', notes: ''
  });
  const [whatsappLink, setWhatsappLink] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const link = buildConsultationLink({ ...form, details: form.notes });
    // Open straight from the click - browsers block windows opened after a delay
    window.open(link, '_blank', 'noopener');
    setWhatsappLink(link);
  };

  return (
    <section id="contact" className="py-16 sm:py-32 relative bg-brand-green text-nis-light overflow-hidden">
      {/* Brand green (shared with the sub-consultancy section): keeps the light / dark rhythm after the
          white profile section, and is clearly a different colour from the near-black footer below it */}
      <div className="absolute inset-0 bg-grid-dark opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-24">
          
          <div className="lg:w-1/2">
            <h2 className="fade-up text-display leading-tight mb-8 text-white">
              Initiate <br/> <span className="text-nis-gold">Consultation.</span>
            </h2>
            <p className="fade-up text-sm font-sans text-nis-light/80 font-light leading-relaxed max-w-sm mb-8 sm:mb-12">
              Send your property details for a quotation in line with the NIS professional scale of fees, or for a B2B lodgement review.
            </p>
            <div className="fade-up border-l border-nis-light/20 pl-6">
              <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-nis-gold mb-2">Office</p>
              <p className="font-sans text-base text-white font-medium">Abeokuta, Ogun State</p>
              <p className="font-sans text-xs text-nis-light/70 mt-1">4, Balogun Parapo Street, Oke-iro Adatan Junction, Abeokuta, Ogun State</p>
              <a href={OFFICE_MAP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-3 text-[10px] font-sans font-bold uppercase tracking-widest text-nis-light/80 hover:text-nis-gold transition-colors border-b border-nis-light/20 pb-1">
                <MapPin className="w-3 h-3" /> Get Directions
              </a>
              <p className="font-sans text-sm text-nis-light mt-6">
                <a href="tel:+2348038453471" className="hover:text-nis-gold transition-colors">+234 803 845 3471</a>
              </p>
              <p className="font-sans text-sm text-nis-light mt-1">
                <a href="mailto:kasumutaiwo.co@gmail.com" className="hover:text-nis-gold transition-colors break-all">kasumutaiwo.co@gmail.com</a>
              </p>
            </div>
          </div>

          <div className="lg:w-1/2 fade-up">
            <div className="bg-white text-nis-dark p-6 sm:p-12 border border-nis-dark/10">
              {whatsappLink ? (
                <div className="py-16 text-center">
                  <h4 className="font-display text-3xl mb-4">Transmission Ready</h4>
                  <p className="font-sans text-sm text-nis-slate font-light mb-8">Your request is ready to send in WhatsApp. If it did not open, use the button below.</p>
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest mb-8">
                    <span className="flex items-center gap-3">
                      <MessageSquare className="w-4 h-4 text-nis-gold" />
                      Open WhatsApp
                    </span>
                  </a>
                  <button onClick={() => setWhatsappLink(null)} className="text-[10px] font-bold uppercase tracking-widest text-nis-green border-b border-nis-green pb-1">
                    Edit Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div>
                      <label htmlFor="cta-name" className="block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3">Client / Entity *</label>
                      <input id="cta-name" type="text" autoComplete="name" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none" />
                    </div>
                    <div>
                      <label htmlFor="cta-phone" className="block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3">Direct Line (WhatsApp) *</label>
                      <input id="cta-phone" type="tel" autoComplete="tel" required value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="cta-service" className="block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3">Service Required</label>
                    <select id="cta-service" value={form.service} onChange={(e) => setForm({...form, service: e.target.value})} className="w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none">
                      {CONSULTATION_SERVICES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="cta-location" className="block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3">Site Location</label>
                    <input id="cta-location" type="text" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} className="w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none" />
                  </div>

                  <div>
                    <label htmlFor="cta-notes" className="block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3">Notes</label>
                    <textarea id="cta-notes" rows={2} value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} className="w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none resize-none" />
                  </div>

                  <button type="submit" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest mt-4">
                    <span className="flex items-center gap-3">
                      <MessageSquare className="w-4 h-4 text-nis-gold" />
                      Dispatch Request
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
