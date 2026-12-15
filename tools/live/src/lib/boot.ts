/** Dados que o servidor coloca na página (window.__LIVE). */
export interface LiveBoot {
  slug: string;
  name: string;
}
export const boot = (): LiveBoot => (window as unknown as { __LIVE: LiveBoot }).__LIVE;

/** Chave secreta do controle: vem no fim do link (#k=...), nunca vai para o servidor no endereço. */
export function chaveControle(): string {
  const m = location.hash.match(/k=([A-Za-z0-9_-]{16,64})/);
  if (m) {
    try { sessionStorage.setItem("live:k", m[1]); } catch { /* sem armazenamento */ }
    return m[1];
  }
  try { return sessionStorage.getItem("live:k") || ""; } catch { return ""; }
}
