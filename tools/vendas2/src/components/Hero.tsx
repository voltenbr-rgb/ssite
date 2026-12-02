import { Fragment, type CSSProperties } from 'react';
import { Check, Lock, Play, ShieldCheck, Zap } from '../lucide-react';
import { C, Rich, icon, oldPrice, price } from '../cfg';
import { Cta } from './ui';

const CHIP_POS = [
  { className: 'right-[5%] top-[21%]', delay: '0s' },
  { className: 'right-[9%] top-[47%]', delay: '1.6s' },
  { className: 'right-[5%] top-[73%]', delay: '3.2s' },
];
const META_ICONS = [Zap, Lock, ShieldCheck];

/** Primeira dobra: foto ao fundo, promessa, preço e botão de compra. */
export function Hero({ onOpenVideo }: { onOpenVideo: () => void }) {
  const h = C.hero || {};
  // Palavras do título; as da parte em destaque (com 3 letras ou mais) ficam em verde
  const words: { w: string; hl: boolean }[] = [
    ...String(h.title || '').split(/\s+/).filter(Boolean).map((w) => ({ w, hl: false })),
    ...String(h.highlight || '').split(/\s+/).filter(Boolean).map((w) => ({ w, hl: w.replace(/[^\p{L}]/gu, '').length > 2 })),
  ];
  const headline = words.map((x) => x.w).join(' ');
  const chips: string[] = (h.chips || []).filter(Boolean).slice(0, 3);
  const meta: string[] = (h.meta || []).filter((m: string) => m && !/~~/.test(m));
  const video = C.method?.video;
  return (
    <header id="hero" className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pt-20 pb-9 sm:pb-12 lg:justify-center lg:pt-24 lg:pb-16">
      <div className="pointer-events-none absolute inset-0 -z-10">
        {h.photo ? (
          <div className="absolute inset-0 lg:left-[50%]">
            <img src={h.photo} alt="" width={1086} height={1448} fetchPriority="high" decoding="async"
              className="hero-zoom h-full w-full object-cover object-[58%_8%] lg:object-[50%_10%]"
              style={{ filter: 'saturate(0.7) hue-rotate(8deg) brightness(0.95)' }} />
          </div>
        ) : null}
        <div className="absolute inset-0 lg:hidden" style={{ background: 'linear-gradient(180deg, rgb(var(--bg-rgb) / .12) 0%, rgb(var(--bg-rgb) / .42) 26%, rgb(var(--bg-rgb) / .9) 46%, rgb(var(--bg-rgb)) 62%)' }} />
        <div className="absolute inset-0 hidden lg:block" style={{ background: 'linear-gradient(90deg, rgb(var(--bg-rgb)) 0%, rgb(var(--bg-rgb)) 50%, rgb(var(--bg-rgb) / .9) 58%, rgb(var(--bg-rgb) / .3) 70%, rgb(var(--bg-rgb) / .05) 100%)' }} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
        <div className="dot-grid absolute inset-y-0 left-0 hidden w-[50%] opacity-50 lg:block [mask-image:radial-gradient(closest-side,black,transparent)]" />
      </div>

      {chips.length ? (
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[50%] xl:block" aria-hidden="true">
          {chips.map((label, i) => (
            <span key={i} className={`animate-float absolute inline-flex items-center gap-2 rounded-full border border-accent/30 bg-bg/70 px-4 py-2 text-sm font-bold text-ink backdrop-blur-md ${CHIP_POS[i].className}`} style={{ animationDelay: CHIP_POS[i].delay }}>
              <Check className="h-4 w-4 text-accent" />
              {label}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-[1080px] px-5 sm:px-6">
        <div className="max-w-[600px] xl:max-w-[660px]">
          {h.eyebrow ? (
            <p className="hero-fade mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-bg/60 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-accent-soft backdrop-blur-sm" style={{ '--d': '60ms' } as CSSProperties}>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {h.eyebrow}
            </p>
          ) : null}
          <h1 aria-label={headline} className="text-[clamp(2rem,5.4vw,3.45rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">
            {words.map((x, index) => (
              <Fragment key={index}>
                <span aria-hidden="true" className={`hero-word ${x.hl ? 'text-accent-grad' : ''}`} style={{ '--i': index } as CSSProperties}>{x.w}</span>{' '}
              </Fragment>
            ))}
          </h1>
          {h.subtitle ? (
            <p className="hero-fade mt-4 text-lg leading-snug text-ink sm:text-xl" style={{ '--d': '620ms' } as CSSProperties}><Rich text={h.subtitle} /></p>
          ) : null}
          <div className="hero-fade mt-6 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ '--d': '760ms' } as CSSProperties}>
            <Cta id="hero-cta" full arrow label="capa">{h.ctaText || C.cta?.text || 'Quero agora'}</Cta>
            {video ? (
              <button type="button" onClick={onOpenVideo} className="hidden h-14 items-center justify-center gap-2.5 rounded-[0.875rem] border border-line-2 bg-bg/60 px-5 text-base font-bold text-ink backdrop-blur-sm transition-colors hover:border-accent/60 sm:inline-flex sm:h-16">
                <Play className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
                {h.videoText || 'Assista ao vídeo'}
              </button>
            ) : null}
          </div>
          {price() ? (
            <p className="hero-fade mt-4 text-sm text-muted" style={{ '--d': '880ms' } as CSSProperties}>
              {oldPrice() ? <>De <s className="decoration-muted/60">{oldPrice()}</s> por{' '}</> : null}
              <strong className="font-bold text-accent-soft">{price()}</strong>
            </p>
          ) : null}
          {meta.length ? (
            <ul className="hero-fade mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted" style={{ '--d': '960ms' } as CSSProperties}>
              {meta.map((m, i) => {
                const Ico = icon((h.metaIcons || [])[i], META_ICONS[i % 3]);
                return (<li key={i} className="flex items-center gap-1.5"><Ico className="h-4 w-4 text-accent" aria-hidden="true" /> {m}</li>);
              })}
            </ul>
          ) : null}
          {h.sub ? (
            <p className="hero-fade mt-6 hidden max-w-[54ch] text-base text-muted sm:block" style={{ '--d': '1080ms' } as CSSProperties}><Rich text={h.sub} /></p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
