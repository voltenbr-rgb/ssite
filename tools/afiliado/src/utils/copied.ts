// Controle de "links já copiados" por subcategoria.
// Fica só neste aparelho (localStorage), separado dos dados dos links: não altera nada no banco.
const KEY = 'afiliado_copiados_v1';

type CopiedMap = Record<string, string[]>; // subcategoria -> ids dos links já copiados

function readAll(): CopiedMap {
  try {
    const raw = localStorage.getItem(KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

function writeAll(map: CopiedMap) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* sem espaço ou modo privado: segue sem guardar */
  }
}

export function getCopied(subId: string): Set<string> {
  return new Set(readAll()[subId] || []);
}

export function addCopied(subId: string, ids: string[]): Set<string> {
  const map = readAll();
  const set = new Set(map[subId] || []);
  ids.forEach((id) => set.add(id));
  map[subId] = Array.from(set);
  writeAll(map);
  return set;
}

export function resetCopied(subId: string): Set<string> {
  const map = readAll();
  delete map[subId];
  writeAll(map);
  return new Set();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* tenta o jeito antigo abaixo */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
