const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Calcula quantos dias completos se passaram desde uma data ISO até `now`.
 * Retorna `null` se a data for nula/inválida.
 */
export function getDaysSince(isoDate: string | null, now: Date = new Date()): number | null {
  if (!isoDate) return null;
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return null;
  const diff = now.getTime() - ts;
  if (diff <= 0) return 0;
  return Math.floor(diff / MS_PER_DAY);
}

/**
 * Verifica se um link está dentro do período de bloqueio (cooldown).
 * Um link nunca usado (`null`) ou usado há >= `cooldownDays` dias está livre.
 */
export function isInCooldown(
  lastUsedAt: string | null,
  cooldownDays: number,
  now: Date = new Date()
): boolean {
  if (!lastUsedAt) return false;
  const ts = Date.parse(lastUsedAt);
  if (Number.isNaN(ts)) return false;
  const cutoff = now.getTime() - cooldownDays * MS_PER_DAY;
  return ts > cutoff;
}

/**
 * Retorna quantos dias restam para o link sair do bloqueio (mínimo 1 se ainda bloqueado).
 */
export function getRemainingCooldownDays(
  lastUsedAt: string | null,
  cooldownDays: number,
  now: Date = new Date()
): number {
  if (!lastUsedAt) return 0;
  const ts = Date.parse(lastUsedAt);
  if (Number.isNaN(ts)) return 0;
  const unlockAt = ts + cooldownDays * MS_PER_DAY;
  const remaining = unlockAt - now.getTime();
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / MS_PER_DAY);
}

/**
 * Chave de agrupamento por dia (YYYY-MM-DD em UTC) para desempatar aleatoriamente
 * links que foram confirmados juntos no mesmo dia.
 */
export function getDayBucketKey(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '0000-00-00';
  return d.toISOString().slice(0, 10);
}

/**
 * Formata a data de último uso de forma concisa em português (ex.: "Nunca usado", "Hoje", "Há 4d").
 */
export function formatRelativeUsage(
  isoDate: string | null,
  compact = false,
  now: Date = new Date()
): string {
  if (!isoDate) return compact ? 'Inédito' : 'Nunca usado';
  const days = getDaysSince(isoDate, now);
  if (days === null) return compact ? 'Inédito' : 'Nunca usado';

  // Verifica se é literalmente o mesmo dia local
  const target = new Date(isoDate);
  const sameLocalDay =
    target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth() &&
    target.getDate() === now.getDate();

  if (sameLocalDay) return 'Hoje';
  if (days <= 1) return compact ? 'Há 1d' : 'Ontem';
  return compact ? `Há ${days}d` : `Há ${days} dias`;
}

/**
 * Formata data e hora completa no padrão brasileiro (dd/mm/aaaa às HH:mm).
 */
export function formatDateTimeBR(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  const datePart = d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} às ${timePart}`;
}

/**
 * Formata data curta (dd/mm/aaaa).
 */
export function formatDateBR(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Gera string ISO deslocada N dias para trás (usada nos dados de exemplo).
 */
export function daysAgoIso(days: number, now: Date = new Date()): string {
  return new Date(now.getTime() - days * MS_PER_DAY).toISOString();
}
