import { hydrateRoot } from 'react-dom/client';
import App from './App';
import { setCfg } from './cfg';

declare global { interface Window { __LPC?: any; fbq?: any; _fbq?: any } }
const cfg = window.__LPC || {};
setCfg(cfg);

// UTMs da visita seguem para o checkout (como na página original)
function withUtm(url: string) {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'src', 'sck', 'fbclid'];
  const inc = new URLSearchParams(location.search);
  const out = new URLSearchParams();
  for (const k of keys) { const v = inc.get(k); if (!v) continue; const c = v.replace(/[^\p{L}\p{N}._\- ]/gu, '').trim().slice(0, 60); if (c) out.set(k, c); }
  const q = out.toString();
  return q && /^https?:/.test(url) ? url + (url.includes('?') ? '&' : '?') + q : url;
}
const fixLinks = () => document.querySelectorAll<HTMLAnchorElement>('a.btn-accent').forEach((a) => { if (!a.dataset.utm) { a.href = withUtm(a.getAttribute('href') || ''); a.dataset.utm = '1'; } });

// Pixel da Meta (opcional, configurado no painel)
function initPixel(id: string) {
  if (!/^\d{5,20}$/.test(id) || window.fbq) return;
  const fbq: any = function (...args: any[]) { fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args); };
  fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; window.fbq = fbq; window._fbq = fbq;
  const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.appendChild(s);
  fbq('init', id); fbq('track', 'ViewContent', { content_name: cfg.brand?.name || '', currency: 'BRL' });
  document.addEventListener('click', (e) => { if ((e.target as Element).closest?.('a.btn-accent')) window.fbq?.('track', 'InitiateCheckout', { content_name: cfg.brand?.name || '', currency: 'BRL' }); });
}

hydrateRoot(document.getElementById('root')!, <App />);
requestAnimationFrame(() => { fixLinks(); new MutationObserver(fixLinks).observe(document.body, { childList: true, subtree: true }); });
if (cfg.pixel) initPixel(String(cfg.pixel));
