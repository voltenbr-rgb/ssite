"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { notificarSala, useSala } from "@/lib/useSala";
import {
  BOAS_VINDAS_PADRAO,
  BRILHO_TEXTO_MAX,
  BRILHO_TEXTO_MIN,
  BRILHO_TEXTO_PADRAO,
  BRILHO_TEXTO_PASSO,
  EMOJIS,
  EMOJI_DURACOES_RAPIDAS,
  EMOJI_SEGUNDOS_MAX,
  EMOJI_SEGUNDOS_MIN,
  ESCALA_FONTE_MAX,
  ESCALA_FONTE_MIN,
  ESCALA_FONTE_PADRAO,
  ESCALA_FONTE_PASSO,
  ESTILOS,
  FRASES,
  FUNDOS,
  HISTORICO_MAX,
  MODOS_EMOJI,
  NOME_MAX,
  PREFERENCIAS_PADRAO,
  SEGUNDOS_MAX,
  SEGUNDOS_MIN,
  TONS_TEXTO,
  extrairPreferencias,
  limitarEscalaFonte,
  preferenciasIguais,
  type EstadoSala,
  type Estilo,
  type Exibicao,
  type PreferenciasVisuais,
} from "@/lib/compartilhado";
import { lerPreferenciasLocais, salvarPreferenciasLocais, type PreferenciasSalvas } from "@/lib/preferencias";
import { boot, chaveControle } from "@/lib/boot";

const CHAVE_HISTORICO = "telao:historico";

const CLASSE_AMOSTRA: Record<Estilo, string> = {
  delicado: "text-[30px] leading-[1.45] px-2.5 py-0.5",
  robusto: "text-[18px] leading-[1.2] px-1",
  vip: "text-[16px] leading-[1.2] px-2 py-0.5 rounded-md border border-amber-300/60 bg-black/55 shadow-[0_0_10px_rgba(0,229,255,0.28)]",
  hq: "text-[25px] leading-[1.25] px-1.5 -rotate-2",
  realeza: "text-[17px] leading-[1.25] px-2 py-0.5 border-y border-amber-200/45",
  arcade: "text-[11px] leading-[1.4] px-2 py-1 rounded-[3px] border-2 border-pink-400/85 bg-[#0c061c]/85 shadow-[0_0_0_1px_#22d3ee]",
};

type Aviso = { texto: string; tipo: "ok" | "erro" } | null;

type ConfigPatch = Partial<
  PreferenciasVisuais & {
    exibicao: Exibicao;
    segundos: number;
    som: boolean;
  }
>;

export default function Controle({ sala }: { sala: string }) {
  const { estado, online } = useSala(sala);

  const [fraseId, setFraseId] = useState<string>("obrigado");
  const [nome, setNome] = useState("");
  const [visitante, setVisitante] = useState("");
  const [estilo, setEstilo] = useState<Estilo>("delicado");
  const [selEmojis, setSelEmojis] = useState<string[]>([]);
  const [exibicao, setExibicao] = useState<Exibicao>("fixo");
  const [segundos, setSegundos] = useState(8);
  const [som, setSom] = useState(true);
  const [prefs, setPrefs] = useState<PreferenciasVisuais>(PREFERENCIAS_PADRAO);
  const [historico, setHistorico] = useState<string[]>([]);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviandoBoasVindas, setEnviandoBoasVindas] = useState(false);
  const [semChave, setSemChave] = useState(() => !chaveControle());

  const inputRef = useRef<HTMLInputElement>(null);
  const montadoRef = useRef(true);
  const prefsRef = useRef<PreferenciasVisuais>(PREFERENCIAS_PADRAO);
  const prefsLocaisRef = useRef<PreferenciasSalvas | null>(null);
  const configCarregadaRef = useRef(false);
  const ultimoConfigIdRef = useRef(-1);
  const patchPendenteRef = useRef<ConfigPatch>({});
  const configEmVooRef = useRef(false);
  const configTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const avisoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const mostrarAviso = useCallback((texto: string, tipo: "ok" | "erro") => {
    if (!montadoRef.current) return;
    setAviso({ texto, tipo });
    clearTimeout(avisoTimer.current);
    avisoTimer.current = setTimeout(() => {
      if (montadoRef.current) setAviso(null);
    }, 2200);
  }, []);

  const comando = useCallback(
    async (corpo: object): Promise<EstadoSala> => {
      const resposta = await fetch(`/api/live/${encodeURIComponent(sala)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Live-Key": chaveControle() },
        body: JSON.stringify(corpo),
        cache: "no-store",
      });
      if (resposta.status === 403) {
        setSemChave(true);
        throw new Error("CHAVE");
      }
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      return (await resposta.json()) as EstadoSala;
    },
    [sala],
  );

  // Uma nova tentativa silenciosa cobre oscilações rápidas de rede.
  const comRetentativa = useCallback(
    async (corpo: object): Promise<EstadoSala> => {
      try {
        return await comando(corpo);
      } catch {
        await new Promise((r) => setTimeout(r, 350));
        return comando(corpo);
      }
    },
    [comando],
  );

  // Fila serializada de configurações: evita requisições fora de ordem ao clicar rápido ou arrastar sliders.
  const enviarConfigPendente = useCallback(async () => {
    if (configEmVooRef.current) return;
    configEmVooRef.current = true;
    try {
      while (montadoRef.current && Object.keys(patchPendenteRef.current).length > 0) {
        const patch = patchPendenteRef.current;
        patchPendenteRef.current = {};
        try {
          const resp = await comRetentativa({ acao: "config", ...patch });
          ultimoConfigIdRef.current = Math.max(ultimoConfigIdRef.current, resp.configId);
          notificarSala(resp);
          if (Object.keys(patchPendenteRef.current).length === 0) {
            const remotas = extrairPreferencias(resp);
            if (!preferenciasIguais(remotas, prefsRef.current)) {
              prefsRef.current = remotas;
              if (montadoRef.current) setPrefs(remotas);
            }
            salvarPreferenciasLocais(prefsRef.current, false);
          }
        } catch {
          const tinhaNovos = Object.keys(patchPendenteRef.current).length > 0;
          patchPendenteRef.current = { ...patch, ...patchPendenteRef.current };
          mostrarAviso("Sem conexão com o telão", "erro");
          if (!tinhaNovos) break;
        }
        if (configTimerRef.current) break;
      }
    } finally {
      configEmVooRef.current = false;
    }
  }, [comRetentativa, mostrarAviso]);

  const agendarConfig = useCallback(
    (patch: ConfigPatch, imediato: boolean) => {
      patchPendenteRef.current = { ...patchPendenteRef.current, ...patch };
      clearTimeout(configTimerRef.current);
      configTimerRef.current = undefined;
      if (imediato) {
        void enviarConfigPendente();
      } else {
        configTimerRef.current = setTimeout(() => {
          configTimerRef.current = undefined;
          void enviarConfigPendente();
        }, 120);
      }
    },
    [enviarConfigPendente],
  );

  function atualizarPrefs(parcial: Partial<PreferenciasVisuais>, imediato = true) {
    const novas = { ...prefsRef.current, ...parcial };
    prefsRef.current = novas;
    setPrefs(novas);
    salvarPreferenciasLocais(novas, true);
    agendarConfig(parcial, imediato);
  }

  // Histórico local (últimos 10 nomes), calibração salva no navegador e foco automático no campo.
  useEffect(() => {
    montadoRef.current = true;
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_HISTORICO) ?? "[]");
      if (Array.isArray(salvo)) setHistorico(salvo.filter((s) => typeof s === "string").slice(0, HISTORICO_MAX));
    } catch {
      /* histórico corrompido: ignora */
    }
    const salvas = lerPreferenciasLocais();
    prefsLocaisRef.current = salvas;
    if (salvas.encontrou) {
      prefsRef.current = salvas.prefs;
      setPrefs(salvas.prefs);
    }
    inputRef.current?.focus();
    return () => {
      montadoRef.current = false;
      clearTimeout(avisoTimer.current);
      clearTimeout(configTimerRef.current);
    };
  }, []);

  // Sincroniza configurações com o servidor (preservando calibração local em sala nova ou envio pendente).
  useEffect(() => {
    if (!estado) return;
    const temPendente = configEmVooRef.current || Object.keys(patchPendenteRef.current).length > 0;

    if (!configCarregadaRef.current) {
      configCarregadaRef.current = true;
      ultimoConfigIdRef.current = estado.configId;
      if (!temPendente) {
        setExibicao(estado.exibicao);
        setSegundos(estado.segundos);
        setSom(estado.som);
        const salvas = prefsLocaisRef.current ?? lerPreferenciasLocais();
        if (
          salvas.encontrou &&
          (salvas.pendente || (estado.configId === 0 && !preferenciasIguais(salvas.prefs, PREFERENCIAS_PADRAO)))
        ) {
          agendarConfig(salvas.prefs, true);
        } else if (estado.configId > 0) {
          const remotas = extrairPreferencias(estado);
          prefsRef.current = remotas;
          setPrefs(remotas);
          salvarPreferenciasLocais(remotas, false);
        }
      }
      return;
    }

    if (estado.configId > ultimoConfigIdRef.current && !temPendente) {
      ultimoConfigIdRef.current = estado.configId;
      setExibicao(estado.exibicao);
      setSegundos(estado.segundos);
      setSom(estado.som);
      const remotas = extrairPreferencias(estado);
      if (!preferenciasIguais(remotas, prefsRef.current)) {
        prefsRef.current = remotas;
        setPrefs(remotas);
        salvarPreferenciasLocais(remotas, false);
      }
    }
  }, [estado, agendarConfig]);

  // Reenvia automaticamente alguma configuração pendente quando a conexão volta.
  useEffect(() => {
    if (online && Object.keys(patchPendenteRef.current).length > 0 && !configTimerRef.current) {
      void enviarConfigPendente();
    }
  }, [online, enviarConfigPendente]);

  const fraseAtual = FRASES.find((f) => f.id === fraseId)?.texto ?? "";
  const textoFinal = [fraseAtual, nome.trim()].filter(Boolean).join(" ");

  async function enviar(texto: string) {
    if (!texto || enviando) return;
    setEnviando(true);
    try {
      const resp = await comRetentativa({
        acao: "mostrar",
        nome: texto,
        estilo,
        emojis: selEmojis,
        emojiModo: prefsRef.current.emojiModo,
        emojiSegundos: prefsRef.current.emojiSegundos,
      });
      notificarSala(resp);
      mostrarAviso("Enviado para o telão ✓", "ok");
      const novo = [texto, ...historico.filter((h) => h !== texto)].slice(0, HISTORICO_MAX);
      setHistorico(novo);
      try {
        localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(novo));
      } catch {
        /* armazenamento cheio/indisponível */
      }
      setSelEmojis([]);
      setNome("");
    } catch {
      mostrarAviso("Falha ao enviar. Tente novamente.", "erro");
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  }

  async function enviarBoasVindas(evento?: FormEvent) {
    evento?.preventDefault();
    if (enviandoBoasVindas) return;
    const nomeVisitante = visitante.trim();
    setEnviandoBoasVindas(true);
    try {
      const resp = await comRetentativa({
        acao: "boas_vindas",
        nome: nomeVisitante || undefined,
        emojis: selEmojis,
        emojiModo: prefsRef.current.emojiModo,
        emojiSegundos: prefsRef.current.emojiSegundos,
      });
      notificarSala(resp);
      mostrarAviso(nomeVisitante ? `Boas-vindas: ${nomeVisitante} ✓` : "Boas-vindas enviada ✓", "ok");
      setVisitante("");
      if (selEmojis.length) setSelEmojis([]);
    } catch {
      mostrarAviso("Falha ao enviar boas-vindas.", "erro");
    } finally {
      setEnviandoBoasVindas(false);
    }
  }

  async function limparTelao() {
    try {
      const resp = await comRetentativa({ acao: "limpar" });
      notificarSala(resp);
      mostrarAviso("Telão limpo", "ok");
    } catch {
      mostrarAviso("Falha ao limpar. Tente novamente.", "erro");
    }
  }

  async function dispararEmojis() {
    const lista = selEmojis.length ? selEmojis : [EMOJIS[6]];
    try {
      const resp = await comRetentativa({
        acao: "emoji",
        emojis: lista,
        emojiModo: prefsRef.current.emojiModo,
        emojiSegundos: prefsRef.current.emojiSegundos,
      });
      notificarSala(resp);
    } catch {
      mostrarAviso("Falha ao disparar emojis", "erro");
    }
  }

  function alternarEmoji(e: string) {
    setSelEmojis((atual) => (atual.includes(e) ? atual.filter((x) => x !== e) : [...atual, e]));
  }

  function trocarExibicao(valor: Exibicao) {
    setExibicao(valor);
    agendarConfig({ exibicao: valor }, true);
  }

  function trocarSegundos(valor: number) {
    setSegundos(valor);
    agendarConfig({ segundos: valor }, false);
  }

  function alternarSom() {
    const proximo = !som;
    setSom(proximo);
    agendarConfig({ som: proximo }, true);
  }

  function restaurarVisual() {
    atualizarPrefs(
      {
        fundo: PREFERENCIAS_PADRAO.fundo,
        escalaFonte: ESCALA_FONTE_PADRAO,
        tomTexto: PREFERENCIAS_PADRAO.tomTexto,
        brilhoTexto: BRILHO_TEXTO_PADRAO,
      },
      true,
    );
    mostrarAviso("Fundo e fonte restaurados", "ok");
  }

  function aoSubmeter(evento: FormEvent) {
    evento.preventDefault();
    void enviar(textoFinal);
  }

  const pronto = textoFinal.length > 0;
  const visitanteLimpo = visitante.trim();
  const previaBoasVindas = visitanteLimpo
    ? `“Bem-vindo(a) à live, ${/[!?.]$/.test(visitanteLimpo) ? visitanteLimpo : `${visitanteLimpo}!`}”`
    : `Padrão: “${BOAS_VINDAS_PADRAO}”`;
  const tomAtual = TONS_TEXTO.find((t) => t.id === prefs.tomTexto) ?? TONS_TEXTO[0];
  const visualAlterado =
    prefs.fundo !== PREFERENCIAS_PADRAO.fundo ||
    prefs.escalaFonte !== ESCALA_FONTE_PADRAO ||
    prefs.tomTexto !== PREFERENCIAS_PADRAO.tomTexto ||
    prefs.brilhoTexto !== BRILHO_TEXTO_PADRAO;

  if (semChave) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="text-5xl">🔒</span>
        <h1 className="text-2xl font-black text-white">Link de controle inválido</h1>
        <p className="text-slate-400">
          Este link não vale mais (ou está incompleto). Abra o painel do ssite, entre nesta página e toque em{" "}
          <strong className="text-slate-200">Abrir controle</strong> para pegar o link atual.
        </p>
        <a href="/painel" className="mt-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-pink-500 px-6 py-4 font-black text-white">Ir para o painel</a>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pb-24 pt-4 select-none">
      {/* Cabeçalho */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-fuchsia-300/80">Controle do telão</p>
          <p className="text-sm text-slate-400"><span className="font-bold text-slate-200">{boot().name}</span></p>
        </div>
        <span
          className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
            online ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"
          }`}
          aria-live="polite"
        >
          <span className={`h-2 w-2 rounded-full ${online ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "animate-pulse bg-amber-400"}`} />
          {online ? "Conectado" : "Reconectando…"}
        </span>
      </header>

      {/* Nome do espectador */}
      <form onSubmit={aoSubmeter} className="flex flex-col gap-2">
        <div className="relative">
          <input
            ref={inputRef}
            value={nome}
            onChange={(e) => setNome(e.target.value.slice(0, NOME_MAX))}
            placeholder="Nome do espectador"
            autoFocus
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="send"
            className="w-full rounded-2xl border-2 border-white/10 bg-white/5 py-5 pl-5 pr-24 text-2xl font-bold text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none focus:ring-4 focus:ring-fuchsia-500/20"
          />
          {nome && (
            <button
              type="button"
              onClick={() => {
                setNome("");
                inputRef.current?.focus();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl bg-white/10 px-4 py-2 text-sm font-bold text-slate-200 active:scale-95"
            >
              Limpar
            </button>
          )}
        </div>
        <p className="min-h-5 break-words px-1 text-sm italic leading-snug text-slate-400">
          {pronto ? <>Prévia: <span className="text-slate-200">{textoFinal}</span></> : "Escolha uma frase e digite o nome"}
        </p>
      </form>

      {/* Frases rápidas */}
      <section className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FRASES.map((f) => {
          const ativo = f.id === fraseId;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFraseId(f.id)}
              className={`shrink-0 rounded-full border-2 px-4 py-3 text-sm font-semibold transition active:scale-95 ${
                ativo ? "border-fuchsia-400 bg-fuchsia-500/25 text-white" : "border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              {f.texto || "Só o nome"}
            </button>
          );
        })}
      </section>

      {/* Estilos visuais */}
      <section>
        <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-slate-400">Estilo no telão</h2>
        <div className="grid grid-cols-3 gap-2">
          {ESTILOS.map((e) => {
            const ativo = e.id === estilo;
            return (
              <button
                key={e.id}
                type="button"
                aria-pressed={ativo}
                onClick={() => setEstilo(e.id)}
                className={`flex min-h-[104px] flex-col items-center justify-center gap-1 overflow-visible rounded-2xl border-2 px-1.5 py-2.5 text-center transition active:scale-95 ${
                  ativo ? "border-fuchsia-400 bg-white/10 shadow-[0_0_18px_rgba(232,121,249,0.35)]" : "border-white/10 bg-white/5"
                }`}
              >
                <span className="flex h-12 w-full items-center justify-center overflow-visible">
                  <span className={`est-${e.id} ${CLASSE_AMOSTRA[e.id]}`}>{e.amostra}</span>
                </span>
                <span className="text-xs font-semibold text-slate-200">{e.rotulo}</span>
                <span className="text-[10px] leading-tight text-slate-400">{e.descricao}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ações principais */}
      <section className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => void enviar(textoFinal)}
          disabled={!pronto || enviando}
          className="h-24 w-full rounded-3xl bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 text-2xl font-black tracking-wide text-white shadow-[0_12px_40px_rgba(236,72,153,0.45)] transition active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
        >
          {enviando ? "ENVIANDO…" : "ENVIAR PARA O TELÃO"}
        </button>
        <button
          type="button"
          onClick={() => void limparTelao()}
          className="h-16 w-full rounded-2xl border-2 border-rose-500/60 bg-rose-500/10 text-lg font-bold text-rose-300 transition active:scale-[0.98]"
        >
          LIMPAR TELÃO
        </button>

        {/* Atalho rápido de boas-vindas */}
        <form
          onSubmit={(e) => void enviarBoasVindas(e)}
          className="flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-2.5"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Boas-vindas
            </span>
            <span className="truncate text-[11px] text-slate-500">{previaBoasVindas}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <input
                value={visitante}
                onChange={(e) => setVisitante(e.target.value.slice(0, NOME_MAX))}
                placeholder="Visitante (opcional)"
                aria-label="Nome do visitante para boas-vindas (opcional)"
                autoComplete="off"
                autoCapitalize="words"
                enterKeyHint="send"
                className="h-11 w-full rounded-xl border border-white/10 bg-black/30 pl-3 pr-8 text-sm font-medium text-white placeholder:text-slate-500 focus:border-fuchsia-400/70 focus:outline-none"
              />
              {visitante && (
                <button
                  type="button"
                  aria-label="Limpar visitante"
                  onClick={() => setVisitante("")}
                  className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-sm text-slate-400 hover:text-white active:scale-90"
                >
                  ×
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={enviandoBoasVindas}
              className="h-11 shrink-0 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-3.5 text-sm font-bold text-fuchsia-100 transition active:scale-95 disabled:opacity-50"
            >
              {enviandoBoasVindas ? "Enviando…" : "👋 Boas-vindas"}
            </button>
          </div>
        </form>
      </section>

      {/* Emojis */}
      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Emojis na tela</h2>
          <span className="text-xs text-slate-500">{selEmojis.length ? `${selEmojis.length} selecionado(s)` : "Toque para selecionar"}</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {EMOJIS.map((e) => {
            const ativo = selEmojis.includes(e);
            return (
              <button
                key={e}
                type="button"
                aria-pressed={ativo}
                onClick={() => alternarEmoji(e)}
                className={`aspect-square rounded-2xl border-2 text-2xl transition active:scale-90 ${
                  ativo ? "border-amber-300 bg-amber-300/20 shadow-[0_0_14px_rgba(252,211,77,0.4)]" : "border-white/10 bg-white/5"
                }`}
              >
                {e}
              </button>
            );
          })}
        </div>

        {/* Efeito e duração dos emojis */}
        <div className="mt-2 flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Efeito</span>
            <div className="grid flex-1 max-w-[230px] grid-cols-2 gap-1 rounded-xl bg-black/30 p-1">
              {MODOS_EMOJI.map((m) => {
                const ativo = prefs.emojiModo === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => atualizarPrefs({ emojiModo: m.id }, true)}
                    className={`h-8 rounded-lg text-xs font-bold transition active:scale-95 ${
                      ativo ? "bg-fuchsia-500 text-white shadow-sm" : "text-slate-400"
                    }`}
                  >
                    {m.icone} {m.rotulo}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Duração</span>
              <div className="flex items-center gap-1">
                {EMOJI_DURACOES_RAPIDAS.map((s) => {
                  const ativo = prefs.emojiSegundos === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => atualizarPrefs({ emojiSegundos: s }, true)}
                      className={`h-7 min-w-9 rounded-lg border px-2 text-xs font-bold tabular-nums transition active:scale-95 ${
                        ativo
                          ? "border-fuchsia-400 bg-fuchsia-500/25 text-white"
                          : "border-white/10 bg-black/30 text-slate-400"
                      }`}
                    >
                      {s}s
                    </button>
                  );
                })}
                <span className="ml-1 min-w-8 text-right text-xs font-bold tabular-nums text-white">
                  {prefs.emojiSegundos}s
                </span>
              </div>
            </div>
            <input
              type="range"
              min={EMOJI_SEGUNDOS_MIN}
              max={EMOJI_SEGUNDOS_MAX}
              step={1}
              value={prefs.emojiSegundos}
              onChange={(e) => atualizarPrefs({ emojiSegundos: Number(e.target.value) }, false)}
              className="h-2 w-full cursor-pointer accent-fuchsia-500"
              aria-label="Duração dos emojis na tela em segundos"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => void dispararEmojis()}
          className="mt-2 h-14 w-full rounded-2xl bg-white/10 text-base font-bold text-white transition active:scale-[0.98]"
        >
          🎆 Disparar só os emojis {selEmojis.length ? "selecionados" : "(🎉)"}
        </button>
      </section>

      {/* Controles de exibição */}
      <section className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">Exibição</p>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-black/30 p-1">
            {(
              [
                ["fixo", "Manter fixo"],
                ["auto", "Sumir sozinho"],
              ] as const
            ).map(([valor, rotulo]) => (
              <button
                key={valor}
                type="button"
                onClick={() => trocarExibicao(valor)}
                className={`h-12 rounded-xl text-sm font-bold transition active:scale-95 ${
                  exibicao === valor ? "bg-fuchsia-500 text-white shadow-lg" : "text-slate-400"
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>
        </div>

        <div className={`transition-opacity ${exibicao === "auto" ? "opacity-100" : "opacity-40"}`}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-slate-300">Sumir após</span>
            <span className="font-bold text-white">{segundos}s</span>
          </div>
          <input
            type="range"
            min={SEGUNDOS_MIN}
            max={SEGUNDOS_MAX}
            step={1}
            value={segundos}
            disabled={exibicao !== "auto"}
            onChange={(e) => trocarSegundos(Number(e.target.value))}
            className="h-3 w-full cursor-pointer accent-fuchsia-500"
            aria-label="Segundos até sumir"
          />
          <div className="flex justify-between text-[11px] text-slate-500">
            <span>{SEGUNDOS_MIN}s</span>
            <span>{SEGUNDOS_MAX}s</span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={som}
          onClick={alternarSom}
          className="flex h-14 items-center justify-between rounded-2xl bg-black/30 px-4 transition active:scale-[0.98]"
        >
          <span className="text-base font-semibold text-slate-200">{som ? "🔊 Som no telão: ligado" : "🔇 Som no telão: desligado"}</span>
          <span className={`relative h-7 w-12 rounded-full transition ${som ? "bg-emerald-500" : "bg-slate-600"}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${som ? "left-6" : "left-1"}`} />
          </span>
        </button>
      </section>

      {/* Ajustes rápidos de fundo e fonte (calibração de câmera / ambiente escuro) */}
      <section className="flex flex-col gap-3.5 rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Fundo e fonte</h2>
          {visualAlterado ? (
            <button
              type="button"
              onClick={restaurarVisual}
              className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition active:scale-95"
            >
              Restaurar padrão
            </button>
          ) : (
            <span className="text-[11px] text-slate-500">Salvo no navegador</span>
          )}
        </div>

        {/* Cor de fundo do telão */}
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-300">Cor de fundo do telão</p>
          <div className="grid grid-cols-4 gap-1.5">
            {FUNDOS.map((f) => {
              const ativo = prefs.fundo === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={ativo}
                  aria-label={f.rotuloCompleto}
                  onClick={() => atualizarPrefs({ fundo: f.id }, true)}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center transition active:scale-95 ${
                    ativo
                      ? "border-fuchsia-400 bg-fuchsia-500/20 text-white"
                      : "border-white/10 bg-black/30 text-slate-300"
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full ring-1 ring-white/30"
                    style={{ background: f.amostra }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold leading-none">{f.rotulo}</span>
                  <span className="text-[9px] leading-none text-slate-400">{f.detalhe}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tamanho da fonte */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Tamanho da fonte</span>
            <button
              type="button"
              onClick={() => atualizarPrefs({ escalaFonte: ESCALA_FONTE_PADRAO }, true)}
              disabled={prefs.escalaFonte === ESCALA_FONTE_PADRAO}
              title="Toque para voltar a 100%"
              className={`font-bold tabular-nums ${
                prefs.escalaFonte === ESCALA_FONTE_PADRAO ? "text-white" : "text-fuchsia-300 underline decoration-dotted"
              }`}
            >
              {prefs.escalaFonte}%
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Diminuir tamanho da fonte"
              disabled={prefs.escalaFonte <= ESCALA_FONTE_MIN}
              onClick={() => atualizarPrefs({ escalaFonte: limitarEscalaFonte(prefs.escalaFonte - 10) }, true)}
              className="h-9 w-11 shrink-0 rounded-xl border border-white/10 bg-black/30 text-xs font-bold text-slate-200 transition active:scale-95 disabled:opacity-35"
            >
              A−
            </button>
            <input
              type="range"
              min={ESCALA_FONTE_MIN}
              max={ESCALA_FONTE_MAX}
              step={ESCALA_FONTE_PASSO}
              value={prefs.escalaFonte}
              onChange={(e) => atualizarPrefs({ escalaFonte: Number(e.target.value) }, false)}
              className="h-2.5 flex-1 cursor-pointer accent-fuchsia-500"
              aria-label="Tamanho da fonte no telão"
            />
            <button
              type="button"
              aria-label="Aumentar tamanho da fonte"
              disabled={prefs.escalaFonte >= ESCALA_FONTE_MAX}
              onClick={() => atualizarPrefs({ escalaFonte: limitarEscalaFonte(prefs.escalaFonte + 10) }, true)}
              className="h-9 w-11 shrink-0 rounded-xl border border-white/10 bg-black/30 text-sm font-bold text-slate-200 transition active:scale-95 disabled:opacity-35"
            >
              A+
            </button>
          </div>
        </div>

        {/* Tonalidade do texto */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Tom do texto</span>
            <span className="text-[11px] text-slate-400">{tomAtual.detalhe}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {TONS_TEXTO.map((t) => {
              const ativo = prefs.tomTexto === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={ativo}
                  aria-label={`${t.rotulo} (${t.detalhe})`}
                  onClick={() => atualizarPrefs({ tomTexto: t.id }, true)}
                  className={`flex h-10 items-center justify-center gap-1 rounded-xl border px-1 text-[11px] font-semibold transition active:scale-95 ${
                    ativo
                      ? "border-fuchsia-400 bg-fuchsia-500/20 text-white"
                      : "border-white/10 bg-black/30 text-slate-300"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/30"
                    style={{ background: t.amostra }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.rotulo}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Intensidade de brilho do texto */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Brilho do texto</span>
            <button
              type="button"
              onClick={() => atualizarPrefs({ brilhoTexto: BRILHO_TEXTO_PADRAO }, true)}
              disabled={prefs.brilhoTexto === BRILHO_TEXTO_PADRAO}
              title="Toque para voltar a 100%"
              className={`font-bold tabular-nums ${
                prefs.brilhoTexto === BRILHO_TEXTO_PADRAO ? "text-white" : "text-fuchsia-300 underline decoration-dotted"
              }`}
            >
              {prefs.brilhoTexto}%
            </button>
          </div>
          <input
            type="range"
            min={BRILHO_TEXTO_MIN}
            max={BRILHO_TEXTO_MAX}
            step={BRILHO_TEXTO_PASSO}
            value={prefs.brilhoTexto}
            onChange={(e) => atualizarPrefs({ brilhoTexto: Number(e.target.value) }, false)}
            className="h-2.5 w-full cursor-pointer accent-fuchsia-500"
            aria-label="Intensidade de brilho do texto no telão"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>{BRILHO_TEXTO_MIN}% (luz apagada)</span>
            <span>{BRILHO_TEXTO_MAX}% (normal)</span>
          </div>
        </div>
      </section>

      {/* Histórico */}
      <section>
        <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-slate-400">Últimos envios · toque para reenviar</h2>
        {historico.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/10 p-4 text-center text-sm text-slate-500">
            Nenhum envio ainda.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {historico.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => void enviar(item)}
                  disabled={enviando}
                  className="flex h-14 w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 text-left transition active:scale-[0.98] disabled:opacity-50"
                >
                  <span className="truncate text-base font-semibold text-slate-100">{item}</span>
                  <span className="shrink-0 rounded-xl bg-fuchsia-500/20 px-3 py-1 text-xs font-bold text-fuchsia-200">↻ Reenviar</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Aviso flutuante */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-0 bottom-6 z-50 mx-auto w-max max-w-[90vw] rounded-full px-5 py-3 text-sm font-bold shadow-2xl transition-all duration-300 ${
          aviso ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } ${aviso?.tipo === "erro" ? "bg-rose-600 text-white" : "bg-emerald-500 text-slate-950"}`}
      >
        {aviso?.texto}
      </div>
    </main>
  );
}
