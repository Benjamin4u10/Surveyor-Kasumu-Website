import React, { useEffect, useState } from 'react';
import { Home, Layers, Calculator, User, MessageSquare } from 'lucide-react';

// Phone and tablet only: an app-style bar fixed to the bottom of the screen. Each button opens
// its own screen (see SECTION_SCREEN in App.jsx) rather than scrolling one long page.
// Desktop uses the top navigation.
const items = [
  { href: '#top', label: 'Home', icon: Home, screen: 'home' },
  { href: '#services', label: 'Services', icon: Layers, screen: 'services' },
  { href: '#tools', label: 'Tools', icon: Calculator, screen: 'tools' },
  { href: '#about', label: 'Surveyor', icon: User, screen: 'about' },
  { href: '#contact', label: 'Contact', icon: MessageSquare, screen: 'contact' },
];

const isField = (el) => !!el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);

export default function MobileNav({ screen, hidden }) {
  const [typing, setTyping] = useState(false);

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
      aria-label="Screens"
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-nis-dark/10 shadow-[0_-8px_30px_-12px_rgba(10,14,11,0.25)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-out ${
        hidden || typing ? 'translate-y-full' : 'translate-y-0'
      }`}
    >
      <ul className="grid grid-cols-5 max-w-lg mx-auto">
        {items.map(({ href, label, icon: Icon, screen: target }) => {
          const active = screen === target;
          return (
            <li key={href}>
              <a
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-1 pt-3 pb-2.5 text-[9px] font-sans font-bold uppercase tracking-wider transition-colors duration-300 ${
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
