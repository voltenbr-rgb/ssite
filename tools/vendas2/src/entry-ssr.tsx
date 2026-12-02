// Gera o HTML da página no servidor (Cloudflare), a partir da configuração do painel.
import { renderToString } from 'react-dom/server.browser';
import App from './App';
import { setCfg } from './cfg';

export function renderVendas2(cfg: any): string {
  setCfg(cfg);
  return renderToString(<App />);
}
