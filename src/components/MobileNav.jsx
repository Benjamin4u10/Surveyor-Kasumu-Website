import React, { useEffect, useState } from 'react';
import { Layers, Calculator, User, MessageSquare } from 'lucide-react';

// Phone and tablet only: an app-style bar fixed to the bottom of the screen, so the tools and
// the contact form are one tap away instead of a long scroll. Desktop uses the top navigation.
const items = [
  { href: '#services', label: 'Services', icon: Layers, sections: ['services', 'b2b'] },
  { href: '#tools', label: 'Tools', icon: Calculator, sections: ['tools'] },
  { href: '#about', label: 'Surveyor', icon: User, sections: ['about'] },
  { href: '#contact', label: 'Contact', icon: MessageSquare, sections: ['contact'] },
];

const isField = (el) => !!el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);

export default function MobileNav({ hidden }) {
  const [current, setCurrent] = useState(null);
  const [typing, setTyping] = useState(false);

  // Highlight the button for whichever section is on screen
  useEffect(() => {
    const update = () => {
      const probe = window.innerHeight * 0.4;
      let id = null;
      document.querySelectorAll('main > section[id]').forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe) id = section.id;
      });
      setCurrent(id); // no re-render when the section has not changed
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Slide out of the way while a form field is in use, so the bar never sits on top of the keyboard
  useEffect(() => {
    const onFocusIn = (e) => { if (isField(e.target)) setTyping(true); };
    const onFocusOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 0);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  return (
    <nav
      aria-label="Quick navigation"
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-nis-dark/10 shadow-[0_-8px_30px_-12px_rgba(10,14,11,0.25)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-out ${
        hidden || typing ? 'translate-y-full' : 'translate-y-0'
      }`}
    >
      <ul className="grid grid-cols-4 max-w-lg mx-auto">
        {items.map(({ href, label, icon: Icon, sections }) => {
          const active = sections.includes(current);
          return (
            <li key={href}>
              <a
                href={href}
                aria-current={active ? 'true' : undefined}
                className={`relative flex flex-col items-center gap-1 pt-3 pb-2.5 text-[9px] font-sans font-bold uppercase tracking-widest transition-colors duration-300 ${
                  active ? 'text-nis-green' : 'text-nis-dark/50'
                }`}
              >
                <span className={`absolute top-0 h-0.5 w-8 bg-nis-green transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`} />
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
