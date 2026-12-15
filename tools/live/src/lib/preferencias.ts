"use client";

import {
  PREFERENCIAS_PADRAO,
  emojiModoValido,
  fundoValido,
  limitarBrilhoTexto,
  limitarEmojiSegundos,
  limitarEscalaFonte,
  tomTextoValido,
  type PreferenciasVisuais,
} from "@/lib/compartilhado";

const CHAVE_PREFS = "telao:preferencias";
const CHAVE_FUNDO_LEGADO = "telao:fundo";

export interface PreferenciasSalvas {
  prefs: PreferenciasVisuais;
  encontrou: boolean;
  pendente: boolean;
}

/** Lê a calibração salva no navegador (com compatibilidade para a chave antiga de fundo). */
export function lerPreferenciasLocais(): PreferenciasSalvas {
  if (typeof window === "undefined") {
    return { prefs: { ...PREFERENCIAS_PADRAO }, encontrou: false, pendente: false };
  }
  try {
    const bruto = localStorage.getItem(CHAVE_PREFS);
    if (bruto) {
      const obj = JSON.parse(bruto) as Record<string, unknown> | null;
      if (obj && typeof obj === "object") {
        return {
          prefs: {
            fundo: fundoValido(obj.fundo) ? obj.fundo : PREFERENCIAS_PADRAO.fundo,
            escalaFonte:
              typeof obj.escalaFonte === "number" && Number.isFinite(obj.escalaFonte)
                ? limitarEscalaFonte(obj.escalaFonte)
                : PREFERENCIAS_PADRAO.escalaFonte,
            tomTexto: tomTextoValido(obj.tomTexto) ? obj.tomTexto : PREFERENCIAS_PADRAO.tomTexto,
            brilhoTexto:
              typeof obj.brilhoTexto === "number" && Number.isFinite(obj.brilhoTexto)
                ? limitarBrilhoTexto(obj.brilhoTexto)
                : PREFERENCIAS_PADRAO.brilhoTexto,
            emojiModo: emojiModoValido(obj.emojiModo) ? obj.emojiModo : PREFERENCIAS_PADRAO.emojiModo,
            emojiSegundos:
              typeof obj.emojiSegundos === "number" && Number.isFinite(obj.emojiSegundos)
                ? limitarEmojiSegundos(obj.emojiSegundos)
                : PREFERENCIAS_PADRAO.emojiSegundos,
          },
          encontrou: true,
          pendente: obj.pendente === true,
        };
      }
    }

    const fundoLegado = localStorage.getItem(CHAVE_FUNDO_LEGADO);
    if (fundoValido(fundoLegado)) {
      return {
        prefs: { ...PREFERENCIAS_PADRAO, fundo: fundoLegado },
        encontrou: true,
        pendente: false,
      };
    }
  } catch {
    /* armazenamento indisponível ou corrompido */
  }
  return { prefs: { ...PREFERENCIAS_PADRAO }, encontrou: false, pendente: false };
}

/** Persiste a calibração no navegador para não perder ao recarregar. */
export function salvarPreferenciasLocais(prefs: PreferenciasVisuais, pendente = false) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CHAVE_PREFS, JSON.stringify({ ...prefs, pendente }));
    localStorage.setItem(CHAVE_FUNDO_LEGADO, prefs.fundo);
  } catch {
    /* armazenamento cheio ou indisponível */
  }
}
