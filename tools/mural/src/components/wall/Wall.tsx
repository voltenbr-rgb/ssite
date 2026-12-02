"use client";

import QRCode from "@/lib/qrcode";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_WALL_CONFIG,
  WALL_POLL_MS,
  type PublicMessage,
  type WallConfig,
  boot,
} from "@/lib/constants";

interface WallEvent {
  title: string;
  brideName: string;
  qrCallText: string;
}

function durationFor(m: PublicMessage | undefined, cfg: WallConfig) {
  if (!m) return cfg.wallSeconds * 1000;
  // Tempo definido pela noiva para esta mensagem: respeita exatamente.
  if (m.displaySeconds) return m.displaySeconds * 1000;
  const extra = Math.min(7000, Math.max(0, m.body.length - 80) * 25);
  return cfg.wallSeconds * 1000 + extra + (m.photoUrl && cfg.showPhotos ? 1500 : 0);
}

function preload(url: string | null): Promise<void> {
  if (!url) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    const done = () => resolve();
    img.onload = done;
    img.onerror = done;
    setTimeout(done, 3500);
    img.src = url;
  });
}

function textSize(len: number, hasPhoto: boolean) {
  const base = len < 70 ? 4.6 : len < 140 ? 3.8 : len < 260 ? 3.0 : 2.4;
  const vw = hasPhoto ? base * 0.78 : base;
  return `clamp(1.25rem, ${vw}vw, ${vw * 1.25}rem)`;
}

function scrollTextSize(len: number, hasPhoto: boolean) {
  const base = len < 70 ? 2.5 : len < 140 ? 2.1 : len < 260 ? 1.8 : 1.5;
  const vw = hasPhoto ? base * 0.9 : base;
  return `clamp(1rem, ${vw}vw, ${vw * 1.35}rem)`;
}

export function Wall({ slug, initialBride }: { slug: string; initialBride: string }) {
  const [event, setEvent] = useState<WallEvent | null>(null);
  const [cfg, setCfg] = useState<WallConfig>(DEFAULT_WALL_CONFIG);
  const [list, setList] = useState<PublicMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [offline, setOffline] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<PublicMessage | null>(null);
  const [paused, setPaused] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [showUi, setShowUi] = useState(true);
  const [qr, setQr] = useState<string | null>(null);
  const [guestUrl, setGuestUrl] = useState("");

  const sigRef = useRef("");
  const seenRef = useRef<Set<number>>(new Set());
  const priorityRef = useRef<number[]>([]);
  const listRef = useRef<PublicMessage[]>([]);
  const currentRef = useRef<number | null>(null);
  const switchingRef = useRef(false);

  listRef.current = list;
  currentRef.current = currentId;

  const byId = useMemo(() => new Map(list.map((m) => [m.id, m])), [list]);
  const current = currentId != null ? byId.get(currentId) : undefined;
  const scrolling = cfg.wallMode === "rolagem";

  // ---------- QR ----------
  useEffect(() => {
    const url = boot().guestUrl;
    setGuestUrl(url.replace(/^https?:\/\//, ""));
    QRCode.toDataURL(url, { margin: 1, width: 480, errorCorrectionLevel: "M", color: { dark: "#2a2420", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(null));
  }, [slug]);

  // ---------- Troca de card (modo destaque) ----------
  const goTo = useCallback(async (id: number | null) => {
    if (switchingRef.current) return;
    const prevId = currentRef.current;
    if (id === prevId) return;
    switchingRef.current = true;
    const next = id != null ? listRef.current.find((m) => m.id === id) : undefined;
    await preload(next?.photoUrl ?? null);
    const prev = prevId != null ? listRef.current.find((m) => m.id === prevId) : undefined;
    setLeaving(prev ?? null);
    setCurrentId(id);
    switchingRef.current = false;
    setTimeout(() => setLeaving(null), 950);
  }, []);

  const pickNext = useCallback((dir: 1 | -1 = 1): number | null => {
    const l = listRef.current;
    if (!l.length) return null;
    while (dir === 1 && priorityRef.current.length) {
      const pid = priorityRef.current.shift()!;
      if (l.some((m) => m.id === pid)) return pid;
    }
    const idx = l.findIndex((m) => m.id === currentRef.current);
    if (idx === -1) return l[0].id;
    return l[(idx + dir + l.length) % l.length].id;
  }, []);

  // ---------- Polling (sem piscar: só atualiza se mudou) ----------
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const res = await fetch(`/api/mural/${slug}/wall`, { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { event: WallEvent; config: WallConfig; messages: PublicMessage[] };
        if (!alive) return;
        setOffline(false);
        setEvent((e) => (e && e.qrCallText === data.event.qrCallText && e.title === data.event.title ? e : data.event));
        setCfg((c) => (JSON.stringify(c) === JSON.stringify(data.config) ? c : data.config));

        const sig = data.messages.map((m) => `${m.id}:${m.favorite ? 1 : 0}:${m.displaySeconds ?? ""}`).join(",");
        if (sig !== sigRef.current) {
          sigRef.current = sig;
          const firstLoad = seenRef.current.size === 0 && !listRef.current.length;
          const fresh = data.messages.filter((m) => !seenRef.current.has(m.id)).map((m) => m.id);
          data.messages.forEach((m) => seenRef.current.add(m.id));
          if (!firstLoad && fresh.length) priorityRef.current.push(...fresh.reverse());
          listRef.current = data.messages;
          setList(data.messages);
          // card atual foi removido pela noiva → segue para o próximo
          if (currentRef.current != null && !data.messages.some((m) => m.id === currentRef.current)) {
            const nextId = priorityRef.current.shift() ?? data.messages[0]?.id ?? null;
            setLeaving(null);
            setCurrentId(nextId);
          } else if (currentRef.current == null && data.messages.length) {
            setCurrentId(data.messages[0].id);
          }
        }
        setLoaded(true);
      } catch {
        if (alive) {
          setOffline(true);
          setLoaded(true);
        }
      } finally {
        if (alive) timer = setTimeout(poll, WALL_POLL_MS);
      }
    };
    poll();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [slug]);

  // ---------- Rotação automática (modo destaque) ----------
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (paused || scrolling || currentId == null) return;
    const cur = listRef.current.find((m) => m.id === currentId);
    const t = setTimeout(() => {
      const n = pickNext(1);
      if (n != null && n !== currentRef.current) goTo(n);
      else setTick((x) => x + 1); // só há uma mensagem: tenta de novo depois
    }, durationFor(cur, cfg));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, paused, tick, goTo, pickNext, scrolling, cfg]);

  // ---------- Tela sempre acesa ----------
  // Pede ao navegador para não apagar a tela nem entrar em descanso enquanto o telão estiver aberto.
  // O navegador solta esse pedido quando a aba fica escondida; por isso pedimos de novo ao voltar.
  const [awake, setAwake] = useState<boolean | null>(null);
  useEffect(() => {
    type WL = { release: () => Promise<void>; addEventListener: (t: string, f: () => void) => void };
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WL> } };
    if (!nav.wakeLock) {
      setAwake(false);
      return;
    }
    let lock: WL | null = null;
    let alive = true;
    const ask = async () => {
      if (!alive || document.visibilityState !== "visible") return;
      try {
        lock = await nav.wakeLock!.request("screen");
        setAwake(true);
        lock.addEventListener("release", () => alive && setAwake(false));
      } catch {
        setAwake(false);
      }
    };
    const onVis = () => document.visibilityState === "visible" && ask();
    ask();
    document.addEventListener("visibilitychange", onVis);
    // alguns navegadores só liberam depois de um toque/clique na página
    window.addEventListener("pointerdown", onVis);
    window.addEventListener("keydown", onVis);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", onVis);
      window.removeEventListener("keydown", onVis);
      lock?.release().catch(() => {});
    };
  }, []);

  // ---------- Fullscreen / teclado / cursor ----------
  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const onFs = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "p" || e.key === "P") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "f" || e.key === "F") toggleFull();
      else if (scrolling) return;
      else if (e.key === "ArrowRight") goTo(pickNext(1));
      else if (e.key === "ArrowLeft") goTo(pickNext(-1));
    };
    window.addEventListener("keydown", onKey);
    let hideT: ReturnType<typeof setTimeout>;
    const onMove = () => {
      setShowUi(true);
      clearTimeout(hideT);
      hideT = setTimeout(() => setShowUi(false), 3000);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchstart", onMove);
    onMove();
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchstart", onMove);
      clearTimeout(hideT);
    };
  }, [goTo, pickNext, toggleFull, scrolling]);

  const bride = event?.brideName ?? initialBride;
  const callText = event?.qrCallText ?? `Envie uma mensagem para a ${bride} e o casal!`;
  const empty = loaded && list.length === 0;

  return (
    <main className={`wall-bg relative flex h-dvh w-full flex-col overflow-hidden text-ivory ${showUi ? "" : "cursor-none"}`}>
      {/* Cabeçalho */}
      <header className="relative z-10 flex items-end justify-between px-[3vw] pt-[2.5vh]">
        <div>
          <p className="text-[clamp(0.6rem,0.8vw,0.9rem)] uppercase tracking-[0.4em] text-gold">Mural do Casamento</p>
          <h1 className="font-script text-[clamp(2.2rem,4.2vw,5rem)] leading-none text-ivory">{bride}</h1>
        </div>
        <div className="flex items-center gap-3 pb-2 text-[clamp(0.7rem,0.9vw,1rem)] text-ivory/60">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`absolute inline-flex h-full w-full rounded-full ${offline ? "bg-rose" : "animate-ping bg-gold/70"}`} />
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${offline ? "bg-rose" : "bg-gold"}`} />
          </span>
          {offline ? "reconectando…" : `${list.length} ${list.length === 1 ? "mensagem" : "mensagens"}`}
          {paused && <span className="rounded-full border border-ivory/20 px-2 py-0.5 text-ivory/70">pausado</span>}
          {awake === false && showUi && (
            <span title="Toque ou clique na tela para manter acesa" className="rounded-full border border-rose/40 px-2 py-0.5 text-rose">
              toque na tela para mantê-la acesa
            </span>
          )}
        </div>
      </header>

      {/* Palco */}
      <section className={`relative z-0 min-h-0 flex-1 overflow-hidden ${scrolling ? "" : "px-[3vw] py-[3vh]"}`}>
        {!loaded && (
          <div className="flex h-full items-center justify-center">
            <p className="font-display animate-pulse text-3xl italic text-ivory/50">Carregando mensagens…</p>
          </div>
        )}

        {empty && (
          <div className="animate-fade-in flex h-full flex-col items-center justify-center px-[3vw] text-center">
            <p className="font-display text-[clamp(2rem,4.5vw,5rem)] italic leading-tight">Seja o primeiro a deixar<br />uma mensagem ✨</p>
            <div className="gold-rule mt-6 w-64" />
            {qr && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="QR Code" className="mt-8 h-[28vh] w-[28vh] rounded-2xl bg-white p-3" />
            )}
            <p className="mt-4 text-[clamp(0.9rem,1.3vw,1.4rem)] text-ivory/70">{callText}</p>
          </div>
        )}

        {!empty && scrolling && <ScrollWall list={list} cfg={cfg} paused={paused} />}
        {!empty && !scrolling && (
          <>
            {leaving && <WallCard key={`l-${leaving.id}`} m={leaving} cfg={cfg} className="wall-card-leave" />}
            {current && <WallCard key={`c-${current.id}`} m={current} cfg={cfg} className={`fx-${cfg.wallEffect}`} />}
          </>
        )}
      </section>

      {/* Barra de progresso */}
      {current && !paused && !scrolling && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-ivory/5">
          <div
            key={`p-${current.id}-${tick}`}
            className="progress-bar h-full bg-gradient-to-r from-gold/40 to-gold"
            style={{ animationDuration: `${durationFor(current, cfg)}ms` }}
          />
        </div>
      )}

      {/* QR discreto */}
      {!empty && qr && (
        <aside className="absolute bottom-[3vh] right-[2vw] z-20 flex items-center gap-3 rounded-2xl border border-ivory/10 bg-night/70 p-2.5 pr-4 backdrop-blur-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR Code para enviar mensagem" className="h-[clamp(84px,11vh,150px)] w-[clamp(84px,11vh,150px)] rounded-xl bg-white p-1.5" />
          <div className="max-w-[16vw]">
            <p className="font-display text-[clamp(0.95rem,1.25vw,1.5rem)] leading-tight text-ivory">{callText}</p>
            <p className="mt-1 truncate text-[clamp(0.6rem,0.75vw,0.85rem)] text-gold">{guestUrl}</p>
          </div>
        </aside>
      )}

      {/* Controles discretos */}
      <div
        className={`absolute right-[2vw] top-[2.5vh] z-30 flex gap-2 transition-opacity duration-500 ${showUi ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        {!scrolling && (
          <>
            <CtrlBtn label="Anterior (←)" onClick={() => goTo(pickNext(-1))}>‹</CtrlBtn>
            <CtrlBtn label="Próxima (→)" onClick={() => goTo(pickNext(1))}>›</CtrlBtn>
          </>
        )}
        <CtrlBtn label={paused ? "Retomar (espaço)" : "Pausar (espaço)"} onClick={() => setPaused((p) => !p)}>
          {paused ? "▶" : "❚❚"}
        </CtrlBtn>
        <CtrlBtn label={isFull ? "Sair da tela cheia (F)" : "Tela cheia (F)"} onClick={toggleFull}>
          {isFull ? "⤡" : "⤢"}
        </CtrlBtn>
      </div>
    </main>
  );
}

function CtrlBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/15 bg-night/60 text-lg text-ivory/80 backdrop-blur transition hover:border-gold hover:text-gold"
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Modo destaque: uma mensagem por vez                                 */
/* ------------------------------------------------------------------ */
function WallCard({ m, cfg, className }: { m: PublicMessage; cfg: WallConfig; className: string }) {
  const hasPhoto = Boolean(m.photoUrl) && cfg.showPhotos;
  const time = new Date(m.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return (
    <div className={`absolute inset-x-[3vw] inset-y-[3vh] flex items-center justify-center ${className}`}>
      <article
        className={`relative grid max-h-full w-full max-w-[min(92vw,1500px)] overflow-hidden rounded-[2rem] bg-ivory text-ink shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)] ${
          hasPhoto ? "grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" : "grid-cols-1"
        }`}
        style={{ height: hasPhoto ? "min(68vh, 760px)" : undefined }}
      >
        {hasPhoto && (
          <div className="relative overflow-hidden bg-cream">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.photoUrl!} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.photoUrl!} alt={`Foto de ${m.guestName}`} className="slow-zoom relative h-full w-full object-contain" />
          </div>
        )}
        <div className={`flex flex-col justify-center ${hasPhoto ? "px-[3.2vw] py-[4vh]" : "px-[6vw] py-[7vh] text-center"}`}>
          <span className={`font-display leading-none text-gold ${hasPhoto ? "text-[6vw]" : "mx-auto text-[7vw]"} -mb-[2vw] select-none`}>“</span>
          <p
            className="font-display whitespace-pre-line break-words font-medium italic leading-[1.18] text-ink"
            style={{ fontSize: textSize(m.body.length, hasPhoto) }}
          >
            {m.body}
          </p>
          <div className={`mt-[3.5vh] flex items-center gap-4 ${hasPhoto ? "" : "justify-center"}`}>
            <div className="gold-rule w-16" />
            <div className={hasPhoto ? "" : "text-center"}>
              <p className="text-[clamp(1rem,1.7vw,2rem)] font-medium tracking-wide text-ink">
                {m.guestName} {m.favorite && <span className="text-gold" title="Favorita da noiva">♥</span>}
              </p>
              <p className="text-[clamp(0.65rem,0.8vw,0.95rem)] uppercase tracking-[0.25em] text-muted">{time}</p>
            </div>
            {!hasPhoto && <div className="gold-rule w-16" />}
          </div>
        </div>
      </article>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modo rolagem: as mensagens sobem aos poucos, sem parar              */
/* ------------------------------------------------------------------ */
function ScrollWall({ list, cfg, paused }: { list: PublicMessage[]; cfg: WallConfig; paused: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const yRef = useRef(0);
  const hRef = useRef(0);
  const startedRef = useRef(false);
  const speedRef = useRef(cfg.scrollSpeed);
  const pausedRef = useRef(paused);
  const [stageH, setStageH] = useState(0);
  const [ready, setReady] = useState(false);

  speedRef.current = cfg.scrollSpeed;
  pausedRef.current = paused;

  // Mais antigas no topo, mais novas entrando por baixo — assim nada "pula" quando chega mensagem.
  const ordered = useMemo(() => [...list].reverse(), [list]);
  const columns = useMemo(
    () => Array.from({ length: cfg.scrollColumns }, (_, ci) => ordered.filter((_, i) => i % cfg.scrollColumns === ci)),
    [ordered, cfg.scrollColumns],
  );

  useEffect(() => {
    const stage = stageRef.current;
    const copy = copyRef.current;
    const track = trackRef.current;
    if (!stage || !copy || !track) return;

    const measure = () => {
      const h = copy.offsetHeight;
      const vh = stage.clientHeight;
      hRef.current = h;
      setStageH(vh);
      if (!startedRef.current && h > 0) {
        // começa mostrando as mais recentes
        yRef.current = h > vh ? -(h - vh) : 0;
        startedRef.current = true;
        setReady(true);
      }
      while (yRef.current <= -h) yRef.current += h;
      track.style.transform = `translate3d(0, ${yRef.current}px, 0)`;
    };

    const ro = new ResizeObserver(measure);
    ro.observe(copy);
    ro.observe(stage);
    measure();

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && hRef.current > 0) {
        yRef.current -= speedRef.current * dt;
        if (yRef.current <= -hRef.current) yRef.current += hRef.current; // emenda invisível
        track.style.transform = `translate3d(0, ${yRef.current}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const max = Math.max(0, hRef.current - stage.clientHeight);
      yRef.current = Math.min(0, Math.max(-max, yRef.current + (e.key === "ArrowUp" ? 260 : -260)));
      track.style.transform = `translate3d(0, ${yRef.current}px, 0)`;
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const renderCopy = (k: number) => (
    <div
      key={k}
      ref={k === 0 ? copyRef : undefined}
      aria-hidden={k === 1 || undefined}
      className={`mx-auto grid w-full max-w-[1800px] gap-[2.2vh] px-[3vw] py-[2.2vh] ${cfg.scrollColumns === 2 ? "grid-cols-2" : "max-w-[1150px] grid-cols-1"}`}
      style={{ minHeight: stageH || undefined }}
    >
      {columns.map((items, ci) => (
        <div key={ci} className="flex flex-col justify-end gap-[2.2vh]">
          {items.map((m) => (
            <ScrollCard key={m.id} m={m} showPhotos={cfg.showPhotos} />
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <div ref={stageRef} className="relative h-full w-full overflow-hidden">
      <div ref={trackRef} className={`will-change-transform transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        {renderCopy(0)}
        {renderCopy(1)}
      </div>
      {/* Sombras suaves no topo e na base */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[9vh] bg-gradient-to-b from-night to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[9vh] bg-gradient-to-t from-night to-transparent" />
    </div>
  );
}

function ScrollCard({ m, showPhotos }: { m: PublicMessage; showPhotos: boolean }) {
  const photo = showPhotos && m.photoUrl;
  return (
    <article
      className={`grid overflow-hidden rounded-[1.6rem] bg-ivory text-ink shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] ${
        photo ? "grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" : "grid-cols-1"
      }`}
      style={{ minHeight: "clamp(190px, 28vh, 400px)" }}
    >
      {photo && (
        <div className="relative overflow-hidden bg-cream">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.photoUrl!} alt={`Foto de ${m.guestName}`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      )}
      <div className={`flex flex-col justify-center px-[2.2vw] py-[2.6vh] ${photo ? "" : "text-center"}`}>
        <p
          className="font-display whitespace-pre-line break-words italic leading-[1.2]"
          style={{ fontSize: scrollTextSize(m.body.length, Boolean(photo)) }}
        >
          “{m.body}”
        </p>
        <div className={`mt-[2vh] flex items-center gap-3 ${photo ? "" : "justify-center"}`}>
          <div className="gold-rule w-12" />
          <span className="text-[clamp(0.9rem,1.25vw,1.6rem)] font-medium tracking-wide">
            {m.guestName} {m.favorite && <span className="text-gold">♥</span>}
          </span>
          {!photo && <div className="gold-rule w-12" />}
        </div>
      </div>
    </article>
  );
}
