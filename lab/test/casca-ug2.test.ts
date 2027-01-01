// P68 · Os encaixes que o script do Blender usa (dados/casca-ug2-encaixes.json) são os mesmos das páginas de freio, suspensão e direção.
// Para regravar depois de mudar um fato: GRAVAR=1 npx vitest run test/casca-ug2.test.ts, e rodar de novo ref/blender/casca_ug2.py.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { createHash } from 'node:crypto';
// @ts-expect-error idem
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import cameras from '../../dados/casca-ug2-cameras.json';
import manifesto from '../../dados/fotos-ug2.json';
import { valor } from '../src/parametros';
import { referencias } from '../src/pecas/freio-d';
import { refFreioT } from '../src/pecas/freio-t';
import { CURSO_PARADA, estadoSusp, quadroDe } from '../src/pecas/susp-viva';
import { ACABAMENTOS, CORES } from '../src/ui/moto-cores';
import { bytesDoGlb } from './apoio/ler-glb';
import { daFoto, FOTO_A, FOTO_L, FOTOS } from '../src/ui/moto-foto';

const ARQ = new URL('../../dados/casca-ug2-encaixes.json', import.meta.url), PUB = '../public/';
const GRAVAR = !!(globalThis as unknown as { process: { env: Record<string, string> } }).process.env.GRAVAR;
const arred = (x: unknown): unknown => typeof x === 'number' ? Math.round(x * 1e5) / 1e5 + 0 : Array.isArray(x) ? x.map(arred) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, arred(v)])) : x;

function encaixes() {
  const d = referencias(), t = refFreioT(), e = estadoSusp(CURSO_PARADA), m = (p: readonly number[]) => p.map((v) => v / 1000);
  const quadro = (a: 'amortecedor' | 'balanca' | 'quadro', anda?: 'quadro' | 'balanca') => { const q = quadroDe(a, e, anda); return { x: q.x, y: q.y, z: q.z, o: m(q.o) }; };
  return arred({
    entreEixos: valor('moto.entre_eixos'), raioT: valor('pneu.t.raio'), raioD: valor('pneu.d.raio'),
    freioD: { x: d.t, y: d.c, z: [0, d.lado, 0], disco: [d.eixoRoda[0], d.yDisco, d.eixoRoda[2]], pinca: d.centroPinca, mestre: d.mestre },
    freioT: { x: [-t.t[0], 0, -t.t[2]], y: t.c, z: [0, t.lado, 0], disco: [t.eixo[0], t.yDisco, t.eixo[2]], pinca: t.centroPinca },
    garfo: { distancia: valor('garfo.distancia_tubos'), haste: valor('garfo.diametro_tubo'), caster: valor('dir.caster'), trail: valor('dir.trail') },
    amortecedor: quadro('amortecedor'), balanca: quadro('balanca'), quadroSusp: quadro('quadro'), eixoSusp: m(e.eixo), comprimentoAmortecedor: e.L / 1000,
  });
}

it('encaixes da casca nova iguais aos das páginas', () => {
  const a = encaixes();
  if (GRAVAR) writeFileSync(ARQ, JSON.stringify(a, null, 1) + '\n');
  expect(JSON.parse(readFileSync(ARQ, 'utf8'))).toEqual(a);
});

describe('casca da UG2 (P68)', () => {
  const b = bytesDoGlb(new URL(`${PUB}pecas/terceiros/ns200-ug2.glb`, import.meta.url)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
  it('traz o crédito da artista e só acabamentos que a página sabe colorir', () => {
    expect(j.asset.copyright).toMatch(/Nicole Rozas.*CC BY-NC 4\.0/);
    const nomes: string[] = j.materials.map((m: { name: string }) => m.name); expect(nomes.filter((n) => !ACABAMENTOS.includes(n))).toEqual([]);
    for (const n of ['pintura', 'protetor', 'faixa_tanque', 'garfo', 'visor', 'led']) expect(nomes).toContain(n);
  });
  it('as quatro cores pintam os mesmos pedaços, e todos existem na casca', () => {
    const nomes = new Set(j.materials.map((m: { name: string }) => m.name)), partes = Object.keys(CORES.vermelha.partes).sort();
    for (const c of Object.values(CORES)) expect(Object.keys(c.partes).sort()).toEqual(partes); expect(partes.filter((p) => !nomes.has(p))).toEqual([]);
  });
  it('as fotos são as registradas, com a mesma soma, e nenhuma está sem registro', () => {
    const errada = manifesto.fotos.filter((f) => createHash('sha256').update(readFileSync(new URL(PUB + f.arquivo, import.meta.url))).digest('hex') !== f.sha256); expect(errada).toEqual([]);
    expect(readdirSync(new URL(`${PUB}pecas/ug2/`, import.meta.url)).map((n: string) => `pecas/ug2/${n}`).sort()).toEqual(manifesto.fotos.map((f) => f.arquivo).sort());
  });
  it('as quatro fotos de conferência são as separadas antes, e passam na regra escrita em docs/margens.md', () => {
    const sep = FOTOS.filter((f) => f.conferencia); expect(sep.map((f) => `pecas/ug2/${f.id}.png`)).toEqual(manifesto.fotos.filter((f) => f.uso === 'conferencia').map((f) => f.arquivo).sort());
    const antiga: Record<string, number> = cameras.iouAntigaNaConferencia; expect(sep.reduce((s, f) => s + f.iou, 0) / sep.length).toBeGreaterThanOrEqual(0.9);
    for (const f of sep) { expect(f.iou, f.id).toBeGreaterThanOrEqual(0.87); expect(f.iou, f.id).toBeGreaterThan(antiga[f.id]); }
  });
  it('a câmera da página cai no mesmo pixel que a do script', () => {
    // Os eixos das rodas na foto do lado direito: conta de `projetar` (ref/casca/camera_fotos.py), à parte da que a página usa.
    for (const f of FOTOS) for (const P of [[0, 0, 0.307], [1.363, 0, 0.296], [0.9, 0.4, 1.0]]) {
      const [az, el, ro] = f.c.map((x) => (x * Math.PI) / 180), [d, s, cx, cy] = f.c.slice(3), Q = [P[0] - 0.66, P[1], P[2] - 0.58], u = -Math.sin(az) * Q[0] + Math.cos(az) * Q[1];
      const w = -Math.sin(el) * (Math.cos(az) * Q[0] + Math.sin(az) * Q[1]) + Math.cos(el) * Q[2], z = d / (d - (Math.cos(el) * (Math.cos(az) * Q[0] + Math.sin(az) * Q[1]) + Math.sin(el) * Q[2]));
      const alvo = [cx + s * z * (u * Math.cos(ro) + w * Math.sin(ro)), cy - s * z * (w * Math.cos(ro) - u * Math.sin(ro))];
      const k = daFoto(f.c), V = P.map((x, i) => x - k.pos[i]), dir = [0, 1, 2].map((i) => k.cima[(i + 1) % 3] * k.frente[(i + 2) % 3] - k.cima[(i + 2) % 3] * k.frente[(i + 1) % 3]), em = (e: number[]) => V.reduce((t, x, i) => t + x * e[i], 0);
      const foco = FOTO_A / 2 / Math.tan((k.fov * Math.PI) / 360), fundo = -em(k.frente);
      expect(FOTO_L / 2 - k.dx + (foco * em(dir)) / fundo, f.id).toBeCloseTo(alvo[0], 4); expect(FOTO_A / 2 - k.dy - (foco * em(k.cima)) / fundo, f.id).toBeCloseTo(alvo[1], 4);
    }
  });
});
