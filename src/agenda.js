// Agenda: dias e horários de funcionamento, feriados, duração dos serviços e horários livres.

const pad = (n) => String(n).padStart(2, '0');
export const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
export const toHHMM = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
const ymd = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

// Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher)
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, month - 1, day));
}

// Feriados nacionais do Brasil (inclui Carnaval, Sexta-feira Santa e Corpus Christi, que mudam todo ano)
export function holidays(y) {
  const p = easter(y);
  const list = [
    [`${y}-01-01`, 'Confraternização Universal'], [`${y}-04-21`, 'Tiradentes'], [`${y}-05-01`, 'Dia do Trabalho'],
    [`${y}-09-07`, 'Independência do Brasil'], [`${y}-10-12`, 'Nossa Senhora Aparecida'], [`${y}-11-02`, 'Finados'],
    [`${y}-11-15`, 'Proclamação da República'], [`${y}-11-20`, 'Dia da Consciência Negra'], [`${y}-12-25`, 'Natal'],
    [ymd(addDays(p, -48)), 'Carnaval'], [ymd(addDays(p, -47)), 'Carnaval'], [ymd(addDays(p, -2)), 'Sexta-feira Santa'], [ymd(addDays(p, 60)), 'Corpus Christi'],
  ];
  return Object.fromEntries(list);
}

export const DEFAULT_DURATION = 60;
export function durationOf(c, service) {
  const it = (c.services?.items || []).find((x) => x.name && x.name === service);
  const n = Number(it?.duration);
  return n >= 10 && n <= 600 ? n : DEFAULT_DURATION;
}

// Como funciona um dia: aberto ou fechado, horário, almoço e intervalo entre horários
export function dayPlan(c, date) {
  const b = c.booking || {};
  const wd = new Date(date + 'T12:00:00Z').getUTCDay();
  if (b.noHolidays) { const hol = holidays(Number(date.slice(0, 4)))[date]; if (hol) return { closed: true, reason: `Fechado: ${hol}` }; }
  const sc = b.schedule;
  if (sc && Array.isArray(sc.days)) {
    const d = sc.days[wd] || {};
    const start = toMin(d.start), end = toMin(d.end);
    if (!d.on || start == null || end == null || end <= start) return { closed: true, reason: 'Fechado neste dia da semana' };
    const step = [15, 20, 30, 45, 60].includes(Number(sc.step)) ? Number(sc.step) : 60;
    const lunch = sc.lunch?.on && toMin(sc.lunch.start) != null && toMin(sc.lunch.end) > toMin(sc.lunch.start) ? [toMin(sc.lunch.start), toMin(sc.lunch.end)] : null;
    const starts = []; for (let t = start; t < end; t += step) starts.push(t);
    return { closed: false, starts, end, lunch };
  }
  // páginas antigas: lista fixa de horários + dias fechados
  if ((b.closedWeekdays || []).includes(wd)) return { closed: true, reason: 'Fechado neste dia da semana' };
  const starts = (b.times || []).map(toMin).filter((x) => x != null).sort((x, y) => x - y);
  if (!starts.length) return { closed: false, free: true };
  return { closed: false, starts, end: starts[starts.length - 1] + DEFAULT_DURATION, lunch: null };
}

// Horários livres de um dia para um serviço
export async function freeSlots(env, tenantId, c, date, service, nowBR) {
  const plan = dayPlan(c, date);
  if (plan.closed) return { closed: true, reason: plan.reason, times: [] };
  if (plan.free) return { closed: false, free: true, times: [] };
  const dur = durationOf(c, service);
  const rows = (await env.DB.prepare("SELECT time, service, duration FROM bookings WHERE tenant_id = ? AND date = ? AND status != 'cancelado' AND time IS NOT NULL").bind(tenantId, date).all()).results;
  const busy = rows.map((r) => { const s = toMin(r.time); return s == null ? null : [s, s + (Number(r.duration) || durationOf(c, r.service))]; }).filter(Boolean);
  const today = nowBR.slice(0, 10), nowMin = toMin(nowBR.slice(11, 16));
  if (date < today) return { closed: true, reason: 'Essa data já passou', times: [] };
  const times = plan.starts.filter((s) => {
    const e = s + dur;
    if (e > plan.end) return false;
    if (date === today && s <= nowMin) return false;
    if (plan.lunch && s < plan.lunch[1] && e > plan.lunch[0]) return false;
    return !busy.some(([bs, be]) => s < be && e > bs);
  }).map(toHHMM);
  return { closed: false, times, duration: dur };
}
