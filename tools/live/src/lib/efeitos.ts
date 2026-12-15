"use client";

import {
  EMOJI_SEGUNDOS_PADRAO,
  limitarEmojiSegundos,
  type EmojiModo,
  type Estilo,
} from "@/lib/compartilhado";

// ---------- Áudio (Web Audio API, sem arquivos externos) ----------
let contexto: AudioContext | null = null;

export function desbloquearAudio() {
  if (typeof window === "undefined") return;
  const Classe = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Classe) return;
  if (!contexto || contexto.state === "closed") contexto = new Classe();
  if (contexto.state === "suspended") void contexto.resume().catch(() => {});
}

function nota(c: AudioContext, freq: number, inicio: number, duracao: number, tipo: OscillatorType, volume: number) {
  const osc = c.createOscillator();
  const ganho = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, inicio);
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(volume, inicio + 0.02);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(ganho).connect(c.destination);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.05);
  osc.onended = () => {
    osc.disconnect();
    ganho.disconnect();
  };
}

/** Efeito sonoro sutil e distinto para cada estilo visual e para boas-vindas. */
export function tocarEfeito(estilo: Estilo | "boas_vindas") {
  const c = contexto;
  if (!c || c.state !== "running") return;
  const t = c.currentTime + 0.01;
  switch (estilo) {
    case "boas_vindas":
      [523.25, 659.25, 783.99].forEach((f, i) => nota(c, f, t + i * 0.09, 0.55, "sine", 0.065));
      break;
    case "vip":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(c, f, t + i * 0.09, 0.6, "triangle", 0.12));
      nota(c, 1567.98, t + 0.4, 0.9, "sine", 0.05);
      break;
    case "robusto":
      nota(c, 440, t, 0.35, "triangle", 0.09);
      nota(c, 659.25, t + 0.09, 0.5, "triangle", 0.09);
      nota(c, 880, t + 0.18, 0.55, "sine", 0.05);
      break;
    case "hq":
      [587.33, 880, 1174.66].forEach((f, i) => nota(c, f, t + i * 0.065, 0.28, "triangle", 0.085));
      break;
    case "realeza":
      [392, 493.88, 587.33, 783.99].forEach((f, i) => nota(c, f, t + i * 0.11, 0.85, "sine", 0.075));
      nota(c, 1174.66, t + 0.44, 0.95, "triangle", 0.04);
      break;
    case "arcade":
      nota(c, 987.77, t, 0.11, "square", 0.032);
      nota(c, 1318.51, t + 0.09, 0.32, "square", 0.032);
      break;
    case "delicado":
    default:
      nota(c, 880, t, 0.5, "sine", 0.08);
      nota(c, 1318.5, t + 0.12, 0.7, "sine", 0.06);
      break;
  }
}

export function fecharAudio() {
  if (contexto && contexto.state !== "closed") void contexto.close().catch(() => {});
  contexto = null;
}

// ---------- Partículas de emoji (Web Animations API, auto-removidas) ----------
const MAX_PARTICULAS = 140;
const PONTOS_EXPLOSAO: ReadonlyArray<readonly [number, number]> = [
  [50, 50],
  [26, 42],
  [74, 42],
  [50, 48],
  [32, 60],
  [68, 58],
];

/**
 * Cria uma chuva ("chuva" / caindo) ou explosão ("explosao" / estourar) de emojis
 * ativa pelo tempo escolhido (em segundos), encerrando com fade-out suave.
 * Cada partícula e a camada inteira se removem ao terminar — sem vazamento de memória.
 */
export function dispararEmojis(
  container: HTMLElement,
  emojis: string[],
  modo: EmojiModo,
  duracaoSegundos = EMOJI_SEGUNDOS_PADRAO,
): () => void {
  if (!emojis.length) return () => {};

  const totalMs = limitarEmojiSegundos(duracaoSegundos) * 1000;
  const fadeMs = Math.min(700, Math.round(totalMs * 0.3));
  const inicio = performance.now();

  const camada = document.createElement("div");
  camada.className = "camada-emojis";
  container.appendChild(camada);

  let ativo = true;
  let indice = 0;
  let intervalo: ReturnType<typeof setInterval> | undefined;
  let fadeAnim: Animation | null = null;
  const animacoes = new Set<Animation>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const limpar = () => {
    if (!ativo) return;
    ativo = false;
    if (intervalo !== undefined) clearInterval(intervalo);
    timers.forEach((t) => clearTimeout(t));
    timers.clear();
    animacoes.forEach((a) => {
      try {
        a.cancel();
      } catch {
        /* já finalizada */
      }
    });
    animacoes.clear();
    try {
      fadeAnim?.cancel();
    } catch {
      /* já finalizada */
    }
    camada.remove();
  };

  const agendar = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (ativo) fn();
    }, ms);
    timers.add(id);
  };

  const registrarAnimacao = (el: HTMLElement, frames: Keyframe[], opcoes: KeyframeAnimationOptions) => {
    const anim = el.animate(frames, opcoes);
    animacoes.add(anim);
    const remover = () => {
      animacoes.delete(anim);
      el.remove();
    };
    anim.onfinish = remover;
    anim.oncancel = remover;
  };

  const criarElemento = (tamanhoMin: number, tamanhoVar: number) => {
    const el = document.createElement("span");
    el.className = "particula";
    el.textContent = emojis[indice++ % emojis.length];
    el.style.fontSize = `${(tamanhoMin + Math.random() * tamanhoVar).toFixed(0)}px`;
    camada.appendChild(el);
    return el;
  };

  const emitirChuva = (quantidade: number, atrasoMax: number, quedaMin: number, quedaMax: number) => {
    const vagas = Math.max(0, MAX_PARTICULAS - camada.childElementCount);
    const total = Math.min(quantidade, vagas);
    for (let i = 0; i < total; i++) {
      const el = criarElemento(28, 42);
      el.style.left = `${(2 + Math.random() * 96).toFixed(1)}%`;
      el.style.top = "0";
      const deriva = (Math.random() - 0.5) * 180;
      const giro = (Math.random() - 0.5) * 520;
      const duracao = quedaMin + Math.random() * Math.max(0, quedaMax - quedaMin);
      const atraso = Math.random() * atrasoMax;

      registrarAnimacao(
        el,
        [
          { transform: "translate3d(0,-12vh,0) rotate(0deg)", opacity: 0, offset: 0 },
          {
            transform: `translate3d(${(deriva * 0.1).toFixed(1)}px,0vh,0) rotate(${(giro * 0.1).toFixed(1)}deg)`,
            opacity: 1,
            offset: 0.08,
          },
          {
            transform: `translate3d(${(deriva * 0.82).toFixed(1)}px,90vh,0) rotate(${(giro * 0.82).toFixed(1)}deg)`,
            opacity: 0.95,
            offset: 0.82,
          },
          {
            transform: `translate3d(${deriva.toFixed(1)}px,112vh,0) rotate(${giro.toFixed(1)}deg)`,
            opacity: 0,
            offset: 1,
          },
        ],
        { duration: duracao, delay: atraso, easing: "linear", fill: "both" },
      );
    }
  };

  const emitirExplosao = (
    cx: number,
    cy: number,
    quantidade: number,
    durMin: number,
    durMax: number,
    raioMin: number,
    raioMax: number,
  ) => {
    const vagas = Math.max(0, MAX_PARTICULAS - camada.childElementCount);
    const total = Math.min(quantidade, vagas);
    for (let i = 0; i < total; i++) {
      const el = criarElemento(28, 40);
      el.style.left = `${cx}%`;
      el.style.top = `${cy}%`;
      const angulo = (i / Math.max(1, total)) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const raio = raioMin + Math.random() * (raioMax - raioMin);
      const dx = Math.cos(angulo) * raio;
      const dy = Math.sin(angulo) * raio * 1.45;
      const queda = 5 + Math.random() * 7;
      const giro = (Math.random() - 0.5) * 460;
      const duracao = durMin + Math.random() * Math.max(0, durMax - durMin);
      const atraso = Math.random() * 110;

      registrarAnimacao(
        el,
        [
          { transform: "translate(-50%,-50%) scale(0.18) rotate(0deg)", opacity: 0, offset: 0 },
          {
            transform: `translate(calc(-50% + ${(dx * 0.28).toFixed(1)}vw), calc(-50% + ${(dy * 0.28).toFixed(1)}vh)) scale(1.14) rotate(${(giro * 0.25).toFixed(1)}deg)`,
            opacity: 1,
            offset: 0.14,
          },
          {
            transform: `translate(calc(-50% + ${(dx * 0.86).toFixed(1)}vw), calc(-50% + ${(dy * 0.86 + queda * 0.35).toFixed(1)}vh)) scale(1.02) rotate(${(giro * 0.78).toFixed(1)}deg)`,
            opacity: 0.92,
            offset: 0.68,
          },
          {
            transform: `translate(calc(-50% + ${dx.toFixed(1)}vw), calc(-50% + ${(dy + queda).toFixed(1)}vh)) scale(0.78) rotate(${giro.toFixed(1)}deg)`,
            opacity: 0,
            offset: 1,
          },
        ],
        { duration: duracao, delay: atraso, easing: "cubic-bezier(.16,.84,.44,1)", fill: "both" },
      );
    }
  };

  if (modo === "chuva") {
    if (totalMs <= 2500) {
      emitirChuva(42, Math.min(450, totalMs * 0.22), Math.max(750, totalMs * 0.68), Math.max(950, totalMs * 0.96));
    } else {
      const quedaMin = Math.min(2400, totalMs * 0.62);
      const quedaMax = Math.min(3800, totalMs * 0.9);
      emitirChuva(34, 520, quedaMin, quedaMax);
      intervalo = setInterval(() => {
        if (!ativo) return;
        const restante = totalMs - (performance.now() - inicio);
        if (restante <= fadeMs + 350) {
          if (intervalo !== undefined) clearInterval(intervalo);
          intervalo = undefined;
          return;
        }
        emitirChuva(
          10,
          340,
          Math.min(2400, Math.max(1500, restante * 0.85)),
          Math.min(3800, Math.max(2000, restante * 1.15)),
        );
      }, 360);
    }
  } else {
    if (totalMs <= 2400) {
      emitirExplosao(50, 50, 48, Math.max(700, totalMs * 0.72), Math.max(900, totalMs * 0.98), 18, 44);
    } else {
      emitirExplosao(50, 50, 44, 1700, Math.min(2500, totalMs * 0.9), 20, 44);
      const passo = 1150;
      const limite = totalMs - Math.max(950, fadeMs + 250);
      let onda = 1;
      for (let t = passo; t <= limite; t += passo) {
        const [cx, cy] = PONTOS_EXPLOSAO[onda % PONTOS_EXPLOSAO.length];
        const restante = totalMs - t;
        onda += 1;
        agendar(() => {
          emitirExplosao(
            cx,
            cy,
            26,
            Math.min(1600, Math.max(850, restante * 0.75)),
            Math.min(2300, Math.max(1000, restante)),
            14,
            32,
          );
        }, t);
      }
    }
  }

  // Fade-out suave no final do tempo programado e limpeza garantida da memória.
  agendar(() => {
    fadeAnim = camada.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: fadeMs,
      easing: "ease-out",
      fill: "forwards",
    });
    fadeAnim.onfinish = limpar;
  }, Math.max(0, totalMs - fadeMs));

  agendar(limpar, totalMs + 150);

  return limpar;
}
