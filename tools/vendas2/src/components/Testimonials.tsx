import { useRef, useState } from 'react';
import { C, join } from '../cfg';
import { Reveal, Section, SectionTitle } from './ui';

/** Prova social em formato de conversa. No celular vira um carrossel com deslize. */
export function Testimonials() {
  const t = C.testimonials || {};
  const CHATS: any[] = (t.chats || []).filter((x: any) => x && x.name && (x.messages || []).some((m: any) => m.text));
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  if (t.enabled === false || !CHATS.length) return null;
  const stepSize = () => { const first = trackRef.current?.firstElementChild as HTMLElement | null; return first ? first.offsetWidth + 16 : 1; };
  const handleScroll = () => { const el = trackRef.current; if (!el) return; setActive(Math.min(CHATS.length - 1, Math.max(0, Math.round(el.scrollLeft / stepSize())))); };
  const goTo = (index: number) => { trackRef.current?.scrollTo({ left: index * stepSize(), behavior: 'smooth' }); };
  return (
    <Section id="depoimentos">
      <SectionTitle eyebrow={t.eyebrow}>{join(t.title, t.highlight)}</SectionTitle>
      <Reveal delay={100}>
        <div ref={trackRef} onScroll={handleScroll} aria-label="Depoimentos"
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {CHATS.map((chat, ci) => (
            <article key={ci} className="w-[86%] shrink-0 snap-center rounded-2xl border border-line bg-panel p-4 sm:w-[62%] sm:p-5 lg:w-auto">
              <header className="mb-4 flex items-center gap-3 border-b border-line/70 pb-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border text-base font-extrabold border-line-2 bg-panel-2 text-ink" aria-hidden="true">{String(chat.name).charAt(0)}</span>
                <div>
                  <p className="font-bold leading-tight">{chat.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />{chat.status || 'online'}</p>
                </div>
              </header>
              <div className="space-y-2 text-[0.95rem] leading-snug">
                {chat.messages.filter((m: any) => m.text).map((message: any, mi: number) => (
                  <p key={mi} className={message.me ? 'ml-auto w-fit max-w-[88%] rounded-2xl rounded-tr-sm border border-accent/25 bg-accent/10 px-3.5 py-2.5' : 'w-fit max-w-[92%] rounded-2xl rounded-tl-sm bg-panel-2 px-3.5 py-2.5'}>{message.text}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-2 lg:hidden" role="tablist" aria-label="Navegar pelos depoimentos">
          {CHATS.map((chat, index) => (
            <button key={index} type="button" role="tab" aria-selected={active === index} aria-label={`Depoimento de ${chat.name}`} onClick={() => goTo(index)}
              className={`h-2.5 rounded-full transition-all ${active === index ? 'w-6 bg-accent' : 'w-2.5 bg-line-2 hover:bg-muted/50'}`} />
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
