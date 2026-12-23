import { cleanImage } from '../image/clean';
import type { Picture, Recompress } from './compress';

/** Con las herramientas del navegador, que también existen dentro de un worker. */
export const recompress: Recompress = async (picture, { longest, quality }) => {
  const source = await open(picture);
  if (!source) return null;
  const scale = Math.min(1, longest / Math.max(source.width, source.height));
  const [width, height] = [Math.max(1, Math.round(source.width * scale)), Math.max(1, Math.round(source.height * scale))];
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, width, height);
  source.close();
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
};

function open(picture: Picture): Promise<ImageBitmap> | null {
  if ('jpeg' in picture) {
    const clean = cleanImage(picture.jpeg);
    // Un PDF no hace caso del giro que lleva una foto y el navegador sí: saldría girada.
    if (!clean || clean.orientation !== 1) return null;
    return createImageBitmap(new Blob([clean.bytes], { type: 'image/jpeg' }), { colorSpaceConversion: 'none' });
  }
  const { pixels, width, height, channels } = picture;
  const image = new ImageData(width, height);
  for (let i = 0; i < width * height; i++) {
    for (let channel = 0; channel < 3; channel++) image.data[i * 4 + channel] = pixels[i * channels + (channels === 3 ? channel : 0)]!;
    image.data[i * 4 + 3] = 255;
  }
  return createImageBitmap(image);
}
