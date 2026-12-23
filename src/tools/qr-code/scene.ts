import type { Maki } from './maki';

/** Desde dónde se mira, en grados. `tilt` 90 es justo desde arriba. */
export interface View {
  turn: number;
  tilt: number;
}

export const SIDE: View = { turn: -24, tilt: 34 };
export const TOP: View = { turn: 0, tilt: 90 };

/** La posición intermedia, con arranque y frenada suaves. `progress` va de 0 a 1. */
export function between(from: View, to: View, progress: number): View {
  const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
  const mix = (a: number, b: number) => a + (b - a) * eased;
  return { turn: mix(from.turn, to.turn), tilt: mix(from.tilt, to.tilt) };
}

// Cada pieza es el mismo cubo, colocado y estirado. Sin perspectiva: justo desde
// arriba no se ve ningún lateral y el código queda con sus proporciones exactas.
const VERTEX = `#version 300 es
in vec3 corner;
in vec3 normal;
in vec3 base;
in vec3 size;
in vec3 color;
uniform vec2 turn;
uniform vec2 tilt;
uniform float scale;
uniform float lift;
out vec3 tone;
out float level;
out float side;
void main() {
  vec3 point = base + vec3(corner.x, corner.y + 0.5, corner.z) * size;
  float x = point.x * turn.x + point.z * turn.y;
  float z = point.z * turn.x - point.x * turn.y;
  float y = point.y - lift;
  gl_Position = vec4(x * scale, (y * tilt.x - z * tilt.y) * scale, -(z * tilt.x + y * tilt.y) * scale * 0.2, 1.0);
  float light = normal.y > 0.5 ? 1.0 : abs(normal.z) > 0.5 ? 0.9 : 0.78;
  tone = color * light;
  level = point.y;
  side = 1.0 - abs(normal.y);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 tone;
in float level;
in float side;
out vec4 pixel;
void main() {
  // En los lados, un tono distinto cada cubo: se nota que son bloques.
  float stripe = mod(floor(level + 0.001), 2.0) * 0.05 * side;
  pixel = vec4(tone * (1.0 - stripe), 1.0);
}`;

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
  show(maki: Maki): void;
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
  const attribute = (name: string, offset: number, stride: number, every: number) => {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 3, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(place, every);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cube(), gl.STATIC_DRAW);
  attribute('corner', 0, 6, 0);
  attribute('normal', 3, 6, 0);
  const pieces = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, pieces);
  attribute('base', 0, 9, 1);
  attribute('size', 3, 9, 1);
  attribute('color', 6, 9, 1);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [turnAt, tiltAt, scaleAt, liftAt] = ['turn', 'tilt', 'scale', 'lift'].map(uniform);
  let count = 0;
  let maki: Maki | undefined;

  return {
    show(next) {
      maki = next;
      count = next.boxes.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, pieces);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(next.boxes.flatMap(({ x, y, z, width, height, depth, color }) => [x, y, z, width, height, depth, ...color])),
        gl.DYNAMIC_DRAW,
      );
    },
    draw({ turn, tilt }) {
      if (!maki) return;
      const [turned, tilted] = [(turn * Math.PI) / 180, (tilt * Math.PI) / 180];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(turnAt!, Math.cos(turned), Math.sin(turned));
      gl.uniform2f(tiltAt!, Math.cos(tilted), Math.sin(tilted));
      gl.uniform1f(scaleAt!, 1 / (maki.radius * 1.04));
      gl.uniform1f(liftAt!, maki.height / 2);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
    },
    close: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
