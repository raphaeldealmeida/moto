// P120: o endereço que guarda a visão da moto inteira. Ida e volta (visão → texto → visão), endereço estragado e a rota que continua a mesma.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { describe, expect, it } from 'vitest';
import { bytesDoGlb } from './apoio/ler-glb';
import { enderecoForaDaqui, lerRota } from '../src/modulos';
import { pecasDeDentro } from '../src/pecas/por-dentro';
import { CORES } from '../src/ui/moto-cores';
import { FOTOS } from '../src/ui/moto-foto';
import { donoPerto, pedacosDe } from '../src/ui/moto-pedacos';
import { escreverVisao, lerVisao, LONGE, padrao, PERTO, REGIOES, VISTAS, type Foco, type P3, type Visao } from '../src/ui/moto-visao';
import { v3 } from '../src/ui/tres';

const nomes = { cores: Object.keys(CORES), fotos: FOTOS.map((f) => f.id), pecas: pecasDeDentro().map((g) => g.id) };
const sem = padrao(false, false), com = padrao(true, true), longe = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ler = (t: string, base = sem) => lerVisao(t, base, nomes);
/** Vai e volta pelo endereço inteiro, como na página: escreve depois da rota, lê a rota, lê a visão. */
function volta(v: Visao, base: Visao, peca?: string) {
  const t = escreverVisao(v, base), hash = `#MOTO${peca ? `/${peca}` : ''}${t && `?${t}`}`, r = lerRota(hash); expect(r.id).toBe('MOTO'); expect(r.arg).toBe(peca);
  expect(encodeURI(t), 'nada que o navegador ou o programa de mensagem precise trocar').toBe(t); const w = r.visao ? lerVisao(r.visao, base, nomes) : base; expect(w, hash).not.toBeNull(); return { t, w: w! };
}
function igual(w: Visao, v: Visao) {
  expect({ ...w, camera: null, foco: null }).toEqual({ ...v, camera: null, foco: null }); expect(!w.camera).toBe(!v.camera);
  if (v.camera) { expect(longe(w.camera!.pos, v.camera.pos)).toBeLessThan(0.001); expect(longe(w.camera!.alvo, v.camera.alvo)).toBeLessThan(0.001); }
  if (typeof v.foco === 'string' || 'perto' in v.foco) expect(w.foco).toEqual(v.foco); else { const f = w.foco as { p: P3; peca?: string }; expect(f.peca).toBe(v.foco.peca); expect(longe(f.p, v.foco.p)).toBeLessThan(0.001); }
}

describe('ida e volta', () => {
  const camera = { pos: [1.23456789, -0.98765432, 0.61803399] as P3, alvo: [0.71828183, 0.00001, 0.31415927] as P3 };
  it.each<[string, Visao, Visao, string?]>([
    ['montada, girada', { ...sem, vista: null, camera }, sem],
    ['outra cor, de um botão de vista', { ...sem, cor: 'preta', vista: 'dir', camera }, sem],
    ['por dentro, separada e mais transparente', { ...sem, modo: 'pecas', sep: 0.35, transp: 0.15, vista: null, camera }, sem],
    ['ver o motor de perto, sem esconder', { ...sem, foco: { perto: 'motor' }, vista: 'motor', esconder: false, camera }, sem],
    ['foco num ponto da casca', { ...sem, foco: { p: [0.51234567, -0.17654321, 0.4] }, vista: null, camera }, sem],
    ['foco numa peça de dentro', { ...sem, modo: 'pecas', foco: { p: [0.5, -0.1, 0.4], peca: 'u15.1' }, vista: null, camera }, sem],
    ['peça em destaque, girada', { ...com, camera }, com, 'u17.5'],
    ['peça em destaque, montada', { ...com, sep: 0, camera }, com, 'u17.5'],
    ['peça em destaque, toda separada, escondendo', { ...com, sep: 1, transp: 0, esconder: true, camera }, com, 'u17.5'],
    ['peça em destaque, só a moto, sem foco', { ...com, modo: 'moto', cor: 'cinza', foco: 'nao', vista: 'cima', camera }, com, 'u17.5'],
    ['comparando com a foto', { ...sem, cor: 'branca', foto: 'giro-07' }, sem],
    ['comparando, com peça', { ...com, foto: 'giro-03' }, com, 'u17.5'],
  ])('%s', (_, v, base, peca) => { const { t, w } = volta(v, base, peca); igual(w, v); expect(escreverVisao(w, base), 'reescrever o que foi lido não muda o endereço').toBe(t); });

  it('mil visões sorteadas, com e sem peça', () => {
    let s = 7; const r = () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff, um = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)], p = (): P3 => [r() * 2 - 0.3, r() - 0.5, r() * 1.2]; let maior = 0;
    for (let i = 0; i < 1000; i++) {
      const peca = r() < 0.5 ? um(nomes.pecas) : undefined, base = peca ? com : sem, alvo = p(), az = r() * 6.28, el = r() * 3 - 1.5, d = PERTO + r() * (LONGE - PERTO), pos: P3 = [alvo[0] + d * Math.cos(el) * Math.cos(az), alvo[1] + d * Math.cos(el) * Math.sin(az), alvo[2] + d * Math.sin(el)];
      const foco: Foco = um<Foco>(['tela', peca ? 'nao' : 'tela', { perto: um(REGIOES).id }, { p: p() }, { p: p(), peca: um(nomes.pecas) }]);
      const v: Visao = { camera: { pos, alvo }, modo: um(['moto', 'pecas'] as const), cor: um(nomes.cores) as Visao['cor'], sep: Math.round(r() * 100) / 100, transp: Math.round(r() * 20) / 20, esconder: r() < 0.5, foco, vista: um([null, ...VISTAS.map(([id]) => id)]), foto: null };
      const { t, w } = volta(v, base, peca); igual(w, v); expect(escreverVisao(w, base)).toBe(t); maior = Math.max(maior, t.length);
    }
    expect(maior).toBeLessThan(200);
  });

  it('a câmera lida fica onde está: o controle de giro não a empurra, nem nos limites de aproximação', () => {
    for (const d of [PERTO, 0.9, LONGE]) for (const [, , az, el] of VISTAS) {
      const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, alvo: P3 = [0.67123, 0.01234, 0.55555], pos: P3 = [alvo[0] + d * Math.cos(e) * Math.cos(a), alvo[1] + d * Math.cos(e) * Math.sin(a), alvo[2] + d * Math.sin(e)];
      const { w } = volta({ ...sem, vista: null, camera: { pos, alvo } }, sem), c = new THREE.PerspectiveCamera(32, 1.5, 0.01, 50), o = new OrbitControls(c, null); o.enableDamping = true; o.minDistance = PERTO; o.maxDistance = LONGE;
      c.position.copy(v3(w.camera!.pos)); o.target.copy(v3(w.camera!.alvo)); for (let i = 0; i < 300; i++) o.update(); expect(c.position.distanceTo(v3(pos))).toBeLessThan(0.001); expect(o.target.distanceTo(v3(alvo))).toBeLessThan(0.001);
      for (const aspecto of [0.5, 1, 2.2]) { c.aspect = aspecto; c.updateProjectionMatrix(); c.updateMatrixWorld(); const m = v3(alvo).project(c); expect(Math.hypot(m.x, m.y), 'o mesmo ponto no centro, em qualquer janela').toBeLessThan(0.01); }
    }
  });
});

describe('o que já existia', () => {
  it('a tela como abre não põe nada no endereço', () => { expect(escreverVisao(sem, sem)).toBe(''); expect(escreverVisao(com, com)).toBe(''); });
  it('a rota e a peça são as mesmas, com ou sem visão', () => {
    expect(lerRota('#MOTO')).toEqual({ id: 'MOTO' }); expect(lerRota('#MOTO/u17.5')).toEqual({ id: 'MOTO', arg: 'u17.5' }); expect(lerRota('#CAT/ug2/prancha-12/3')).toEqual({ id: 'CAT', arg: 'ug2/prancha-12/3' });
    expect(lerRota('#moto/u17.5?sep=1')).toEqual({ id: 'MOTO', arg: 'u17.5', visao: 'sep=1' }); expect(lerRota('#MOTO?')).toEqual({ id: 'MOTO' });
  });
  it('o endereço antigo do laboratório leva a visão junto', () => expect(enderecoForaDaqui('#MOTO?modo=dentro', 'lab', '/moto/lab/')).toBe('/moto/pecas/#MOTO?modo=dentro'));
});

describe('endereço estragado abre a tela normal', () => {
  const boa = 'modo=dentro&sep=0.35&foco=0.5,-0.1,0.4&peca=u15.1&cam=0.9,-1.1,0.62&alvo=0.72,0,0.4';
  it('a boa é lida, também com a vírgula trocada por %2C', () => { expect(ler(boa)).not.toBeNull(); expect(ler(boa.replaceAll(',', '%2C'))).toEqual(ler(boa)); });
  it.each([
    '', '?', '&', 'x', 'cam', 'cam=', 'nada=1', 'modo=dentro&', 'modo=dentro&modo=moto', 'modo=voando', 'cor=rosa', 'cor=constructor', 'sep=1.01', 'sep=-0.1', 'sep=NaN', 'sep=1e-1', 'transp=Infinity', 'transp=2', 'esconder=talvez', 'foto=giro-99', 'vista=lua', '%', '%E0%A4%A',
    'foco=1,2', 'foco=99,0,0', 'foco=<img src=x onerror=alert(1)>', 'peca=u15.1', 'foco=motor&peca=u15.1', 'foco=0.5,0,0.4&peca=nao.existe',
    'cam=0.9,-1.1,0.62', 'alvo=0.72,0,0.4', 'cam=0.9,-1.1&alvo=0.72,0,0.4', 'cam=0.9,,0.62&alvo=0.72,0,0.4', 'cam=a,b,c&alvo=0.72,0,0.4', 'cam=0.72,0,0.4&alvo=0.72,0,0.4', 'cam=0.72,0,0.45&alvo=0.72,0,0.4', 'cam=9,0,0.4&alvo=0.72,0,0.4', 'cam=999,0,0&alvo=998,0,0',
  ])('"%s"', (t) => expect(ler(t)).toBeNull());
  it('cortada em qualquer ponto, nunca dá erro, e o que passa está dentro dos limites', () => {
    for (let i = 0; i < boa.length; i++) { const v = ler(boa.slice(0, i)); if (v?.camera) { const d = longe(v.camera.pos, v.camera.alvo); expect(d).toBeGreaterThan(PERTO - 0.002); expect(d).toBeLessThan(LONGE + 0.002); } }
  });
  it('visão fora do limite não é escrita: a página nunca faz um endereço que ela mesma recusa', () => expect(escreverVisao({ ...sem, vista: null, camera: { pos: [30, 0, 0], alvo: [28, 0, 0] } }, sem)).toBe(''));
});

it('a peça tocada é achada de novo só pelo ponto, arredondado em 0,1 mm, na casca publicada', async () => {
  const b = bytesDoGlb(new URL('../public/pecas/terceiros/ns200-ug2.glb', import.meta.url)), g = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, ''), l: THREE.Mesh[] = [];
  g.scene.rotation.y = Math.PI / 2; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.acabamento = (o.material as THREE.Material).name; l.push(o); } });
  const P = pedacosDe(l), mira = new THREE.Raycaster(); for (const m of l) (m.material as THREE.Material).side = THREE.FrontSide; let certos = 0, todos = 0, pior = 0;
  for (const [, , az, el] of VISTAS) for (let i = -3; i <= 3; i += 2) for (let j = -1; j <= 1; j += 2) {   // toques de verdade: raios a partir das vistas prontas
    const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, olho = v3([0.67 + 3 * Math.cos(e) * Math.cos(a), 3 * Math.cos(e) * Math.sin(a), 0.55 + 3 * Math.sin(e)]), alvo = v3([0.67 + i * 0.2 * Math.abs(Math.sin(a)), i * 0.05 * Math.abs(Math.cos(a)), 0.55 + j * 0.25]);
    mira.set(olho, alvo.sub(olho).normalize()); const q = mira.intersectObjects(l, false)[0]; if (!q) continue;
    const dono = P.dono[((q.object as THREE.Mesh).geometry as THREE.BufferGeometry).getAttribute('pedaco').getX(q.face!.a)], p = new THREE.Vector3(...q.point.toArray().map((x) => +x.toFixed(4))), t = performance.now(); todos++; if (donoPerto(l, P, p) === dono) certos++; pior = Math.max(pior, performance.now() - t);
  }
  console.log(`${certos} de ${todos} toques, até ${Math.round(pior)} ms`); expect(todos).toBeGreaterThan(40); expect(certos / todos).toBeGreaterThan(0.97);
});
