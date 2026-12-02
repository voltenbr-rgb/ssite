import { useEffect, useState } from 'react';
import { C, oldPrice, price } from '../cfg';
import { Cta } from './ui';

/** Barra fixa com marca, preço e botão de compra. A linha inferior mostra o progresso da leitura. */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  const nav = C.nav || {};
  return (
    <nav aria-label="Principal" className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled ? 'border-b border-line/70 bg-bg/85 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-bg/75 to-transparent'}`}>
      <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center justify-between px-5 sm:h-16 sm:px-6">
        <a href="#hero" className="inline-flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/50 bg-bg text-xs font-extrabold text-accent">{nav.mark || 'LP'}</span>
          <span className="text-base font-extrabold tracking-tight">{nav.name || C.brand?.name}</span>
        </a>
        <div className="flex items-center gap-4">
          {price() ? (
            <p className="hidden text-sm text-muted lg:block">
              {oldPrice() ? <>De <s className="decoration-muted/60">{oldPrice()}</s> por{' '}</> : null}
              <strong className="font-bold text-accent-soft">{price()}</strong>
            </p>
          ) : null}
          <Cta size="sm" label="topo">
            {nav.cta || 'Quero o Método'}{nav.ctaSuffix ? <span className="hidden sm:inline"> {nav.ctaSuffix}</span> : null}
          </Cta>
        </div>
      </div>
      <div className="h-[2px] w-full origin-left bg-accent/80" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </nav>
  );
}
