import { C, Rich, join } from '../cfg';
import { Cta, Reveal } from './ui';

/** Chamada final: recapitula a oferta e leva para o checkout. */
export function FinalCta() {
  const f = C.final || {};
  if (!f.title) return null;
  return (
    <section id="final" className="relative overflow-hidden border-t border-line/70 py-16 sm:py-20 lg:py-28" style={{ background: 'radial-gradient(60% 90% at 50% 100%, rgb(var(--accent-rgb) / 0.1), transparent 70%)' }}>
      <div className="mx-auto w-full max-w-[1080px] px-5 text-center sm:px-6">
        <Reveal className="mx-auto max-w-2xl">
          <h2 className="text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold leading-[1.08] text-gradient">{join(f.title, f.highlight)}</h2>
          {f.text ? <p className="mx-auto mt-4 max-w-[46ch] text-muted sm:text-lg"><Rich text={f.text} strong="font-bold text-accent-soft" /></p> : null}
          <div className="mt-8"><Cta id="final-cta" full arrow label="final">{f.ctaText || 'Quero agora'}</Cta></div>
          {f.note ? <p className="mx-auto mt-4 max-w-[48ch] text-sm text-muted">{f.note}</p> : null}
        </Reveal>
      </div>
    </section>
  );
}
