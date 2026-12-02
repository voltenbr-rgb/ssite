import { Clock, TrendingUp, Zap } from '../lucide-react';
import { C, Rich, icon, join } from '../cfg';
import { Cta, Reveal, Section, SectionTitle } from './ui';

const DEF_ICONS = [Zap, TrendingUp, Clock];

/** Transformação: o que muda na vida da pessoa. */
export function Benefits() {
  const b = C.changes || {};
  const items: any[] = (b.items || []).filter((x: any) => x && x.t);
  if (b.enabled === false || !items.length) return null;
  return (
    <Section id="beneficios">
      <SectionTitle eyebrow={b.eyebrow}>{join(b.title, b.highlight)}</SectionTitle>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {items.map((item, index) => {
          const Ico = icon(item.icon2, DEF_ICONS[index % DEF_ICONS.length]);
          return (
            <Reveal key={index} delay={index * 90} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-line border-t-2 border-t-accent/40 bg-panel/70 p-6 sm:p-7">
                <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent"><Ico className="h-6 w-6" aria-hidden="true" /></span>
                <h3 className="text-xl font-bold">{item.t}</h3>
                <p className="mt-2 text-muted"><Rich text={item.d} /></p>
              </div>
            </Reveal>
          );
        })}
      </div>
      {b.ctaText ? (
        <Reveal delay={200} className="mt-10 text-center"><Cta full arrow label="meio">{b.ctaText}</Cta></Reveal>
      ) : null}
    </Section>
  );
}
