"use client";

export interface CompressedImage {
  blob: Blob;
  width: number;
  height: number;
  previewUrl: string;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não conseguimos abrir essa imagem. Tente uma foto em JPG ou PNG."));
    };
    img.src = url;
  });
}

/**
 * Compressão leve no cliente: redimensiona para no máximo `maxSide` px
 * e converte para JPEG (o navegador já aplica a orientação EXIF).
 */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<CompressedImage> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif|jpe?g|png|webp)$/i.test(file.name)) {
    throw new Error("Escolha um arquivo de imagem (foto).");
  }
  const img = await loadImage(file);
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não permitiu processar a foto.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  URL.revokeObjectURL(img.src);

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("Não foi possível preparar a foto. Tente outra.");
  return { blob, width, height, previewUrl: URL.createObjectURL(blob) };
}
