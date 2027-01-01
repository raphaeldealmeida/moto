// P63.6: a conta, o que a tela diz, a ordem do líquido, o tempo de cada passo e o separar do arrefecimento no molde. As regras comuns estão em sistema.test.ts; as peças e o movimento, em arref3d.test.ts.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import * as AR from '../src/modelos/arrefecimento';
import { ABRE, AR_QUENTE, COTAS_ARREF, CURSO, curso, deslocar, DESLIGA, DIAS, ENTRADA, INDICE_MOLA, K0, LIGA, naMoto, NOMES as PECAS, PARTES, parteRadiador, PLENO, posMola } from '../src/pecas/arref-viva';
import { valor } from '../src/parametros';
import { geometriaArref } from '../src/pecas/arrefecimento';
import { malha } from '../src/ui/tres';
import { calores, cartoes, cera, CERA, chegouEm, CICLO, CLARAO, colunaDeCera, comprimentoDa, COMPRIMENTO, DURA, frase, instante, leituras, naReserva, naSerie, QUENTE, SEM_VENTOINHA, simulacao, sinal, velocidade, T_FRIO, T_MAX, T_MIN, tempoDe, valorDaPeca, VOLTAS, type Historia } from '../src/ui/arref/conta';
import { DEFINICAO, PASSOS } from '../src/ui/arref/definicao';
import { NOMES } from '../src/ui/arref/nomes';
import { COR, idDe } from '../src/ui/arref/pecas';
import { sensorSai, separar } from '../src/ui/arref/separar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const num = (x: number, c: number) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }), W = (x: number) => `${num(x, 0)} W`;
const bruto = new Map((['radiador', 'termostato', 'bomba', 'mangueiras'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/arref-${a}.glb`)])), GRANDES = new Set(['tanque_e', 'tanque_d', 'moldura', 'reservatorio', 'mangueira_ladrao', 'travessa_cima', 'travessa_baixo', 'tubos', 'aletas']), LASCAS = 5;
function montadas(T: number): Map<string, Solido> {
  return new Map(PECAS.map((n) => {
    let t: Float64Array; if (n === 'mola') { const v = posMola(T); t = new Float64Array(INDICE_MOLA.length * 3); INDICE_MOLA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); } else t = bruto.get(n)!.slice();
    const d = deslocar(n, T, 0); for (let i = 0; i < t.length; i += 3) { const q = naMoto(PARTES[n].arquivo, [t[i] + d[0], t[i + 1] + d[1], t[i + 2] + d[2]]); t[i] = q[0]; t[i + 1] = q[1]; t[i + 2] = q[2]; } return [n, solido(t, 0.15, GRANDES.has(n) ? 6 : 2.5)];
  }));
}
/** O que é de encaixe e desliza sobre o outro ao sair: a borracha da mangueira (e as abraçadeiras dela) nos dois bicos, e a baioneta da tampa no gargalo. Só no começo da saída de cada um. */
const ENCAIXE = (a: string, b: string, u: number) => { const p = new Set([a, b].map((n) => n.replace(/^abracadeira_(.*)_\d$/, '$1'))), so = (x: string, ...y: string[]) => p.has(x) && y.some((z) => p.has(z)); return (so('mangueira_quente', 'bico_entrada', 'tampa_termostato') && u > 0.14 && u < 0.18) || (so('tampa_pressao', 'tanque_d') && u > 0.24 && u < 0.27) || (so('mangueira_derivacao', 'tubo_t', 'bico_derivacao') && u > 0.56 && u < 0.6); };
function atravessa(S: Map<string, Solido>, u: number, erro: Record<string, P> = {}): string[] {
  const d = new Map(PECAS.map((n) => { const a = PARTES[n].arquivo, s = separar(n, u).map((x, i) => x + (erro[n]?.[i] ?? 0)) as P, p = naMoto(a, s), o = naMoto(a, [0, 0, 0]); return [n, p.map((x, i) => x - o[i]) as P]; })), out: string[] = [];
  for (const a of PECAS) for (const b of PECAS) if (a < b && !ENCAIXE(a, b, u)) { const n = penetra(S.get(a)!, d.get(a)!, S.get(b)!, d.get(b)!) + penetra(S.get(b)!, d.get(b)!, S.get(a)!, d.get(a)!); if (n > LASCAS) out.push(`${u.toFixed(3)} ${a} × ${b}: ${n}`); } return out;
}

describe('arrefecimento no molde (P63.6)', () => {
  it('os números são os da versão anterior, nos dois dias, com e sem ventoinha e com três calores', () => {
    for (const dia of ['ameno', 'quente'] as const) for (const calor of [0.5, 1, 2]) {
      const s = simulacao(dia, calor), e = { ...ENTRADA, potencia: ENTRADA.potencia * calor, tAr: dia === 'quente' ? AR_QUENTE + K0 : ENTRADA.tAr }, antes = AR.simular(e, 3600, 1, 5); expect(s.tEquilibrioSem).toBeCloseTo(antes.tEquilibrioSem, 9); s.serie.T.forEach((T, i) => expect(T).toBeCloseTo(antes.serie.T[i], 9));
      for (const T of [30, 60, 90, 97, 99, 115]) for (const liga of [false, true]) {
        const c = calores(T, liga, dia, calor), ab = AR.abertura(e, T + K0), l = Object.fromEntries(leituras({ T, ligada: liga, naConta: liga, dia, calor, tempo: 600 }));
        expect(c.radiador).toBeCloseTo(ab * (e.uaRadiador + (liga ? e.uaVentoinha : 0)) * (T + K0 - e.tAr), 9); expect(c.motor).toBeCloseTo(e.uaMotor * (T + K0 - e.tAr), 9);
        expect(l['Calor que entra no líquido']).toBe(W(e.fracao * e.potencia)); expect(l['Sai pelo radiador']).toBe(W(c.radiador)); expect(l['Tempo parado']).toBe('10,0 min'); expect(l['Líquido'].includes('alerta')).toBe(T >= 115); expect(l['Sem ventoinha, equilibra em']).toBe(`${num(antes.tEquilibrioSem - K0, 1)} °C`);
        for (const id of DEFINICAO.pecas) expect(valorDaPeca(id, { T, ligada: liga, naConta: liga, dia, calor, tempo: null }) ?? '', id).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    const x = { T: 90, ligada: true, naConta: false, dia: 'ameno' as const, calor: 1, tempo: null }; expect(frase(x)).toContain('à mão'); expect(leituras(x)[3][1]).toContain('à mão'); expect(leituras(x)[7][1]).toBe(W(calores(90, false, 'ameno', 1).radiador)); expect(cartoes(x)).toHaveLength(4);
  });
  it('o clarão passa na ordem: bomba, motor, termostato, radiador, bomba; e, frio, só pela derivação', () => {
    expect(VOLTAS.quente.join()).toBe('rotor,motor,camara,quente,radiador,fria,volta'); expect(VOLTAS.fria.join()).toBe('rotor,motor,derivacao,volta'); expect(chegouEm('fria', 'quente', 1)).toBeNull(); expect(chegouEm('fria', 'radiador', 1)).toBeNull(); expect(chegouEm('quente', 'derivacao', 1)).toBeNull();
    for (const v of ['quente', 'fria', 'bomba'] as const) for (let f = 0; f <= 1; f += 0.02) { let antes = Infinity; for (const t of VOLTAS[v]) { const s = chegouEm(v, t, f)!; expect(s).toBeLessThan(antes); if (s > 0 && antes !== Infinity) expect(antes).toBeGreaterThan(COMPRIMENTO[VOLTAS[v][VOLTAS[v].indexOf(t) - 1]] - 1e-6); antes = s; } }
    expect(chegouEm('quente', 'volta', 1)).toBeCloseTo(COMPRIMENTO.volta, 6); expect(comprimentoDa('quente')).toBeGreaterThan(comprimentoDa('fria'));
  });
  it('cada passo: a temperatura não salta, e o tempo de uma temperatura é achado de volta', () => {
    for (const p of PASSOS) { let a = instante(p.historia, 0).T; for (let t = 0; t <= 2 * DURA(p.historia); t += 0.05) { const i = instante(p.historia, t); expect(Number.isFinite(i.T) && i.frente >= 0 && i.frente <= 1 && i.aceso >= 0 && i.aceso <= 1).toBe(true); expect(Math.abs(i.T - a), `${p.historia} ${t}`).toBeLessThan(1.5); a = i.T; } }
    expect(instante('cera', tempoDe('cera', 92)).T).toBeCloseTo(92, 0); expect(instante('volta', 0).frente).toBe(0);
  });
  it('o estado que responde dura ao menos metade do passo', () => {
    const fr = (h: Historia, ok: (t: number) => boolean) => { let n = 0, m = 0; for (let t = 0; t < DURA(h); t += 0.02) { m++; if (ok(t)) n++; } return n / m; };
    expect(fr('cera', (t) => curso(instante('cera', t).T) > 0.9 * CURSO)).toBeGreaterThan(0.5); expect(fr('ventoinha', (t) => instante('ventoinha', t).ligada === true)).toBeGreaterThan(0.5); for (const h of ['volta', 'frio', 'bomba'] as const) expect(CLARAO[h]![2] / (CLARAO[h]![1] + CLARAO[h]![2])).toBeGreaterThan(0.5);
    for (const h of ['volta', 'vento'] as const) expect(parteRadiador(instante(h, 3).T)).toBe(1); for (const h of ['frio', 'fechada', 'bomba'] as const) expect(parteRadiador(instante(h, 3).T)).toBe(0); expect(fr('tampa', (t) => { const n = naReserva(instante('tampa', t).T); return n > 0 && n < 1; })).toBeGreaterThan(0.5);
  });
  it('moto andando e moto parada: a mesma câmera nos dois passos, parada ao menos metade do tempo, e a ventoinha só liga depois de a câmera chegar', () => {
    const [a, b] = ['vento', 'ventoinha'].map((h) => PASSOS.find((p) => p.historia === h)!); expect(a.cam).toEqual(b.cam); expect(a.dura).toBe(b.dura); for (const p of [a, b]) expect(p.dura! / DURA(p.historia)).toBeLessThan(0.5);
    let liga = 0; while (!instante('ventoinha', liga).ligada) liga += 0.05; expect(liga).toBeGreaterThan(b.dura! + 2); expect((DURA('ventoinha') - liga) / DURA('ventoinha')).toBeGreaterThan(0.5);
  });
  it('P67: no passo da ventoinha a moto chega, o sinal fecha, ela para, e só depois o líquido esquenta e a ventoinha liga', () => {
    const D = DURA('ventoinha'); let parou = 0; while (velocidade(parou) > 0 || parou < 1) parou += 0.02; for (let t = 0; t < 2 * D; t += 0.02) { const i = instante('ventoinha', t); expect(i.vel).toBeCloseTo(velocidade(t), 9); if (i.ligada) { expect(i.vel).toBe(0); if (t % D < D - 1) expect(sinal(t).cor).toBe('vermelho'); } if (i.vel > 0) { expect(i.ligada).toBe(false); expect(i.T).toBeCloseTo(instante('ventoinha', 0).T, 9); } }
    expect(parou).toBeLessThan(5); expect(sinal(parou + 0.1)).toEqual({ cor: 'vermelho', falta: 0 }); expect(sinal(1).cor).toBe('verde'); expect(sinal(1).falta).toBeGreaterThan(1); expect(sinal(0.5).falta).toBeLessThan(0); expect(instante('ventoinha', 1, true).vel).toBe(0); expect(instante('vento', 5).vel).toBe(1); for (const h of ['volta', 'bomba', 'cera'] as const) expect(instante(h, 5).vel).toBe(0);
  });
  it('a causa vem antes: a cera acende antes de a válvula andar, e cresce exatamente o que a válvula anda', () => {
    expect(cera(ABRE - 1)).toBe(1); expect(curso(ABRE - 0.01)).toBe(0); expect(cera(70)).toBe(0); expect(colunaDeCera(PLENO) - colunaDeCera(T_FRIO)).toBeCloseTo(CURSO, 9); expect(colunaDeCera(T_FRIO)).toBeCloseTo(CERA.pino - CERA.fundo, 9);
  });
  it('a ventoinha do passo segue a conta do dia quente: liga perto de 98 e desliga perto de 92; sem ela, a temperatura passa de 98', () => {
    const [a, b, c] = CICLO, q = DIAS.quente.serie; expect(a).toBeLessThan(b); expect(b).toBeLessThan(c); expect(Math.abs(naSerie(q, b) - LIGA)).toBeLessThan(0.5); expect(Math.abs(naSerie(q, c) - DESLIGA)).toBeLessThan(1.5); expect(instante('ventoinha', 0).ligada).toBe(false);
    expect(Math.max(...SEM_VENTOINHA.serie.ventoinha)).toBe(0); expect(instante('ventoinha', 30, true).T).toBeGreaterThan(LIGA); expect(instante('ventoinha', 30, true).ligada).toBe(false); expect(SEM_VENTOINHA.tEquilibrioSem).toBeCloseTo(DIAS.quente.tEquilibrioSem, 9); expect(QUENTE).toBeLessThan(LIGA);
  });
  it('cada peça tem ficha; cada nome toca numa peça que existe, uma vez por vista', () => {
    for (const n of [...PECAS, 'sensor']) expect(ficha(idDe(n)) !== undefined && DEFINICAO.pecas.has(idDe(n)), n).toBe(true); for (const n of NOMES) expect(PARTES[n.parte] !== undefined || ['cilindro', 'sensor', 'roda'].includes(n.parte), n.t).toBe(true); expect(PASSOS).toHaveLength(8); expect(COTAS_ARREF).toHaveLength(18);
    for (const n of new Set(NOMES.map((x) => x.t))) for (const l of new Set(NOMES.flatMap((x) => x.l))) expect(NOMES.filter((x) => x.t === n && x.l.includes(l)).length, `${n} em ${l}`).toBeLessThanOrEqual(1);
  });
  it('P105: a marca do termômetro é a temperatura de ligar do fato, cabe na escala, e cada coisa tem a sua cor', () => {
    expect(LIGA).toBeCloseTo(valor('arrefecimento.ventoinha_liga') - 273.15, 6); expect(LIGA).toBeGreaterThan(T_MIN); expect(LIGA).toBeLessThan(T_MAX);
    const cores = [COR.ar, COR.puxado, COR.tinta, COR.tintaPa, COR.sentido, COR.quente, COR.morno, COR.frio]; expect(new Set(cores).size).toBe(cores.length);
  });
  it('separar: começa montado, acaba na vista explodida de sempre, e nenhuma peça salta', () => {
    for (const n of PECAS) { separar(n, 0).forEach((x) => expect(x).toBeCloseTo(0, 9)); separar(n, 1).forEach((x, i) => expect(x, n).toBeCloseTo(PARTES[n].ex[i], 6)); let a = separar(n, 0); for (let i = 1; i <= 600; i++) { const b = separar(n, i / 600); expect(Math.hypot(...b.map((x, k) => x - a[k])), n).toBeLessThan(12); a = b; } }
  });
  it('P102: separando, nenhuma peça passa por dentro do sensor de temperatura, que sai para trás do cabeçote', () => {
    const S = montadas(97), sensor = geometriaArref().find((g) => g.id === 'arref.sensor_temperatura')!.formas.map((f) => { const m = malha(f, new THREE.MeshBasicMaterial()); m.updateMatrixWorld(true); const p = m.geometry.toNonIndexed().applyMatrix4(m.matrixWorld).getAttribute('position'); return solido(Float64Array.from({ length: p.count * 3 }, (_, i) => p.array[i] * 1000), 0.15, 2); }), ruim = new Set<string>();
    expect(sensor.length).toBe(2);
    for (let u = 0; u <= 1.0001; u += 0.05) for (const n of PECAS) { const a = PARTES[n].arquivo, p = naMoto(a, separar(n, u)), o = naMoto(a, [0, 0, 0]), d = p.map((x, i) => x - o[i]) as P, k = sensorSai(u).map((x) => x * 1000) as P; for (const s of sensor) if (penetra(s, k, S.get(n)!, d) + penetra(S.get(n)!, d, s, k) > LASCAS) ruim.add(`${u.toFixed(2)} ${n}`); }
    expect([...ruim]).toEqual([]);
  }, 60000);
  it('separar: nada atravessa nada em 40 pontos do caminho, frio e quente; e o teste acusa quando atravessa', () => {
    const frio = montadas(30), quente = montadas(QUENTE); expect(atravessa(frio, 0, { rotor: [-3, 0, 0] }).join()).toContain('rotor');
    const erros: string[] = []; for (let i = 0; i <= 40; i++) erros.push(...atravessa(i % 2 ? quente : frio, i / 40)); expect(erros).toEqual([]);
  }, 400000);
});
