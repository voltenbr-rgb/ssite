/**
 * Paleta contida de marcadores (dots de 6px) para distinguir subcategorias
 * visualmente nas badges sem poluir a interface com blocos coloridos gritantes.
 */
export const SUBCATEGORY_DOT_COLORS = [
  '#10b981', // emerald
  '#38bdf8', // sky
  '#f59e0b', // amber
  '#a78bfa', // violet
  '#fb7185', // rose
  '#2dd4bf', // teal
  '#fb923c', // orange
  '#94a3b8', // slate
] as const;

export function getSubcategoryDotColor(index: number): string {
  const safeIndex = Math.abs(index) % SUBCATEGORY_DOT_COLORS.length;
  return SUBCATEGORY_DOT_COLORS[safeIndex];
}
