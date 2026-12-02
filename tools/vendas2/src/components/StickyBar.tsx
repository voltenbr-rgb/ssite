import { useEffect, useState } from 'react';
import { C, oldPrice, price } from '../cfg';
import { Cta } from './ui';

/**
 * Barra fixa no celular: aparece depois que o botão do topo sai da tela
 * e some quando o botão da oferta ou da chamada final já está visível.
 * onVisibleChange recebe o mesmo estado, para outros avisos acompanharem.
 */
export function StickyBar({ onVisibleChange }: { onVisibleChange?: (visible: boolean) => void }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const heroCta = document.getElementById('hero-cta');
    const targets = ['oferta-cta', 'final-cta']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const visible = new Set<string>();
    let pastHero = false;
    let frame = 0;

    const update = () => {
      pastHero = heroCta ? heroCta.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight;
      const next = pastHero && visible.size === 0;
      setShow(next);
      onVisibleChange?.(next);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).id;
          if (entry.isIntersecting) visible.add(id);
          else visible.delete(id);
        }
        update();
      },
      { threshold: 0 },
    );
    targets.forEach((target) => observer.observe(target));

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [onVisibleChange]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line-2 bg-bg/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-3">
        <div className="min-w-0">
          {oldPrice() ? (
            <p className="text-xs text-muted">
              De <s className="decoration-muted/60">{oldPrice()}</s> por
            </p>
          ) : null}
          <p className="text-xl font-extrabold leading-tight text-accent-soft">{price()}</p>
        </div>
        <Cta size="md" className="shrink-0" label="barra">
          {C.sticky?.ctaText || 'Quero agora'}
        </Cta>
      </div>
    </div>
  );
}
