/*
 * The paper ribbon. vUv.x counts cards along the paper from its head (card i covers [i, i + 1]);
 * vUv.y runs 0 (top edge) to 1 (bottom edge). Each card is drawn in the shader as a rounded
 * rectangle inside its cell, so the gap and the paper margin stay crisp at any distance.
 */
export const VERTEX = /* glsl */ `#version 300 es
in vec3 aP;
in vec3 aN;
in vec2 aUv;
uniform mat4 uVP;
out vec3 vN;
out vec3 vP;
out vec2 vUv;
void main() {
  vN = aN;
  vP = aP;
  vUv = aUv;
  gl_Position = uVP * vec4(aP, 1.0);
}`;

export const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vN;
in vec3 vP;
in vec2 vUv;
uniform sampler2DArray uTex; // one layer per project image
uniform vec3 uEye;           // camera position, for the glint
uniform vec3 uLight;         // direction towards the key light
uniform float uReady;        // 1 once every image is uploaded; plain paper until then
uniform float uCount;        // cards on the ribbon
uniform float uGap;          // gap between cards, as a share of one cell
uniform float uPad;          // paper above and below the cards, as a share of the ribbon height
uniform float uAspect;       // card width / height
uniform float uRadius;       // corner radius, as a share of the card height
out vec4 o;
void main() {
  if (vUv.x < 0.0 || vUv.x > uCount) discard;
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uEye - vP);
  vec3 paper = vec3(0.988, 0.984, 0.976);
  vec3 base = vec3(0.94, 0.935, 0.925);
  if (gl_FrontFacing) {
    float cell = floor(vUv.x);
    float g = uGap * 0.5;
    vec2 scale = vec2(1.0 / (1.0 - 2.0 * g), 1.0 / (1.0 - 2.0 * uPad));
    vec2 cuv = vec2(vUv.x - cell - g, vUv.y - uPad) * scale;
    vec2 q = abs((cuv - 0.5) * vec2(uAspect, 1.0)) - (vec2(uAspect, 1.0) * 0.5 - uRadius);
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float aa = fwidth(sd) * 0.75;
    float inside = 1.0 - smoothstep(-aa, aa, sd);
    vec3 img = textureGrad(uTex, vec3(clamp(cuv, 0.0, 1.0), cell), dFdx(vUv) * scale, dFdy(vUv) * scale).rgb;
    base = mix(paper, img, inside * uReady);
  }
  float diffuse = max(dot(N, uLight), 0.0);
  float nh = max(dot(N, normalize(uLight + V)), 0.0);
  // Satin paper: a tight glint where a bend faces the light, plus a broad soft sheen.
  float glint = pow(nh, 90.0) * 0.4 + pow(nh, 12.0) * 0.06;
  float graze = 1.0 - max(dot(N, V), 0.0);
  o = vec4(base * (0.62 + 0.43 * diffuse) + vec3(glint) - graze * graze * 0.1, 1.0);
}`;

/* The sheet's soft shadow on the floor: a band under it, darkest along its middle. */
export const SHADOW_VERTEX = /* glsl */ `#version 300 es
in vec3 aP;
in vec2 aUv;
uniform mat4 uVP;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = uVP * vec4(aP, 1.0);
}`;

export const SHADOW_FRAGMENT = /* glsl */ `#version 300 es
precision mediump float;
in vec2 vUv;
uniform float uCount;
out vec4 o;
void main() {
  if (vUv.x < 0.0 || vUv.x > uCount) discard;
  float c = 1.0 - abs(vUv.y * 2.0 - 1.0);
  o = vec4(0.0, 0.0, 0.0, c * c * 0.1);
}`;
