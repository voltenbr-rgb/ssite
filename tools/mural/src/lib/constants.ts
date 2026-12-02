export const MAX_NAME = 60;
export const MAX_MESSAGE = 500;
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // após compressão no cliente
export const WALL_POLL_MS = 5000;
export const WALL_ROTATE_MS = 9000;

export type WallMode = "destaque" | "rolagem";
export type WallEffect = "fade" | "subir" | "zoom" | "girar";

/** Aparência e ritmo do telão — configurados e salvos no painel. */
export interface WallConfig {
  /** destaque = uma mensagem por vez; rolagem = subindo aos poucos, sem parar. */
  wallMode: WallMode;
  wallEffect: WallEffect;
  /** Tempo padrão de cada card no modo destaque (segundos). */
  wallSeconds: number;
  /** Velocidade da rolagem em pixels por segundo. */
  scrollSpeed: number;
  scrollColumns: 1 | 2;
  showPhotos: boolean;
}

export const DEFAULT_WALL_CONFIG: WallConfig = {
  wallMode: "destaque",
  wallEffect: "fade",
  wallSeconds: 9,
  scrollSpeed: 60,
  scrollColumns: 2,
  showPhotos: true,
};

export const WALL_EFFECTS: { k: WallEffect; label: string; desc: string }[] = [
  { k: "fade", label: "Suave", desc: "a mensagem surge dissolvendo" },
  { k: "subir", label: "Subindo", desc: "sobe de baixo para cima" },
  { k: "zoom", label: "Zoom", desc: "cresce do centro" },
  { k: "girar", label: "Girar", desc: "vira como uma página" },
];

export const SCROLL_SPEEDS: { v: number; label: string }[] = [
  { v: 35, label: "Lenta" },
  { v: 60, label: "Média" },
  { v: 110, label: "Rápida" },
];

export type MessageStatus = "approved" | "pending" | "hidden";
export type ModerationMode = "auto" | "manual";

export interface PublicMessage {
  id: number;
  guestName: string;
  body: string;
  photoUrl: string | null;
  favorite: boolean;
  /** Segundos em destaque; null = usa o padrão do evento. */
  displaySeconds: number | null;
  createdAt: string;
}

export interface AdminMessage extends PublicMessage {
  status: MessageStatus;
  expiresAt: string | null;
  /** Aprovada, porém já passou do horário de sair do telão. */
  expired: boolean;
}

export interface EventSettings extends WallConfig {
  slug: string;
  title: string;
  brideName: string;
  moderationMode: ModerationMode;
  qrCallText: string;
  eventDate: string;
  exportDays: number;
  exportExpiresAt: string;
  exportAvailable: boolean;
  /** Texto da página do convidado, abaixo do nome. */
  intro: string;
  /** Endereços públicos desta página no ssite. */
  guestUrl: string;
  wallUrl: string;
}


/** Dados que o servidor coloca na página (window.__MURAL). */
export interface MuralBoot {
  slug: string;
  brideName: string;
  title: string;
  intro: string;
  guestUrl: string;
  wallUrl: string;
}
export const boot = (): MuralBoot => (window as unknown as { __MURAL: MuralBoot }).__MURAL;
