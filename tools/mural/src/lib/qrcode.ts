// Substituto mínimo da biblioteca "qrcode" (toDataURL / toCanvas) usando o gerador
// QRCode de Kazuhiko Arase (MIT), que já vem dentro do npm (qrcode-terminal/vendor).
// eslint-disable-next-line @typescript-eslint/no-var-requires
const QRCodeGen = require("../vendor/qr/index.js");
const LEVEL: Record<string, number> = { L: 1, M: 0, Q: 3, H: 2 };

interface Opts {
  width?: number;
  margin?: number;
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  color?: { dark?: string; light?: string };
}

function matrix(text: string, level: string) {
  // texto em UTF-8 (o gerador trabalha com bytes)
  const bytes = unescape(encodeURIComponent(text));
  const qr = new QRCodeGen(-1, LEVEL[level] ?? 0);
  qr.addData(bytes);
  qr.make();
  const n = qr.getModuleCount();
  return { n, dark: (r: number, c: number) => qr.isDark(r, c) as boolean };
}

function draw(canvas: HTMLCanvasElement, text: string, o: Opts = {}) {
  const { n, dark } = matrix(text, o.errorCorrectionLevel || "M");
  const margin = o.margin ?? 4;
  const total = n + margin * 2;
  const width = o.width || total * 4;
  const scale = width / total;
  canvas.width = width;
  canvas.height = width;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = o.color?.light || "#ffffff";
  ctx.fillRect(0, 0, width, width);
  ctx.fillStyle = o.color?.dark || "#000000";
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (dark(r, c)) {
        const x = Math.floor((c + margin) * scale);
        const y = Math.floor((r + margin) * scale);
        ctx.fillRect(x, y, Math.ceil((c + margin + 1) * scale) - x, Math.ceil((r + margin + 1) * scale) - y);
      }
}

const QRCode = {
  async toCanvas(canvas: HTMLCanvasElement, text: string, o?: Opts) {
    draw(canvas, text, o);
  },
  async toDataURL(text: string, o?: Opts) {
    const c = document.createElement("canvas");
    draw(c, text, o);
    return c.toDataURL("image/png");
  },
};
export default QRCode;
