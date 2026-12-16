import React, { useRef } from 'react';
import {
  Download,
  FolderKanban,
  Moon,
  SearchCode,
  Shuffle,
  Sun,
  Upload,
} from 'lucide-react';
import type { ActiveTab, ThemeMode } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  totalActiveLinks: number;
  hasUnconfirmedDraft: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExportJson: () => void;
  onImportFileSelected: (file: File) => void;
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'generator', label: 'Gerar Lista', shortLabel: 'Gerar', icon: Shuffle },
  { id: 'niches', label: 'Nichos & Links', shortLabel: 'Nichos', icon: FolderKanban },
  { id: 'manager', label: 'Gerenciador', shortLabel: 'Limpeza', icon: SearchCode },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onChangeTab,
  totalActiveLinks,
  hasUnconfirmedDraft,
  theme,
  onToggleTheme,
  onExportJson,
  onImportFileSelected,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportFileSelected(file);
    }
    // Permite reimportar o mesmo arquivo novamente se necessário
    event.target.value = '';
  };

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-15 items-center justify-between gap-3">
          {/* Marca */}
          <button
            type="button"
            onClick={() => onChangeTab('generator')}
            className="group flex min-w-0 items-center gap-2.5 rounded-lg text-left"
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--accent-border)',
                color: 'var(--accent-text)',
              }}
              aria-hidden="true"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="2.5" y="4" width="9" height="3" rx="1.5" fill="currentColor" />
                <rect
                  x="13.5"
                  y="4"
                  width="4"
                  height="3"
                  rx="1.5"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
                <rect
                  x="2.5"
                  y="8.5"
                  width="4"
                  height="3"
                  rx="1.5"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
                <rect x="8.5" y="8.5" width="9" height="3" rx="1.5" fill="currentColor" />
                <rect x="2.5" y="13" width="11" height="3" rx="1.5" fill="currentColor" />
                <rect
                  x="15.5"
                  y="13"
                  width="2"
                  height="3"
                  rx="1"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
              </svg>
            </span>
            <span className="min-w-0">
              <span
                className="block truncate text-sm font-semibold tracking-tight sm:text-[15px]"
                style={{ color: 'var(--text-primary)' }}
              >
                Listas de Ofertas
              </span>
              <span
                className="hidden truncate text-[11px] leading-none xl:block"
                style={{ color: 'var(--text-muted)' }}
              >
                Curadoria de Links
              </span>
            </span>
          </button>

          {/* Navegação principal (Desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 rounded-xl p-1 md:flex"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors"
                  style={
                    isActive
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.14)',
                        }
                      : {
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'niches' && (
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[11px] leading-none font-medium tabular-nums"
                      style={{
                        backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-hover)',
                        color: isActive ? 'var(--accent-text)' : 'var(--text-muted)',
                      }}
                    >
                      {totalActiveLinks}
                    </span>
                  )}
                  {item.id === 'generator' && hasUnconfirmedDraft && !isActive && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                      title="Há uma lista gerada aguardando confirmação"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Ações globais: Backup JSON + Tema */}
          <div className="flex shrink-0 items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Selecionar arquivo JSON de backup"
            />

            <button
              type="button"
              onClick={onExportJson}
              className="btn-secondary flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs whitespace-nowrap sm:px-3"
              title="Exportar backup completo (.JSON)"
              aria-label="Exportar backup em JSON"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs whitespace-nowrap sm:px-3"
              title="Importar backup (.JSON)"
              aria-label="Importar backup em JSON"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Importar</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="btn-secondary flex h-9 w-9 items-center justify-center rounded-lg"
              title={theme === 'dark' ? 'Alternar para Tema Claro' : 'Alternar para Tema Escuro'}
              aria-label={
                theme === 'dark' ? 'Alternar para Tema Claro' : 'Alternar para Tema Escuro'
              }
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Navegação principal (Mobile) */}
        <nav
          aria-label="Navegação principal móvel"
          className="grid grid-cols-3 gap-1 pb-2.5 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium whitespace-nowrap transition-colors"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        border: '1px solid var(--accent-border)',
                        color: 'var(--accent-text)',
                      }
                    : {
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.shortLabel}</span>
                {item.id === 'niches' && (
                  <span className="text-[10px] opacity-80 tabular-nums">({totalActiveLinks})</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
