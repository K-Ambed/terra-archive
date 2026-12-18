/* Neon Glyphs - React Bits WebGL2 background, vanilla JS port.
   Glyph atlas uses operator English names per PRTS (Exusiai, Ch'en, Mostima, Indigo, ...). */
'use strict';

const MAX_COLORS = 8;
const MAX_CLICKS = 4;
const MAX_STEPS = 36;
const MAX_RENDER_DIM = 2000;
const BLOOM_LEVELS = 5;
const INTRO_SECONDS = 2.4;
const CLICK_SECONDS = 1.6;
const ATLAS_W = 192;
const ATLAS_H = 64;
const ATLAS_COLUMNS = 8;
const DEFAULT_COLORS = ['#ffb26b', '#e8613c', '#ff7a45', '#a8351c', '#ffd9a0'];
const DEFAULT_CHARACTERS = ['EXUSIAI', "CH'EN", 'MOSTIMA', 'INDIGO', 'AMIYA', "KAL'TSIT", 'TEXAS', 'LAPPLAND'];
const DEFAULT_FONT = '"Arial Narrow", "Helvetica Neue", Arial, sans-serif';

const VERTEX = "#version 300 es\nvoid main() {\n  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));\n  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);\n}";

const SCENE = "#version 300 es\nprecision highp float;\nuniform sampler2D uAtlas;\nuniform vec2 uRes;\nuniform vec2 uAtlasGrid;\nuniform vec2 uGlyphGrid;\nuniform float uCount;\nuniform float uCell;\nuniform mat3 uBasis;\nuniform float uFocal;\nuniform float uDepth;\nuniform float uTime;\nuniform float uGlyphTime;\nuniform float uDensity;\nuniform float uFlicker;\nuniform float uBrightness;\nuniform float uSeed;\nuniform vec3 uColors[8];\nuniform float uColorCount;\nuniform vec4 uHover;\nuniform vec4 uClicks[4];\nuniform float uIntro;\nout vec4 outColor;\n\nfloat h21(vec2 p) {\n  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));\n  q += dot(q, q.yzx + 33.33);\n  return fract((q.x + q.y) * q.z);\n}\n\nfloat h31(vec3 p) {\n  p = fract(p * vec3(0.1031, 0.1030, 0.0973));\n  p += dot(p, p.yxz + 33.33);\n  return fract((p.x + p.y) * p.z);\n}\n\nvec3 pick(float h) {\n  return uColors[int(min(floor(h * uColorCount), uColorCount - 1.0))];\n}\n\nfloat glyph(float id, vec2 local, float lod) {\n  vec2 q = (floor(clamp(local, 0.0, 0.999) * uGlyphGrid) + 0.5) / uGlyphGrid;\n  float index = min(floor(id * uCount), uCount - 1.0);\n  float column = mod(index, uAtlasGrid.x);\n  float row = floor(index / uAtlasGrid.x);\n  vec2 uv = vec2((column + q.x) / uAtlasGrid.x, (row + 1.0 - q.y) / uAtlasGrid.y);\n  return textureLod(uAtlas, uv, lod).a;\n}\n\nvoid main() {\n  vec2 frag = gl_FragCoord.xy;\n  vec2 p = (frag - 0.5 * uRes) / uRes.y;\n  vec3 rd = normalize(vec3(p, -uFocal));\n  vec3 U = uBasis[0];\n  vec3 V = uBasis[1];\n  vec3 N = uBasis[2];\n  vec3 C = vec3(0.0, 0.0, -uFocal);\n  float half_ = 0.5 * uDepth * uCell;\n  float dn = dot(rd, N);\n  float cn = dot(C, N);\n  float tNear = 0.0;\n  float tFar = 40.0 * uFocal;\n  if (abs(dn) > 1e-5) {\n    float ta = (cn - half_) / dn;\n    float tb = (cn + half_) / dn;\n    tNear = max(min(ta, tb), 0.0);\n    tFar = max(ta, tb);\n  } else if (abs(cn) > half_) {\n    outColor = vec4(0.0, 0.0, 0.0, 1.0);\n    return;\n  }\n  if (tFar <= tNear) {\n    outColor = vec4(0.0, 0.0, 0.0, 1.0);\n    return;\n  }\n  float stepLen = 0.5 * uCell;\n  float count = min(ceil((tFar - tNear) / stepLen), 36.0);\n  vec3 right = normalize(cross(rd, vec3(0.0, 1.0, 0.0)));\n  vec3 up = cross(right, rd);\n  float jitter = fract(52.9829189 * fract(dot(frag, vec2(0.06711056, 0.00583715))));\n  float t = tNear + stepLen * jitter;\n  vec3 P0 = rd * t - C;\n  vec3 L = vec3(dot(P0, U), dot(P0, V), dot(P0, N)) / uCell;\n  vec3 dL = vec3(dot(rd, U), dot(rd, V), dot(rd, N)) * 0.5;\n  float depthScale = uFocal * uRes.y * uCell / max(-rd.z, 0.05);\n  vec3 flow = vec3(0.9 * sin(uTime * 0.05), uTime * 0.22, 0.6 * sin(uTime * 0.037));\n  vec3 accum = vec3(0.0);\n\n  for (int i = 0; i < 36; i++) {\n    if (float(i) >= count) break;\n    float tt = t + float(i) * stepLen;\n    float layer = floor(L.z);\n    vec3 Lp = L + vec3(h21(vec2(layer, 5.3) + uSeed), h21(vec2(layer, 8.1) + uSeed), 0.0) - flow;\n    vec3 cell = floor(Lp);\n    float appear = clamp((uIntro - abs(cell.x) * 0.012 - abs(cell.y) * 0.016 - h31(cell + uSeed + 19.0) * 0.7) / 0.35, 0.0, 1.0);\n    if (appear > 0.0) {\n      float cycle = uTime * (0.06 + 0.07 * h31(cell + uSeed + 2.7)) + h31(cell + uSeed + 4.9);\n      float slot = floor(cycle);\n      float phase = cycle - slot;\n      vec3 id = cell + slot * 31.0;\n      bool present = h31(id + uSeed + 13.7) < uDensity;\n      float power = present ? (1.0 + 1.6 * h31(id + uSeed + 9.0)) * smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(0.7, 1.0, phase)) : 0.0;\n      vec3 color = pick(h31(id + uSeed + 3.0));\n      float rate = 4.0;\n      if (uHover.w > 0.001) {\n        vec2 hv = (cell.xy + 0.5 - uHover.xy) / uHover.z;\n        float w = exp(-dot(hv, hv)) * uHover.w;\n        if (present) {\n          power *= 1.0 + 1.2 * w;\n          rate += 10.0 * w;\n        } else if (w > 0.02 && h31(cell + uSeed + 63.0) < w * 0.25) {\n          present = true;\n          power = 1.4 * w;\n          rate = 12.0;\n        }\n      }\n      for (int c = 0; c < 4; c++) {\n        vec4 click = uClicks[c];\n        if (click.w <= 0.0) continue;\n        float reach = length(cell.xy + 0.5 - click.xy) - click.z * 16.0;\n        float fade = 1.0 - click.z / 1.6;\n        float ring = exp(-reach * reach / 5.0) * fade * fade;\n        if (ring < 0.03) continue;\n        if (present) {\n          power *= 1.0 + 2.5 * ring;\n          color = mix(color, vec3(1.0), 0.4 * ring);\n          rate = max(rate, 16.0);\n        } else if (h31(cell + uSeed + float(c) * 5.1 + 71.0) < ring * 0.5) {\n          present = true;\n          power = 2.0 * ring;\n          color = mix(color, vec3(1.0), 0.3);\n          rate = 16.0;\n        }\n      }\n      if (present && power > 0.001) {\n        vec3 bob = 0.1 * sin(uTime * (0.4 + 0.5 * vec3(h31(id + 1.1), h31(id + 2.2), h31(id + 3.3))) + 6.2831 * vec3(h31(id + 4.4), h31(id + 5.5), h31(id + 6.6)));\n        vec3 offset = (Lp - cell - 0.5 - bob) / 0.8;\n        vec3 world = U * offset.x + V * offset.y + N * offset.z;\n        vec2 local = vec2(dot(world, right), dot(world, up)) + 0.5;\n        if (local.x > 0.0 && local.x < 1.0 && local.y > 0.0 && local.y < 1.0) {\n          float pixels = depthScale / tt * 0.8;\n          float lod = clamp(log2(64.0 / max(pixels, 1.0)), 2.0, 6.0);\n          float seedHash = h31(id + uSeed + 11.0);\n          float charId = h31(id * 1.31 + floor(uGlyphTime * rate + seedHash * 9.0) * 17.17 + uSeed);\n          float ink = glyph(charId, local, lod);\n          float cover = smoothstep(0.25, 0.45, ink) * ink;\n          if (cover > 0.0) {\n            float beat = floor(uTime * 3.5 + seedHash * 3.0);\n            if (h31(id * 0.73 + beat * 9.13 + uSeed) > 1.0 - uFlicker) {\n              power *= 5.5;\n              color = mix(color, vec3(1.0), 0.4);\n            }\n            color = mix(color, pick(fract(seedHash + 0.37 + uTime * 0.05 + Lp.y * 0.012)), 0.25);\n            float fog = exp(-tt / uCell * 0.0086);\n            accum += color * cover * power * appear * fog * smoothstep(1.5, 4.0, pixels);\n          }\n        }\n      }\n    }\n    L += dL;\n  }\n\n  outColor = vec4(accum * 0.3 * uBrightness, 1.0);\n}";

const DOWN = "#version 300 es\nprecision highp float;\nuniform sampler2D uSource;\nuniform vec2 uTexel;\nout vec4 outColor;\nvoid main() {\n  vec2 uv = gl_FragCoord.xy * 2.0 * uTexel;\n  vec3 c = texture(uSource, uv + vec2(-0.5, -0.5) * uTexel).rgb;\n  c += texture(uSource, uv + vec2(0.5, -0.5) * uTexel).rgb;\n  c += texture(uSource, uv + vec2(-0.5, 0.5) * uTexel).rgb;\n  c += texture(uSource, uv + vec2(0.5, 0.5) * uTexel).rgb;\n  outColor = vec4(min(c * 0.25, vec3(2.0)), 1.0);\n}";

const BLUR = "#version 300 es\nprecision highp float;\nuniform sampler2D uSource;\nuniform vec2 uStep;\nuniform vec2 uSize;\nout vec4 outColor;\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uSize;\n  vec3 c = texture(uSource, uv).rgb * 0.2270270;\n  c += texture(uSource, uv + uStep * 1.3846154).rgb * 0.3162162;\n  c += texture(uSource, uv - uStep * 1.3846154).rgb * 0.3162162;\n  c += texture(uSource, uv + uStep * 3.2307692).rgb * 0.0702703;\n  c += texture(uSource, uv - uStep * 3.2307692).rgb * 0.0702703;\n  outColor = vec4(c, 1.0);\n}";

const UP = "#version 300 es\nprecision highp float;\nuniform sampler2D uSource;\nuniform sampler2D uBase;\nuniform vec2 uSize;\nout vec4 outColor;\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uSize;\n  outColor = vec4(texture(uBase, uv).rgb + texture(uSource, uv).rgb * 0.8, 1.0);\n}";

const ACCUM = "#version 300 es\nprecision highp float;\nuniform sampler2D uScene;\nuniform sampler2D uBloom;\nuniform sampler2D uPrev;\nuniform vec2 uRes;\nuniform float uGlow;\nuniform float uBlend;\nout vec4 outColor;\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uRes;\n  vec3 bloom = texture(uBloom, uv).rgb;\n  vec3 current = texture(uScene, uv).rgb + bloom * uGlow;\n  vec3 previous = texture(uPrev, uv).rgb;\n  outColor = vec4(mix(previous, current, uBlend), 1.0);\n}";

const COMPOSITE = "#version 300 es\nprecision highp float;\nuniform sampler2D uScene;\nuniform vec2 uRes;\nuniform float uFade;\nuniform float uAberration;\nuniform float uLightMode;\nuniform float uOpacity;\nout vec4 outColor;\n\nfloat feather(float x, float w) {\n  if (w <= 0.0) return 1.0;\n  float t = clamp(min(x, 1.0 - x) / w, 0.0, 1.0);\n  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);\n}\n\nfloat mask(vec2 uv) {\n  return feather(uv.x, uFade * 0.34) * feather(uv.y, uFade * 0.44);\n}\n\nvec3 lightAt(vec2 uv) {\n  return texture(uScene, uv).rgb;\n}\n\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uRes;\n  float m = mask(uv);\n  vec2 dir = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);\n  float edge = 1.0 - m;\n  vec2 shift = dir * uAberration * (0.004 + 0.05 * edge * edge) / vec2(uRes.x / uRes.y, 1.0);\n  vec2 ur = uv + shift;\n  vec2 ub = uv - shift;\n  vec3 c = vec3(lightAt(ur).r * mask(ur), lightAt(uv).g * m, lightAt(ub).b * mask(ub));\n  float peak = max(max(c.r, c.g), c.b);\n  if (peak <= 0.0005) {\n    outColor = vec4(0.0);\n    return;\n  }\n  float mapped = peak < 0.75 ? peak : 0.75 + 0.25 * (1.0 - exp(-(peak - 0.75) / 0.25));\n  vec3 col = c * (mapped / peak);\n  col = mix(col, vec3(mapped), smoothstep(0.9, 2.6, peak) * 0.55);\n  float alpha;\n  if (uLightMode > 0.5) {\n    vec3 hue = c / peak;\n    float lum = dot(hue, vec3(0.2126, 0.7152, 0.0722));\n    hue = clamp(mix(vec3(lum), hue, 1.7), 0.0, 1.0);\n    lum = dot(hue, vec3(0.2126, 0.7152, 0.0722));\n    vec3 ink = clamp(hue * (0.46 / max(lum, 0.2)), 0.0, 1.0);\n    float lift = max(peak - 0.14, 0.0) / 0.86;\n    alpha = (1.0 - exp(-3.2 * lift)) * 0.95;\n    col = ink * alpha;\n  } else {\n    alpha = max(max(col.r, col.g), col.b);\n  }\n  outColor = vec4(col, alpha) * uOpacity;\n}";

/* ============================================================
   Neon Glyphs · 原生移植版
   来源：React Bits — Neon Glyphs (WebGL2 raymarched glyph field)
   移植：去除 React 依赖，保留原始 shader 与渲染管线；
         字符图集改为 PRTS 命名规范的干员英文名。
   ============================================================ */

const SCENE_UNIFORMS = [
  'uAtlas','uRes','uAtlasGrid','uGlyphGrid','uCount','uCell','uBasis','uFocal','uDepth',
  'uTime','uGlyphTime','uDensity','uFlicker','uBrightness','uSeed','uColors','uColorCount',
  'uHover','uClicks','uIntro'
];

const PROGRAMS = {
  scene: { source: SCENE, uniforms: SCENE_UNIFORMS },
  down: { source: DOWN, uniforms: ['uSource','uTexel'] },
  blur: { source: BLUR, uniforms: ['uSource','uStep','uSize'] },
  up: { source: UP, uniforms: ['uSource','uBase','uSize'] },
  accum: { source: ACCUM, uniforms: ['uScene','uBloom','uPrev','uRes','uGlow','uBlend'] },
  composite: { source: COMPOSITE, uniforms: ['uScene','uRes','uFade','uAberration','uLightMode','uOpacity'] }
};

const NAMES = Object.keys(PROGRAMS);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const num = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const compileShader = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

const startProgram = (gl, source) => {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, source);
  const program = vertex && fragment ? gl.createProgram() : null;
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return { program, vertex, fragment };
};

const finishProgram = (gl, job, names) => {
  const { program, vertex, fragment } = job;
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (!linked && !gl.isContextLost()) {
    const broken = [vertex, fragment].filter(shader => !gl.getShaderParameter(shader, gl.COMPILE_STATUS));
    if (broken.length) broken.forEach(shader => console.error('[NeonGlyphs]', gl.getShaderInfoLog(shader)));
    else console.error('[NeonGlyphs]', gl.getProgramInfoLog(program));
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!linked) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms = {};
  for (const name of names) uniforms[name] = gl.getUniformLocation(program, name);
  return { program, uniforms };
};

/* 把每个干员英文名绘制成图集中的一个单元，而不是单个字母 */
const buildAtlas = (gl, words, fontFamily) => {
  const list = [...new Set((Array.isArray(words) ? words : String(words).split(','))
    .map(word => String(word).toUpperCase())
    .filter(word => word.trim()))];
  if (!list.length) list.push('EXUSIAI');
  const columns = Math.min(ATLAS_COLUMNS, list.length);
  const rows = Math.ceil(list.length / columns);
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_W * columns;
  canvas.height = ATLAS_H * rows;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    list.forEach((word, index) => {
      const cx = (index % columns) * ATLAS_W + ATLAS_W / 2;
      const cy = Math.floor(index / columns) * ATLAS_H + ATLAS_H / 2 + 2;
      let size = Math.round(ATLAS_H * 0.52);
      ctx.font = `700 ${size}px ${fontFamily}`;
      const measured = ctx.measureText(word).width;
      if (measured > ATLAS_W * 0.88) {
        size = Math.max(10, Math.floor(size * (ATLAS_W * 0.88) / measured));
        ctx.font = `700 ${size}px ${fontFamily}`;
      }
      ctx.fillText(word, cx, cy);
    });
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { texture, count: list.length, grid: [columns, rows] };
};

const planeBasis = (tilt, turn, rotation) => {
  const a = (tilt * Math.PI) / 180;
  const b = (turn * Math.PI) / 180;
  const c = (rotation * Math.PI) / 180;
  const roll = v => [
    v[0] * Math.cos(c) - v[1] * Math.sin(c),
    v[0] * Math.sin(c) + v[1] * Math.cos(c),
    v[2]
  ];
  const pitch = v => [
    v[0],
    v[1] * Math.cos(a) + v[2] * Math.sin(a),
    -v[1] * Math.sin(a) + v[2] * Math.cos(a)
  ];
  const yaw = v => [
    v[0] * Math.cos(b) + v[2] * Math.sin(b),
    v[1],
    -v[0] * Math.sin(b) + v[2] * Math.cos(b)
  ];
  const apply = v => yaw(pitch(roll(v)));
  return [apply([1, 0, 0]), apply([0, 1, 0]), apply([0, 0, 1])];
};

const DEFAULT_SETTINGS = {
  colors: DEFAULT_COLORS,
  characters: DEFAULT_CHARACTERS,
  fontFamily: DEFAULT_FONT,
  glyphGrid: [128, 48],
  cellSize: 84,
  depth: 4,
  tilt: 25,
  turn: 0,
  rotation: 0,
  perspective: 60,
  sway: 0.5,
  speed: 0.15,
  density: 0.085,
  trails: 0.04,
  glow: 0.3,
  flicker: 0.12,
  scramble: 0.12,
  brightness: 1.55,
  fade: 0.5,
  aberration: 0.12,
  variation: 0,
  opacity: 0.52,
  intro: true,
  mouseInteraction: true,
  burstOnClick: true,
  lightMode: false,
  paused: false,
  dpr: 1
};

class NeonGlyphs {
  constructor(container, options = {}) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'neon-glyphs-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(this.canvas);
    this.settings = Object.assign({}, DEFAULT_SETTINGS, options);
    this.settings.colors = (Array.isArray(this.settings.colors) && this.settings.colors.length
      ? this.settings.colors : DEFAULT_COLORS).slice(0, MAX_COLORS).map(String);
    this.settings.cellSize = clamp(num(this.settings.cellSize, 84), 6, 140);
    this.settings.depth = clamp(Math.round(num(this.settings.depth, 4)), 1, 32);
    this.settings.density = clamp(num(this.settings.density, 0.085), 0, 1);
    this.settings.opacity = clamp(num(this.settings.opacity, 0.52), 0, 1);
    this.reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.alive = true;
    this.visible = true;
    this.lost = false;
    this.raf = 0;
    this.last = 0;
    this.broken = false;

    this.probe = document.createElement('canvas');
    this.probe.width = this.probe.height = 1;
    this.probeCtx = this.probe.getContext('2d', { willReadFrequently: true });
    this.colorData = new Float32Array(MAX_COLORS * 3);
    this.clickData = new Float32Array(MAX_CLICKS * 4);

    this.state = {
      time: 0, glyphTime: 0, clock: 0,
      intro: this.settings.intro && !this.reduce && !this.settings.paused ? 0 : INTRO_SECONDS,
      width: 1, height: 1, ratio: 1,
      paletteKey: '', colorCount: 1,
      atlas: null, atlasKey: '',
      targets: null, flip: 0, fresh: true,
      pointer: { x: 0, y: 0, inside: false },
      hover: { x: 0, y: 0, vx: 0, vy: 0, presence: 0, placed: false },
      lean: { x: 0, y: 0, vx: 0, vy: 0 },
      angles: { tilt: 0, turn: 0 },
      clicks: []
    };

    this.init();
  }

  init() {
    const gl = this.canvas.getContext('webgl2', {
      alpha: true, premultipliedAlpha: true, antialias: false,
      depth: false, stencil: false, powerPreference: 'default'
    });
    if (!gl) {
      this.container.classList.add('neon-glyphs--fallback');
      return;
    }
    this.gl = gl;
    this.floatTargets = Boolean(gl.getExtension('EXT_color_buffer_float'));
    this.programs = {};
    for (const name of NAMES) {
      const job = startProgram(gl, PROGRAMS[name].source);
      const done = job ? finishProgram(gl, job, PROGRAMS[name].uniforms) : null;
      if (done) this.programs[name] = done;
      else this.broken = true;
    }
    if (this.broken) return;
    this.vao = gl.createVertexArray();

    this.onPointerMove = event => {
      const rect = this.container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      this.state.pointer.x = x;
      this.state.pointer.y = y;
      this.state.pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      this.wake();
    };
    this.onPointerDown = event => {
      const s = this.settings;
      if (!s.mouseInteraction || !s.burstOnClick || event.button !== 0 || this.reduce || s.paused) return;
      if (event.target && event.target.closest &&
          event.target.closest('a, button, input, textarea, select, label, [role="button"]')) return;
      const rect = this.container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      const point = this.project(x, y);
      if (!point) return;
      this.state.clicks.push({ x: point.x, y: point.y, start: this.state.clock });
      while (this.state.clicks.length > MAX_CLICKS) this.state.clicks.shift();
      this.wake();
    };
    this.onPointerLeave = () => { this.state.pointer.inside = false; this.wake(); };
    this.onVisibility = () => { this.last = 0; this.wake(); };
    this.onLost = event => {
      event.preventDefault();
      this.lost = true;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    };
    this.onRestored = () => window.location.reload();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    this.intersection = new IntersectionObserver(entries => {
      this.visible = entries.some(entry => entry.isIntersecting);
      if (this.visible) { this.last = 0; this.wake(); }
    });
    this.intersection.observe(this.container);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown);
    document.documentElement.addEventListener('pointerleave', this.onPointerLeave);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.canvas.addEventListener('webglcontextlost', this.onLost);
    this.canvas.addEventListener('webglcontextrestored', this.onRestored);

    if (document.fonts && document.fonts.load) {
      document.fonts.load(`700 64px ${this.settings.fontFamily}`, this.settings.characters.join(' '))
        .then(() => {
          if (!this.alive || this.lost || this.gl.isContextLost()) return;
          this.state.atlasKey = '';
          this.refresh();
        }, () => {});
    }
    this.resize();
    this.wake();
  }

  toRgb(value) {
    if (!this.probeCtx || !value) return [1, 1, 1];
    const css = /^[0-9a-f]{3,8}$/i.test(value) ? `#${value}` : value;
    this.probeCtx.clearRect(0, 0, 1, 1);
    this.probeCtx.fillStyle = '#000000';
    this.probeCtx.fillStyle = css;
    this.probeCtx.fillRect(0, 0, 1, 1);
    const data = this.probeCtx.getImageData(0, 0, 1, 1).data;
    return [data[0] / 255, data[1] / 255, data[2] / 255];
  }

  syncPalette() {
    const s = this.settings;
    const key = s.colors.join('|');
    if (key === this.state.paletteKey) return;
    this.state.paletteKey = key;
    this.colorData.fill(0);
    s.colors.forEach((color, index) => this.colorData.set(this.toRgb(color), index * 3));
    this.state.colorCount = s.colors.length;
  }

  syncAtlas() {
    const s = this.settings;
    const key = `${s.fontFamily}|${s.characters.join(',')}`;
    if (key === this.state.atlasKey && this.state.atlas) return;
    this.state.atlasKey = key;
    if (this.state.atlas) this.gl.deleteTexture(this.state.atlas.texture);
    this.state.atlas = buildAtlas(this.gl, s.characters, s.fontFamily);
  }

  makeTarget(width, height) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, this.floatTargets ? gl.RGBA16F : gl.RGBA8,
      width, height, 0, gl.RGBA, this.floatTargets ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, framebuffer, width, height };
  }

  freeTargets() {
    const gl = this.gl;
    const targets = this.state.targets;
    if (!targets) return;
    const free = target => { gl.deleteTexture(target.texture); gl.deleteFramebuffer(target.framebuffer); };
    free(targets.scene);
    targets.trail.forEach(free);
    targets.levels.forEach(level => { free(level.a); free(level.b); });
    this.state.targets = null;
  }

  syncTargets() {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (this.state.targets && this.state.targets.width === w && this.state.targets.height === h) return;
    this.freeTargets();
    /* 背景层以性能优先：场景渲染分辨率减半，bloom 级数略降 */
    const quality = 0.6;
    const sw = Math.max(1, Math.round(w * quality));
    const sh = Math.max(1, Math.round(h * quality));
    const levels = [];
    let lw = sw, lh = sh;
    for (let i = 0; i < BLOOM_LEVELS; i++) {
      lw = Math.max(1, Math.round(lw / 2));
      lh = Math.max(1, Math.round(lh / 2));
      levels.push({ a: this.makeTarget(lw, lh), b: this.makeTarget(lw, lh) });
    }
    this.state.targets = {
      width: w, height: h,
      scene: this.makeTarget(sw, sh),
      trail: [this.makeTarget(w, h), this.makeTarget(w, h)],
      levels
    };
    this.state.flip = 0;
    this.state.fresh = true;
  }

  syncAngles() {
    const s = this.settings;
    const t = this.state.clock;
    this.state.angles.tilt = s.tilt + s.sway * 4 * Math.sin(t * 0.17 + 1.1) + this.state.lean.y;
    this.state.angles.turn = s.turn + s.sway * 9 * Math.sin(t * 0.11) + this.state.lean.x;
  }

  project(px, py) {
    const s = this.settings;
    const focal = 1 / Math.tan((s.perspective * Math.PI) / 180 / 2);
    const [U, V, N] = planeBasis(this.state.angles.tilt, this.state.angles.turn, s.rotation);
    const d = [(px - this.state.width / 2) / this.state.height,
      (this.state.height / 2 - py) / this.state.height, -focal];
    const dn = d[0] * N[0] + d[1] * N[1] + d[2] * N[2];
    if (dn > -1e-5) return null;
    const t = (-focal * N[2]) / dn;
    const P = [d[0] * t, d[1] * t, d[2] * t + focal];
    const cell = s.cellSize / this.state.height;
    return {
      x: (P[0] * U[0] + P[1] * U[1] + P[2] * U[2]) / cell,
      y: (P[0] * V[0] + P[1] * V[1] + P[2] * V[2]) / cell
    };
  }

  draw(program, target, width, height) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(program.program);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  bind(unit, texture) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  render(dt) {
    const gl = this.gl;
    const { scene, down, blur, up, accum, composite } = this.programs;
    if (!scene || !down || !blur || !up || !accum || !composite || this.broken || this.lost) return;
    const s = this.settings;
    this.syncPalette();
    this.syncAtlas();
    this.syncTargets();
    if (!this.state.atlas || !this.state.targets) return;
    const targets = this.state.targets;
    const w = this.canvas.width;
    const h = this.canvas.height;
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.vao);

    this.syncAngles();
    const u = scene.uniforms;
    gl.useProgram(scene.program);
    this.bind(0, this.state.atlas.texture);
    gl.uniform1i(u.uAtlas, 0);
    gl.uniform2f(u.uRes, targets.scene.width, targets.scene.height);
    gl.uniform2f(u.uAtlasGrid, this.state.atlas.grid[0], this.state.atlas.grid[1]);
    gl.uniform2f(u.uGlyphGrid, s.glyphGrid[0], s.glyphGrid[1]);
    gl.uniform1f(u.uCount, this.state.atlas.count);
    gl.uniform1f(u.uCell, s.cellSize / this.state.height);
    const [U, V, N] = planeBasis(this.state.angles.tilt, this.state.angles.turn, s.rotation);
    gl.uniformMatrix3fv(u.uBasis, false, [...U, ...V, ...N]);
    gl.uniform1f(u.uFocal, 1 / Math.tan((s.perspective * Math.PI) / 180 / 2));
    gl.uniform1f(u.uDepth, s.depth);
    gl.uniform1f(u.uTime, this.state.time);
    gl.uniform1f(u.uGlyphTime, this.state.glyphTime);
    gl.uniform1f(u.uDensity, s.density);
    gl.uniform1f(u.uFlicker, s.flicker * 0.07);
    gl.uniform1f(u.uBrightness, s.brightness);
    gl.uniform1f(u.uSeed, (s.variation % 1000) * 13.37);
    gl.uniform3fv(u.uColors, this.colorData);
    gl.uniform1f(u.uColorCount, this.state.colorCount);
    gl.uniform4f(u.uHover, this.state.hover.x, this.state.hover.y, 5.5, this.state.hover.presence);
    this.clickData.fill(0);
    this.state.clicks.forEach((click, index) => {
      this.clickData[index * 4] = click.x;
      this.clickData[index * 4 + 1] = click.y;
      this.clickData[index * 4 + 2] = this.state.clock - click.start;
      this.clickData[index * 4 + 3] = 1;
    });
    gl.uniform4fv(u.uClicks, this.clickData);
    gl.uniform1f(u.uIntro, this.state.intro);
    this.draw(scene, targets.scene, targets.scene.width, targets.scene.height);

    let source = targets.scene;
    targets.levels.forEach(level => {
      gl.useProgram(down.program);
      this.bind(0, source.texture);
      gl.uniform1i(down.uniforms.uSource, 0);
      gl.uniform2f(down.uniforms.uTexel, 1 / source.width, 1 / source.height);
      this.draw(down, level.a, level.a.width, level.a.height);
      gl.useProgram(blur.program);
      gl.uniform1i(blur.uniforms.uSource, 0);
      gl.uniform2f(blur.uniforms.uSize, level.a.width, level.a.height);
      this.bind(0, level.a.texture);
      gl.uniform2f(blur.uniforms.uStep, 1 / level.a.width, 0);
      this.draw(blur, level.b, level.a.width, level.a.height);
      this.bind(0, level.b.texture);
      gl.uniform2f(blur.uniforms.uStep, 0, 1 / level.a.height);
      this.draw(blur, level.a, level.a.width, level.a.height);
      source = level.a;
    });
    for (let i = targets.levels.length - 2; i >= 0; i--) {
      const level = targets.levels[i];
      gl.useProgram(up.program);
      this.bind(0, targets.levels[i + 1].a.texture);
      this.bind(1, level.a.texture);
      gl.uniform1i(up.uniforms.uSource, 0);
      gl.uniform1i(up.uniforms.uBase, 1);
      gl.uniform2f(up.uniforms.uSize, level.b.width, level.b.height);
      this.draw(up, level.b, level.b.width, level.b.height);
      const swap = level.a;
      level.a = level.b;
      level.b = swap;
    }

    const read = targets.trail[this.state.flip];
    const write = targets.trail[1 - this.state.flip];
    const au = accum.uniforms;
    gl.useProgram(accum.program);
    this.bind(0, targets.scene.texture);
    this.bind(1, targets.levels[0].a.texture);
    this.bind(2, read.texture);
    gl.uniform1i(au.uScene, 0);
    gl.uniform1i(au.uBloom, 1);
    gl.uniform1i(au.uPrev, 2);
    gl.uniform2f(au.uRes, w, h);
    gl.uniform1f(au.uGlow, s.glow * (s.lightMode ? 0.25 : 1.8));
    const tau = s.trails * 0.15;
    gl.uniform1f(au.uBlend, this.state.fresh || tau <= 0.001
      ? 1 : 1 - Math.exp(-Math.max(dt, 1 / 240) / tau));
    this.draw(accum, write, w, h);
    this.state.flip = 1 - this.state.flip;
    this.state.fresh = false;

    const cu = composite.uniforms;
    gl.useProgram(composite.program);
    this.bind(0, write.texture);
    gl.uniform1i(cu.uScene, 0);
    gl.uniform2f(cu.uRes, w, h);
    gl.uniform1f(cu.uFade, s.fade);
    gl.uniform1f(cu.uAberration, s.aberration);
    gl.uniform1f(cu.uLightMode, s.lightMode ? 1 : 0);
    gl.uniform1f(cu.uOpacity, s.opacity);
    this.draw(composite, null, w, h);
    gl.bindVertexArray(null);
  }

  resize() {
    if (!this.gl) return;
    const s = this.settings;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const base = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
    const longest = Math.max(width, height) * base;
    const ratio = longest > MAX_RENDER_DIM ? (base * MAX_RENDER_DIM) / longest : base;
    const pixelWidth = Math.max(1, Math.round(width * ratio));
    const pixelHeight = Math.max(1, Math.round(height * ratio));
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    this.state.width = width;
    this.state.height = height;
    this.state.ratio = pixelHeight / height;
    this.state.fresh = true;
    this.render(0);
  }

  frame(now) {
    this.raf = 0;
    if (!this.alive || !this.visible || document.hidden || this.lost) return;
    const s = this.settings;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0;
    this.last = now;
    const moving = !s.paused && !this.reduce;
    if (moving) {
      this.state.clock += dt;
      this.state.intro += dt;
      this.state.time += dt * s.speed;
      this.state.glyphTime += dt * s.scramble;
      this.state.clicks = this.state.clicks.filter(click => this.state.clock - click.start < CLICK_SECONDS);
    } else if (this.state.intro < INTRO_SECONDS) {
      this.state.intro = INTRO_SECONDS;
    }
    const { pointer, hover, lean } = this.state;
    const leaning = s.mouseInteraction && pointer.inside && !this.reduce;
    const leanX = leaning ? ((pointer.x / this.state.width) * 2 - 1) * 5 : 0;
    const leanY = leaning ? ((pointer.y / this.state.height) * 2 - 1) * 3 : 0;
    if (dt > 0) {
      lean.vx += (40 * (leanX - lean.x) - 12 * lean.vx) * dt;
      lean.vy += (40 * (leanY - lean.y) - 12 * lean.vy) * dt;
      lean.x += lean.vx * dt;
      lean.y += lean.vy * dt;
    }
    this.syncAngles();
    const target = leaning ? this.project(pointer.x, pointer.y) : null;
    if (target) {
      if (!hover.placed) {
        hover.x = target.x; hover.y = target.y;
        hover.vx = 0; hover.vy = 0; hover.placed = true;
      }
      if (dt > 0) {
        hover.vx += (90 * (target.x - hover.x) - 18 * hover.vx) * dt;
        hover.vy += (90 * (target.y - hover.y) - 18 * hover.vy) * dt;
        hover.x += hover.vx * dt;
        hover.y += hover.vy * dt;
      }
    }
    const goal = target ? 1 : 0;
    hover.presence += (goal - hover.presence) * (1 - Math.exp(-dt / (goal > hover.presence ? 0.25 : 0.6)));
    if (!target && hover.presence < 0.001) hover.placed = false;
    this.render(dt);
    const animating = moving && (s.speed > 0 || s.scramble > 0 || s.sway > 0 || this.state.clicks.length > 0);
    const settling = Math.abs(goal - hover.presence) > 0.002 ||
      this.state.intro < INTRO_SECONDS ||
      Math.hypot(lean.vx, lean.vy) > 0.01 ||
      Math.hypot(leanX - lean.x, leanY - lean.y) > 0.01;
    if (animating || settling) this.raf = requestAnimationFrame(now2 => this.frame(now2));
    else this.last = 0;
  }

  wake() {
    if (!this.raf && this.alive && this.visible && !document.hidden && !this.lost && this.gl) {
      this.raf = requestAnimationFrame(now => this.frame(now));
    }
  }

  refresh() {
    if (!this.raf) this.render(0);
    this.wake();
  }

  destroy() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.intersection) this.intersection.disconnect();
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    document.documentElement.removeEventListener('pointerleave', this.onPointerLeave);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
    if (this.gl && !this.gl.isContextLost()) {
      this.gl.deleteVertexArray(this.vao);
      this.freeTargets();
      if (this.state.atlas) this.gl.deleteTexture(this.state.atlas.texture);
      Object.keys(this.programs).forEach(name => this.gl.deleteProgram(this.programs[name].program));
    }
  }
}

/* ============================================================
   页面集成：泰拉万象及以下的背景层
   ============================================================ */
(function autoMount() {
  const host = document.getElementById('neon-glyphs');
  if (!host) return;
  const world = document.getElementById('world');
  const options = Object.assign({}, window.NeonGlyphsSettings || {});
  const instance = new NeonGlyphs(host, options);
  window.neonGlyphs = instance;

  if (!world) {
    document.body.classList.add('neon-active');
    return;
  }
  let ticking = false;
  const update = () => {
    ticking = false;
    const start = world.getBoundingClientRect().top + window.scrollY;
    const reached = window.scrollY + window.innerHeight * 0.55 >= start;
    document.body.classList.toggle('neon-active', reached);
    const progress = clamp((window.scrollY + window.innerHeight * 0.55 - start) / Math.max(1, window.innerHeight * 0.6), 0, 1);
    host.style.opacity = String(progress);
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

window.NeonGlyphs = NeonGlyphs;
