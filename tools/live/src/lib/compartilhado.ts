// Constantes e tipos compartilhados entre cliente e servidor (sem dependências de servidor).

export const EMOJIS = ["❤️", "🔥", "👑", "🚀", "👏", "💎", "🎉"] as const;

export const FRASES = [
  { id: "obrigado", texto: "Obrigado pelo presente," },
  { id: "valeu", texto: "Valeu pela força," },
  { id: "salve", texto: "Salve especial para" },
  { id: "so-nome", texto: "" },
] as const;

export const ESTILOS = [
  { id: "delicado", rotulo: "Delicado", descricao: "Cursiva rosa / pérola", amostra: "Ana" },
  { id: "robusto", rotulo: "Robusto", descricao: "Caixa alta, impacto", amostra: "ANA" },
  { id: "vip", rotulo: "VIP", descricao: "Neon dourado / ciano", amostra: "ANA" },
  { id: "hq", rotulo: "HQ Pop", descricao: "Quadrinhos, vibrante", amostra: "ANA!" },
  { id: "realeza", rotulo: "Realeza", descricao: "Serifa imperial, luxo", amostra: "Ana" },
  { id: "arcade", rotulo: "Arcade", descricao: "Pixel retrô 8-bit", amostra: "ANA" },
] as const;

// O fundo padrão atual ("gradiente") permanece sempre como primeira opção.
export const FUNDOS = [
  {
    id: "gradiente",
    rotulo: "Padrão",
    rotuloCompleto: "Padrão (Gradiente)",
    detalhe: "Atual",
    amostra: "radial-gradient(circle at 50% 35%, #2e2356 0%, #0b0a14 70%, #000000 100%)",
  },
  {
    id: "preto",
    rotulo: "Preto",
    rotuloCompleto: "Preto puro #000000",
    detalhe: "#000000",
    amostra: "#000000",
  },
  {
    id: "chumbo",
    rotulo: "Chumbo",
    rotuloCompleto: "Cinza chumbo #121212",
    detalhe: "#121212",
    amostra: "#121212",
  },
  {
    id: "chroma",
    rotulo: "Chroma",
    rotuloCompleto: "Verde Chroma #00FF00",
    detalhe: "#00FF00",
    amostra: "#00ff00",
  },
] as const;

export const TONS_TEXTO = [
  {
    id: "padrao",
    rotulo: "Padrão",
    detalhe: "Cor do estilo",
    amostra: "linear-gradient(135deg, #fff6fb 0%, #ffe38a 52%, #38bdf8 100%)",
  },
  {
    id: "branco",
    rotulo: "Branco",
    detalhe: "#FFFFFF",
    amostra: "#ffffff",
  },
  {
    id: "suave",
    rotulo: "Suave",
    detalhe: "#D4D4D8",
    amostra: "#d4d4d8",
  },
  {
    id: "quente",
    rotulo: "Quente",
    detalhe: "#E6DDD0",
    amostra: "#e6ddd0",
  },
] as const;

export const MODOS_EMOJI = [
  { id: "chuva", rotulo: "Caindo", icone: "🌧️" },
  { id: "explosao", rotulo: "Estourar", icone: "💥" },
] as const;

export const EMOJI_DURACOES_RAPIDAS = [2, 3, 5, 8] as const;

export type Estilo = (typeof ESTILOS)[number]["id"];
export type Fundo = (typeof FUNDOS)[number]["id"];
export type TomTexto = (typeof TONS_TEXTO)[number]["id"];
export type EmojiModo = (typeof MODOS_EMOJI)[number]["id"];
export type Exibicao = "fixo" | "auto";
export type TipoEvento = "nenhum" | "mostrar" | "limpar" | "emoji" | "boas_vindas";

export interface PreferenciasVisuais {
  fundo: Fundo;
  escalaFonte: number;
  tomTexto: TomTexto;
  brilhoTexto: number;
  emojiModo: EmojiModo;
  emojiSegundos: number;
}

export interface EstadoSala extends PreferenciasVisuais {
  id: string;
  eventoId: number;
  eventoTipo: TipoEvento;
  nome: string | null;
  estilo: Estilo;
  emojis: string[];
  exibicao: Exibicao;
  segundos: number;
  som: boolean;
  configId: number;
}

export const SEGUNDOS_MIN = 3;
export const SEGUNDOS_MAX = 15;
export const NOME_MAX = 80;
export const TEXTO_MAX = 120;
export const HISTORICO_MAX = 10;

export const ESCALA_FONTE_MIN = 60;
export const ESCALA_FONTE_MAX = 150;
export const ESCALA_FONTE_PASSO = 5;
export const ESCALA_FONTE_PADRAO = 100;

export const BRILHO_TEXTO_MIN = 40;
export const BRILHO_TEXTO_MAX = 100;
export const BRILHO_TEXTO_PASSO = 5;
export const BRILHO_TEXTO_PADRAO = 100;

export const EMOJI_SEGUNDOS_MIN = 1;
export const EMOJI_SEGUNDOS_MAX = 15;
export const EMOJI_SEGUNDOS_PADRAO = 5;

export const BOAS_VINDAS_PADRAO = "Bem-vindo(a) à live!";
export const BOAS_VINDAS_PREFIXO = "Bem-vindo(a) à live,";

export const PREFERENCIAS_PADRAO: PreferenciasVisuais = {
  fundo: "gradiente",
  escalaFonte: ESCALA_FONTE_PADRAO,
  tomTexto: "padrao",
  brilhoTexto: BRILHO_TEXTO_PADRAO,
  emojiModo: "chuva",
  emojiSegundos: EMOJI_SEGUNDOS_PADRAO,
};

const ESTILOS_VALIDOS = new Set<string>(ESTILOS.map((e) => e.id));
const FUNDOS_VALIDOS = new Set<string>(FUNDOS.map((f) => f.id));
const TONS_VALIDOS = new Set<string>(TONS_TEXTO.map((t) => t.id));
const MODOS_EMOJI_VALIDOS = new Set<string>(MODOS_EMOJI.map((m) => m.id));

export function estiloValido(valor: unknown): valor is Estilo {
  return typeof valor === "string" && ESTILOS_VALIDOS.has(valor);
}

export function fundoValido(valor: unknown): valor is Fundo {
  return typeof valor === "string" && FUNDOS_VALIDOS.has(valor);
}

export function tomTextoValido(valor: unknown): valor is TomTexto {
  return typeof valor === "string" && TONS_VALIDOS.has(valor);
}

export function emojiModoValido(valor: unknown): valor is EmojiModo {
  return typeof valor === "string" && MODOS_EMOJI_VALIDOS.has(valor);
}

export function limitarEscalaFonte(valor: number): number {
  return Math.round(Math.min(ESCALA_FONTE_MAX, Math.max(ESCALA_FONTE_MIN, valor)));
}

export function limitarBrilhoTexto(valor: number): number {
  return Math.round(Math.min(BRILHO_TEXTO_MAX, Math.max(BRILHO_TEXTO_MIN, valor)));
}

export function limitarEmojiSegundos(valor: number): number {
  return Math.round(Math.min(EMOJI_SEGUNDOS_MAX, Math.max(EMOJI_SEGUNDOS_MIN, valor)));
}

export function extrairPreferencias(estado: PreferenciasVisuais): PreferenciasVisuais {
  return {
    fundo: estado.fundo,
    escalaFonte: estado.escalaFonte,
    tomTexto: estado.tomTexto,
    brilhoTexto: estado.brilhoTexto,
    emojiModo: estado.emojiModo,
    emojiSegundos: estado.emojiSegundos,
  };
}

export function preferenciasIguais(a: PreferenciasVisuais, b: PreferenciasVisuais): boolean {
  return (
    a.fundo === b.fundo &&
    a.escalaFonte === b.escalaFonte &&
    a.tomTexto === b.tomTexto &&
    a.brilhoTexto === b.brilhoTexto &&
    a.emojiModo === b.emojiModo &&
    a.emojiSegundos === b.emojiSegundos
  );
}

/** Separa a frase padrão superior do nome do espectador, quando presente. */
export function separarFraseENome(texto: string): { frase: string | null; nome: string } {
  const limpo = texto.replace(/\s+/g, " ").trim();
  for (const f of FRASES) {
    if (!f.texto) continue;
    if (limpo.startsWith(`${f.texto} `)) {
      const resto = limpo.slice(f.texto.length).trim();
      if (resto.length > 0) {
        return { frase: f.texto, nome: resto };
      }
    }
  }
  return { frase: null, nome: limpo };
}

export function salaValida(id: string) {
  return /^[a-zA-Z0-9_-]{1,40}$/.test(id);
}
