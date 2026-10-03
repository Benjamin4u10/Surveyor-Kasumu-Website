import React from 'react';

// Professional designation (MNIS, FNIS) set small after a surveyor's name, like a tag.
// It takes the weight of the text around it rather than being bold.
// Always write names as: Surv. <Name> <PostNominal>MNIS</PostNominal>
export default function PostNominal({ children, className = 'text-[0.72em]' }) {
  return (
    <span className={`font-sans uppercase tracking-wider whitespace-nowrap ml-[0.3em] ${className}`}>
      {children}
    </span>
  );
}
