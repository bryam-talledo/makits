/** Un Exif de mentira, como el que escribe un celular. Lo usan las pruebas de lógica y las de navegador. */
type Value = string | number | [number, number][];

function table(tags: Record<number, Value>, start: number): Buffer {
  const entries = Object.entries(tags);
  const head = Buffer.alloc(2 + entries.length * 12 + 4);
  head.writeUInt16LE(entries.length);
  const extra: Buffer[] = [];
  let free = start + head.length;
  entries.forEach(([tag, value], index) => {
    const at = 2 + index * 12;
    const isPointer = tag === String(0x8825);
    const data = typeof value === 'string'
      ? Buffer.from(`${value}\0`)
      : typeof value === 'number'
        ? Buffer.from(new Uint32Array([value]).buffer)
        : Buffer.from(new Uint32Array(value.flat()).buffer);
    head.writeUInt16LE(Number(tag), at);
    head.writeUInt16LE(typeof value === 'string' ? 2 : typeof value === 'number' ? (isPointer ? 4 : 3) : 5, at + 2);
    head.writeUInt32LE(typeof value === 'string' ? data.length : typeof value === 'number' ? 1 : value.length, at + 4);
    if (data.length <= 4) data.copy(head, at + 8);
    else {
      head.writeUInt32LE(free, at + 8);
      extra.push(data);
      free += data.length;
    }
  });
  return Buffer.concat([head, ...extra]);
}

/** El bloque Exif con cámara, fecha, autor y la Plaza de Armas de Lima: 12°2'45.6" S, 77°1'50.2" O. */
export function exif(orientation = 1): Buffer {
  const main = (gps: number) =>
    table({ 0x010f: 'Acme', 0x0110: 'Acme Phone 5', 0x0112: orientation, 0x0132: '2026:12:23 14:05:09', 0x013b: 'Ana Secreta', 0x8825: gps }, 8);
  const gpsAt = 8 + main(0).length;
  const gps = table({ 1: 'S', 2: [[12, 1], [2, 1], [456, 10]], 3: 'W', 4: [[77, 1], [1, 1], [502, 10]] }, gpsAt);
  return Buffer.concat([Buffer.from('II*\0\x08\0\0\0', 'latin1'), main(gpsAt), gps]);
}

/** Pone en un JPG el Exif de arriba, un comentario y, tras el final, algo escondido. */
export function withData(jpeg: Buffer, orientation?: number): Buffer {
  const block = (marker: number, data: Buffer) => {
    const head = Buffer.from([0xff, marker, 0, 0]);
    head.writeUInt16BE(data.length + 2, 2);
    return Buffer.concat([head, data]);
  };
  return Buffer.concat([
    jpeg.subarray(0, 2),
    block(0xe1, Buffer.concat([Buffer.from('Exif\0\0'), exif(orientation)])),
    block(0xfe, Buffer.from('comentario secreto')),
    jpeg.subarray(2),
    Buffer.from('escondido al final'),
  ]);
}
