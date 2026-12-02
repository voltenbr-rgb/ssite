import { Check, CircleCheck, X } from '../lucide-react';
import { C, Rich, join } from '../cfg';
import { Reveal, Section, SectionTitle } from './ui';

/** Qualificação: para quem serve, para quem não serve e o antes/depois. */
export function Fit() {
  const f = C.fit || {};
  const FOR: string[] = (f.items || []).filter(Boolean);
  const NOT_FOR: string[] = (f.notFor || []).filter(Boolean);
  const WITHOUT: string[] = (f.badItems || []).filter(Boolean);
  const WITH: string[] = (f.goodItems || []).filter(Boolean);
  if (f.enabled === false || (!FOR.length && !WITHOUT.length && !WITH.length)) return null;
  return (
    <Section id="para-quem" band>
      <SectionTitle eyebrow={f.eyebrow}>{join(f.title, f.highlight)}</SectionTitle>
      {FOR.length || NOT_FOR.length ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <ul className="space-y-3 lg:col-span-7">
            {FOR.map((text, index) => (
              <li key={index}>
                <Reveal delay={index * 70}>
                  <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-bg/70 p-4 sm:p-5">
                    <CircleCheck className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
                    <p className="text-base leading-snug sm:text-lg"><Rich text={text} /></p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
          {NOT_FOR.length ? (
            <Reveal delay={160} className="lg:col-span-5">
              <div className="h-full rounded-2xl border border-line/80 bg-bg/50 p-5 sm:p-6">
                <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-muted">{f.notForTitle || 'Não é para você se'}</h3>
                <ul className="mt-4 space-y-3">
                  {NOT_FOR.map((text, i) => (
                    <li key={i} className="flex items-start gap-3 text-muted"><X className="mt-1 h-4 w-4 shrink-0 text-muted/70" aria-hidden="true" /><span>{text}</span></li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ) : null}
        </div>
      ) : null}
      {WITHOUT.length || WITH.length ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-line bg-bg/70 p-6">
              <h3 className="text-lg font-bold text-muted">{f.badTitle || 'Sem o método'}</h3>
              <ul className="mt-4 space-y-2.5">
                {WITHOUT.map((text, i) => (
                  <li key={i} className="flex items-start gap-3 text-muted"><X className="mt-1 h-4 w-4 shrink-0 text-muted/70" aria-hidden="true" /><span>{text}</span></li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-2xl border border-accent/30 bg-accent/[0.04] p-6">
              <h3 className="text-lg font-bold text-accent-soft">{f.goodTitle || 'Com o método'}</h3>
              <ul className="mt-4 space-y-2.5">
                {WITH.map((text, i) => (
                  <li key={i} className="flex items-start gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /><span>{text}</span></li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      ) : null}
    </Section>
  );
}
