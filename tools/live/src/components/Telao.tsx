"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { notificarSala, useSala } from "@/lib/useSala";
import {
  BOAS_VINDAS_PADRAO,
  BOAS_VINDAS_PREFIXO,
  FUNDOS,
  PREFERENCIAS_PADRAO,
  extrairPreferencias,
  preferenciasIguais,
  separarFraseENome,
  type EstadoSala,
  type Estilo,
  type Fundo,
  type PreferenciasVisuais,
  type TomTexto,
} from "@/lib/compartilhado";
import { desbloquearAudio, dispararEmojis, fecharAudio, tocarEfeito } from "@/lib/efeitos";
import { lerPreferenciasLocais, salvarPreferenciasLocais } from "@/lib/preferencias";
import { boot } from "@/lib/boot";

const FRASE_PADRAO = "Mande um presente para aparecer na tela!";
const CHAVE_ESPERA = "telao:espera";

type Exibido = {
  key: number;
  tipo: "mostrar" | "boas_vindas";
  nome: string;
  estilo: Estilo;
  auto: boolean;
  segundos: number;
};

type MetricaEstilo = {
  larguraMaxVw: number;
  padHEm: number;
  tetoVw: number;
  tetoVh: number;
  lineHeight: number;
  padVEm: number;
  emoldurado: boolean;
};

const METRICAS_ESTILO: Record<Estilo, MetricaEstilo> = {
  delicado: { larguraMaxVw: 82, padHEm: 1.25, tetoVw: 16, tetoVh: 25, lineHeight: 1.5, padVEm: 0.72, emoldurado: false },
  robusto: { larguraMaxVw: 84, padHEm: 0.7, tetoVw: 13, tetoVh: 22, lineHeight: 1.24, padVEm: 0.5, emoldurado: false },
  vip: { larguraMaxVw: 74, padHEm: 0.8, tetoVw: 12, tetoVh: 22, lineHeight: 1.28, padVEm: 0.48, emoldurado: true },
  hq: { larguraMaxVw: 82, padHEm: 0.95, tetoVw: 15, tetoVh: 24, lineHeight: 1.38, padVEm: 0.7, emoldurado: false },
  realeza: { larguraMaxVw: 74, padHEm: 0.9, tetoVw: 11.5, tetoVh: 21, lineHeight: 1.32, padVEm: 0.5, emoldurado: true },
  arcade: { larguraMaxVw: 72, padHEm: 0.75, tetoVw: 8.5, tetoVh: 18, lineHeight: 1.55, padVEm: 0.62, emoldurado: true },
};

function estimarLarguraEm(texto: string, estilo: Estilo | "boas_vindas"): number {
  let total = 0;
  for (const ch of texto) {
    if (ch === " ") {
      total += estilo === "arcade" ? 1.0 : 0.32;
      continue;
    }
    const maiuscula = ch !== ch.toLowerCase() && ch === ch.toUpperCase();
    switch (estilo) {
      case "delicado":
        total += maiuscula ? 0.8 : 0.42;
        break;
      case "robusto":
        total += 0.73;
        break;
      case "vip":
        total += maiuscula ? 0.76 : 0.64;
        break;
      case "hq":
        total += 0.49;
        break;
      case "realeza":
        total += 0.76;
        break;
      case "arcade":
        total += 1.02;
        break;
      case "boas_vindas":
        total += maiuscula ? 0.68 : 0.56;
        break;
    }
  }
  return total;
}

// Tamanho responsivo calibrado pela largura real de cada fonte, frase superior e escala escolhida.
function calcularTamanho(
  nome: string,
  chave: Estilo | "boas_vindas",
  m: MetricaEstilo,
  temFrase: boolean,
  fatorFonte: number,
): string {
  const texto = nome.trim() || " ";
  const palavras = texto.split(/\s+/);
  const emTotal = Math.max(estimarLarguraEm(texto, chave), 1);
  const emMaiorPalavra = Math.max(...palavras.map((p) => estimarLarguraEm(p, chave)), 1);

  const vwUmaLinha = m.larguraMaxVw / (emTotal + m.padHEm);
  const vwPorPalavra = m.larguraMaxVw / (emMaiorPalavra + m.padHEm);

  let linhas = 1;
  if (palavras.length >= 2 && vwUmaLinha < m.tetoVw * 0.48) {
    const vwDuas = m.larguraMaxVw / (emTotal * 0.6 + m.padHEm);
    linhas = palavras.length >= 3 && vwDuas < m.tetoVw * 0.34 ? 3 : 2;
  }

  const vwAlvo =
    linhas === 1
      ? vwUmaLinha
      : linhas === 2
        ? Math.min(vwPorPalavra, m.larguraMaxVw / (emTotal * 0.6 + m.padHEm))
        : Math.min(vwPorPalavra, m.larguraMaxVw / (emTotal * 0.44 + m.padHEm));

  const alturaDispVh = temFrase ? (m.emoldurado ? 46 : 54) : m.emoldurado ? 58 : 68;
  const vwBase = Math.min(m.tetoVw, Math.max(1.8, vwAlvo));
  const vhBase = Math.min(m.tetoVh, alturaDispVh / (linhas * m.lineHeight + m.padVEm));

  // Ao aumentar a fonte, evita quebrar uma palavra única no meio; a rede de segurança garante que nada corte.
  const vwFinal =
    fatorFonte > 1 ? Math.min(vwBase * fatorFonte, Math.max(vwBase, vwPorPalavra * 1.05)) : vwBase * fatorFonte;
  const vhFinal = vhBase * fatorFonte;

  return `min(${vwFinal.toFixed(2)}vw, ${vhFinal.toFixed(2)}vh)`;
}

function tamanhoDoNome(nome: string, estilo: Estilo, temFrase: boolean, fatorFonte: number): string {
  return calcularTamanho(nome, estilo, METRICAS_ESTILO[estilo], temFrase, fatorFonte);
}

function tamanhoBoasVindas(texto: string, temVisitante: boolean, fatorFonte: number): string {
  const metrica: MetricaEstilo = {
    larguraMaxVw: 76,
    padHEm: 0.6,
    tetoVw: temVisitante ? 10.5 : 6.6,
    tetoVh: temVisitante ? 20 : 16,
    lineHeight: 1.22,
    padVEm: 0.32,
    emoldurado: true,
  };
  return calcularTamanho(texto, "boas_vindas", metrica, temVisitante, fatorFonte);
}

function corDaEspera(fundo: Fundo, tom: TomTexto): string {
  if (fundo === "chroma") {
    if (tom === "suave") return "#d4d4d8";
    if (tom === "quente") return "#e6ddd0";
    return "#ffffff";
  }
  if (tom === "branco") return "rgba(255,255,255,0.7)";
  if (tom === "suave") return "rgba(212,212,216,0.58)";
  if (tom === "quente") return "rgba(230,221,208,0.6)";
  return "rgba(255,255,255,0.6)";
}

function renderizarConteudo(exibido: Exibido, fatorFonte: number) {
  if (exibido.tipo === "boas_vindas") {
    const visitante = exibido.nome.trim();
    if (!visitante) {
      return (
        <div className="moldura-boas-vindas">
          <span className="selo-boas-vindas">
            <span className="aceno-boas-vindas" aria-hidden="true">
              👋
            </span>
            Olá!
          </span>
          <p
            className="nome-base est-boas-vindas"
            style={{ fontSize: tamanhoBoasVindas(BOAS_VINDAS_PADRAO, false, fatorFonte) }}
          >
            {BOAS_VINDAS_PADRAO}
          </p>
        </div>
      );
    }

    const destaque = /[!?.]$/.test(visitante) ? visitante : `${visitante}!`;
    return (
      <div className="moldura-boas-vindas">
        <p className="frase-base frase-boas-vindas">
          <span className="aceno-boas-vindas" aria-hidden="true">
            👋
          </span>
          {BOAS_VINDAS_PREFIXO}
        </p>
        <p
          className="nome-base est-boas-vindas"
          style={{ fontSize: tamanhoBoasVindas(destaque, true, fatorFonte) }}
        >
          {destaque}
        </p>
      </div>
    );
  }

  const { frase, nome } = separarFraseENome(exibido.nome);
  const fontSize = tamanhoDoNome(nome, exibido.estilo, Boolean(frase), fatorFonte);

  const elementoNome = (
    <p className={`nome-base est-${exibido.estilo}`} style={{ fontSize }}>
      {nome}
    </p>
  );

  switch (exibido.estilo) {
    case "vip":
      return (
        <div className="moldura-vip">
          <div className="miolo">
            {frase && <p className="frase-base frase-vip">{frase}</p>}
            {elementoNome}
          </div>
        </div>
      );
    case "hq":
      return (
        <div className="bloco-hq">
          {frase && <p className="frase-base frase-hq">{frase}</p>}
          {elementoNome}
        </div>
      );
    case "realeza":
      return (
        <div className="moldura-realeza">
          <div className="ornamento-realeza" aria-hidden="true">
            <span className="linha" />
            <span className="joia">✦</span>
            <span className="linha" />
          </div>
          <div className="bloco-texto">
            {frase && <p className="frase-base frase-realeza">{frase}</p>}
            {elementoNome}
          </div>
          <div className="ornamento-realeza" aria-hidden="true">
            <span className="linha" />
            <span className="joia">✦</span>
            <span className="linha" />
          </div>
        </div>
      );
    case "arcade":
      return (
        <div className="moldura-arcade">
          {frase && (
            <p className="frase-base frase-arcade">
              <span className="cursor-arcade" aria-hidden="true">
                ▶
              </span>
              {frase}
            </p>
          )}
          {elementoNome}
        </div>
      );
    case "delicado":
      return (
        <div className="bloco-texto bloco-delicado">
          {frase && <p className="frase-base frase-delicado">{frase}</p>}
          {elementoNome}
        </div>
      );
    case "robusto":
    default:
      return (
        <div className="bloco-texto">
          {frase && <p className="frase-base frase-robusto">{frase}</p>}
          {elementoNome}
        </div>
      );
  }
}

export default function Telao({ sala }: { sala: string }) {
  const { estado, online } = useSala(sala);

  const [exibido, setExibido] = useState<Exibido | null>(null);
  const [saindo, setSaindo] = useState(false);
  const [prefs, setPrefs] = useState<PreferenciasVisuais>(PREFERENCIAS_PADRAO);
  const [espera, setEspera] = useState(FRASE_PADRAO);
  const [ativado, setAtivado] = useState(false);
  const [controles, setControles] = useState(false);
  const [ocioso, setOcioso] = useState(false);
  const [emTelaCheia, setEmTelaCheia] = useState(false);

  const palcoRef = useRef<HTMLDivElement>(null);
  const escalaRef = useRef<HTMLDivElement>(null);
  const conteudoRef = useRef<HTMLDivElement>(null);
  const chuvaRef = useRef<HTMLDivElement>(null);
  const prefsRef = useRef<PreferenciasVisuais>(PREFERENCIAS_PADRAO);
  const ultimoEvento = useRef<number | null>(null);
  const ultimoConfig = useRef(0);
  const fundoEmVoo = useRef(0);
  const fundoSeq = useRef(0);
  const cancelarChuva = useRef<(() => void) | null>(null);
  const timerOcioso = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const timerControles = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dentroPainel = useRef(false);

  // Restaura preferências salvas no navegador (fundo, fonte, emojis e frase de espera).
  useEffect(() => {
    const salvas = lerPreferenciasLocais();
    if (salvas.encontrou) {
      prefsRef.current = salvas.prefs;
      setPrefs(salvas.prefs);
    }
    try {
      const e = localStorage.getItem(CHAVE_ESPERA);
      if (e !== null) setEspera(e);
    } catch {
      /* sem armazenamento */
    }
    const aoMudarTelaCheia = () => setEmTelaCheia(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", aoMudarTelaCheia);
    return () => {
      document.removeEventListener("fullscreenchange", aoMudarTelaCheia);
      clearTimeout(timerOcioso.current);
      clearTimeout(timerControles.current);
      cancelarChuva.current?.();
      fecharAudio();
    };
  }, []);

  // Aplica alterações de calibração em tempo real e reage somente a NOVOS eventos (evento_id).
  useEffect(() => {
    if (!estado) return;

    if (estado.configId > 0 && estado.configId > ultimoConfig.current && fundoEmVoo.current === 0) {
      ultimoConfig.current = estado.configId;
      const remotas = extrairPreferencias(estado);
      if (!preferenciasIguais(remotas, prefsRef.current)) {
        prefsRef.current = remotas;
        setPrefs(remotas);
        salvarPreferenciasLocais(remotas, false);
      }
    }

    if (ultimoEvento.current === null) {
      ultimoEvento.current = estado.eventoId;
      return;
    }
    if (estado.eventoId === ultimoEvento.current) return;
    ultimoEvento.current = estado.eventoId;

    if (estado.eventoTipo === "mostrar" && estado.nome) {
      setSaindo(false);
      setExibido({
        key: estado.eventoId,
        tipo: "mostrar",
        nome: estado.nome,
        estilo: estado.estilo,
        auto: estado.exibicao === "auto",
        segundos: estado.segundos,
      });
      if (estado.som) tocarEfeito(estado.estilo);
      if (estado.emojis.length && chuvaRef.current) {
        cancelarChuva.current?.();
        cancelarChuva.current = dispararEmojis(chuvaRef.current, estado.emojis, estado.emojiModo, estado.emojiSegundos);
      }
    } else if (estado.eventoTipo === "boas_vindas") {
      setSaindo(false);
      setExibido({
        key: estado.eventoId,
        tipo: "boas_vindas",
        nome: estado.nome ?? "",
        estilo: estado.estilo,
        auto: estado.exibicao === "auto",
        segundos: estado.segundos,
      });
      if (estado.som) tocarEfeito("boas_vindas");
      if (estado.emojis.length && chuvaRef.current) {
        cancelarChuva.current?.();
        cancelarChuva.current = dispararEmojis(chuvaRef.current, estado.emojis, estado.emojiModo, estado.emojiSegundos);
      }
    } else if (estado.eventoTipo === "limpar") {
      setExibido(null);
      setSaindo(false);
    } else if (estado.eventoTipo === "emoji" && estado.emojis.length && chuvaRef.current) {
      cancelarChuva.current?.();
      cancelarChuva.current = dispararEmojis(chuvaRef.current, estado.emojis, estado.emojiModo, estado.emojiSegundos);
    }
  }, [estado]);

  // Rede de segurança: reduz a escala apenas se o bloco ultrapassar a área segura do telão
  // (ex.: janelas baixas, nomes muito longos, fonte ampliada ou após carregamento das fontes).
  useLayoutEffect(() => {
    if (!exibido) return;
    let ativo = true;
    const medir = () => {
      if (!ativo) return;
      const palco = palcoRef.current;
      const envoltorio = escalaRef.current;
      const conteudo = conteudoRef.current;
      if (!palco || !envoltorio || !conteudo) return;
      const maxW = palco.clientWidth;
      const maxH = palco.clientHeight;
      const w = conteudo.offsetWidth;
      const h = conteudo.offsetHeight;
      if (maxW <= 0 || maxH <= 0 || w <= 0 || h <= 0) return;
      const prox = Math.min(1, maxW / w, maxH / h);
      envoltorio.style.transform = prox < 0.995 ? `scale(${prox.toFixed(3)})` : "";
    };

    medir();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(medir) : null;
    if (ro) {
      if (palcoRef.current) ro.observe(palcoRef.current);
      if (conteudoRef.current) ro.observe(conteudoRef.current);
    }
    const fontes = typeof document !== "undefined" ? document.fonts : undefined;
    if (fontes) {
      void fontes.ready.then(medir);
      fontes.addEventListener?.("loadingdone", medir);
    }
    return () => {
      ativo = false;
      ro?.disconnect();
      fontes?.removeEventListener?.("loadingdone", medir);
    };
  }, [exibido, prefs.escalaFonte]);

  // Sumir automaticamente (modo "auto"): fade-out e remoção, com timers limpos ao trocar.
  useEffect(() => {
    if (!exibido || !exibido.auto) return;
    const ms = exibido.segundos * 1000;
    const t1 = setTimeout(() => setSaindo(true), ms);
    const t2 = setTimeout(() => setExibido(null), ms + 750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [exibido]);

  // Controles discretos: aparecem ao mover o mouse no topo; cursor some quando ocioso.
  function aoMoverMouse(e: ReactMouseEvent) {
    if (ocioso) setOcioso(false);
    clearTimeout(timerOcioso.current);
    timerOcioso.current = setTimeout(() => setOcioso(true), 2500);

    if (e.clientY < 110) {
      setControles(true);
      clearTimeout(timerControles.current);
      timerControles.current = setTimeout(() => {
        if (!dentroPainel.current) setControles(false);
      }, 3000);
    }
  }

  function sairDoPainel() {
    dentroPainel.current = false;
    clearTimeout(timerControles.current);
    timerControles.current = setTimeout(() => setControles(false), 1200);
  }

  function ativarTudo() {
    desbloquearAudio();
    setAtivado(true);
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }

  function alternarTelaCheia() {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }

  async function trocarFundo(f: Fundo) {
    const novas = { ...prefsRef.current, fundo: f };
    prefsRef.current = novas;
    setPrefs(novas);
    salvarPreferenciasLocais(novas, false);
    // O telão é público: o fundo escolhido aqui vale só para este aparelho (o controle muda para todos).
    void fundoSeq; void fundoEmVoo;
  }

  function trocarEspera(v: string) {
    const texto = v.slice(0, 80);
    setEspera(texto);
    try {
      localStorage.setItem(CHAVE_ESPERA, texto);
    } catch {
      /* ignora */
    }
  }

  const { fundo, escalaFonte, tomTexto, brilhoTexto } = prefs;
  const fatorFonte = escalaFonte / 100;
  const corEspera = corDaEspera(fundo, tomTexto);
  const estiloPalco: CSSProperties = {
    ["--escala-fonte" as string]: fatorFonte,
    ...(brilhoTexto < 100 ? { filter: `brightness(${(brilhoTexto / 100).toFixed(2)})` } : {}),
  };
  const classeEntrada = exibido
    ? exibido.tipo === "boas_vindas"
      ? "entra-boas-vindas"
      : `entra-${exibido.estilo}`
    : "";

  return (
    <div
      onMouseMove={aoMoverMouse}
      className={`fixed inset-0 overflow-hidden fundo-${fundo} ${ocioso ? "sem-cursor" : ""}`}
    >
      {/* Palco do nome com margem segura para floreios, brilhos e bordas */}
      <div
        className={`absolute inset-0 px-[clamp(16px,4vw,52px)] py-[clamp(20px,5vh,52px)]${
          tomTexto !== "padrao" ? ` tom-${tomTexto}` : ""
        }`}
        style={estiloPalco}
      >
        <div ref={palcoRef} className="flex h-full w-full items-center justify-center overflow-visible">
          {exibido ? (
            <div
              ref={escalaRef}
              className="flex min-w-0 max-w-full origin-center items-center justify-center overflow-visible"
            >
              <div
                ref={conteudoRef}
                key={exibido.key}
                className={`palco-animado flex justify-center ${saindo ? "sai" : classeEntrada}`}
              >
                {renderizarConteudo(exibido, fatorFonte)}
              </div>
            </div>
          ) : (
            ativado && (
              <p
                className="espera px-6 text-center font-light tracking-wide"
                style={{
                  color: corEspera,
                  fontSize: "clamp(1rem, 2.8vw, 2.4rem)",
                  textShadow: fundo === "chroma" ? "0 1px 3px rgba(0,0,0,.6)" : "0 0 18px rgba(255,255,255,.15)",
                }}
              >
                {espera || FRASE_PADRAO}
              </p>
            )
          )}
        </div>
      </div>

      {/* Camada de partículas (emojis) */}
      <div ref={chuvaRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" />

      {/* Indicador de conexão, quase invisível */}
      <span
        className={`absolute bottom-3 left-3 h-2 w-2 rounded-full transition-colors ${
          online ? "bg-emerald-400/50" : "animate-pulse bg-amber-400/80"
        }`}
        title={online ? "Conectado" : "Reconectando"}
      />

      {/* Controles discretos no canto superior direito */}
      <div
        onMouseEnter={() => {
          dentroPainel.current = true;
          clearTimeout(timerControles.current);
          setControles(true);
        }}
        onMouseLeave={sairDoPainel}
        className={`absolute right-4 top-4 z-30 flex w-[min(92vw,320px)] flex-col gap-3 rounded-2xl border border-white/10 bg-black/70 p-4 text-sm text-slate-200 shadow-2xl backdrop-blur-md transition-all duration-300 ${
          controles ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="font-semibold">{boot().name}</span>
          <span className={`text-xs ${online ? "text-emerald-300" : "text-amber-300"}`}>
            {online ? "● Ao vivo" : "● Reconectando…"}
          </span>
        </div>

        <button
          type="button"
          onClick={alternarTelaCheia}
          className="h-10 rounded-xl bg-white/10 font-semibold transition hover:bg-white/20"
        >
          {emTelaCheia ? "⤓ Sair da tela cheia" : "⤢ Tela cheia"}
        </button>

        <div>
          <p className="mb-1 text-xs uppercase tracking-widest text-slate-400">Fundo</p>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/50 p-1">
            {FUNDOS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={fundo === f.id}
                aria-label={f.rotuloCompleto}
                onClick={() => void trocarFundo(f.id)}
                className={`flex items-center gap-2 rounded-lg px-2 py-2 text-left text-[11px] font-semibold leading-tight transition ${
                  fundo === f.id ? "bg-fuchsia-500 text-white" : "text-slate-300 hover:bg-white/10"
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/35"
                  style={{ background: f.amostra }}
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{f.rotulo}</span>
                  <span className="truncate text-[9px] font-normal opacity-75">{f.detalhe}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-slate-400">Frase de espera</span>
          <input
            value={espera}
            onChange={(e) => trocarEspera(e.target.value)}
            maxLength={80}
            className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
          />
        </label>
      </div>

      {/* Ativação única: libera áudio (exigência dos navegadores) e tela cheia */}
      {!ativado && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm">
          <button
            type="button"
            onClick={ativarTudo}
            className="flex flex-col items-center gap-3 rounded-3xl border border-fuchsia-400/40 bg-white/5 px-10 py-8 text-center transition hover:bg-white/10"
          >
            <span className="text-5xl">🎁</span>
            <span className="text-xl font-bold text-white">Toque para iniciar o telão</span>
            <span className="text-sm text-slate-400">Ativa som e tela cheia</span>
          </button>
        </div>
      )}
    </div>
  );
}
