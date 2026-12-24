// P41: a bomba de óleo que gira. Nada atravessa nada, os rotores giram 4 para 5, e o óleo enche os vãos.
import { describe, expect, it } from 'vitest';
import { pressao } from '../src/modelos/lubrificacao';
import { CENTRO_FORA, COTAS_OLEO, DENTES, DESCOBRE, ENTRADA_OLEO, estadoOleo, FIO_OLEO, giroOleo, INDICE_MOLA_OLEO, NOMES_OLEO, P_ABRE, PARTES_OLEO, perfilDentro, posMolaOleo, poseOleo, RAIZ, RAZAO_BOMBA, ROTOR, vaos, VALVULA, type P2 } from '../src/pecas/oleo-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['bomba', 'motor', 'filtro', 'tela'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/oleo-${a}.glb`)]));
const molaEm = (ab: number) => { const v = posMolaOleo(ab), t = new Float64Array(INDICE_MOLA_OLEO.length * 3); INDICE_MOLA_OLEO.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
function posta(nome: string, voltas: number, ab: number, ex: number, erro: P = [0, 0, 0]): Float64Array {
  const t = (nome === 'mola_alivio' ? molaEm(ab) : bruto.get(nome)!).slice(), { a, o } = poseOleo(nome, giroOleo(voltas), ab, ex), c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < t.length; i += 3) { const x = t[i], y = t[i + 1]; t[i] = c * x - s * y + o[0] + erro[0]; t[i + 1] = s * x + c * y + o[1] + erro[1]; t[i + 2] += o[2] + erro[2]; }
  return t;
}
/** Arames cruzados da malha não são um sólido só: ela é conferida pela folga até a gaiola, à parte. */
const FORA = new Set(['malha_tela']), LASCAS = 5;
function colisoes(voltas: number, ab: number, ex = 0, erro: Record<string, P> = {}, so = NOMES_OLEO): string[] {
  const nomes = so.filter((n) => !FORA.has(n) && !(ex > 0 && PARTES_OLEO[n].oleo)), out: string[] = [], z: P = [0, 0, 0];
  const S = new Map<string, Solido>(nomes.map((n) => [n, solido(posta(n, voltas, ab, ex, erro[n]), 0.12, 2)]));
  for (const a of nomes) for (const b of nomes) if (a < b) { const n = penetra(S.get(a)!, z, S.get(b)!, z) + penetra(S.get(b)!, z, S.get(a)!, z); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); }
  return out;
}
/** Volta do motor em que a bomba dá uma volta inteira. */
const UMA = 1 / RAZAO_BOMBA;
const areaDe = (v: P2[]) => Math.abs(v.reduce((s, [x, y], i) => { const [u, w] = v[(i + 1) % v.length]; return s + (x * w - u * y) / 2; }, 0));

describe('bomba de óleo que gira (P41)', () => {
  it('os GLB trazem exatamente as peças da lista (a mola é gerada em código)', () => { expect([...bruto.keys(), 'mola_alivio'].sort()).toEqual([...NOMES_OLEO].sort()); });
  for (const k of [0, 1, 2, 3, 4]) it(`nada atravessa nada na posição ${k + 1} de 5 (giro e válvula)`, () => { expect(colisoes((k * 0.23 + 0.03) * UMA, k / 4)).toEqual([]); });
  it('nem na vista explodida', () => { expect(colisoes(0.1, 0, 1)).toEqual([]); });
  it('rotores e engrenagens: uma volta inteira da bomba, em 24 posições', () => {
    for (let k = 0; k < 24; k++) expect(colisoes((k / 24) * UMA, 0, 0, {}, ['rotor_dentro', 'rotor_fora', 'engrenagem_bomba', 'engrenagem_embreagem', 'engrenagem_motor'])).toEqual([]);
  });
  it('o teste acusa: com o rotor de dentro 0,6 mm fora do lugar, ele entra no de fora', () => { expect(colisoes(0.1, 0, 0, { rotor_dentro: [0.6, 0, 0] }).join()).toContain('rotor_dentro × rotor_fora'); });
  it('a bomba gira no sentido do motor, na razão dos dentes, e o rotor de fora a 4/5 do de dentro', () => {
    const a = giroOleo(0), b = giroOleo(1), v = (x: number, y: number) => (y - x) / (-2 * Math.PI);
    expect(v(a.motor, b.motor)).toBeCloseTo(1, 9); expect(v(a.eixo, b.eixo)).toBeCloseTo(DENTES.motor / DENTES.bomba, 9);
    expect(v(a.embreagem, b.embreagem)).toBeCloseTo(-DENTES.motor / DENTES.embreagem, 9); expect(v(a.fora, b.fora) / v(a.eixo, b.eixo)).toBeCloseTo(4 / 5, 9);
  });
  it('o perfil calculado é o das peças do Blender', () => {
    const r = bruto.get('rotor_dentro')!; let maior = 0, menor = 99;
    for (let i = 0; i < r.length; i += 3) if (r[i + 2] < 12) maior = Math.max(maior, Math.hypot(r[i], r[i + 1]));
    const P = Array.from({ length: 720 }, (_, i) => Math.hypot(...perfilDentro((Math.PI * i) / 360, ROTOR.folga))); expect(maior).toBeCloseTo(Math.max(...P), 0.7);
    const f = bruto.get('rotor_fora')!; for (let i = 0; i < f.length; i += 3) menor = Math.min(menor, Math.hypot(f[i], f[i + 1])); expect(menor).toBeCloseTo(ROTOR.Rc - ROTOR.rho, 0);
  });
  it('o óleo enche exatamente os vãos: a soma das cinco áreas é o buraco do rotor de fora menos o rotor de dentro, em toda a volta', () => {
    const dentro = areaDe(Array.from({ length: 4000 }, (_, i) => perfilDentro((2 * Math.PI * i) / 4000, ROTOR.folga)));
    const N = 200000; let buraco = 0;                                             // área em coordenadas polares
    for (let i = 0; i < N; i++) {
      const a = (2 * Math.PI * (i + 0.5)) / N; let r = RAIZ;
      for (let k = 0; k < 5; k++) { const d = a - (2 * Math.PI * k) / 5, h = ROTOR.Rc * Math.sin(d); if (Math.cos(d) > 0 && Math.abs(h) < ROTOR.rho) r = Math.min(r, ROTOR.Rc * Math.cos(d) - Math.sqrt(ROTOR.rho ** 2 - h ** 2)); }
      buraco += (r * r * Math.PI) / N;
    }
    for (let k = 0; k < 20; k++) expect(Math.abs(vaos((k / 20) * UMA).reduce((s, v) => s + v.area, 0) - (buraco - dentro))).toBeLessThan(0.005 * (buraco - dentro));
  });
  it('de um lado os vãos crescem e do outro encolhem: atrás (esquerda) puxa, na frente (direita) empurra', () => {
    for (let k = 0; k < 20; k++) for (const v of vaos((k / 20) * UMA)) if (Math.abs(v.centro[0]) > 4) expect(v.oleo).toBe(v.centro[0] < 0 ? 'puxado' : 'empurrado');
    const A = Array.from({ length: 60 }, (_, k) => vaos((k / 60) * UMA)[0].area); expect(Math.max(...A)).toBeGreaterThan(3 * Math.min(...A)); expect(CENTRO_FORA[1]).toBeGreaterThan(0);
  });
  it('a válvula só abre acima da pressão suposta; aberta, o pistão descobre o furo de retorno; a mola encurta sem encostar as voltas', () => {
    expect(estadoOleo(1400, 323.15).abertura).toBe(0); const e = estadoOleo(5000, 293.15); expect(e.modelo).toBeGreaterThan(P_ABRE); expect(e.abertura).toBeGreaterThan(0.8);
    const frente = (ab: number) => { const t = posta('pistao_alivio', 0, ab, 0); let m = -99; for (let i = 0; i < t.length; i += 3) m = Math.max(m, t[i]); return m; };
    const furo = bruto.get('oleo_retorno')!; let a = 99, b = -99; for (let i = 0; i < furo.length; i += 3) { a = Math.min(a, furo[i]); b = Math.max(b, furo[i]); }
    expect(frente(0)).toBeGreaterThan(b + 2); expect(frente(DESCOBRE)).toBeCloseTo(b, 1); expect(e.recuo).toBeGreaterThan(DESCOBRE); expect(estadoOleo(1400, 323.15).recuo).toBe(0); expect(frente(1)).toBeLessThan(a + 1.5);
    expect((VALVULA.fundo - VALVULA.curso - VALVULA.arruela) / 11).toBeGreaterThan(2 * FIO_OLEO);
  });
  it('abaixo da abertura, a pressão da tela é a da E018', () => { for (const [n, T] of [[1400, 323.15], [3500, 330], [1400, 383.15]]) expect(estadoOleo(n, T).p).toBeCloseTo(pressao(ENTRADA_OLEO, T, (n * Math.PI) / 30), 6); });
  it('o que não tem fonte aparece como suposto', () => { expect(COTAS_OLEO.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(5); });
});
