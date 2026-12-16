import type { BulkParsePreview, OfferLink, Subcategory } from '../types';

/**
 * Gera um identificador único seguro (compatível com navegadores modernos e contextos HTTP).
 */
export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}_${time}${rand}`;
}

/**
 * Normaliza e valida uma linha digitada/colada como URL HTTP(S).
 *
 * Atenção para links de afiliados:
 * - NÃO removemos query params (ex.: `?tag=`, `utm_source`, `mclid`), pois carregam o código de comissão.
 * - NÃO convertemos o `pathname` para minúsculas, pois encurtadores (ex.: `amzn.to/3AbCd`,
 *   `s.shopee.com.br/8XyZ`, `mercadolivre.com/sec/2kLm`) diferenciam maiúsculas e minúsculas.
 * - Apenas protocolo e domínio são normalizados para minúsculas na chave canônica,
 *   removendo `www.` e barra final redundante somente para comparação de duplicatas.
 */
export function normalizeAndValidateUrl(
  rawInput: string
): { url: string; canonicalUrl: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Rejeita espaços internos (ex.: frases soltas coladas por engano)
  if (/\s/.test(trimmed)) return null;

  // Permite colar sem esquema (ex.: "shopee.com.br/item/123" ou "www.amazon.com.br/dp/...")
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const hostname = parsed.hostname.toLowerCase();
    // Exige domínio com pelo menos um ponto e TLD de 2+ caracteres (evita aceitar palavras soltas como "teste")
    const hostParts = hostname.split('.');
    if (
      hostParts.length < 2 ||
      hostParts.some((part) => part.length === 0) ||
      hostParts[hostParts.length - 1].length < 2
    ) {
      return null;
    }

    // URL limpa para exibição e cópia (mantém parâmetros e casing do path)
    const cleanUrl = parsed.toString();

    // Chave canônica para evitar duplicatas como http vs https, www. vs sem www., barra final
    const canonicalHost = hostname.replace(/^www\./, '');
    const canonicalPath =
      parsed.pathname.length > 1 ? parsed.pathname.replace(/\/+$/, '') : '';
    const canonicalSearch = parsed.search === '?' ? '' : parsed.search;
    const canonicalHash = parsed.hash === '#' ? '' : parsed.hash;
    const canonicalUrl = `${canonicalHost}${canonicalPath}${canonicalSearch}${canonicalHash}`;

    return { url: cleanUrl, canonicalUrl };
  } catch {
    return null;
  }
}

/**
 * Extrai o domínio legível de uma URL (sem `www.`) para conferência rápida.
 */
export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Analisa um bloco de texto com múltiplos links (um por linha) antes de salvar.
 * - Ignora linhas em branco.
 * - Remove prefixos comuns de lista se o usuário colar "- https://..." ou "• https://..."?
 *   Mantemos apenas trim + limpeza suave de marcador "- " / "• " quando seguido diretamente de http/www.
 * - Detecta duplicatas já existentes na subcategoria e duplicatas dentro do próprio lote.
 * - Identifica (apenas como aviso informativo) se o link já existe em outra subcategoria do mesmo nicho.
 */
export function analyzeBulkLinks(
  rawText: string,
  subcategoryId: string,
  nicheId: string,
  allLinks: OfferLink[],
  allSubcategories: Subcategory[]
): BulkParsePreview {
  const lines = rawText.split(/\r?\n/);

  const existingInSub = new Set<string>();
  const existingInOtherSub = new Map<string, string>();
  const subNameMap = new Map(allSubcategories.map((s) => [s.id, s.name]));

  for (const link of allLinks) {
    if (link.subcategory_id === subcategoryId) {
      existingInSub.add(link.canonical_url);
    } else if (link.niche_id === nicheId && !existingInOtherSub.has(link.canonical_url)) {
      existingInOtherSub.set(
        link.canonical_url,
        subNameMap.get(link.subcategory_id) ?? 'outra subcategoria'
      );
    }
  }

  const seenInBatch = new Set<string>();
  const validNew: BulkParsePreview['validNew'] = [];
  const duplicatesExisting: string[] = [];
  const duplicatesInBatch: string[] = [];
  const invalidLines: string[] = [];
  let blankLinesIgnored = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      blankLinesIgnored += 1;
      continue;
    }

    // Limpa marcador simples de lista (ex.: "• https://..." ou "- https://...")
    const cleaned = trimmed.replace(/^(?:[-*•]\s+)(?=(?:https?:\/\/|www\.))/i, '');
    const normalized = normalizeAndValidateUrl(cleaned);

    if (!normalized) {
      invalidLines.push(trimmed);
      continue;
    }

    if (existingInSub.has(normalized.canonicalUrl)) {
      duplicatesExisting.push(normalized.url);
      continue;
    }

    if (seenInBatch.has(normalized.canonicalUrl)) {
      duplicatesInBatch.push(normalized.url);
      continue;
    }

    seenInBatch.add(normalized.canonicalUrl);
    validNew.push({
      url: normalized.url,
      canonicalUrl: normalized.canonicalUrl,
      existsInOtherSubcategory: existingInOtherSub.get(normalized.canonicalUrl),
    });
  }

  return {
    validNew,
    duplicatesExisting,
    duplicatesInBatch,
    invalidLines,
    blankLinesIgnored,
  };
}

/**
 * Copia texto para a área de transferência usando Clipboard API com fallback seguro
 * para ambientes sem permissão direta (ex.: iframes ou HTTP local).
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Continua para o fallback via textarea
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
