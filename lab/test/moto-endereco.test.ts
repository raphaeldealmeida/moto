// P120: a página da moto inteira de verdade (ui/moto.ts), com as malhas publicadas, num DOM mínimo e com o desenho de mentira: mexer, esperar a cena parar,
// pegar o endereço, abrir de novo e comparar a cena peça por peça. O que aparece na tela fica para tests/moto-endereco.mjs, no Chrome.
import * as THREE from 'three';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { bytesDoGlb } from './apoio/ler-glb';
import { Documento, No } from './apoio/dom-minimo';
import { lerRota } from '../src/modulos';

/** O último quadro desenhado, e a trava que segura as malhas de dentro. */
const P = vi.hoisted(() => ({ cena: null as unknown, camera: null as unknown, doc: null as unknown, solta: Promise.resolve() as Promise<void> }));
vi.mock('three', async (original) => {
  const T = await original<typeof THREE>();
  class WebGLRenderer { domElement = (P.doc as Documento).createElement('canvas'); shadowMap = {}; setPixelRatio() { /* nada */ } setSize() { /* nada */ } dispose() { /* nada */ } render(cena: unknown, camera: unknown) { P.cena = cena; P.camera = camera; (cena as THREE.Scene).updateMatrixWorld(); (camera as THREE.Camera).updateMatrixWorld(); } }
  class PMREMGenerator { fromScene() { return { texture: new T.Texture() }; } }
  return { ...T, WebGLRenderer, PMREMGenerator };
});
vi.mock('../src/ui/leitor-glb', async () => {
  const { GLTFLoader: Leitor } = await import('three/examples/jsm/loaders/GLTFLoader.js'), lidos = new Map<string, Promise<THREE.Group>>();
  const ler = (u: string) => { let p = lidos.get(u); if (!p) { const b = bytesDoGlb(new URL(`../public${u}`, import.meta.url)); lidos.set(u, p = new Leitor().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, '').then((g) => g.scene)); } return p; };
  class GLTFLoader { async loadAsync(u: string) { if (u.includes('/moto/')) await P.solta; return { scene: (await ler(u)).clone() }; } load(u: string, f: (g: unknown) => void, _: unknown, erro: (e: unknown) => void) { this.loadAsync(u).then(f).catch((e) => { console.error(e); erro(e); }); } }
  return { GLTFLoader };
});

let relogio = 1000, fila: (() => void)[] = [], trocas = 0, copiado: string | null = null, podeCopiar = true;
const doc = new Documento(), lugar = { hash: '', get href() { return `https://exemplo.test/moto/pecas/${this.hash}`; } };
let montarMoto: typeof import('../src/ui/moto').montarMoto;
beforeAll(async () => {
  P.doc = doc; class Nada { observe() { /* nada */ } disconnect() { /* nada */ } }
  for (const [k, v] of Object.entries({ document: doc, window: globalThis, location: lugar, scrollX: 0, scrollY: 0, scrollTo: () => { /* nada */ }, devicePixelRatio: 1, MutationObserver: Nada, ResizeObserver: Nada, matchMedia: () => ({ matches: false }), requestAnimationFrame: (f: () => void) => { fila.push(f); return 1; },
    history: { state: null, replaceState: (_: unknown, __: string, u: string) => { trocas++; lugar.hash = u; } }, navigator: { clipboard: { writeText: async (t: string) => { if (!podeCopiar) throw new Error('sem permissão'); copiado = t; } } } })) vi.stubGlobal(k, v);
  vi.spyOn(performance, 'now').mockImplementation(() => relogio); montarMoto = (await import('../src/ui/moto')).montarMoto;
}, 100000);

const quadros = (n: number) => { for (let i = 0; i < n; i++) { relogio += 16; const f = fila; fila = []; f.forEach((x) => x()); } };
/** Até a cena parar e o endereço ser escrito (a inércia do giro leva uns 2 s). */
const parar = () => quadros(400);
class Tela {
  constructor(readonly secao: No) {}
  q = (s: string) => { const e = this.secao.querySelector(s); if (!e) throw new Error(`falta ${s}`); return e; };
  get palco() { return this.q('.palco-moto'); } get tela() { return this.q('canvas'); } clicar(s: string) { this.q(s).click(); }
  regua(k: string, v: number) { const e = this.q(`[data-k="${k}"]`); e.value = String(v); e.disparar('input'); }
  arrastar(dx: number, dy: number) { const c = this.tela; c.disparar('pointerdown', { clientX: 300, clientY: 300, pageX: 300, pageY: 300 }); for (let i = 1; i <= 5; i++) { c.disparar('pointermove', { clientX: 300 + (dx * i) / 5, clientY: 300 + (dy * i) / 5, pageX: 300 + (dx * i) / 5, pageY: 300 + (dy * i) / 5 }); quadros(1); } c.disparar('pointerup', { clientX: 300 + dx, clientY: 300 + dy }); c.disparar('pointerleave'); }   // sem sair, a peça em destaque fica brilhando debaixo do ponteiro
  tocarDuasVezes(x: number, y: number) { for (let i = 0; i < 2; i++) { this.tela.disparar('pointerdown', { clientX: x, clientY: y, pageX: x, pageY: y }); this.tela.disparar('pointerup', { clientX: x, clientY: y }); quadros(3); } }
}
async function abrir(hash: string, quadro: [number, number] = [1000, 620], ateChegar = true): Promise<Tela> {
  lugar.hash = hash; const r = lerRota(hash), secao = doc.createElement('section'); doc.body.filhos = []; quadros(1); fila = []; secao.tamanho = quadro; doc.body.append(secao); montarMoto(secao as unknown as HTMLElement, r.arg, r.visao); const t = new Tela(secao); quadros(2); if (ateChegar) await chegar(t); return t;
}
async function chegar(t: Tela) { for (let i = 0; i < 4000 && (/Carregando a moto/.test(t.secao.textContent) || !casca() || t.palco.dataset.dentro === 'chegando'); i++) { await new Promise((r) => setTimeout(r, 5)); quadros(1); } expect(casca(), 'a casca chegou').toBe(true); expect(t.palco.dataset.dentro).not.toBe('chegando'); parar(); }
const casca = () => { let tem = false; (P.cena as THREE.Scene | null)?.traverse((o) => { tem ||= !!((o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined)?.getAttribute?.('pedaco'); }); return tem; };
const camera = () => { const c = P.camera as THREE.PerspectiveCamera; return { pos: c.position.clone(), giro: c.quaternion.clone(), fov: c.fov }; };
/** Tudo o que decide a imagem, menos a câmera: lugar, visibilidade e material de cada objeto, e o que sumiu da casca. */
function cena() {
  const r: string[] = [], n = (x: number) => x.toFixed(3);
  (P.cena as THREE.Scene).traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial & THREE.ShaderMaterial | undefined, some = m?.uniforms?.some?.value as THREE.DataTexture | undefined; r.push([o.type, o.visible, ...o.position.toArray().map(n), (o as THREE.Mesh).geometry?.getAttribute('position')?.count, m && [m.type, m.color?.getHexString(), m.emissive?.getHexString(), n(m.opacity), m.transparent, m.depthWrite, m.uniforms?.opacidade?.value], some && (some.image.data as Uint8Array).reduce((s, x, i) => (x < 255 ? `${s} ${i}:${x}` : s), '')].join('|')); }); return r;
}
/** O que se vê em volta do desenho: textos, botões apertados, réguas. */
const emVolta = (t: Tela) => ({ html: t.secao.innerHTML.replace(/data-(camera|dentro)="[^"]*"/g, ''), op: t.q('[data-k="op"]').value, ex: t.q('[data-k="ex"]').value });
async function idaEVolta(t: Tela) {
  parar(); const hash = lugar.hash, a = { cam: camera(), cena: cena(), volta: emVolta(t) }, u = await abrir(hash), b = { cam: camera(), cena: cena(), volta: emVolta(u) };
  expect(lugar.hash, 'abrir não muda o endereço').toBe(hash); expect(b.cam.pos.distanceTo(a.cam.pos), hash).toBeLessThan(0.001); expect(b.cam.giro.angleTo(a.cam.giro)).toBeLessThan(0.002); expect(b.cam.fov).toBeCloseTo(a.cam.fov, 6);
  expect(b.cena.filter((x, i) => x !== a.cena[i]).slice(0, 3), hash).toEqual([]); expect(b.cena.length).toBe(a.cena.length); expect(b.volta).toEqual(a.volta); return { hash, u };
}

describe('ida e volta na página', () => {
  it('#MOTO sem mexer: o endereço não muda', async () => { const antes = trocas; await abrir('#MOTO'); expect(lugar.hash).toBe('#MOTO'); expect(trocas).toBe(antes); });
  it('#MOTO/<peça> sem mexer: o endereço não muda', async () => { const antes = trocas; await abrir('#MOTO/u17.5'); expect(lugar.hash).toBe('#MOTO/u17.5'); expect(trocas).toBe(antes); });
  it('girada, com outra cor; girar troca o endereço uma vez só, quando para', async () => { const t = await abrir('#MOTO'); t.clicar('[data-cor="preta"]'); const antes = trocas; t.arrastar(160, 40); parar(); expect(trocas).toBe(antes + 1); const { hash } = await idaEVolta(t); expect(hash).toMatch(/^#MOTO\?cor=preta&cam=[-\d.,]+&alvo=[-\d.,]+$/); });
  it('por dentro, separada, do lado direito', async () => { const t = await abrir('#MOTO'); t.clicar('[data-modo="pecas"]'); await chegar(t); t.regua('ex', 0.35); t.regua('op', 0.2); t.clicar('[data-vista="dir"]'); const { hash } = await idaEVolta(t); expect(hash).toMatch(/modo=dentro&sep=0.35&transp=0.2&vista=dir&cam=/); });
  it('ver o motor de perto e girar: some o mesmo que sumia', async () => { const t = await abrir('#MOTO'); t.clicar('[data-perto="motor"]'); const um = await idaEVolta(t); expect(um.hash).toContain('foco=motor&vista=motor'); expect(um.u.q('[data-perto="motor"]').getAttribute('aria-pressed')).toBe('true'); um.u.arrastar(120, 0); const dois = await idaEVolta(um.u); expect(dois.hash).not.toContain('vista='); });
  it('dois cliques na casca: e girar 90°: a peça tocada, que dali taparia a si mesma, continua à vista; e no disco da roda', async () => { for (const [x, y] of [[500, 300], [700, 420], [255, 397]]) { const t = await abrir('#MOTO'); t.clicar('[data-vista="dir"]'); parar(); t.tocarDuasVezes(x, y); parar(); t.arrastar(150, 0); const { hash } = await idaEVolta(t); expect(hash, `${x}, ${y}`).toContain('foco='); } });
  it('dois cliques numa peça de dentro', async () => { const t = await abrir('#MOTO'); t.clicar('[data-modo="pecas"]'); await chegar(t); t.clicar('[data-vista="dir"]'); parar(); t.tocarDuasVezes(500, 380); t.tela.disparar('click', { clientX: 500, clientY: 380 }); const { hash } = await idaEVolta(t); expect(hash).toMatch(/foco=[-\d.,]+&peca=/); });
  it.each([['u17.5', 0], ['u15.1', 1], ['u17.5', 0.3]])('%s em destaque, separação %f, girada', async (id, f) => { const t = await abrir(`#MOTO/${id}`); t.regua('ex', f); t.arrastar(-90, 30); const { hash } = await idaEVolta(t); expect(hash.startsWith(`#MOTO/${id}?`)).toBe(true); });
  it('em destaque, bem de perto: mudar a transparência não empurra a câmera', async () => { const t = await abrir('#MOTO/u17.5'); for (let i = 0; i < 25; i++) { t.tela.disparar('wheel', { clientX: 500, clientY: 310, deltaY: -100, deltaMode: 0 }); quadros(3); } parar(); const c = camera().pos; t.regua('op', 0.5); parar(); expect(camera().pos.distanceTo(c)).toBeLessThan(0.001); await idaEVolta(t); });
  it('comparando com a foto, sem e com peça', async () => { for (const h of ['#MOTO', '#MOTO/u17.5']) { const t = await abrir(h); t.clicar('[data-compara]'); t.clicar('[data-passo="1"]'); const { hash, u } = await idaEVolta(t); expect(hash).toBe(`${h}?foto=giro-04`); u.q('.moto-passa').querySelector('[data-compara]')!.click(); parar(); expect(lugar.hash).not.toContain('foto='); } });
});

describe('abrir', () => {
  it('as malhas chegam depois, e a câmera do endereço não anda', async () => {
    const t0 = await abrir('#MOTO/u15.1'); t0.regua('ex', 0.6); t0.arrastar(60, 20); parar(); const hash = lugar.hash; let solta = () => { /* nada */ }; P.solta = new Promise((r) => { solta = r; });
    const t = await abrir(hash, [1000, 620], false); quadros(60); const antes = camera().pos; solta(); P.solta = Promise.resolve(); await chegar(t); expect(camera().pos.distanceTo(antes)).toBeLessThan(0.0001); expect(lugar.hash).toBe(hash);
  });
  it('janela de outra proporção: o mesmo ponto no centro', async () => {
    const hash = '#MOTO?modo=dentro&foco=motor&cam=0.9,-1.1,0.62&alvo=0.72,0,0.4'; for (const q of [[1000, 620], [374, 343], [2000, 500]] as [number, number][]) { await abrir(hash, q); const c = P.camera as THREE.PerspectiveCamera, p = new THREE.Vector3(0, 0.4, -0.72).project(c); expect(Math.hypot(p.x, p.y)).toBeLessThan(0.001); expect(c.aspect).toBeCloseTo(q[0] / q[1]); expect(lugar.hash).toBe(hash); }
  });
  it('endereço estragado: a tela normal, e o endereço volta ao limpo', async () => {
    for (const [h, ruins] of [['#MOTO', ['modo=dentro&cam=0,0,0&alvo=0,0,0', '%E0%A4']], ['#MOTO/u17.5', ['sep=7&modo=moto']]] as const) { await abrir(h); const a = { c: camera().pos, e: cena() }; for (const ruim of ruins) { await abrir(`${h}?${ruim}`); expect(camera().pos.distanceTo(a.c), ruim).toBeLessThan(1e-9); expect(cena()).toEqual(a.e); expect(lugar.hash).toBe(h); } }
  });
  it('quem já foi para outra página não tem o endereço trocado', async () => { const t = await abrir('#MOTO'); t.arrastar(50, 0); lugar.hash = '#CAT/lista'; parar(); expect(lugar.hash).toBe('#CAT/lista'); lugar.hash = '#MOTO/u17.5'; t.arrastar(50, 0); parar(); expect(lugar.hash).toBe('#MOTO/u17.5'); });
});

describe('Copiar link desta visão', () => {
  it('copia o endereço da visão de agora, mesmo no meio do voo, e avisa', async () => {
    const t = await abrir('#MOTO'); t.clicar('[data-vista="tras"]'); quadros(3); t.clicar('.moto-copia-b'); const meio = lugar.hash; expect(meio).toContain('vista=tras'); await new Promise((r) => setTimeout(r)); expect(copiado).toBe(lugar.href); expect(t.q('.moto-aviso').textContent).toBe('Link copiado'); parar(); expect(lugar.hash, 'onde o voo chega').toBe(meio);
  });
  it('sem permissão, mostra o endereço já selecionado; Esc fecha', async () => {
    podeCopiar = false; const t = await abrir('#MOTO'); t.clicar('[data-vista="esq"]'); parar(); t.clicar('.moto-copia-b'); await new Promise((r) => setTimeout(r)); podeCopiar = true; const caixa = t.q('.moto-endereco'), i = caixa.querySelector('input')!;
    expect(caixa.hidden).toBe(false); expect(i.value).toBe(lugar.href); expect(i.selecionado).toBe(true); t.clicar('[data-vista="dir"]'); parar(); expect(i.value, 'acompanha a visão enquanto aberta').toBe(lugar.href); i.disparar('keydown', { key: 'Escape' }); expect(caixa.hidden).toBe(true);
  });
});
