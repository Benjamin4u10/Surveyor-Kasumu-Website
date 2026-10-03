import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { X, MessageSquare } from 'lucide-react';
import { buildConsultationLink, CONSULTATION_SERVICES } from '../utils/whatsapp';

const labelCls = 'block text-[10px] font-sans font-bold uppercase tracking-widest text-nis-dark/60 mb-3';
const fieldCls = 'w-full bg-transparent border-b border-nis-dark/20 py-3 text-sm font-sans focus:outline-none focus:border-nis-dark transition-colors rounded-none';

export default function SurveyModal({ isOpen, onClose }) {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const firstFieldRef = useRef(null);
  const closingRef = useRef(false);
  const [form, setForm] = useState({ name: '', phone: '', service: CONSULTATION_SERVICES[0], location: '', message: '' });

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    gsap.to(panelRef.current, { x: '100%', duration: 0.6, ease: 'expo.inOut' });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.6, ease: 'power2.in', delay: 0.1 });
    // Close on a timer rather than the tween's onComplete, so the panel can never get stuck open if animation frames stall
    setTimeout(onClose, 700);
  };

  useEffect(() => {
    if (!isOpen) return;
    closingRef.current = false;
    document.body.style.overflow = 'hidden';
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'expo.out' });
    gsap.fromTo(panelRef.current, { x: '100%' }, { x: 0, duration: 0.8, ease: 'expo.out' });
    firstFieldRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e) => { if (e.key === 'Escape') handleClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    window.open(buildConsultationLink({ ...form, details: form.message }), '_blank', 'noopener');
    handleClose();
  };

  return (
    <div
      ref={overlayRef}
      onMouseDown={(e) => { if (e.target === e.currentTarget) handleClose(); }}
      className="fixed inset-0 z-[60] bg-[#0A0E0B]/80 backdrop-blur-md flex justify-end"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consultation-title"
        data-lenis-prevent
        className="w-full max-w-lg h-full bg-nis-light overflow-y-auto border-l border-nis-dark/10 shadow-2xl relative flex flex-col"
      >

        <div className="flex items-center justify-between p-8 border-b border-nis-dark/5">
          <h3 id="consultation-title" className="font-display text-2xl tracking-tight">Consultation</h3>
          <button onClick={handleClose} aria-label="Close consultation form" className="p-2 text-nis-dark/40 hover:text-nis-dark transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 flex-1">
          <p className="font-sans text-xs text-nis-slate font-light leading-relaxed mb-12">
            Send your enquiry straight to the surveyor's office on WhatsApp. Tell us the service you need and where the land is.
          </p>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label htmlFor="modal-name" className={labelCls}>Client / Entity *</label>
              <input id="modal-name" ref={firstFieldRef} type="text" autoComplete="name" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className={fieldCls} />
            </div>
            <div>
              <label htmlFor="modal-phone" className={labelCls}>Direct Line (WhatsApp) *</label>
              <input id="modal-phone" type="tel" autoComplete="tel" required value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className={fieldCls} />
            </div>
            <div>
              <label htmlFor="modal-service" className={labelCls}>Service Required</label>
              <select id="modal-service" value={form.service} onChange={(e) => setForm({...form, service: e.target.value})} className={fieldCls}>
                {CONSULTATION_SERVICES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="modal-location" className={labelCls}>Site Location</label>
              <input id="modal-location" type="text" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} className={fieldCls} />
            </div>
            <div>
              <label htmlFor="modal-message" className={labelCls}>Notes</label>
              <textarea id="modal-message" rows={3} value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} className={`${fieldCls} resize-none`} />
            </div>

            <button type="submit" className="btn-premium w-full py-5 bg-nis-dark text-nis-light text-xs uppercase tracking-widest mt-8">
              <span className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-nis-gold" />
                Dispatch Request
              </span>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
