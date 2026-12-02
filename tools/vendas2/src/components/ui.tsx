import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight } from '../lucide-react';
import { C } from '../cfg';

/** Revela o conteúdo suavemente quando ele entra na tela. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('in'); observer.disconnect(); }
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

/** Botão de compra: leva para o checkout (as UTMs da visita são somadas no navegador). */
export function Cta({ children, id, size = 'lg', full = false, className = '', arrow = false, label = '' }: {
  children: ReactNode; id?: string; size?: 'lg' | 'md' | 'sm'; full?: boolean; className?: string; arrow?: boolean; label?: string;
}) {
  const sizeClass = size === 'lg' ? 'h-14 px-5 text-base sm:h-16 sm:px-9 sm:text-lg' : size === 'md' ? 'h-12 px-5 text-base' : 'h-10 px-4 text-sm sm:h-11 sm:px-5';
  return (
    <a id={id} href={C.cta?.url || '#oferta'} data-track="whatsapp" data-label={label || id || 'botão'}
      className={`btn-accent ${sizeClass} ${full ? 'w-full sm:w-auto' : ''} ${className}`}>
      <span className="text-balance">{children}</span>
      {arrow && <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />}
    </a>
  );
}

/** Seção padrão com largura máxima e respiro consistentes. */
export function Section({ id, band = false, className = '', children }: { id?: string; band?: boolean; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`relative overflow-hidden py-16 sm:py-20 lg:py-28 ${band ? 'border-y border-line/70 bg-panel/50' : ''} ${className}`}>
      <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-6">{children}</div>
    </section>
  );
}

/** Título de seção: etiqueta + título com gradiente. */
export function SectionTitle({ eyebrow, children, center = false, className = '' }: { eyebrow?: string; children: ReactNode; center?: boolean; className?: string }) {
  return (
    <Reveal className={`${center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
      {eyebrow ? (
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent sm:text-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-[clamp(1.85rem,4.2vw,2.9rem)] font-extrabold leading-[1.08] text-balance text-gradient">{children}</h2>
    </Reveal>
  );
}
