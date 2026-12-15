"use client";

import { useEffect, useState } from "react";
import type { EstadoSala } from "@/lib/compartilhado";

const PREFIXO_CANAL = "telao:sala:";

/** Notifica imediatamente outras abas/janelas do mesmo navegador (ex.: teste no notebook). */
export function notificarSala(estado: EstadoSala) {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  try {
    const canal = new BroadcastChannel(`${PREFIXO_CANAL}${estado.id}`);
    canal.postMessage(estado);
    canal.close();
  } catch {
    /* BroadcastChannel indisponível */
  }
}

/**
 * Espera longa: o pedido fica aberto no servidor e só volta quando chega novidade
 * (ou depois de ~17 s). Assim o nome aparece em menos de 1 s gastando poucos pedidos.
 * - em falha, recua até 5 s e volta sozinho;
 * - ao voltar a aba ou a rede, sincroniza na hora;
 * - no mesmo navegador, recebe atualizações instantâneas via BroadcastChannel.
 */
export function useSala(sala: string) {
  const [estado, setEstado] = useState<EstadoSala | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let ativo = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controle: AbortController | null = null;
    let falhas = 0;
    let ultimoJson = "";
    let maxEventoId = -1;
    let maxConfigId = -1;
    let geracao = 0;

    const aplicar = (novo: EstadoSala, texto?: string) => {
      if (!ativo) return;
      if (novo.eventoId < maxEventoId || novo.configId < maxConfigId) return;
      const serializado = texto ?? JSON.stringify(novo);
      maxEventoId = novo.eventoId;
      maxConfigId = novo.configId;
      if (serializado !== ultimoJson) {
        ultimoJson = serializado;
        setEstado(novo);
      }
    };

    async function ciclo(minha: number) {
      while (ativo && minha === geracao) {
        controle = new AbortController();
        const limite = setTimeout(() => controle?.abort(), 26000);
        try {
          const esperar = maxEventoId >= 0 ? `&e=${maxEventoId}&c=${maxConfigId}&w=1` : "";
          const resposta = await fetch(`/api/live/${encodeURIComponent(sala)}?t=${Date.now()}${esperar}`, { cache: "no-store", signal: controle.signal });
          if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
          const texto = await resposta.text();
          if (!ativo || minha !== geracao) return;
          falhas = 0;
          setOnline(true);
          if (texto !== ultimoJson) aplicar(JSON.parse(texto) as EstadoSala, texto);
        } catch {
          if (!ativo || minha !== geracao) return;
          falhas += 1;
          setOnline(false);
          await new Promise((r) => { timer = setTimeout(r, Math.min(500 * 2 ** falhas, 5000)); });
        } finally {
          clearTimeout(limite);
        }
      }
    }
    const reiniciar = () => { geracao += 1; controle?.abort(); clearTimeout(timer); falhas = 0; void ciclo(geracao); };

    let canal: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        canal = new BroadcastChannel(`${PREFIXO_CANAL}${sala}`);
        canal.onmessage = (ev: MessageEvent<EstadoSala>) => {
          const dados = ev.data;
          if (dados && typeof dados === "object" && dados.id === sala) aplicar(dados);
        };
      } catch {
        canal = null;
      }
    }

    const aoVoltar = () => { if (document.visibilityState === "visible") reiniciar(); };
    reiniciar();
    document.addEventListener("visibilitychange", aoVoltar);
    window.addEventListener("online", reiniciar);

    return () => {
      ativo = false;
      clearTimeout(timer);
      controle?.abort();
      try { canal?.close(); } catch { /* já fechado */ }
      document.removeEventListener("visibilitychange", aoVoltar);
      window.removeEventListener("online", reiniciar);
    };
  }, [sala]);

  return { estado, online };
}
