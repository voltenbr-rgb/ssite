import { C, Rich } from '../cfg';
import { Reveal, Section } from './ui';

/** Selo dourado de garantia de 7 dias. */
function GuaranteeSeal({ className = '', days = 7 }: { className?: string; days?: number }) {
  return (
    <svg
      viewBox="0 0 180 205"
      className={className}
      role="img"
      aria-label={`Selo de garantia de ${days} dias`}
      style={{ filter: 'saturate(0.9) drop-shadow(0 0 18px rgba(255,200,60,.22))' }}
    >
      <defs>
        <linearGradient id="sealGoldA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1a8" />
          <stop offset=".35" stopColor="#ffd24a" />
          <stop offset=".7" stopColor="#b9780f" />
          <stop offset="1" stopColor="#ffe27a" />
        </linearGradient>
        <linearGradient id="sealGoldB" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1a8" />
          <stop offset=".5" stopColor="#e8a91f" />
          <stop offset="1" stopColor="#ffd966" />
        </linearGradient>
        <linearGradient id="sealGoldC" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9a620" />
          <stop offset="1" stopColor="#8f5a07" />
        </linearGradient>
        <clipPath id="sealClip">
          <circle cx="90" cy="90" r="80" />
        </clipPath>
      </defs>
      <path d="M52 140 L82 160 L70 202 L60 186 L42 194 Z" fill="url(#sealGoldC)" />
      <path d="M128 140 L98 160 L110 202 L120 186 L138 194 Z" fill="url(#sealGoldC)" />
      <polygon
        points="90.0,8.0 98.4,15.5 108.2,10.1 114.8,19.2 125.6,16.1 129.9,26.5 141.1,25.9 143.0,37.0 154.1,38.9 153.5,50.1 163.9,54.4 160.8,65.2 169.9,71.8 164.5,81.6 172.0,90.0 164.5,98.4 169.9,108.2 160.8,114.8 163.9,125.6 153.5,129.9 154.1,141.1 143.0,143.0 141.1,154.1 129.9,153.5 125.6,163.9 114.8,160.8 108.2,169.9 98.4,164.5 90.0,172.0 81.6,164.5 71.8,169.9 65.2,160.8 54.4,163.9 50.1,153.5 38.9,154.1 37.0,143.0 25.9,141.1 26.5,129.9 16.1,125.6 19.2,114.8 10.1,108.2 15.5,98.4 8.0,90.0 15.5,81.6 10.1,71.8 19.2,65.2 16.1,54.4 26.5,50.1 25.9,38.9 37.0,37.0 38.9,25.9 50.1,26.5 54.4,16.1 65.2,19.2 71.8,10.1 81.6,15.5"
        fill="url(#sealGoldA)"
      />
      <circle cx="90" cy="90" r="66" fill="url(#sealGoldB)" stroke="#fff3b0" strokeWidth="2" />
      <circle cx="90" cy="90" r="58" fill="none" stroke="#8a5a0a" strokeWidth="1.2" strokeDasharray="3 3" />
      <g
        fill="#5a3a05"
        textAnchor="middle"
        fontFamily="Bricolage Grotesque, Segoe UI, sans-serif"
        fontWeight="800"
      >
        <text x="90" y="56" fontSize="12">
          ★ ★ ★
        </text>
        <text x="90" y="104" fontSize={String(days).length > 1 ? 50 : 60}>
          {days}
        </text>
        <text x="90" y="120" fontSize="12" letterSpacing="1.5">
          DIAS DE
        </text>
        <text x="90" y="136" fontSize="15" letterSpacing="1">
          GARANTIA
        </text>
      </g>
      <g clipPath="url(#sealClip)">
        <rect className="glint" x="0" y="0" width="26" height="200" fill="#fff" opacity=".55" />
      </g>
    </svg>
  );
}

/** Garantia: remove o risco da compra. */
export function Guarantee() {
  const g = C.guarantee || {};
  if (g.enabled === false || !g.title) return null;
  return (
    <Section id="garantia" band>
      <Reveal>
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-3xl border border-gold/30 bg-bg/70 p-6 text-center sm:p-10 md:flex-row md:gap-10 md:text-left">
          <GuaranteeSeal className="w-36 shrink-0 sm:w-40" days={Number(g.days) || 7} />
          <div>
            <h2 className="text-[clamp(1.6rem,3.4vw,2.2rem)] font-extrabold leading-tight">{g.title}</h2>
            {g.text ? <p className="mt-3 text-muted"><Rich text={g.text} /></p> : null}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
