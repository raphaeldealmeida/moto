// P63.7: a conta, o que a tela diz, a ordem do óleo, o tempo de cada passo e o separar da lubrificação no molde. As regras comuns estão em sistema.test.ts; as peças e o movimento, em oleo3d.test.ts.
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { pressao, viscosidadeCinematica } from '../src/modelos/lubrificacao';
import { DESCOBRE, ENTRADA_OLEO, estadoOleo, giroOleo, INDICE_MOLA_OLEO, NOMES_OLEO, P_ABRE, PARTES_OLEO, posMolaOleo, poseOleo, RAZAO_BOMBA, vaos } from '../src/pecas/oleo-viva';
import { ALTO, bar, CICLO_VAO, DURA, EMPURRA, estado, frase, instante, leituras, LENTA_RPM, PUXA, S, seguePistao, T_FRIO, T_QUENTE, T_USO, valorDaPeca, vaoMarcado, VAO_MAX, type Historia } from '../src/ui/oleo/conta';
import { DEFINICAO, PASSOS } from '../src/ui/oleo/definicao';
import { NOMES } from '../src/ui/oleo/nomes';
import { idDe } from '../src/ui/oleo/pecas';
import { separar } from '../src/ui/oleo/separar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const num = (x: number, c: number) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const bruto = new Map((['bomba', 'motor', 'filtro', 'tela'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/oleo-${a}.glb`)])), LASCAS = 5;
const mola = () => { const v = posMolaOleo(0), t = new Float64Array(INDICE_MOLA_OLEO.length * 3); INDICE_MOLA_OLEO.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
const NOS = NOMES_OLEO.filter((n) => n !== 'malha_tela' && !PARTES_OLEO[n].oleo);
const montadas = () => new Map<string, Solido>(NOS.map((n) => {
  const t = (n === 'mola_alivio' ? mola() : bruto.get(n)!).slice(), { a, o } = poseOleo(n, giroOleo(0.1), 0, 0), c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < t.length; i += 3) { const x = t[i], y = t[i + 1]; t[i] = c * x - s * y + o[0]; t[i + 1] = s * x + c * y + o[1]; t[i + 2] += o[2]; } return [n, solido(t, 0.12, 2)];
}));
/** Encaixes que se forçam ao sair, só no começo ou na boca: a trava elástica no rasgo do eixo, a arruela no assento dela e o pistão na boca do furo (nas peças dos GLB o diâmetro não sobra ali). */
const ENCAIXE = (a: string, b: string, u: number) => { const e = (x: string, y: string) => (a === x && b === y) || (a === y && b === x); return ([a, b].includes('trava') && [a, b].some((n) => n === 'rotor_dentro' || n === 'engrenagem_bomba')) || (e('arruela_alivio', 'corpo_bomba') && u > 0.58 && u < 0.63) || (e('pistao_alivio', 'corpo_bomba') && u > 0.76 && u < 0.82); };
function atravessa(M: Map<string, Solido>, u: number, erro: Record<string, P> = {}): string[] {
  const d = new Map(NOS.map((n) => [n, separar(n, u).map((x, i) => x + (erro[n]?.[i] ?? 0)) as P])), out: string[] = [];
  for (const a of NOS) for (const b of NOS) if (a < b && !ENCAIXE(a, b, u)) { const n = penetra(M.get(a)!, d.get(a)!, M.get(b)!, d.get(b)!) + penetra(M.get(b)!, d.get(b)!, M.get(a)!, d.get(a)!); if (n > LASCAS) out.push(`${u.toFixed(3)} ${a} × ${b}: ${n}`); } return out;
}

describe('lubrificação no molde (P63.7)', () => {
  it('os números são os da versão anterior: pressão, válvula, rotação da bomba e viscosidade, em várias rotações e calores', () => {
    for (const rpm of [1000, 1400, 3500, 5000, 9500]) for (const T of [20, 50, 80, 110]) {
      const e = estadoOleo(rpm, T + 273.15), x = { rpm, T }, l = Object.fromEntries(leituras(x)), w = (rpm * Math.PI) / 30;
      expect(estado(rpm, T).p).toBe(e.p); expect(e.modelo).toBeCloseTo(pressao(ENTRADA_OLEO, T + 273.15, w), 6); if (e.modelo <= P_ABRE) expect(e.p).toBeCloseTo(e.modelo, 6);
      expect(l['Pressão mostrada']).toBe(bar(e.p)); expect(l['Pressão se não houvesse válvula']).toBe(bar(e.modelo)); expect(l['Rotação da bomba']).toBe(`${num(rpm * RAZAO_BOMBA, 0)} voltas/min`); expect(l['Voltas da bomba por volta do motor']).toBe(num(RAZAO_BOMBA, 2));
      expect(l['Viscosidade (SAE 20W-50)']).toBe(`${num(viscosidadeCinematica(ENTRADA_OLEO, T + 273.15) * 1e6, 1)} cSt`); expect(l['Válvula de alívio (suposta)'].startsWith('aberta')).toBe(e.abertura > 0.02);
      for (const id of DEFINICAO.pecas) expect(valorDaPeca(id, x) ?? '', id).not.toMatch(/NaN|undefined|Infinity/); expect(frase(x)).not.toMatch(/NaN|undefined/);
    }
  });
  it('o óleo acende em ordem: tela, bomba, filtro e saída; e o caminho não salta', () => {
    expect([S.tela, S.puxa, S.bomba, S.empurra, S.fora, S.pregas, S.dentro, S.sai, S.resto, S.fim]).toEqual([...[S.tela, S.puxa, S.bomba, S.empurra, S.fora, S.pregas, S.dentro, S.sai, S.resto, S.fim]].sort((a, b) => a - b));
    let a = instante('ordem', 0).ate; for (let t = 0.05; t <= DURA.ordem; t += 0.05) { const b = instante('ordem', t).ate; expect(b).toBeGreaterThanOrEqual(a); expect(b - a).toBeLessThan(10); a = b; } expect(a).toBeGreaterThan(S.resto);
    expect(instante('caminho', 0).ate).toBeCloseTo(S.sai, 6); expect(instante('caminho', DURA.caminho).ate).toBeCloseTo(S.fim, 6);
    for (const p of [PUXA, EMPURRA]) p.forEach((q) => expect(q.every(Number.isFinite)).toBe(true));
  });
  it('cada passo: a rotação e o calor não saltam', () => {
    for (const p of PASSOS) for (const eSe of [false, true]) { let a = instante(p.historia, 0, eSe); for (let t = 0.02; t <= 2 * DURA[p.historia]; t += 0.02) { const b = instante(p.historia, t, eSe); expect(Math.abs(b.rpm - a.rpm), p.historia).toBeLessThan(80); expect(Math.abs(b.T - a.T), p.historia).toBeLessThan(1); a = b; } }
  });
  it('a válvula: a pressão sobe antes, o pistão vai atrás sem saltar, e fica aberta ao menos metade do passo', () => {
    let recuo = 0, aberto = 0, n = 0, chegouPressao = -1, destapou = -1;
    for (let t = 0; t < DURA.valvula; t += 1 / 60) { const i = instante('valvula', t), e = estado(i.rpm, i.T), antes = recuo; recuo = seguePistao(recuo, e.recuo, 1 / 60); expect(recuo - antes).toBeLessThan(0.05); if (chegouPressao < 0 && e.modelo > P_ABRE) chegouPressao = t; if (destapou < 0 && recuo > DESCOBRE) destapou = t; n++; if (recuo > DESCOBRE) aberto++; }
    expect(estado(LENTA_RPM, T_FRIO).abertura).toBe(0); expect(estado(ALTO, T_FRIO).recuo).toBeGreaterThan(DESCOBRE); expect(destapou).toBeGreaterThan(chegouPressao); expect(aberto / n).toBeGreaterThan(0.5);
  });
  it('o calor derruba a pressão em marcha lenta, sem subir no caminho; acelerar (ilustração) a levanta', () => {
    let a = Infinity; for (let t = 0; t <= DURA.calor; t += 0.1) { const i = instante('calor', t), p = estado(i.rpm, i.T).p; expect(p).toBeLessThanOrEqual(a + 1e-9); a = p; } expect(a).toBeCloseTo(estado(LENTA_RPM, T_QUENTE).p, 0); expect(estado(instante('calor', 8, true).rpm, T_QUENTE).p).toBeGreaterThan(estado(LENTA_RPM, T_QUENTE).p); expect(estado(LENTA_RPM, T_USO).p).toBeLessThan(estado(LENTA_RPM, T_FRIO).p);
  });
  it('o vão acompanhado cresce de um lado e encolhe do outro, e volta ao começo no fim do ciclo', () => {
    expect(vaoMarcado(0).ml).toBeLessThan(0.05 * VAO_MAX); expect(vaoMarcado(CICLO_VAO).ml).toBeCloseTo(vaoMarcado(0).ml, 4); vaos(CICLO_VAO)[0].centro.forEach((x, i) => expect(x).toBeCloseTo(vaos(0)[0].centro[i], 4));
    for (let k = 3; k < 40; k++) expect(vaoMarcado((k / 100) * CICLO_VAO).cresce, `${k}`).toBe(true); for (let k = 62; k < 97; k++) expect(vaoMarcado((k / 100) * CICLO_VAO).cresce, `${k}`).toBe(false);
  });
  it('cada peça tem ficha; cada nome toca numa peça que existe, uma vez por vista', () => {
    for (const n of NOMES_OLEO) expect(ficha(idDe(n)) !== undefined, n).toBe(true); for (const n of NOMES) expect(n.parte.startsWith('@') || PARTES_OLEO[n.parte] !== undefined, n.t).toBe(true); expect(PASSOS).toHaveLength(7);
    for (const n of new Set(NOMES.map((x) => x.t))) for (const l of new Set(NOMES.flatMap((x) => x.l))) expect(NOMES.filter((x) => x.t === n && x.l.includes(l)).length, `${n} em ${l}`).toBeLessThanOrEqual(1);
  });
  it('separar: começa montado, acaba na vista explodida de sempre, e nenhuma peça salta', () => {
    for (const n of NOMES_OLEO.filter((x) => !PARTES_OLEO[x].oleo)) { separar(n, 0).forEach((x) => expect(x).toBeCloseTo(0, 9)); separar(n, 1).forEach((x, i) => expect(x, n).toBeCloseTo(PARTES_OLEO[n].ex[i], 6)); let a = separar(n, 0); for (let i = 1; i <= 600; i++) { const b = separar(n, i / 600); expect(Math.hypot(...b.map((x, k) => x - a[k])), n).toBeLessThan(12); a = b; } }
  });
  it('separar: nada atravessa nada em 40 pontos do caminho; e o teste acusa quando atravessa', () => {
    const M = montadas(); expect(atravessa(M, 0, { rotor_dentro: [0.6, 0, 0] }).join()).toContain('rotor_dentro × rotor_fora');
    const erros: string[] = []; for (let i = 0; i <= 40; i++) erros.push(...atravessa(M, i / 40)); expect(erros).toEqual([]);
  }, 400000);
});
