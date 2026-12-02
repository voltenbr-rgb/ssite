// Configuração da página (vem do painel do ssite). No servidor é definida antes de cada render;
// no navegador vem de window.__LPC.
import { Fragment, type ReactNode } from 'react';
import * as I from './lucide-react';

export type Cfg = Record<string, any>;
export let C: Cfg = {};
export function setCfg(c: Cfg) { C = c || {}; }

export const ICONS: Record<string, any> = {
  video: I.CirclePlay, ferramenta: I.Wrench, pdf: I.FileText, presente: I.Gift, cadeado: I.Lock, dinheiro: I.Wallet,
  raio: I.Zap, estrela: I.Star, check: I.CircleCheck, pessoas: I.Users, grafico: I.TrendingUp, coracao: I.Heart,
  relogio: I.Clock, codigo: I.Code, layout: I.LayoutTemplate, clique: I.MousePointerClick, foguete: I.Rocket, repetir: I.Repeat, escudo: I.ShieldCheck,
};
export const icon = (name: string | undefined, fallback: any) => (name && ICONS[name]) || fallback;

export const vagas = () => (C.offer?.vagas === '' || C.offer?.vagas == null ? null : Number(C.offer.vagas));
export const total = () => Number(C.offer?.total) || 100;
export const price = () => C.offer?.price || '';
export const oldPrice = () => C.offer?.priceOld || '';
export const fill = (s: string) => String(s ?? '').replace(/\{vagas\}/g, String(vagas() ?? '')).replace(/\{preco\}/g, price()).replace(/\{precoAntigo\}/g, oldPrice()).replace(/\{total\}/g, String(total()));
export const join = (...p: (string | undefined)[]) => p.filter(Boolean).join(' ');

/** Texto com **negrito** (destaque verde) */
export function Rich({ text, strong = 'font-semibold text-accent-soft' }: { text: string; strong?: string }): ReactNode {
  const parts = fill(text).split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i} className={strong}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}</>;
}
