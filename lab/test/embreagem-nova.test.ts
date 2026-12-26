// P63.3: a conta, os giros, o separar e a colisão do trem de força no molde. As regras comuns estão em sistema.test.ts; as peças da embreagem, em embreagem3d.test.ts.
import { describe, expect, it } from 'vitest';
import { cadeiaTorque, interpolar } from '../src/modelos/trem';
import { capacidade } from '../src/modelos/embreagem';
import { curvaTorque, entradaEmbreagem, trem, valor } from '../src/parametros';
import { CORRENTE_OK, caixaDe, girada, SOLIDAS } from './embreagem-apoio';
import { FINAL, PRIMARIA, relacao, type Marcha, type Par } from '../src/pecas/cambio-viva';
import { AMPLIA, afastamento, aperto, deslocar, LADO, PECAS_EMBREAGEM } from '../src/pecas/embreagem';
import { grafo } from '../src/pecas/grafo';
import { AMPLIA_GASTO, brilhoDoCaminho, CAMINHO, caminhoAceso, escorregao, GASTO, lados, leituras, MASSA, molasAcesas, Movimento, Nm, RAIO_RODA, situacao, valorDaPeca, VOLTA_DA_FORCA } from '../src/ui/embreagem/conta';
import { DEFINICAO, PASSOS, VOLTAS } from '../src/ui/embreagem/definicao';
import { NOMES } from '../src/ui/embreagem/nomes';
import { partesSimples, pintar, re, TINTAS } from '../src/ui/embreagem/pecas';
import { naEmbreagem, noTrem, type FocoE } from '../src/ui/embreagem/separar';
import { penetra, solido, type P, type Solido } from './glb';

const T = trem(), curva = curvaTorque(), e013 = entradaEmbreagem(), RAD = Math.PI / 180, O: P = [0, 0, 0];
const posto = (m: Partial<Movimento> & { marcha?: Marcha }) => { const x = new Movimento(); if (m.marcha !== undefined) x.engata(m.marcha); Object.assign(x, { rpm: m.rpm ?? 3000, manete: m.manete ?? 0 }); x.wCubo = (x.rpm * Math.PI) / 30 / T.primaria; return x; };

/** Quem atravessa quem na embreagem: `u` do separar, `afast` do platô (m), e quanto o lado do câmbio está girado contra o do motor. */
// O contorno da faixa do disco de fora desce a 49,8 mm entre os sulcos, por dentro do furo dela (50,8): sobra uma parede sem espessura, que vem de pecas/embreagem.ts e roça a mola anti-trepidação só no desenho.
const DE_ANTES = 'faixa_5 × u17.16', prontos = new Map<string, Solido>();
function colisoes(u: number, afast: number, giro = 0, erro: Record<string, P> = {}): string[] {
  const l = SOLIDAS.map((s) => { const k = LADO[s.id] === 'cambio' ? giro : 0, ch = `${s.nome}|${k}`; if (!prontos.has(ch)) prontos.set(ch, solido(girada(s.t, k), 0.06, 3)); const x = erro[s.nome] ?? O; return { ...s, S: prontos.get(ch)!, d: [naEmbreagem(s.id, s.k, u) + 1000 * deslocar(s.id, s.k, afast, 0, re.nF) + x[0], x[1], x[2]] as P }; });
  const out: string[] = []; for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { const A = l[a], B = l[b]; if (A.id === B.id || (afast && [A.id, B.id].includes('u17.10'))) continue; if ((B.id === 'u17.10' ? 0 : penetra(A.S, A.d, B.S, B.d)) + (A.id === 'u17.10' ? 0 : penetra(B.S, B.d, A.S, A.d)) > 4 && `${A.nome} × ${B.nome}` !== DE_ANTES) out.push(`${A.nome} × ${B.nome}`); } return out;
}

describe('trem de força e embreagem no molde (P63.3)', () => {
  it('as leituras são as da versão anterior: mesmas funções, em várias rotações, marchas e posições da manete', () => {
    for (const rpm of [1500, 3000, 8000, 10500]) for (const k of [1, 3, 6] as Par[]) {
      const w = (rpm * Math.PI) / 30, Tm = interpolar(curva, w), c = cadeiaTorque(T, k, Tm, w), l = Object.fromEntries(leituras(posto({ rpm, marcha: k })));
      expect(l['Torque no motor']).toBe(Nm(Tm)); expect(l['Torque na roda']).toBe(Nm(c.torqueRoda)); expect(l['Redução total']).toBe(`${c.reducao.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} : 1`); expect(l['Velocidade']).toMatch(/km\/h$/); expect(VOLTAS(k)).toBeCloseTo(c.reducao, 9);
    }
    for (const m of [0, 0.1, 0.3, 0.55, 0.8, 1]) { const e = posto({ manete: m }).embreagem(); expect(e.ap).toBe(aperto(m)); expect(e.cap).toBeCloseTo(capacidade(e013, e013.x0) * aperto(m), 9); expect(e.folga).toBe(afastamento(m, valor('embreagem.curso_afastamento'))); }
    expect(MASSA).toBe(valor('moto.massa_ordem_de_marcha') + valor('piloto.massa')); expect(RAIO_RODA).toBeCloseTo(valor('pneu.t.raio') * valor('pneu.fator_raio_dinamico'), 12);
    expect(leituras(posto({ marcha: 0 }))[1]).toEqual(['Câmbio', 'neutro']); expect(leituras(posto({ manete: 1 }))[2]).toEqual(['Força no solo', '0 N']);
  });
  it('os giros obedecem às relações, e puxar e soltar a manete para e arrasta o câmbio, sem saltos', () => {
    const m = posto({}); for (let i = 0; i < 600; i++) m.passo(1 / 60); expect(m.voltas.motor / m.voltas.roda).toBeCloseTo(PRIMARIA * relacao(1) * FINAL, 6); expect(m.aSaida).toBeGreaterThan(0); expect(m.aCesta).toBeLessThan(0);
    m.manete = 1; for (let i = 0; i < 400; i++) { const a = m.aEntrada; m.passo(1 / 60); expect(Math.abs(m.aEntrada - a)).toBeLessThan(0.03); } expect(m.wCubo).toBe(0); expect(situacao(m)).toMatch(/^Solta/); expect(lados(m).estado).toBe('parado');
    const torre = ((-m.aEntrada / (120 * RAD)) % 1 + 1) % 1; expect(Math.min(torre, 1 - torre)).toBeLessThan(0.03);          // para com uma torre em cima, no corte
    m.manete = 0.4; let antes = 0; for (let i = 0; i < 900; i++) { m.passo(1 / 60); expect(m.wCubo).toBeGreaterThanOrEqual(antes - 1e-9); antes = m.wCubo; } expect(m.embreagem().junto).toBe(true); expect(lados(m).fracao).toBeCloseTo(1, 9);
    m.manete = 0; m.passo(1 / 60); m.escorrega = 0.7; m.passo(1 / 60); expect(lados(m).fracao).toBeCloseTo(0.7, 9); expect(m.embreagem().patina).toBe(true);
    for (const id of DEFINICAO.pecas) for (const x of [m, posto({ manete: 1 }), posto({ marcha: 0 })]) expect(valorDaPeca(id, x) ?? '', id).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('trocar de marcha não faz o eixo de entrada saltar, e o repouso põe um dedo e uma mola em cima', () => {
    const m = posto({}); for (let i = 0; i < 77; i++) m.passo(1 / 60); const a = m.aEntrada; for (const k of [6, 2, 0, 1] as Marcha[]) { m.engata(k); expect(m.aEntrada).toBeCloseTo(a, 9); }
    const p = m.repouso('mola'), de = { t: m.theta, A: m.aEntrada }; m.girarAte(p.theta, p.A); expect(m.aEntrada).toBeCloseTo(p.A, 9); expect(p.theta - de.t).toBeLessThan(Math.PI / 4 * PRIMARIA + 1e-9); expect(de.A - p.A).toBeLessThan(120 * RAD + 1e-9);
    expect((((-p.A / RAD) % 120) + 120) % 120).toBeCloseTo(60, 6);
  });
  it('a força chega às peças na ordem do caminho, sem voltar atrás, e a das molas também', () => {
    for (let t = 0; t < VOLTA_DA_FORCA - 0.01; t += 0.05) { const c = caminhoAceso(t); CAMINHO.forEach((id, i) => { expect(c[id]).toBeGreaterThanOrEqual(0); if (i) expect(c[id]).toBeLessThanOrEqual(c[CAMINHO[i - 1]]); }); const b = molasAcesas(t); for (let i = 1; i < b.length; i++) expect(b[i]).toBeLessThanOrEqual(b[i - 1] + 1e-9); }
    expect(caminhoAceso(VOLTA_DA_FORCA - 1)['roda.t']).toBe(1); expect(brilhoDoCaminho(VOLTA_DA_FORCA - 1e-6)).toBeCloseTo(0, 3);
  });
  it('nada atravessa nada na embreagem: manete, discos gastos e o separar inteiro; e o teste acusa quando atravessa', () => {
    for (const giro of [0, 0.35, 1.1]) for (const m of [0, 0.7, 1]) expect(colisoes(0, afastamento(m, valor('embreagem.curso_afastamento')) * AMPLIA, giro), `manete ${m}, giro ${giro}`).toEqual([]);
    for (let i = 1; i <= 24; i++) expect(colisoes(i / 24, 0), `separar ${i / 24}`).toEqual([]);
    expect(colisoes(0, 0, 0, { plato: [2, 0, 0] }).length).toBeGreaterThan(0); expect(colisoes(0, 0, 0, { cubo: [0, 0, 6] }).join()).toContain('cubo');
  }, 240000);
  it('o desgaste desenhado é o do limite do manual, ampliado, e cabe na faixa de atrito', () => { expect(GASTO).toBeCloseTo(2.33, 2); expect(GASTO * AMPLIA_GASTO).toBeLessThan(re.nF * re.ef * 1000 * 0.54); });
  it('nenhum grupo salta ao separar, e os grupos do trem não se atravessam no caminho', () => {
    const FOCOS: FocoE[] = ['embreagem', 'trem']; expect(DEFINICAO.separar.map((s) => s.v)).toEqual(FOCOS);
    for (const id of PECAS_EMBREAGEM) { let a = naEmbreagem(id, 0, 0); expect(a).toBe(0); for (let i = 1; i <= 500; i++) { const b = naEmbreagem(id, 0, i / 500); expect(Math.abs(b - a)).toBeLessThan(4); a = b; } }
    const G = caixaDe(); for (const g of G.keys()) { let a = noTrem(g, 0); expect(a).toEqual([0, 0, 0]); for (let i = 1; i <= 500; i++) { const b = noTrem(g, i / 500); expect(Math.max(...b.map((x, k) => Math.abs(x - a[k])))).toBeLessThan(5); a = b; } }
    const atravessa = (u: number, tolera: (p: string) => boolean) => { const l = [...G], out: string[] = []; for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) { const p = `${l[a][0]} × ${l[b][0]}`; if (tolera(p)) continue; const n = penetra(l[a][1], noTrem(l[a][0], u), l[b][1], noTrem(l[b][0], u)) + penetra(l[b][1], noTrem(l[b][0], u), l[a][1], noTrem(l[a][0], u)); if (n > 12) out.push(`${p}: ${n}`); } return out; };
    const montado = new Set(atravessa(0, () => false).map((x) => x.split(':')[0])); CORRENTE_OK(montado);
    for (let i = 1; i <= 20; i++) expect(atravessa(i / 20, (p) => montado.has(p)), `trem ${i / 20}`).toEqual([]);
  }, 240000);
  it('o escorregão previsto é o que acontece: as marcas voltam a se alinhar quando ela prende (passos 5 e 6)', () => {
    for (const [lenta, dura] of [[60, () => 1.7], [100, (m: number, j: boolean) => (m < 0.57 && m > 0.05 && !j ? 26 : 1.7)]] as [number, (m: number, j: boolean) => number][]) {
      const previsto = escorregao(lenta, dura), m = posto({ manete: 1 }); m.lenta = lenta; m.wCubo = 0; m.travado = false; const antes = m.aEntrada - m.aCesta;
      for (let i = 0; i < 3600 && !m.embreagem().junto; i++) { m.manete = Math.max(0, m.manete - 1 / 60 / dura(m.manete, false)); m.passo(1 / 60); }
      expect(m.embreagem().junto).toBe(true); expect(previsto).toBeGreaterThan(0.1); expect(Math.abs(m.aEntrada - m.aCesta - antes - previsto)).toBeLessThan(0.08);
    }
    const m = posto({}); m.freiaEm = 0.8; m.manete = 1; for (let i = 0; i < 50; i++) m.passo(1 / 60); expect(m.wCubo).toBe(0);
  });
  it('a tinta encontra a peça que a leva e fica no retângulo declarado', () => {
    const P = partesSimples(); for (const t of TINTAS) { const p = P.find((x) => x.nome === t.em); if (!p) continue; const g = pintar(p.geo, t).getAttribute('position'); expect(g.count, t.nome).toBeGreaterThan(0); for (let i = 0; i < g.count; i++) { const R = Math.hypot(g.getY(i), g.getZ(i)); expect(R).toBeLessThan(t.raio[1] + 0.002); expect(g.getX(i)).toBeGreaterThan(t.eixo[0] - 0.001); expect(g.getX(i)).toBeLessThan(t.eixo[1] + 0.001); } }
  });
  it('os passos declaram a manete, e todo nome é de uma peça que existe', () => {
    for (const p of PASSOS) { expect(p.de).toBeGreaterThanOrEqual(0); expect(p.ate).toBeLessThanOrEqual(1); expect(!!p.corte).toBe(['molas', 'manete', 'sair', 'gasto'].includes(p.historia)); }
    const ids = new Set(grafo.pecas.map((p) => p.id)); for (const n of NOMES) expect(ids.has(n.id), n.t).toBe(true);
  });
});
