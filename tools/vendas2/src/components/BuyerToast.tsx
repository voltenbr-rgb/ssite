import { useEffect, useState } from 'react';
import { Check, X } from '../lucide-react';
import { C } from '../cfg';

/**
 * Aviso discreto de compra. A lista de nomes vem do painel (vazia = desativado).
 * Só aparece no meio da página: perto dos botões de compra ele sairia da frente.
 */
export function BuyerToast({ active }: { active: boolean }) {
  const buyers: string[] = (C.toast?.names || []).filter(Boolean);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed || buyers.length === 0) return;

    let current = 0;
    const timers: number[] = [];

    const cycle = () => {
      setIndex(current % buyers.length);
      setVisible(true);
      timers.push(window.setTimeout(() => setVisible(false), 5000));
      current += 1;
      timers.push(window.setTimeout(cycle, 30000));
    };

    timers.push(window.setTimeout(cycle, 4000));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [dismissed, buyers.length]);

  if (dismissed || buyers.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-3 z-40 max-w-[calc(100vw-1.5rem)] transition-all duration-500 sm:left-5 ${
        visible && active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      } bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6`}
    >
      <div className="flex items-center gap-3 rounded-xl border border-line-2 bg-panel/95 py-2.5 pr-2 pl-3 text-sm shadow-xl shadow-black/50 backdrop-blur-md">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
          <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
        </span>
        <p>
          <strong className="font-bold">{buyers[index]}</strong> {C.toast?.text || ''}
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar aviso"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
