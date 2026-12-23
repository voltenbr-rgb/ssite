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
  const hol = holidays(Number(date.slice(0, 4)))[date] || null;
  if (b.noHolidays && hol) return { closed: true, kind: 'holiday', holiday: hol, reason: `Fechado: ${hol}` };
  const p = planOfWeekday(c, wd);
  return hol ? { ...p, holiday: hol } : p;
}
function planOfWeekday(c, wd) {
  const b = c.booking || {};
  const sc = b.schedule;
  if (sc && Array.isArray(sc.days)) {
    const d = sc.days[wd] || {};
    const start = toMin(d.start), end = toMin(d.end);
    if (!d.on || start == null || end == null || end <= start) return { closed: true, kind: 'weekday', reason: 'Fechado neste dia da semana' };
    const step = [15, 20, 30, 45, 60].includes(Number(sc.step)) ? Number(sc.step) : 60;
    const lunch = sc.lunch?.on && toMin(sc.lunch.start) != null && toMin(sc.lunch.end) > toMin(sc.lunch.start) ? [toMin(sc.lunch.start), toMin(sc.lunch.end)] : null;
    const starts = []; for (let t = start; t < end; t += step) starts.push(t);
    return { closed: false, starts, end, lunch };
  }
  // páginas antigas: lista fixa de horários + dias fechados
  if ((b.closedWeekdays || []).includes(wd)) return { closed: true, kind: 'weekday', reason: 'Fechado neste dia da semana' };
  const starts = (b.times || []).map(toMin).filter((x) => x != null).sort((x, y) => x - y);
  if (!starts.length) return { closed: false, free: true };
  return { closed: false, starts, end: starts[starts.length - 1] + DEFAULT_DURATION, lunch: null };
}

// Horários livres de um dia para um serviço (cálculo puro: recebe os horários ocupados e o bloqueio do dia)
export function slotsOnDay(c, date, service, busy, nowBR, block) {
  const today = nowBR.slice(0, 10), nowMin = toMin(nowBR.slice(11, 16));
  if (date < today) return { closed: true, kind: 'past', reason: 'Essa data já passou', times: [] };
  if (block) return { closed: true, kind: 'blocked', reason: block.reason ? `Fechado: ${block.reason}` : 'Fechado neste dia', times: [] };
  const plan = dayPlan(c, date);
  if (plan.closed) return { closed: true, kind: plan.kind, reason: plan.reason, times: [] };
  if (plan.free) return { closed: false, free: true, times: [] };
  const dur = durationOf(c, service);
  const times = plan.starts.filter((s) => {
    const e = s + dur;
    if (e > plan.end) return false;
    if (date === today && s <= nowMin) return false;
    if (plan.lunch && s < plan.lunch[1] && e > plan.lunch[0]) return false;
    return !busy.some(([bs, be]) => s < be && e > bs);
  }).map(toHHMM);
  return { closed: false, times, duration: dur, lunch: plan.lunch ? plan.lunch.map(toHHMM) : null };
}
const busyOf = (c, rows) => rows.map((r) => { const s = toMin(r.time); return s == null ? null : [s, s + (Number(r.duration) || durationOf(c, r.service))]; }).filter(Boolean);

// Bloqueios (folga, férias) que tocam o período [from, to]
export async function blocksBetween(env, tenantId, from, to) {
  return (await env.DB.prepare('SELECT id, start_date, end_date, reason FROM booking_blocks WHERE tenant_id = ? AND start_date <= ? AND end_date >= ? ORDER BY start_date').bind(tenantId, to, from).all()).results;
}
export const blockOn = (blocks, date) => blocks.find((b) => b.start_date <= date && b.end_date >= date) || null;

export async function freeSlots(env, tenantId, c, date, service, nowBR) {
  const [rows, blocks] = await Promise.all([
    env.DB.prepare("SELECT time, service, duration FROM bookings WHERE tenant_id = ? AND date = ? AND status != 'cancelado' AND time IS NOT NULL").bind(tenantId, date).all().then((r) => r.results),
    blocksBetween(env, tenantId, date, date),
  ]);
  return slotsOnDay(c, date, service, busyOf(c, rows), nowBR, blockOn(blocks, date));
}

// Situação de cada dia de um mês para o calendário do cliente:
// open (com horários), full (lotado), closed/holiday/blocked/past (apagado)
export async function monthDays(env, tenantId, c, month, service, nowBR) {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const from = `${month}-01`, to = `${month}-${pad(last)}`;
  const [rows, blocks] = await Promise.all([
    env.DB.prepare("SELECT date, time, service, duration FROM bookings WHERE tenant_id = ? AND date >= ? AND date <= ? AND status != 'cancelado' AND time IS NOT NULL").bind(tenantId, from, to).all().then((r) => r.results),
    blocksBetween(env, tenantId, from, to),
  ]);
  const byDay = {};
  for (const r of rows) (byDay[r.date] = byDay[r.date] || []).push(r);
  const days = [];
  for (let d = 1; d <= last; d++) {
    const date = `${month}-${pad(d)}`;
    const r = slotsOnDay(c, date, service, busyOf(c, byDay[date] || []), nowBR, blockOn(blocks, date));
    days.push({ date, s: r.closed ? r.kind : r.free ? 'open' : r.times.length ? 'open' : 'full', n: r.times.length, why: r.closed ? r.reason : '' });
  }
  return days;
}

// Quadro "Horário de atendimento": junta dias seguidos com o mesmo horário
const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WD_FULL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const hFmt = (hhmm) => { const [h, mm] = String(hhmm).split(':'); return Number(h) + 'h' + (mm && mm !== '00' ? mm : ''); };
export function hoursSummary(c) {
  const sc = c.booking?.schedule;
  if (!sc || !Array.isArray(sc.days)) return null;
  const order = [1, 2, 3, 4, 5, 6, 0];
  const key = (wd) => { const d = sc.days[wd] || {}; return d.on && toMin(d.start) != null && toMin(d.end) > toMin(d.start) ? `${d.start}-${d.end}` : 'off'; };
  const groups = [];
  for (const wd of order) {
    const k = key(wd), g = groups[groups.length - 1];
    if (g && g.k === k) g.days.push(wd); else groups.push({ k, days: [wd] });
  }
  const label = (days) => days.length === 1 ? WD_FULL[days[0]] : days.length === 2 ? `${WD[days[0]]} e ${WD[days[1]].toLowerCase()}` : `${WD[days[0]]} a ${WD[days[days.length - 1]].toLowerCase()}`;
  const rows = groups.map((g) => ({ days: label(g.days), hours: g.k === 'off' ? 'Fechado' : g.k.split('-').map(hFmt).join('–'), off: g.k === 'off' }));
  const lunch = sc.lunch?.on && toMin(sc.lunch.start) != null && toMin(sc.lunch.end) > toMin(sc.lunch.start) ? `${hFmt(sc.lunch.start)}–${hFmt(sc.lunch.end)}` : null;
  return { rows, lunch, noHolidays: !!c.booking?.noHolidays };
}

// Próximos dias com os horários livres de cada um (formatos "Carta" e "Horários livres" do link de agendamento)
export async function nextDays(env, tenantId, c, service, nowBR, n = 21) {
  const today = nowBR.slice(0, 10);
  const add = (iso, k) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
  const to = add(today, n - 1);
  const [rows, blocks] = await Promise.all([
    env.DB.prepare("SELECT date, time, service, duration FROM bookings WHERE tenant_id = ? AND date >= ? AND date <= ? AND status != 'cancelado' AND time IS NOT NULL").bind(tenantId, today, to).all().then((r) => r.results),
    blocksBetween(env, tenantId, today, to),
  ]);
  const byDay = {};
  for (const r of rows) (byDay[r.date] = byDay[r.date] || []).push(r);
  const out = [];
  let dur = null, lunch = null, free = false;
  for (let i = 0; i < n; i++) {
    const date = add(today, i);
    const r = slotsOnDay(c, date, service, busyOf(c, byDay[date] || []), nowBR, blockOn(blocks, date));
    if (r.free) free = true;
    if (r.duration) dur = r.duration;
    if (r.lunch && !lunch) lunch = r.lunch;
    out.push({ date, s: r.closed ? r.kind : r.free ? 'open' : r.times.length ? 'open' : 'full', times: r.times || [], lunch: r.lunch || null, why: r.closed ? r.reason : '' });
  }
  return { days: out, duration: dur, lunch, free };
}
