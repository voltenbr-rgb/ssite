import { CirclePlay, FileText, Gift, Wrench } from '../lucide-react';
import { C, Rich, icon, join } from '../cfg';
import { Reveal, Section, SectionTitle } from './ui';

const DEF_ICONS = [CirclePlay, Wrench, FileText, Gift];
export const includedItems = (): any[] => (C.deliver?.items || []).filter((x: any) => x && x.t);

/** Entregáveis: o que a pessoa recebe ao entrar. */
export function Included() {
  const d = C.deliver || {};
  const items = includedItems();
  if (d.enabled === false || !items.length) return null;
  return (
    <Section id="incluso" band>
      <SectionTitle eyebrow={d.eyebrow}>{join(d.title, d.highlight)}</SectionTitle>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item, index) => {
          const Ico = icon(item.icon, DEF_ICONS[index % DEF_ICONS.length]);
          return (
            <Reveal key={index} delay={index * 80} className="h-full">
              <div className="group flex h-full flex-col rounded-2xl border border-line bg-bg/70 p-6 transition-colors hover:border-accent/50">
                <div className="mb-5 flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent"><Ico className="h-6 w-6" aria-hidden="true" /></span>
                  <span className="text-sm font-extrabold text-line-2 transition-colors group-hover:text-accent">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="text-lg font-bold leading-snug">{item.t}</h3>
                <p className="mt-2 text-base text-muted"><Rich text={item.d} /></p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
