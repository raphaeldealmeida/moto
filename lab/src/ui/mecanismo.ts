// Mecanismo vivo em 3D: o que se repete em cada sistema (corte com seção cheia, câmera que vai até a peça e passeio em passos).
import * as THREE from 'three';
import { h } from './comum';

/** Material que, cortado por planos, mostra a seção cheia: num sólido fechado, o que se vê pelo corte é o avesso da casca,
 *  e pintá-lo de uma cor lisa preenche exatamente a seção. `hachura` é o lado do risco (1 ou −1), como no desenho técnico:
 *  peças vizinhas com lados opostos não se confundem. */
// forceSinglePass: em dois passes o Three.js inverte a face da frente, e o avesso deixaria de ser reconhecido.
export function materialDeCorte(cor: THREE.ColorRepresentation, extra: THREE.MeshStandardMaterialParameters = {}, hachura = 1): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: cor, metalness: 0.3, roughness: 0.5, transparent: true, side: THREE.DoubleSide, forceSinglePass: true, ...extra });
  const secao = { value: new THREE.Color(cor).lerp(new THREE.Color(0xffffff), 0.3) }, ligado = { value: 0 }, lado = { value: hachura };
  mat.userData.corte = ligado; mat.userData.secao = secao.value;   // dá para trocar a cor da seção depois (fluido)
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSecao = secao; sh.uniforms.uCorte = ligado; sh.uniforms.uLado = lado;
    sh.fragmentShader = `uniform vec3 uSecao; uniform float uCorte; uniform float uLado;\n${sh.fragmentShader}`
      .replace('#include <opaque_fragment>', 'if (uCorte > 0.5 && !gl_FrontFacing) outgoingLight = uSecao * (mod(gl_FragCoord.x + uLado * gl_FragCoord.y, 9.0) < 1.6 ? 0.72 : 1.0);\n'
        // A frente de uma parede vista de raspão empata em profundidade com o avesso dela e riscava a seção: recua um fio.
        + 'gl_FragDepth = gl_FragCoord.z + (uCorte > 0.5 && gl_FrontFacing ? min(2.0 * fwidth(gl_FragCoord.z), 1e-4) : 0.0);\n#include <opaque_fragment>');
  };
  return mat;
}
/** Liga ou desliga o corte: some só o que está atrás de TODOS os planos (dois planos tiram um quarto da peça). */
export function cortar(mat: THREE.MeshStandardMaterial, planos: THREE.Plane[] | null) {
  mat.clippingPlanes = planos ?? [];
  mat.clipIntersection = true;
  if (mat.userData.corte) mat.userData.corte.value = planos ? 1 : 0;
}

export interface Parada { titulo: string; texto: string; fazer: () => void }
/** Passeio em passos, com voltar, avançar e sair. `aoSair` devolve a página ao estado livre.
 *  `numeros`: cria os números dos passos, clicáveis, e deixa os botões fora de `el`, para a página pôr cada parte no lugar. */
export function passeio(paradas: Parada[], aoSair: () => void, { numeros = false, sairRot = 'Sair' } = {}) {
  const el = h('div', { class: 'passeio' });
  el.hidden = true;
  const passo = h('p', { class: 'passeio-n' }), titulo = h('h3'), texto = h('p');
  texto.setAttribute('aria-live', 'polite');
  const botao = (rot: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = rot; b.addEventListener('click', f); return b; };
  let i = 0;
  const ir = (n: number) => {
    i = n; el.hidden = false;
    passo.textContent = `Passo ${i + 1} de ${paradas.length}`;
    titulo.textContent = paradas[i].titulo; texto.innerHTML = paradas[i].texto;
    volta.disabled = i === 0; nav.hidden = false; marcar(i); fora.hidden = numeros && i === paradas.length - 1;   // ali o botão principal já sai
    frente.textContent = i === paradas.length - 1 ? 'Mexer sozinho' : 'Próximo';
    paradas[i].fazer();
  };
  const sair = () => { el.hidden = true; if (numeros) { nav.hidden = true; marcar(-1); } aoSair(); };
  const volta = botao('Anterior', () => ir(i - 1)), frente = botao('Próximo', () => (i === paradas.length - 1 ? sair() : ir(i + 1)));
  frente.className = 'principal';
  const nav = h('div', { class: 'passeio-nav' });
  const fora = botao(sairRot, sair); nav.append(volta, frente, fora);
  const lista = h('div', { class: 'passeio-numeros', role: 'group', 'aria-label': 'Passos' }), bolas = numeros ? paradas.map((p, n) => { const b = botao(String(n + 1), () => ir(n)); b.title = p.titulo; b.setAttribute('aria-label', `Passo ${n + 1}: ${p.titulo}`); return b; }) : [];
  lista.append(...bolas);
  function marcar(n: number) { bolas.forEach((b, j) => { if (j === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  el.append(passo, titulo, texto); if (!numeros) el.append(nav);
  return { el, nav, numeros: lista, comecar: () => ir(0), ir };
}

export interface Chamada { el: HTMLElement; x: number; y: number }
/** Nomes numa faixa no alto, cada um com uma linha até a peça: em mecanismo fechado, nome solto cai sobre a vizinha. */
export function chamadas(palco: HTMLElement) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'chamadas'); svg.setAttribute('aria-hidden', 'true');
  palco.insertBefore(svg, palco.querySelector('.rotulos3d'));   // por baixo dos nomes
  return (lista: Chamada[], larg: number, alto = 8) => {   // alto: onde começa a primeira fileira (px)
    const fileiras: number[] = [], marcas: string[] = [];
    for (const c of [...lista].sort((a, b) => a.x - b.x)) {
      const w = c.el.offsetWidth, lx = Math.max(6, Math.min(c.x - w / 2, larg - w - 6));
      let k = fileiras.findIndex((fim) => fim + 6 < lx);
      if (k < 0) { k = fileiras.length; fileiras.push(0); }
      fileiras[k] = lx + w;
      const ly = alto + 25 * k, x0 = Math.max(lx + 6, Math.min(c.x, lx + w - 6)), f = (n: number) => n.toFixed(1);
      c.el.style.transform = `translate(${f(lx)}px, ${ly}px)`;
      marcas.push(`<line x1="${f(x0)}" y1="${ly + 18}" x2="${f(c.x)}" y2="${f(c.y)}"/><circle cx="${f(c.x)}" cy="${f(c.y)}" r="3"/>`);
    }
    svg.innerHTML = marcas.join('');
  };
}
/** Seta de força, sempre por cima do desenho. */
export function seta(de: THREE.Vector3, ate: THREE.Vector3, raio: number, cor = 0xd6281e): THREE.Group {
  const g = new THREE.Group(), d = ate.clone().sub(de), L = d.length(), ponta = Math.min(raio * 4, L * 0.5);
  const mat = new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true });
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, L - ponta, 16), mat), bico = new THREE.Mesh(new THREE.ConeGeometry(raio * 2.4, ponta, 20), mat);
  haste.position.y = (L - ponta) / 2; bico.position.y = L - ponta / 2;
  haste.renderOrder = bico.renderOrder = 10;
  g.add(haste, bico); g.position.copy(de); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return g;
}
