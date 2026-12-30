import type { City } from './city';

/** Desde dónde se mira, en grados. `tilt` 90 es justo desde arriba. */
export interface View {
  turn: number;
  tilt: number;
}

export const SIDE: View = { turn: -35, tilt: 32 };
export const TOP: View = { turn: 0, tilt: 90 };

/** La posición intermedia, con arranque y frenada suaves. `progress` va de 0 a 1. */
export function between(from: View, to: View, progress: number): View {
  const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
  const mix = (a: number, b: number) => a + (b - a) * eased;
  return { turn: mix(from.turn, to.turn), tilt: mix(from.tilt, to.tilt) };
}

/** Hasta aquí se puede inclinar arrastrando, en grados. */
export const MAX_TILT = 70;

/** Cuánto hay del centro al borde de la imagen: justo lo que ocupa la ciudad vista desde `view`. */
export function reach({ half, bottom, top }: City, { turn, tilt }: View): number {
  const [turned, tilted] = [(turn * Math.PI) / 180, (tilt * Math.PI) / 180];
  // Mientras se gira con la mano vale lo mismo para cualquier giro: si no, la
  // ciudad crecería y encogería. Al subir del todo se ajusta y llena la imagen.
  const rising = Math.max(0, (tilt - MAX_TILT) / (90 - MAX_TILT));
  const corner = Math.SQRT2 + (Math.abs(Math.cos(turned)) + Math.abs(Math.sin(turned)) - Math.SQRT2) * rising;
  return Math.max(half * corner, half * corner * Math.sin(tilted) + ((top - bottom) / 2) * Math.cos(tilted));
}

// Cada pieza es el mismo cubo, colocado y estirado. Sin perspectiva: justo desde
// arriba no se ve ningún lateral y el código queda con sus proporciones exactas.
// `life` es cuánto se notan el sol y los adornos: 1 de lado y 0 justo arriba,
// donde quedan los colores planos que un lector necesita.
const VERTEX = `#version 300 es
in vec3 corner;
in vec3 normal;
in vec3 base;
in vec3 size;
in vec3 wall;
in vec3 roof;
in float windows;
in float extra;
uniform vec2 turn;
uniform vec2 tilt;
uniform float scale;
uniform float lift;
uniform float life;
out vec3 tone;
out vec2 place;
out vec3 world;
flat out vec3 facing;
flat out vec2 face;
flat out float glazed;
void main() {
  vec3 point = base + vec3(corner.x, corner.y + 0.5, corner.z) * size * mix(1.0, life, extra);
  float x = point.x * turn.x + point.z * turn.y;
  float z = point.z * turn.x - point.x * turn.y;
  float y = point.y - lift;
  gl_Position = vec4(x * scale, (y * tilt.x - z * tilt.y) * scale, -(z * tilt.x + y * tilt.y) * scale * 0.2, 1.0);
  bool sideways = abs(normal.x) > 0.5;
  tone = normal.y > 0.5 ? roof : wall;
  world = point;
  facing = normal;
  vec3 inside = (corner + 0.5) * size;
  place = vec2(sideways ? inside.z : inside.x, inside.y);
  face = size.xy;
  glazed = windows * (1.0 - abs(normal.y));
}`;
// Las sombras salen de un mapa con la altura de cada cuadrito: desde cada punto
// se camina hacia el sol y, si algo más alto se cruza, está a la sombra.
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 tone;
in vec2 place;
in vec3 world;
flat in vec3 facing;
flat in vec2 face;
flat in float glazed;
uniform highp sampler2D heights;
uniform float half_;
uniform float top;
uniform float life;
out vec4 pixel;
float heightAt(vec2 at) {
  if (abs(at.x) >= half_ || abs(at.y) >= half_) return 0.0;
  return texelFetch(heights, ivec2(floor(at + half_)), 0).r;
}
void main() {
  vec3 color = tone;
  float side = abs(facing.x) > 0.5 ? 0.82 : 1.0;
  // Dos ventanas por cuadrito y una fila por piso; unas encendidas y otras no.
  vec2 cell = vec2(place.x * 2.0, place.y);
  vec2 at = fract(cell);
  bool lit = false;
  if (glazed > 0.5 && at.x > 0.25 && at.x < 0.75 && at.y > 0.3 && at.y < 0.75 && place.y < face.y - 0.2) {
    float chance = fract(sin(dot(floor(cell) + face, vec2(12.98, 78.2))) * 43758.5);
    lit = chance > 0.45;
    color = lit ? vec3(1.0, 0.97, 0.84) : tone * 0.55;
  }
  vec3 flatColor = color * side;
  // Desde arriba, y en los costados del suelo, no hay sol que calcular.
  if (life == 0.0 || world.y < -0.001 && facing.y < 0.5) {
    pixel = vec4(flatColor, 1.0);
    return;
  }

  vec3 sun = normalize(vec3(-0.45, 0.75, 0.55));
  vec3 from = world + facing * 0.03;
  float open = 1.0;
  for (int i = 1; i < 256; i++) {
    vec3 point = from + sun * float(i) * 0.3;
    if (point.y > top) break;
    if (heightAt(point.xz) > point.y) {
      open = 0.0;
      break;
    }
  }
  float direct = max(dot(facing, sun), 0.0) * open;
  // Rincones algo más oscuros junto a los edificios.
  float around = 0.0;
  for (int i = 0; i < 8; i++) {
    float angle = float(i) * 0.785398;
    around += step(world.y + 0.3, heightAt(world.xz + facing.xz * 0.45 + vec2(cos(angle), sin(angle)) * 0.55));
  }
  vec3 sunny = color * mix(vec3(0.70, 0.68, 0.86), vec3(1.08, 1.04, 0.97), direct > 0.0 ? 0.55 + 0.45 * direct : 0.0);
  sunny *= 1.0 - around / 8.0 * 0.45;
  if (facing.y < 0.5) sunny *= mix(0.82, 1.0, smoothstep(0.0, 5.0, world.y));
  if (lit) sunny = color;
  pixel = vec4(mix(flatColor, sunny, life), 1.0);
}`;

/** La altura del edificio más alto en cada cuadrito del suelo. Las antenas no dan sombra. */
export function heightMap({ boxes, half }: City): Float32Array {
  const side = half * 2;
  const map = new Float32Array(side * side);
  for (const { x, y, z, width, height, depth } of boxes.slice(1)) {
    if (width < 0.5) continue;
    // Solo los cuadritos cuyo centro queda bajo la pieza.
    for (let row = Math.round(z - depth / 2 + half); row < Math.round(z + depth / 2 + half); row++) {
      for (let column = Math.round(x - width / 2 + half); column < Math.round(x + width / 2 + half); column++) {
        map[row * side + column] = Math.max(map[row * side + column]!, y + height);
      }
    }
  }
  return map;
}

/** Las seis caras de un cubo de lado 1: 36 esquinas con su normal. */
function cube(): Float32Array {
  const values: number[] = [];
  for (const axis of [0, 1, 2]) {
    for (const sign of [-1, 1]) {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) {
        const corner = [0, 0, 0];
        corner[axis] = sign / 2;
        corner[(axis + 1) % 3] = a / 2;
        corner[(axis + 2) % 3] = b / 2;
        values.push(...corner, ...[0, 1, 2].map((item) => (item === axis ? sign : 0)));
      }
    }
  }
  return new Float32Array(values);
}

export interface Scene {
  show(city: City): void;
  draw(view: View): void;
  close(): void;
}

/** Dibuja con WebGL, que ya viene en el navegador. Null si está desactivado. */
export function openScene(canvas: HTMLCanvasElement): Scene | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  /** `every` 1: el dato cambia en cada pieza y no en cada esquina. */
  const attribute = (name: string, size: number, offset: number, stride: number, every: number) => {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(place, every);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cube(), gl.STATIC_DRAW);
  attribute('corner', 3, 0, 6, 0);
  attribute('normal', 3, 3, 6, 0);
  const pieces = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, pieces);
  attribute('base', 3, 0, 14, 1);
  attribute('size', 3, 3, 14, 1);
  attribute('wall', 3, 6, 14, 1);
  attribute('roof', 3, 9, 14, 1);
  attribute('windows', 1, 12, 14, 1);
  attribute('extra', 1, 13, 14, 1);

  // El mapa de alturas. Sin suavizar: cada cuadrito tiene la suya.
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [turnAt, tiltAt, scaleAt, liftAt, lifeAt, halfAt, topAt] = ['turn', 'tilt', 'scale', 'lift', 'life', 'half_', 'top'].map(uniform);
  let count = 0;
  let city: City | undefined;

  return {
    show(next) {
      city = next;
      const all = [...next.boxes.map((box) => ({ ...box, extra: 0 })), ...next.extras.map((box) => ({ ...box, extra: 1 }))];
      count = all.length;
      const side = next.half * 2;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, side, side, 0, gl.RED, gl.FLOAT, heightMap(next));
      gl.bindBuffer(gl.ARRAY_BUFFER, pieces);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(all.flatMap(({ x, y, z, width, height, depth, wall, roof, windows, extra }) => [x, y, z, width, height, depth, ...wall, ...roof, Number(windows), extra])),
        gl.DYNAMIC_DRAW,
      );
    },
    draw(view) {
      if (!city) return;
      const { turn, tilt } = view;
      const [turned, tilted] = [(turn * Math.PI) / 180, (tilt * Math.PI) / 180];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(turnAt!, Math.cos(turned), Math.sin(turned));
      gl.uniform2f(tiltAt!, Math.cos(tilted), Math.sin(tilted));
      gl.uniform1f(scaleAt!, 1 / reach(city, view));
      gl.uniform1f(liftAt!, (city.top + city.bottom) / 2);
      gl.uniform1f(lifeAt!, 1 - Math.max(0, (tilt - MAX_TILT) / (90 - MAX_TILT)));
      gl.uniform1f(halfAt!, city.half);
      gl.uniform1f(topAt!, city.top);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
    },
    close: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
