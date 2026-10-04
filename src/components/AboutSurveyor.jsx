import React from 'react';
import { ArrowRight } from 'lucide-react';
import PostNominal from './PostNominal';
import portrait from '../assets/surveyor-portrait.jpg';

export default function AboutSurveyor({ onOpenModal }) {
  return (
    <section id="about" className="py-16 sm:py-32 relative bg-white text-nis-dark border-t border-nis-dark/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-24">

          {/* Left: Portrait */}
          <div className="lg:w-5/12 shrink-0 fade-up">
            <div className="relative aspect-square sm:aspect-[4/5] max-w-md bg-nis-light border border-nis-dark/10 overflow-hidden lg:sticky lg:top-32">
              <img
                src={portrait}
                alt="Portrait of Surv. Kasumu Taiwo, MNIS"
                width="960"
                height="1191"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute bottom-0 inset-x-0 px-6 pb-5 sm:pb-6 pt-16 sm:pt-24 bg-gradient-to-t from-nis-deep via-nis-deep/70 to-transparent">
                <p className="font-display text-lg text-white tracking-tight">
                  Surv. Kasumu Taiwo<PostNominal className="text-[0.6em] text-nis-gold">MNIS</PostNominal>
                </p>
                <p className="font-sans text-[10px] text-nis-light/70 font-bold uppercase tracking-widest mt-1">Principal Surveyor · SURCON Reg. No. 4895</p>
              </div>
            </div>
          </div>

          {/* Right: Profile */}
          <div className="lg:w-7/12">
            <p className="fade-up text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-nis-green mb-6 flex items-center gap-4">
              <span className="w-8 h-px bg-nis-green"></span>
              The Principal Surveyor
            </p>
            <h2 className="fade-up text-display leading-[0.95] mb-8 sm:mb-10">
              Surv. Kasumu <br/>
              <span className="text-nis-gray">Taiwo</span>
              <PostNominal className="text-[0.3em] font-normal text-nis-green">MNIS</PostNominal>
            </h2>

            <div className="fade-up space-y-6 font-sans text-sm sm:text-base text-nis-slate font-light leading-relaxed max-w-xl mb-10 sm:mb-12">
              <p>
                Surv. Kasumu Taiwo<PostNominal>MNIS</PostNominal> is the Principal Surveyor of Kasumu Taiwo & Co. Ltd, a land surveying practice based in Abeokuta, Ogun State. A graduate of the Federal School of Surveying, Oyo, he has spent over 40 years in the profession. He is registered to practise by the Surveyors Council of Nigeria and is a Member of the Nigerian Institution of Surveyors.
              </p>
              <p>
                He came up in the profession under the direct mentorship of Surv. (Hon.) Bode Adeaga<PostNominal>FNIS, PPNIS</PostNominal>, a Past President of the Nigerian Institution of Surveyors and one of its most respected figures.
              </p>
              <p>
                His practice covers registered survey plans for title applications, topographic and engineering surveys, and sub-consultancy for fellow practitioners. Plans issued by the firm carry his signature and seal, and their record copies are lodged with the Office of the Surveyor-General.
              </p>
            </div>

            <div className="fade-up">
              <button
                onClick={onOpenModal}
                className="btn-premium px-8 py-4 bg-nis-dark text-nis-light text-xs uppercase tracking-widest group"
              >
                <span className="flex items-center gap-3">
                  Speak With The Surveyor
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
