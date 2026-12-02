import { Check, ShieldCheck } from '../lucide-react';
import { C, Rich, fill, oldPrice, price, total, vagas } from '../cfg';
import { includedItems } from './Included';
import { Cta, Reveal, Section } from './ui';

/** Oferta: preço, vagas restantes, tudo que está incluso e o botão de compra. */
export function Offer() {
  const o = C.offer || {};
  if (o.enabled === false) return null;
  const left = vagas();
  const filled = left == null ? 0 : Math.round(((total() - left) / total()) * 100);
  const list = includedItems();
  const trust: string[] = (o.trust || []).filter(Boolean);
  return (
    <Section id="oferta">
      <Reveal>
        <div className="relative mx-auto max-w-[640px] overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-b from-panel via-panel to-bg p-6 sm:p-10" style={{ boxShadow: '0 30px 90px -30px rgb(var(--accent-rgb) / 0.22)' }}>
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(closest-side,black,transparent)]" aria-hidden="true" />
          <div className="relative text-center">
            {o.badge ? <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-accent-soft">{o.badge}</span> : null}
            {oldPrice() ? <p className="mt-5 text-muted">De <s className="decoration-muted/60">{oldPrice()}</s> por apenas</p> : null}
            <p className="mt-1 text-[clamp(3.4rem,14vw,5.2rem)] font-extrabold leading-none tracking-[-0.04em] text-gradient tabular-nums">{price()}</p>
            {o.priceSub ? <p className="mt-3 text-muted">{fill(o.priceSub)}</p> : null}
            {left != null ? (
              <div className="mx-auto mt-6 max-w-md">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-panel-2" aria-hidden="true"><div className="h-full rounded-full bg-accent" style={{ width: `${filled}%` }} /></div>
                <p className="mt-2.5 text-sm text-muted">Vagas restantes nesta oferta:{' '}<strong className="font-extrabold text-accent-soft">{left}</strong></p>
              </div>
            ) : null}
            {list.length ? (
              <ul className="mx-auto mt-7 grid max-w-md gap-2.5 text-left sm:grid-cols-2">
                {list.map((item, i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" /></span>
                    <span>{item.short || item.t}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8">
              <Cta id="oferta-cta" arrow className="w-full" label="oferta">
                {o.ctaShort ? <><span className="sm:hidden">{fill(o.ctaShort)}</span><span className="hidden sm:inline">{fill(o.ctaText || '')}</span></> : fill(o.ctaText || 'Quero garantir')}
              </Cta>
            </div>
            {trust.length ? <p className="mt-3 text-sm text-balance text-muted">{trust.join(' · ')}</p> : null}
            {o.guaranteeLine ? (
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-balance text-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span><Rich text={o.guaranteeLine} /></span>
              </p>
            ) : null}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
