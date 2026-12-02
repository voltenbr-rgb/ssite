import { useState } from 'react';
import { Plus } from '../lucide-react';
import { C, Rich, fill, join } from '../cfg';
import { Reveal, Section, SectionTitle } from './ui';

/** Perguntas frequentes em acordeão. */
export function Faq() {
  const f = C.faq || {};
  const FAQS: any[] = (f.items || []).filter((x: any) => x && x.q);
  const [open, setOpen] = useState<number | null>(0);
  if (f.enabled === false || !FAQS.length) return null;
  return (
    <Section id="faq">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4"><SectionTitle eyebrow={f.eyebrow}>{join(f.title || 'Perguntas', f.highlight ?? 'frequentes')}</SectionTitle></div>
        <div className="lg:col-span-8">
          {FAQS.map((item, index) => {
            const isOpen = open === index;
            return (
              <Reveal key={index} delay={index * 40}>
                <div className="border-b border-line">
                  <h3>
                    <button type="button" aria-expanded={isOpen} aria-controls={`faq-resposta-${index}`} onClick={() => setOpen(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-bold transition-colors hover:text-accent-soft">
                      <span>{fill(item.q)}</span>
                      <Plus className={`h-5 w-5 shrink-0 text-accent transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={`faq-resposta-${index}`} className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <div className="overflow-hidden"><p className="pb-5 pr-8 text-muted"><Rich text={item.a} /></p></div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
