import { useEffect, useRef, useState } from 'react';
import { LayoutTemplate, MousePointerClick, Repeat, Rocket, Volume2, VolumeX } from '../lucide-react';
import { C, Rich, icon, join } from '../cfg';
import { inlineVideo } from '../lib/inlineVideo';
import { Cta, Reveal, Section, SectionTitle } from './ui';

const DEF_ICONS = [LayoutTemplate, MousePointerClick, Rocket, Repeat];

/** Vídeo vertical em moldura de celular: carrega só quando aparece na tela e começa sem som. */
function PhoneVideo() {
  const m = C.method || {};
  const videoRef = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    inlineVideo.current = el;
    let loaded = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!loaded) { el.src = m.video; el.load(); loaded = true; }
        el.play().catch(() => {});
      } else el.pause();
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => { observer.disconnect(); if (inlineVideo.current === el) inlineVideo.current = null; };
  }, []);
  const enableSound = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = false; el.loop = false; el.controls = true;
    el.play().catch(() => {});
    setSoundOn(true);
  };
  return (
    <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[310px]">
      <div className="absolute -inset-6 -z-10 rounded-full bg-accent/8 blur-3xl" aria-hidden="true" />
      <div className="relative aspect-[9/16] overflow-hidden rounded-[2.2rem] border-[5px] border-[#1b211d] bg-black" style={{ boxShadow: '0 0 0 1px rgb(var(--accent-rgb) / 0.2), 0 30px 80px -24px rgba(0,0,0,0.8)' }}>
        {m.poster ? <img src={m.poster} alt="" width={720} height={1280} className="absolute inset-0 h-full w-full object-cover" /> : null}
        <video ref={videoRef} muted loop playsInline preload="none" onPlaying={() => setPlaying(true)} onError={() => setFailed(true)}
          aria-label={m.videoLabel || 'Vídeo de apresentação'}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing && !failed ? 'opacity-100' : 'opacity-0'}`} />
        {!soundOn && !failed && (
          <>
            <button type="button" onClick={enableSound} aria-label="Ativar som" className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-bg/85 px-2.5 py-1.5 text-xs font-bold text-ink backdrop-blur-md transition-colors hover:border-accent/60">
              <VolumeX className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Sem som
            </button>
            <button type="button" onClick={enableSound} className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-center gap-2 rounded-xl border border-line-2 bg-bg/85 px-4 py-3 text-sm font-bold text-ink backdrop-blur-md transition-colors hover:border-accent">
              <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Toque para ativar o som
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Solução: o método em passos + vídeo de apresentação. */
export function Method() {
  const m = C.method || {};
  const steps: { t: string; d: string; icon?: string }[] = (m.steps || []).filter((s: any) => s && s.t);
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = listRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const value = (window.innerHeight * 0.72 - rect.top) / rect.height;
      setProgress(Math.min(1, Math.max(0, value)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  if (m.enabled === false) return null;
  return (
    <Section id="metodo">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-8">
        <div className="lg:col-span-7">
          <SectionTitle eyebrow={m.eyebrow}>{join(m.title, m.highlight)}</SectionTitle>
          {m.text ? (
            <Reveal delay={80}><p className="mt-5 max-w-[60ch] text-muted sm:text-lg"><Rich text={m.text} /></p></Reveal>
          ) : null}
        </div>
        {m.video ? (
          <div className="lg:col-span-5 lg:row-span-2 lg:self-start lg:sticky lg:top-24">
            <Reveal delay={140}><PhoneVideo /></Reveal>
          </div>
        ) : null}
        <div className="lg:col-span-7">
          {steps.length ? (
            <ol ref={listRef} className="relative">
              <span className="absolute top-[22px] bottom-[22px] left-[21px] w-[2px] bg-line-2" aria-hidden="true" />
              <span className="absolute top-[22px] bottom-[22px] left-[21px] w-[2px] origin-top bg-accent" style={{ transform: `scaleY(${progress})` }} aria-hidden="true" />
              {steps.map((step, index) => {
                const lit = index === 0 || progress >= index / Math.max(1, steps.length - 1) - 0.03;
                const Ico = icon(step.icon, DEF_ICONS[index % DEF_ICONS.length]);
                return (
                  <li key={index} className="pb-7 last:pb-0">
                    <Reveal delay={index * 80} className="relative flex gap-4 sm:gap-5">
                      <span className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${lit ? 'border-accent bg-accent text-accent-ink ring-4 ring-accent/15' : 'border-line-2 bg-panel text-muted'}`}>
                        <Ico className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="pt-0.5">
                        <h3 className="text-lg font-bold sm:text-xl"><span className="mr-2 text-sm font-extrabold text-accent">{String(index + 1).padStart(2, '0')}</span>{step.t}</h3>
                        <p className="text-muted">{step.d}</p>
                      </div>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          ) : null}
          {m.ctaText ? (
            <Reveal delay={200} className="mt-8"><Cta full arrow label="método">{m.ctaText}</Cta></Reveal>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
