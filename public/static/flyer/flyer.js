/* Gerador de flyers: tudo roda no navegador; o rascunho fica só neste aparelho (localStorage). */
{
/* ---------------------------------------------------------------
   flyerData: TODO o estado do flyer num único objeto.
   Pensado para salvar/carregar como JSON (banco de dados ou API).
   --------------------------------------------------------------- */
const DEFAULTS = {
  format: 'feed',          // 'feed' (1080x1350) | 'story' (1080x1920)
  template: 'neon',        // neon | corp | sport | promo | edit
  accent: '#F97316',       // cor de destaque (hex)
  tag: 'FESTA EXCLUSIVA',  // tag/categoria superior
  title: 'Noite Neon',     // nome do evento
  person: 'DJ Lua Martins',// pessoa / artista / palestrante
  date: '15 DE AGOSTO',    // data
  when: 'SÁBADO • 22H',    // dia da semana e horário
  place: 'ARENA CENTRAL - CENTRO', // local
  cta: 'ENTRADA FRANCA • VAGAS LIMITADAS', // chamada / extras
  photo: null,             // foto em Base64 (null = imagem de exemplo)
  zoom: 1,                 // 0.5 a 3
  x: 0,                    // -100 a 100 (posição horizontal)
  y: 0,                    // -100 a 100 (posição vertical)
  frame: 'circle',         // 'circle' | 'round' | 'full'
  videoSec: 5              // duração do vídeo: 5 | 10 | 15 segundos
};
const KEY = 'flyer_gen_v1';
const TEMPLATES = [
  { id: 'neon',  cls: 't1', name: 'Neon',   sw: 'radial-gradient(circle at 30% 25%,#F97316,transparent 55%),radial-gradient(circle at 75% 80%,#7C3AED,transparent 55%),#05060f' },
  { id: 'corp',  cls: 't2', name: 'Palestra', sw: 'linear-gradient(90deg,#F3F4F6 55%,#D1D5DB 55%),#fff' },
  { id: 'sport', cls: 't3', name: 'Esporte', sw: 'linear-gradient(-58deg,#0B0B0B 45%,#F97316 45% 58%,#111 58%)' },
  { id: 'promo', cls: 't4', name: 'Oferta',  sw: 'linear-gradient(155deg,#F97316,#E11D48 60%,#7C3AED)' },
  { id: 'edit',  cls: 't5', name: 'Show',    sw: 'linear-gradient(#1A1412,#1A1412) padding-box,linear-gradient(#C8A97E,#C8A97E) border-box' }
];
const PRESETS = ['#F97316', '#22C55E', '#3B82F6', '#E11D48'];
const TEXTS = ['tag', 'title', 'person', 'date', 'when', 'place', 'cta'];

const $ = (id) => document.getElementById(id);
let flyerData = { ...DEFAULTS };
let fly, photoImg, samplePhoto = '';

/* ---------- persistência ---------- */
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(flyerData)); }
  catch (e) { // foto grande demais: salva o resto
    try { localStorage.setItem(KEY, JSON.stringify({ ...flyerData, photo: null })); } catch (_) {}
  }
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) return s; } catch (_) {}
  return null;
}

/* ---------- foto de exemplo (gerada em canvas, sem rede) ---------- */
function makeSample() {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1100;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 900, 1100);
  bg.addColorStop(0, '#3a3f58'); bg.addColorStop(1, '#14161f');
  g.fillStyle = bg; g.fillRect(0, 0, 900, 1100);
  const glow = g.createRadialGradient(450, 380, 40, 450, 420, 520);
  glow.addColorStop(0, 'rgba(255,255,255,.18)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow; g.fillRect(0, 0, 900, 1100);
  const sk = g.createLinearGradient(0, 250, 0, 1100);
  sk.addColorStop(0, '#d9dbe6'); sk.addColorStop(1, '#8c90a6');
  g.fillStyle = sk;
  g.beginPath(); g.ellipse(450, 420, 165, 195, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(90, 1100); g.bezierCurveTo(110, 760, 260, 680, 450, 680);
  g.bezierCurveTo(640, 680, 790, 760, 810, 1100); g.closePath(); g.fill();
  return c.toDataURL('image/jpeg', 0.9);
}

/* ---------- utilitários ---------- */
function rgba(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function slug(s) {
  return (s || 'evento').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'evento';
}

/* ---------- desenho do flyer ---------- */
function placePhoto(root) {
  const img = root.querySelector('.ph img'), box = img.parentElement;
  if (!img.naturalWidth) return;
  const bw = box.offsetWidth, bh = box.offsetHeight, iw = img.naturalWidth, ih = img.naturalHeight;
  const s = Math.max(bw / iw, bh / ih) * flyerData.zoom;
  const w = iw * s, h = ih * s;
  img.style.width = w + 'px'; img.style.height = h + 'px';
  img.style.left = ((bw - w) / 2 + (flyerData.x / 100) * (bw / 2)) + 'px';
  img.style.top = ((bh - h) / 2 + (flyerData.y / 100) * (bh / 2)) + 'px';
}
function fitText(root) {
  const ct = root.querySelector('.ct');
  const fitW = (el, min) => {
    el.style.fontSize = '';
    let f = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && f > min) { f -= 3; el.style.fontSize = f + 'px'; }
  };
  ['.person', '.date', '.place', '.cta', '.tag'].forEach(s => fitW(root.querySelector(s), 18));
  const t = root.querySelector('.title');
  fitW(t, 40);
  let f = parseFloat(getComputedStyle(t).fontSize), n = 0;
  // título no máximo ~3 linhas e o conteúdo inteiro dentro do flyer
  while (n++ < 60 && f > 40 && (t.offsetHeight > f * 3.3 || ct.scrollHeight > ct.clientHeight + 1)) {
    f -= 4; t.style.fontSize = f + 'px';
  }
}
function render() {
  const d = flyerData, tp = TEMPLATES.find(t => t.id === d.template) || TEMPLATES[0];
  fly.className = `fly ${tp.cls} ${d.format} f-${d.frame}`;
  fly.style.setProperty('--ac', d.accent);
  fly.style.setProperty('--a20', rgba(d.accent, .22));
  fly.style.setProperty('--a45', rgba(d.accent, .45));
  fly.style.setProperty('--a60', rgba(d.accent, .6));
  TEXTS.forEach(k => {
    const el = fly.querySelector('.' + k);
    el.textContent = d[k] || '';
    el.style.display = d[k] ? '' : 'none';
  });
  fly.querySelector('.info').style.display = (d.date || d.when || d.place) ? '' : 'none';
  fly.querySelector('.chip.l').style.display = d.place ? '' : 'none';
  const src = d.photo || samplePhoto;
  if (photoImg.getAttribute('src') !== src) photoImg.src = src;
  placePhoto(fly);
  fitText(fly);
  placePhoto(fly);
  scaleStage();
  syncUI();
  save();
}
function scaleStage() {
  const st = $('stage'), W = 1080, H = flyerData.format === 'story' ? 1920 : 1350;
  const s = Math.min(st.clientWidth / W, st.clientHeight / H);
  $('wrap').style.transform = `scale(${s}) translate(-50%,-50%)`;
}

/* ---------- interface ---------- */
function syncUI() {
  const d = flyerData;
  document.querySelectorAll('#fmt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.format));
  document.querySelectorAll('#tpls button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.template));
  document.querySelectorAll('#frames button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.frame));
  document.querySelectorAll('#cols button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v.toLowerCase() === d.accent.toLowerCase()));
  TEXTS.forEach(k => { if (document.activeElement !== $(k)) $(k).value = d[k]; });
  ['zoom', 'x', 'y'].forEach(k => { $(k).value = d[k]; });
  $('zoomO').textContent = Number(d.zoom).toFixed(1) + 'x';
  $('xO').textContent = d.x; $('yO').textContent = d.y;
  document.querySelectorAll('#dur button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === +d.videoSec));
  $('accent').value = d.accent; $('accentO').textContent = d.accent.toUpperCase();
}
function buildUI() {
  $('tpls').innerHTML = TEMPLATES.map(t =>
    `<button type="button" data-v="${t.id}"><i style="background:${t.sw};${t.id === 'edit' ? 'border:3px solid transparent' : ''}"></i>${t.name}</button>`).join('');
  $('cols').insertAdjacentHTML('afterbegin', PRESETS.map(c =>
    `<button type="button" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join(''));

  const set = (k, v) => { flyerData[k] = v; render(); };
  $('fmt').onclick = e => { const b = e.target.closest('button'); if (b) set('format', b.dataset.v); };
  $('tpls').onclick = e => { const b = e.target.closest('button'); if (b) set('template', b.dataset.v); };
  $('frames').onclick = e => { const b = e.target.closest('button'); if (b) set('frame', b.dataset.v); };
  $('cols').onclick = e => { const b = e.target.closest('button'); if (b) set('accent', b.dataset.v); };
  $('accent').oninput = e => set('accent', e.target.value);
  TEXTS.forEach(k => { $(k).oninput = e => set(k, e.target.value); });
  ['zoom', 'x', 'y'].forEach(k => { $(k).oninput = e => set(k, parseFloat(e.target.value)); });

  $('file').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { flyerData.photo = r.result; flyerData.zoom = 1; flyerData.x = 0; flyerData.y = 0; render(); };
    r.readAsDataURL(f);
    e.target.value = '';
  };
  $('nophoto').onclick = () => set('photo', null);
  $('reset').onclick = () => { flyerData = { ...DEFAULTS }; render(); msg('Exemplo restaurado.'); };
  $('dl').onclick = exportPNG;
  $('dlv').onclick = exportVideo;
  $('dur').onclick = e => { const b = e.target.closest('button'); if (b) set('videoSec', parseInt(b.dataset.v, 10)); };
  $('modalX').onclick = closeModal;
  photoImg.onload = () => render();
  new ResizeObserver(scaleStage).observe($('stage'));
}
function msg(t, ok) { const m = $('msg'); m.textContent = t; m.className = 'msg' + (ok ? ' ok' : ''); }

/* ---------- exportação PNG ---------- */
async function exportPNG() {
  if (!window.html2canvas) { msg('A ferramenta de exportação não carregou. Verifique a internet e recarregue a página.'); return; }
  const btn = $('dl'); btn.disabled = true; msg('Gerando imagem…');
  const host = $('exporter');
  try {
    await document.fonts.ready;
    const clone = fly.cloneNode(true);          // cópia sem o scale da prévia
    host.innerHTML = ''; host.appendChild(clone);
    const img = clone.querySelector('.ph img');
    if (!img.complete) await new Promise(r => { img.onload = img.onerror = r; });
    const H = flyerData.format === 'story' ? 1920 : 1350;
    const canvas = await html2canvas(clone, { scale: 2, useCORS: true, backgroundColor: null, width: 1080, height: H, windowWidth: 1080, logging: false });
    const name = `flyer-${slug(flyerData.title)}.png`;
    const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    let done = false;
    // 1) dentro do Claude: salvar pelo recurso de downloads
    const dlCap = window.claude?.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 2500))]) : null;
    if (dlCap) {
      try { await dlCap.save({ filename: name, data: blob }); done = true; msg('PNG salvo: ' + name, true); }
      catch (e) { if (e && e.code === 'declined') { msg('Download cancelado.'); done = true; } }
    }
    // 2) fora do Claude: download direto pelo navegador
    if (!done && !window.claude) {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      done = true; msg('PNG baixado: ' + name, true);
    }
    // 3) último recurso: mostra a imagem para salvar manualmente
    if (!done) {
      openModal(); $('modalImg').src = canvas.toDataURL('image/png');
      $('modalTxt').textContent = 'Toque e segure (ou clique com o botão direito) na imagem para salvar.'; msg('Imagem pronta: salve pela janela que abriu.', true);
    }
  } catch (e) {
    msg('Não consegui gerar a imagem. Tente de novo.');
  } finally {
    host.innerHTML = ''; btn.disabled = false;
  }
}


/* ---------- janela (modal) ---------- */
function openModal() { $('modalImg').removeAttribute('src'); $('modalCv').innerHTML = ''; $('modal').classList.add('on'); }
function closeModal() {
  if (recState) { recState.cancel = true; return; }
  $('modal').classList.remove('on'); $('modalCv').innerHTML = ''; $('modalImg').removeAttribute('src');
}

/* ---------- salvar arquivo (Claude, navegador ou manual) ---------- */
async function saveBlob(blob, name) {
  const dlCap = window.claude?.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 2500))]) : null;
  if (dlCap) {
    try { await dlCap.save({ filename: name, data: blob }); return 'saved'; }
    catch (e) { if (e && e.code === 'declined') return 'declined'; }
  }
  if (!window.claude) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return 'saved';
  }
  return 'manual';
}

/* ---------- vídeo: camadas + animação gravada do canvas ---------- */
let recState = null;
const LAYERS = ['.tag', '.title', '.person', '.info', '.cta'];

// Fotografa o flyer em camadas: fundo+foto e cada bloco de texto separado (fundo transparente).
async function captureLayers(H) {
  const host = $('exporter'); host.innerHTML = '';
  const clone = fly.cloneNode(true); host.appendChild(clone);
  const img = clone.querySelector('.ph img');
  if (!img.complete) await new Promise(r => { img.onload = img.onerror = r; });
  const opts = { scale: 1, useCORS: true, backgroundColor: null, width: 1080, height: H, windowWidth: 1080, logging: false };
  const vis = (sel, v) => clone.querySelectorAll(sel).forEach(e => { e.style.visibility = v; });
  const fr = clone.getBoundingClientRect();
  LAYERS.forEach(s => vis(s, 'hidden'));
  const bg = await html2canvas(clone, opts);
  vis('.bg, .ph, .shade', 'hidden');
  const layers = [];
  for (const s of LAYERS) {
    const el = clone.querySelector(s);
    if (!el || el.style.display === 'none') continue;
    LAYERS.forEach(x => vis(x, 'hidden')); vis(s, 'visible');
    const r = el.getBoundingClientRect();
    layers.push({ sel: s, c: await html2canvas(clone, opts), x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height });
  }
  host.innerHTML = '';
  layers.sort((a, b) => a.y - b.y);
  return { bg, layers };
}

const clamp = (v) => Math.max(0, Math.min(1, v));
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeBack = (p) => { const s = 1.6; p -= 1; return p * p * ((s + 1) * p + s) + 1; };

function drawFrame(ctx, L, t, dur, W, H, tmp) {
  ctx.clearRect(0, 0, W, H);
  // fundo + foto: zoom lento (efeito "Ken Burns") e entrada suave
  const z = 1 + 0.07 * (t / dur);
  ctx.save();
  ctx.globalAlpha = easeOut(clamp(t / 0.6));
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  ctx.drawImage(L.bg, 0, 0, W, H);
  ctx.restore();
  // textos: cada bloco entra subindo, um depois do outro
  L.layers.forEach((ly, i) => {
    const t0 = 0.35 + i * 0.28, p = clamp((t - t0) / 0.75);
    if (p <= 0) return;
    const cx = ly.x + ly.w / 2, cy = ly.y + ly.h / 2;
    const isTitle = ly.sel === '.title';
    let s = 0.9 + 0.1 * easeBack(p);
    if (isTitle && t > t0 + 0.9) s *= 1 + 0.018 * Math.sin((t - t0 - 0.9) * Math.PI * 0.8); // "respira"
    const dy = (1 - easeOut(p)) * 70;
    ctx.save();
    ctx.globalAlpha = easeOut(p);
    ctx.translate(cx, cy + dy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    if (isTitle) {
      // título: revela da esquerda para a direita (as letras vão aparecendo) e um brilho passa por cima
      const rev = easeOut(clamp((t - t0) / 1.1));
      const tc = tmp.getContext('2d');
      tc.clearRect(0, 0, W, H);
      tc.drawImage(ly.c, 0, 0, W, H);
      const cycle = 3, k = ((t - t0 - 1.1) % cycle) / 1.1; // brilho a cada 3 s
      if (t > t0 + 1.1 && k >= 0 && k <= 1) {
        const bx = ly.x - 200 + (ly.w + 400) * k;
        const g = tc.createLinearGradient(bx - 120, ly.y, bx + 120, ly.y + ly.h);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = g; tc.fillRect(ly.x - 40, ly.y - 40, ly.w + 80, ly.h + 80);
        tc.globalCompositeOperation = 'source-over';
      }
      ctx.beginPath(); ctx.rect(ly.x - 60, ly.y - 80, (ly.w + 120) * rev, ly.h + 160); ctx.clip();
      ctx.drawImage(tmp, 0, 0, W, H);
    } else {
      ctx.drawImage(ly.c, 0, 0, W, H);
    }
    ctx.restore();
  });
}

function pickMime() {
  const list = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return list.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (_) { return false; } }) || '';
}

async function exportVideo() {
  if (!window.html2canvas) { msg('A ferramenta de exportação não carregou. Verifique a internet e recarregue a página.'); return; }
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { msg('Este navegador não grava vídeo. Tente pelo Chrome ou Safari atualizado.'); return; }
  const mime = pickMime();
  if (!mime) { msg('Este navegador não grava vídeo. Tente pelo Chrome ou Safari atualizado.'); return; }
  const sec = flyerData.videoSec || 5, W = 1080, H = flyerData.format === 'story' ? 1920 : 1350;
  const b1 = $('dlv'), b2 = $('dl'); b1.disabled = b2.disabled = true;
  msg('Preparando as camadas do vídeo…');
  try {
    await document.fonts.ready;
    const L = await captureLayers(H);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    const ctx = cv.getContext('2d');
    openModal(); $('modalCv').appendChild(cv);
    const txt = $('modalTxt');
    txt.textContent = 'Gravando… deixe a tela aberta.';
    drawFrame(ctx, L, 0, sec, W, H, tmp);
    const stream = cv.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8000000 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });
    recState = { cancel: false };
    rec.start(250);
    const t0 = performance.now();
    await new Promise(res => {
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        drawFrame(ctx, L, Math.min(t, sec), sec, W, H, tmp);
        txt.textContent = `Gravando… ${Math.min(sec, Math.floor(t))} de ${sec} s. Deixe a tela aberta.`;
        if (recState.cancel || t >= sec) return res();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    rec.stop(); stream.getTracks().forEach(tr => tr.stop());
    await stopped;
    const cancelled = recState.cancel; recState = null;
    if (cancelled) { closeModal(); msg('Gravação cancelada.'); return; }
    const type = mime.split(';')[0], ext = type === 'video/mp4' ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type });
    const name = `flyer-${slug(flyerData.title)}-${sec}s.${ext}`;
    const how = await saveBlob(blob, name);
    if (how === 'saved') { closeModal(); msg(`Vídeo baixado: ${name}` + (ext === 'webm' ? ' (este navegador salva em WebM; o Instagram aceita)' : ''), true); }
    else if (how === 'declined') { closeModal(); msg('Download cancelado.'); }
    else {
      $('modalCv').innerHTML = '';
      const v = document.createElement('video'); v.src = URL.createObjectURL(blob); v.controls = true; v.playsInline = true; v.loop = true;
      $('modalCv').appendChild(v); v.play().catch(() => {});
      txt.textContent = 'Vídeo pronto. Use o menu do vídeo (⋮) para salvar.';
      msg('Vídeo pronto.', true);
    }
  } catch (e) {
    recState = null;
    msg('Não consegui gerar o vídeo. Tente de novo.');
  } finally {
    $('exporter').innerHTML = ''; b1.disabled = b2.disabled = false;
  }
}

/* ---------- início ---------- */
function start(hot) {
  fly = $('flyTpl').content.firstElementChild.cloneNode(true);
  $('wrap').appendChild(fly);
  photoImg = fly.querySelector('.ph img');
  samplePhoto = makeSample();
  const saved = (hot && hot.title !== undefined) ? hot : load();
  if (saved) flyerData = { ...DEFAULTS, ...saved, photo: saved.photo ?? (load() || {}).photo ?? null };
  buildUI();
  render();
  document.fonts && document.fonts.ready.then(render);
}
window.claude?.hot?.snapshot(() => ({ ...flyerData, photo: null }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? null);
}
