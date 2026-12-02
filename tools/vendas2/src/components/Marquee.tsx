import { C } from '../cfg';

/** Faixa rolante com os principais diferenciais. */
export function Marquee() {
  const items: string[] = (C.ticker1 || []).filter(Boolean);
  if (!items.length) return null;
  return (
    <div className="relative overflow-hidden border-y border-line/70 bg-panel/60 py-3.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {items.map((item, i) => (
              <li key={i} className="flex items-center gap-6 whitespace-nowrap pr-6 text-sm font-bold uppercase tracking-[0.14em] text-muted">
                {item}
                <span className="text-accent/60">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
