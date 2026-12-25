// Draws a round sphere with colours melting across it. One hidden WebGL canvas serves every avatar on
// the page, because browsers only allow a handful of them. Each avatar keeps a plain copy of its picture.

/** Light side, deep side, the strong colour, then the glow on either edge. */
const TONES = [
  ["#e9f6ff", "#3b2fb3", "#ff4d7d", "#ffc94a", "#2ad9f0"],
  ["#fff1d2", "#a81f68", "#ff7438", "#ffd052", "#ff8cc6"],
  ["#e6fff0", "#0a6353", "#2cc588", "#dcf25a", "#4ad4ff"],
  ["#e6eeff", "#1a37b5", "#3f82ff", "#8ff0ff", "#a98aff"],
  ["#fff0f3", "#86184a", "#ff5574", "#ffb48f", "#cf95ff"],
  ["#f3eaff", "#431a96", "#9d50ff", "#ff96de", "#74b2ff"],
  ["#fffbdc", "#b03f0c", "#ffa915", "#fff169", "#ff7768"],
  ["#defffa", "#08527a", "#14bfc6", "#a4ffcc", "#529fff"],
  ["#ffeee2", "#64199a", "#ff6040", "#ffc545", "#dd74ff"],
  ["#f6ffdc", "#27631a", "#93d322", "#fff270", "#35d39b"],
  ["#ffe8fa", "#1a2a98", "#ff55bf", "#ff9c72", "#45ccff"],
  ["#f4f6f8", "#27384f", "#7f9ebd", "#f0d9bb", "#97cdea"],
].map((set) => new Float32Array(set.flatMap((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255))));

export const toneOf = (hash: number) => (hash >>> 19) % TONES.length;

const VERTEX = "attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }";

const FRAGMENT = `
precision highp float;
uniform float size, tilt, flip, shift, time;
uniform vec3 tones[5];

float near(vec2 p, vec2 to, float reach) { vec2 d = (p - to) / reach; return exp(-dot(d, d)); }

void main() {
  vec2 p = (gl_FragCoord.xy / size * 2. - 1.) * 1.02;
  float r = length(p);
  float cover = 1. - smoothstep(1. - 3. / size, 1., r);
  if (cover <= 0.) { gl_FragColor = vec4(0.); return; }

  float turn = tilt + time * .55;
  p = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p;
  p.x *= flip;

  // Seen on a ball, not a disc: things bunch up towards the edge. Then a slow bend so no patch is a circle.
  vec2 q = p * (1. + .28 * r * r);
  q += .13 * vec2(sin(q.y * 2.6 + time * .7), sin(q.x * 2.3 - time * .5));

  float light = near(q, vec2(.46, .6), .8) * 1.25;
  float deep = near(q, vec2(.26, -.6), .72) * 1.35;
  float strong = near(q, vec2(-.66, .06), .62) * 1.35;
  float blend = near(q, vec2(-.1, -.05), .8) * .35;

  // Squared before mixing, so two bright colours never meet in a muddy grey
  vec3 mixed = tones[0] * tones[0] * light + tones[1] * tones[1] * deep + tones[2] * tones[2] * strong + mix(tones[1], tones[2], .5) * blend;
  vec3 colour = sqrt(mixed / (light + deep + strong + blend));

  // The glow just inside the edge: one colour on the strong side, the other round the deep side
  float left = smoothstep(.15, .95, dot(p, normalize(vec2(-1., .12))) / max(r, .001));
  float right = smoothstep(.1, .95, dot(p, normalize(vec2(.75, -.66))) / max(r, .001));
  float edge = smoothstep(.58, 1.02, r);
  colour = mix(colour, tones[3], left * edge * .95);
  colour = mix(colour, tones[4], right * edge * .95);

  // Two people on the same set still differ: the whole ball leans a little warmer or cooler
  float c = cos(shift), s = sin(shift);
  vec3 k = vec3(.57735);
  colour = colour * c + cross(k, colour) * s + k * dot(k, colour) * (1. - c);

  gl_FragColor = vec4(clamp(colour, 0., 1.) * cover, cover);
}`;

type Studio = { gl: WebGLRenderingContext; at: (name: string) => WebGLUniformLocation | null };
let shared: Studio | null | undefined;

function start(): Studio | null {
  const gl = document.createElement("canvas").getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  return { gl, at: (name) => gl.getUniformLocation(program, name) };
}

/** Returns false when the browser cannot draw it, so the initials stay. */
export function drawSphere(canvas: HTMLCanvasElement, pixels: number, hash: number, time: number) {
  if (shared === undefined || shared?.gl.isContextLost()) shared = start();
  const paper = canvas.getContext("2d");
  if (!shared || !paper) return false;
  const { gl, at } = shared;
  if (gl.canvas.width !== pixels) gl.canvas.width = gl.canvas.height = pixels;
  gl.viewport(0, 0, pixels, pixels);
  gl.uniform1f(at("size"), pixels);
  gl.uniform1f(at("time"), time);
  // The light stays near the top. Within that, everyone is turned a little differently, half of them mirrored.
  gl.uniform1f(at("tilt"), (((hash >>> 8) & 255) / 255 - 0.5) * 1.6);
  gl.uniform1f(at("flip"), (hash >>> 17) & 1 ? 1 : -1);
  gl.uniform1f(at("shift"), ((hash & 127) / 127 - 0.5) * 0.5);
  gl.uniform3fv(at("tones"), TONES[toneOf(hash)]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
  paper.clearRect(0, 0, pixels, pixels);
  paper.drawImage(gl.canvas, 0, 0);
  return true;
}
