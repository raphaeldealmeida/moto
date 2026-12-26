// Palco de estúdio comum aos mecanismos vivos: luz de ambiente, sombra suave no chão, oclusão nos cantos e contorno
// discreto (um passe só, pela profundidade), materiais que se distinguem e, sobre cada peça, a onda da força que passa.
// Serve a qualquer sistema: a cena é em metros, e o corte hachurado de mecanismo.ts continua valendo.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { materialDeCorte } from './mecanismo';

export type Acabamento = 'aco' | 'fundido' | 'cobre' | 'plastico' | 'escuro' | 'latao';
const ACABAMENTOS: Record<Acabamento, { metalness: number; roughness: number; grao: number }> = {
  aco: { metalness: 0.82, roughness: 0.3, grao: 0.02 },      // usinado: brilho fino
  fundido: { metalness: 0.45, roughness: 0.68, grao: 0.16 }, // alumínio fundido: fosco e granulado
  cobre: { metalness: 0.85, roughness: 0.34, grao: 0.03 },
  latao: { metalness: 0.78, roughness: 0.36, grao: 0.03 },
  plastico: { metalness: 0.02, roughness: 0.42, grao: 0 },
  escuro: { metalness: 0.4, roughness: 0.42, grao: 0.04 },   // pintura/oxidado
};
/** `tras`: a força só acende de tanto (m) da entrada em diante; só vale no material que deixa ver a peça. */
export interface Onda { entra: THREE.Vector3; frente: number; tras: number; forca: number; cor: THREE.Color }
export interface MaterialDeEstudio { mat: THREE.MeshStandardMaterial; onda: Onda }

/** Material de estúdio: o do corte (seção hachurada) mais o grão do acabamento e a onda da força.
 *  `deixa`: a força não cobre a peça; ela guarda a cor e o brilho, as bordas acendem e soma-se este tanto por igual. Sem ele, o programa da placa é o mesmo de sempre. */
export function material(cor: THREE.ColorRepresentation, acabamento: Acabamento, hachura = 1, deixa = 0): MaterialDeEstudio {
  const a = ACABAMENTOS[acabamento];
  const mat = materialDeCorte(cor, { metalness: a.metalness, roughness: a.roughness }, hachura);
  const onda: Onda = { entra: new THREE.Vector3(), frente: 0, tras: 0, forca: 0, cor: new THREE.Color(0xff7a00) };
  const u = { uEntra: { value: onda.entra }, uFrente: { value: 0 }, uForca: { value: 0 }, uOnda: { value: onda.cor }, uGrao: { value: a.grao }, ...(deixa ? { uTras: { value: 0 } } : {}) };
  Object.defineProperties(onda, {
    frente: { get: () => u.uFrente.value, set: (v: number) => { u.uFrente.value = v; } },
    forca: { get: () => u.uForca.value, set: (v: number) => { u.uForca.value = v; } },
    ...(u.uTras ? { tras: { get: () => u.uTras!.value, set: (v: number) => { u.uTras!.value = v; } } } : {}),
  });
  const antes = mat.onBeforeCompile.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    antes(sh, r); Object.assign(sh.uniforms, u);
    // Escrever a profundidade desliga o descarte antecipado de pixels: só vale a pena com o corte ligado.
    sh.fragmentShader = sh.fragmentShader.replace(/gl_FragDepth = [^\n]*;\n/, (l) => `#ifdef CORTE\n${l}#endif\n`);
    sh.vertexShader = `varying vec3 vMundo; varying vec3 vPeca;\n${sh.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz; vPeca = transformed;');
    sh.fragmentShader = `varying vec3 vMundo; varying vec3 vPeca; uniform vec3 uEntra; uniform vec3 uOnda; uniform float uFrente; uniform float uForca; uniform float uGrao;\n${sh.fragmentShader}`
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uGrao > 0.0) diffuseColor.rgb *= 1.0 + uGrao * (fract(sin(dot(floor(vPeca * 1400.0), vec3(12.9, 78.2, 37.7))) * 43758.5) - 0.5);')
      .replace('#include <opaque_fragment>', 'if (uForca > 0.0) { float d = distance(vMundo.xy, uEntra.xy); float aceso = step(d, uFrente);\n'
        + ' float crista = exp(-pow((d - uFrente) / 0.0035, 2.0));\n'
        + ' outgoingLight = mix(outgoingLight, uOnda * (0.45 + 0.75 * clamp(dot(outgoingLight, vec3(0.33)), 0.0, 1.0)), aceso * uForca * 0.42);\n'
        + ' outgoingLight += vec3(1.0, 0.75, 0.35) * crista * uForca; }\n#include <opaque_fragment>');
    if (deixa) {
      const troca = (de: string, por: string) => { if (!sh.fragmentShader.includes(de)) throw new Error(`Material de estúdio sem o trecho "${de}"`); sh.fragmentShader = sh.fragmentShader.replace(de, por); };
      troca('uniform float uFrente;', 'uniform float uFrente; uniform float uTras;'); troca('step(d, uFrente);', 'step(d, uFrente) * step(uTras, d); float raso = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 1.5), forca = min(uForca, 1.0);');
      troca('outgoingLight = mix(outgoingLight, uOnda * (0.45 + 0.75 * clamp(dot(outgoingLight, vec3(0.33)), 0.0, 1.0)), aceso * uForca * 0.42);', `outgoingLight = mix(outgoingLight, outgoingLight * 1.12 + uOnda * (${deixa.toFixed(3)} + 0.85 * raso), aceso * forca);`);
      troca('* crista * uForca;', '* crista * 0.3 * forca;');
    }
  };
  if (deixa) mat.customProgramCacheKey = () => `deixa ${deixa}`;   // a função acima é a mesma nos dois casos: sem a chave, a placa reaproveitaria o programa errado
  return { mat, onda };
}

const FUNDE = /* glsl */`
uniform sampler2D tCor; uniform sampler2D tProf; uniform vec2 px; uniform float perto; uniform float longe; uniform float foco; varying vec2 vUv;
float dist(vec2 uv) { float z = texture2D(tProf, uv).x; return perto * longe / (longe - z * (longe - perto)); }
void main() {
  vec4 c = texture2D(tCor, vUv); float d = dist(vUv);
  if (d < longe * 0.98) {
    // contorno: onde a profundidade dobra de um pixel para o outro
    float a = dist(vUv + vec2(px.x, 0.0)), b = dist(vUv - vec2(px.x, 0.0)), e = dist(vUv + vec2(0.0, px.y)), f = dist(vUv - vec2(0.0, px.y));
    float borda = smoothstep(0.0022, 0.006, max(abs(a + b - 2.0 * d), abs(e + f - 2.0 * d)) / max(d, 0.05) * 0.5);
    // oclusão: o pixel mais fundo que a média de dois vizinhos opostos está num canto
    float raio = clamp(0.005 * foco / d, 3.0, 22.0), oc = 0.0;
    for (int i = 0; i < 4; i++) {
      float g = 0.7854 * float(i) + 0.39; vec2 o = vec2(cos(g), sin(g)) * px * raio * (i == 1 || i == 3 ? 0.55 : 1.0);
      float m = d - 0.5 * (dist(vUv + o) + dist(vUv - o));
      oc += smoothstep(0.0003, 0.004, m) * (1.0 - smoothstep(0.012, 0.03, m));
    }
    if (borda > 0.3) c = mix(c, 0.25 * (texture2D(tCor, vUv + px * vec2(0.6, 0.3)) + texture2D(tCor, vUv - px * vec2(0.6, 0.3)) + texture2D(tCor, vUv + px * vec2(-0.3, 0.6)) + texture2D(tCor, vUv - px * vec2(-0.3, 0.6))), 0.6);
    c.rgb *= (1.0 - 0.13 * oc) * (1.0 - 0.42 * borda);
  }
  gl_FragColor = c;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Com corte, o material mostra o avesso (a seção); sem corte, só a frente, que custa metade. */
export function comCorte(mat: THREE.MeshStandardMaterial, sim: boolean) {
  if (!!mat.defines?.CORTE === sim && mat.side === (sim ? THREE.DoubleSide : THREE.FrontSide)) return;
  mat.side = sim ? THREE.DoubleSide : THREE.FrontSide;
  if (sim) mat.defines = { ...mat.defines, CORTE: '' }; else delete mat.defines?.CORTE;
  mat.needsUpdate = true;
}

export interface Estudio {
  renderer: THREE.WebGLRenderer; cena: THREE.Scene; camera: THREE.PerspectiveCamera; ctl: OrbitControls;
  /** Plano que recebe a sombra. */ piso: THREE.Mesh;
  /** Ajusta o tamanho ao do palco; devolve true se mudou. */ medir: () => boolean;
  desenhar: () => void; descartar: () => void;
}
/** Monta o renderizador no começo do `palco`. `chao`: altura (m) do plano que recebe a sombra. `perto`: o mais perto (m) que a câmera enxerga; `longe`: o mais longe.
 *  `pisoFundo`: false tira do contorno a borda do piso, que riscava o que é transparente.
 *  `sombraMeia` e `sombraCentro`: metade do lado e meio (m) da região que faz sombra; a cena maior pede mais. */
export function estudio(palco: HTMLElement, { chao = -0.092, fov = 30, perto = 0.05, longe = 6, pisoFundo = true, sombraMeia = 0.35, sombraCentro = [0, 0, 0] as [number, number, number] } = {}): Estudio {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  palco.prepend(renderer.domElement);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, perto, longe), ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true;
  const pm = new THREE.PMREMGenerator(renderer), sala = new RoomEnvironment();
  cena.environment = pm.fromScene(sala, 0.04).texture; pm.dispose();
  const sol = new THREE.DirectionalLight(0xfff4e6, 1.9); sol.position.set(0.25, 0.7, 0.45); sol.castShadow = true;
  const [cx, cy, cz] = sombraCentro; sol.position.x += cx; sol.position.y += cy; sol.position.z += cz; sol.target.position.set(cx, cy, cz);
  Object.assign(sol.shadow.camera, { left: -sombraMeia, right: sombraMeia, top: sombraMeia, bottom: -sombraMeia, near: 0.1, far: 1.6 });
  sol.shadow.mapSize.set(512, 512); sol.shadow.radius = 6; sol.shadow.bias = -0.0006;
  const contra = new THREE.DirectionalLight(0xbcd4ff, 1.1); contra.position.set(-0.8, 0.2, -0.5);
  cena.add(sol, sol.target, contra);
  const sombra = new THREE.ShadowMaterial({ opacity: 0.16, transparent: true, depthWrite: pisoFundo });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), sombra); piso.rotation.x = -Math.PI / 2; piso.position.set(cx, chao, cz); piso.receiveShadow = true; cena.add(piso);

  // No renderizador por software a suavização por amostras custa mais da metade dos quadros: ali o passe só suaviza o contorno.
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|software/i.test(String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''));
  const alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: software ? 0 : 4, depthTexture: new THREE.DepthTexture(4, 4) });
  const funde = new THREE.ShaderMaterial({
    uniforms: { tCor: { value: alvo.texture }, tProf: { value: alvo.depthTexture }, px: { value: new THREE.Vector2() }, perto: { value: camera.near }, longe: { value: camera.far }, foco: { value: 1000 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: FUNDE, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
  const tela = new THREE.Scene(), quadro = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); tela.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), funde));
  let n = 0, temaAntes = '';
  const medir = () => {
    const w = palco.clientWidth, h = palco.clientHeight, pr = renderer.getPixelRatio();
    if (renderer.domElement.width === Math.floor(w * pr) && renderer.domElement.height === Math.floor(h * pr)) return false;
    renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
    alvo.setSize(renderer.domElement.width, renderer.domElement.height);
    funde.uniforms.px.value.set(1 / renderer.domElement.width, 1 / renderer.domElement.height);
    funde.uniforms.foco.value = renderer.domElement.height / (2 * Math.tan((fov * Math.PI) / 360));
    return true;
  };
  return {
    renderer, cena, camera, ctl, piso, medir,
    desenhar: () => {
      const tema = document.documentElement.dataset.tema ?? '';
      if (tema !== temaAntes || !n) {
        temaAntes = tema; const escuro = tema === 'escuro';
        cena.environmentIntensity = escuro ? 0.62 : 0.8; contra.intensity = escuro ? 2.2 : 0.9; sombra.opacity = escuro ? 0.4 : 0.16;
      }
      if (n++ % 5 === 0) renderer.shadowMap.needsUpdate = true;     // sombra suave não precisa de todo quadro
      renderer.setRenderTarget(alvo); renderer.render(cena, camera);
      renderer.setRenderTarget(null); renderer.render(tela, quadro);
    },
    descartar: () => { alvo.dispose(); funde.dispose(); ctl.dispose(); renderer.dispose(); },
  };
}

/** Clarão redondo (contato entre dentes, aperto de uma trava, atrito). */
export function clarao(cor: string, raio: number) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff8e0'); g.addColorStop(0.3, cor); g.addColorStop(1, `${cor}00`); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.setScalar(raio * 2); s.renderOrder = 9; s.visible = false;
  return s;
}
