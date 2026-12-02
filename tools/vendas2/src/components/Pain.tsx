import { CirclePlay, Code, LayoutTemplate, TrendingUp, Wallet } from '../lucide-react';
import { C, Rich, icon, join } from '../cfg';
import { Reveal, Section, SectionTitle } from './ui';

const DEF_ICONS = [LayoutTemplate, Wallet, CirclePlay, Code, TrendingUp];

/** Dor: o visitante se reconhece no problema antes de ouvir a solução. */
export function Pain() {
  const p = C.pain || {};
  const items: string[] = (p.items || []).filter(Boolean);
  if (p.enabled === false || !items.length) return null;
  return (
    <Section id="dor" band>
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionTitle eyebrow={p.eyebrow}>{join(p.title, p.highlight)}</SectionTitle>
          <ul className="mt-8 space-y-3">
            {items.map((text, index) => {
              const Ico = icon((p.icons || [])[index], DEF_ICONS[index % DEF_ICONS.length]);
              return (
                <li key={index}>
                  <Reveal delay={index * 70}>
                    <div className="flex items-start gap-4 rounded-2xl border border-line bg-bg/70 p-4 sm:p-5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line-2 bg-panel text-accent"><Ico className="h-5 w-5" aria-hidden="true" /></span>
                      <p className="text-base leading-snug sm:text-lg"><Rich text={text} /></p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
        {p.close || p.closeHighlight ? (
          <Reveal delay={200} className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="text-[clamp(1.6rem,3.2vw,2.35rem)] font-extrabold leading-[1.12] text-gradient">{join(p.close, p.closeHighlight)}</p>
          </Reveal>
        ) : null}
      </div>
    </Section>
  );
}
