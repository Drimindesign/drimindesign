import { EDGE_SAMPLES } from "@/features/tissue-transition";
import { reportGraphicsContext } from "@/lib/device/capabilities";
import { ribbon as tune } from "@/lib/motion/tokens";
import { createPath, measure, midArc, slopeAt, xAt, zAt, type RibbonPath } from "./path";
import { FRAGMENT, SHADOW_FRAGMENT, SHADOW_VERTEX, VERTEX } from "./shaders";

export interface RibbonOptions {
  images: readonly string[];
  /** Width of each texture layer in px; height follows the cards' 7:5 shape. */
  layerWidth: number;
  dprCap: number;
  antialias: boolean;
  onReady: () => void;
  /** The card at the centre of the stage changed. */
  onFocus: (index: number) => void;
  onLost: () => void;
}

export interface CardOutline {
  top: Float32Array;
  bottom: Float32Array;
}

export interface RibbonRenderer {
  resize: (width: number, height: number) => void;
  /** Scroll progress through the section, 0 → 1. */
  setProgress: (progress: number) => void;
  /** Pointer position in canvas CSS px, or null when it leaves. */
  setPointer: (x: number | null, y?: number) => void;
  /** The card under a point in canvas CSS px, or -1. */
  hit: (x: number, y: number) => number;
  /** A card's curved top and bottom edges in viewport CSS px, for the tissue pull. */
  outline: (index: number, canvasRect: DOMRect) => CardOutline;
  dispose: () => void;
}

/* Samples along the visible curve: enough for a smooth bend, few enough to rebuild every frame. */
const COLS = 180;
const STRIDE = 8; /* position 3, normal 3, uv 2 */
const LIGHT = normalize([-0.5, 0.55, 0.68]);

function normalize(v: number[]): Float32Array {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return new Float32Array([v[0] / l, v[1] / l, v[2] / l]);
}

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Shader allocation failed");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Link failed");
  return program;
}

/* Column-major perspective × look-at for a camera on the z axis, raised by `lift` and aimed at (0, aimY, 0). */
function viewProjection(out: Float32Array, fov: number, aspect: number, distance: number, lift: number, aimY: number): Float32Array {
  const f = 1 / Math.tan(fov / 2);
  const near = distance * 0.2;
  const far = distance * 4;
  const p = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  const eye = [0, lift, distance];
  const zl = Math.hypot(0, lift - aimY, distance);
  const z = [0, (lift - aimY) / zl, distance / zl];
  const x = [1, 0, 0];
  const y = [0, z[2], -z[1]];
  const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += p[k * 4 + r] * v[c * 4 + k];
      out[c * 4 + r] = s;
    }
  }
  return out;
}

export function createRibbonRenderer(canvas: HTMLCanvasElement, options: RibbonOptions): RibbonRenderer | null {
  const gl = canvas.getContext("webgl2", { antialias: options.antialias, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  reportGraphicsContext(gl);

  const count = options.images.length;
  const program = compile(gl, VERTEX, FRAGMENT);
  const shadowProgram = compile(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const u = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
  const U = { vp: u("uVP"), eye: u("uEye"), light: u("uLight"), ready: u("uReady"), count: u("uCount"), gap: u("uGap"), pad: u("uPad"), aspect: u("uAspect"), radius: u("uRadius"), tex: u("uTex") };
  const S = { vp: gl.getUniformLocation(shadowProgram, "uVP"), count: gl.getUniformLocation(shadowProgram, "uCount") };

  const verts = new Float32Array((COLS + 1) * 2 * STRIDE);
  const shadow = new Float32Array((COLS + 1) * 2 * STRIDE);
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  const vaos = [program, shadowProgram].map((p, i) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
    for (const [name, size, offset] of [["aP", 3, 0], ["aN", 3, 3], ["aUv", 2, 6]] as const) {
      const loc = gl.getAttribLocation(p, name);
      if (loc < 0) continue;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
    }
    return vao;
  });
  gl.bindVertexArray(null);

  /* Project images: one texture layer each, uploaded once as they arrive. */
  const layerW = options.layerWidth;
  const layerH = Math.round((layerW * 5) / 7);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(layerW)) + 1, gl.RGBA8, layerW, layerH, count);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const scratch = document.createElement("canvas");
  scratch.width = layerW;
  scratch.height = layerH;
  const paint = scratch.getContext("2d");
  let ready = false;
  let announceReady = false;
  let disposed = false;
  let loaded = 0;
  const finishUpload = (): void => {
    if (disposed || ++loaded < count) return;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    ready = true;
    announceReady = true;
    request();
  };
  options.images.forEach((src, layer) => {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    image.decode().then(() => {
      if (disposed || !paint) return;
      const s = Math.max(layerW / image.naturalWidth, layerH / image.naturalHeight);
      const w = image.naturalWidth * s;
      const h = image.naturalHeight * s;
      paint.drawImage(image, (layerW - w) / 2, (layerH - h) / 2, w, h);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, layerW, layerH, 1, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
    }).catch(() => undefined).finally(finishUpload);
  });

  /* Geometry, rebuilt from scroll progress and hover each frame something changes. */
  const VP = new Float32Array(16);
  const eye = new Float32Array(3);
  const cx = new Float32Array(COLS + 1);
  const cz = new Float32Array(COLS + 1);
  const ca = new Float32Array(COLS + 1);
  let path: RibbonPath = createPath(1, 6);
  let W = 1, H = 1, ribbonH = 1, cardW = 1, cellW = 1, yC = 0, visHalf = 1;
  let progress = 0, headA = 0, mid = 0;
  let hover = -1, bulgeAt = -1, bulge = 0, focus = -1;
  let frame = 0, last = 0;

  const bulgeOffset = (a: number): number => {
    if (bulge < 0.001 || bulgeAt < 0) return 0;
    const d = (a - (headA + (bulgeAt + 0.5) * cellW)) / (cellW * 0.6);
    return ribbonH * tune.bulge * bulge * Math.exp(-d * d);
  };
  /* A point on the paper `a` along the curve, pushed out along its normal by the hover bulge. */
  const pointAt = (a: number): [number, number] => {
    const x = xAt(path, a);
    const b = bulgeOffset(a);
    const slope = slopeAt(path, x);
    const l = Math.hypot(slope, 1);
    return [x - (slope / l) * b, zAt(path, x) + b / l];
  };
  const project = (x: number, y: number, z: number): [number, number] => {
    const px = VP[0] * x + VP[4] * y + VP[8] * z + VP[12];
    const py = VP[1] * x + VP[5] * y + VP[9] * z + VP[13];
    const pw = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
    return [(px / pw * 0.5 + 0.5) * W, (1 - (py / pw * 0.5 + 0.5)) * H];
  };

  const rebuild = (): void => {
    measure(path, ribbonH * tune.amplitude, (Math.PI * 2) / (ribbonH * tune.wavelength), progress * tune.phaseTravel);
    mid = midArc(path);
    const length = count * cellW;
    const travel = 2 * visHalf * (1 - tune.tailShare) + length + 20;
    headA = mid + visHalf + 20 - progress * travel;
    const a1 = path.ss[path.ss.length - 1];
    const fy = yC - ribbonH / 2 - 2;
    const spread = ribbonH * 0.16;
    for (let i = 0; i <= COLS; i++) {
      const a = (a1 * i) / COLS;
      const [x, z] = pointAt(a);
      ca[i] = a; cx[i] = x; cz[i] = z;
    }
    for (let i = 0; i <= COLS; i++) {
      const p = i > 0 ? i - 1 : 0;
      const q = i < COLS ? i + 1 : COLS;
      const tx = cx[q] - cx[p], tz = cz[q] - cz[p];
      const l = Math.hypot(tx, tz) || 1;
      const ux = (ca[i] - headA) / cellW;
      for (let side = 0; side < 2; side++) {
        const o = (i * 2 + side) * STRIDE;
        verts[o] = cx[i]; verts[o + 1] = yC + (side ? -ribbonH : ribbonH) / 2; verts[o + 2] = cz[i];
        verts[o + 3] = -tz / l; verts[o + 4] = 0; verts[o + 5] = tx / l;
        verts[o + 6] = ux; verts[o + 7] = side;
        shadow[o] = cx[i] + ribbonH * 0.05; shadow[o + 1] = fy; shadow[o + 2] = cz[i] + (side ? spread : -spread);
        shadow[o + 6] = ux; shadow[o + 7] = side;
      }
    }
    const centre = Math.min(count - 1, Math.max(0, Math.floor((mid - headA) / cellW)));
    if (centre !== focus) { focus = centre; options.onFocus(centre); }
  };

  const draw = (): void => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(shadowProgram);
    gl.uniformMatrix4fv(S.vp, false, VP);
    gl.uniform1f(S.count, count);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[1]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, shadow);
    gl.bindVertexArray(vaos[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2);

    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(program);
    gl.uniformMatrix4fv(U.vp, false, VP);
    gl.uniform3fv(U.eye, eye);
    gl.uniform3fv(U.light, LIGHT);
    gl.uniform1f(U.ready, ready ? 1 : 0);
    gl.uniform1f(U.count, count);
    gl.uniform1f(U.gap, tune.gapPx / cellW);
    gl.uniform1f(U.pad, tune.padPx / ribbonH);
    gl.uniform1f(U.aspect, layerW / layerH);
    gl.uniform1f(U.radius, 0.035);
    gl.uniform1i(U.tex, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
    gl.bindVertexArray(vaos[0]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2);
    gl.bindVertexArray(null);
  };

  const tick = (now: number): void => {
    frame = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    const target = hover >= 0 ? 1 : 0;
    bulge = target + (bulge - target) * Math.exp(-tune.bulgeRate * dt);
    rebuild();
    draw();
    if (announceReady) { announceReady = false; options.onReady(); }
    if (Math.abs(bulge - target) > 0.002) { last = now; request(); } else last = 0;
  };
  function request(): void {
    if (!frame && !disposed) frame = requestAnimationFrame(tick);
  }

  const hit = (x: number, y: number): number => {
    let best = -1, bestZ = -Infinity;
    let prev = project(cx[0], yC, cz[0])[0];
    for (let i = 1; i <= COLS; i++) {
      const sx = project(cx[i], yC, cz[i])[0];
      if ((x - prev) * (x - sx) <= 0 && cz[i] > bestZ) {
        const top = project(cx[i], yC + ribbonH / 2, cz[i])[1];
        const bottom = project(cx[i], yC - ribbonH / 2, cz[i])[1];
        const r = (ca[i] - headA) / cellW;
        const local = r - Math.floor(r);
        const gap = tune.gapPx / cellW / 2;
        if (y >= top && y <= bottom && r >= 0 && r < count && local > gap && local < 1 - gap) { best = Math.floor(r); bestZ = cz[i]; }
      }
      prev = sx;
    }
    return best;
  };

  const lost = (event: Event): void => { event.preventDefault(); options.onLost(); };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    resize(width, height) {
      W = Math.max(1, width);
      H = Math.max(1, height);
      ribbonH = Math.min(H * tune.heightOfStage, W * tune.heightOfWidth);
      cardW = (ribbonH - tune.padPx * 2) * (layerW / layerH);
      cellW = cardW + tune.gapPx;
      yC = -H * 0.02;
      path = createPath(Math.max(W * 0.85, H * 0.5), 6);
      measure(path, ribbonH * tune.amplitude, (Math.PI * 2) / (ribbonH * tune.wavelength), 0);
      visHalf = midArc(path);
      const dpr = Math.min(window.devicePixelRatio || 1, options.dprCap);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const fov = (tune.fovDeg * Math.PI) / 180;
      const distance = H / 2 / Math.tan(fov / 2);
      eye.set([0, distance * tune.elevation, distance]);
      viewProjection(VP, fov, W / H, distance, distance * tune.elevation, -H * 0.02);
      request();
    },
    setProgress(next) {
      if (next === progress) return;
      progress = next;
      request();
    },
    setPointer(x, y = 0) {
      const index = x === null ? -1 : hit(x, y);
      if (index === hover) return;
      hover = index;
      if (index >= 0) bulgeAt = index;
      canvas.style.cursor = index >= 0 ? "pointer" : "";
      request();
    },
    hit,
    outline(index, rect) {
      const top = new Float32Array(EDGE_SAMPLES * 2);
      const bottom = new Float32Array(EDGE_SAMPLES * 2);
      const start = headA + index * cellW + tune.gapPx / 2;
      for (let s = 0; s < EDGE_SAMPLES; s++) {
        const [x, z] = pointAt(start + (cardW * s) / (EDGE_SAMPLES - 1));
        const t = project(x, yC + ribbonH / 2 - tune.padPx, z);
        const b = project(x, yC - ribbonH / 2 + tune.padPx, z);
        top.set([rect.left + t[0], rect.top + t[1]], s * 2);
        bottom.set([rect.left + b[0], rect.top + b[1]], s * 2);
      }
      return { top, bottom };
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteTexture(texture);
      buffers.forEach((b) => gl.deleteBuffer(b));
      vaos.forEach((v) => gl.deleteVertexArray(v));
      gl.deleteProgram(program);
      gl.deleteProgram(shadowProgram);
    },
  };
}
