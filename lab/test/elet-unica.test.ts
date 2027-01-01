// P58: a página única da elétrica. O rotor é um só, nada atravessa nada do que está junto na tela, e a passagem da partida para o
// alternador não salta. As três páginas de onde ela saiu têm os testes delas (elet-moto, elet3d, elet-viva2, partida3d e partida2).
import { describe, expect, it } from 'vitest';
import { estadoElet, EXEMPLARES, PARTES_ELET, solidoFio, type P3 } from '../src/pecas/elet-viva';
import { poseAberta } from '../src/pecas/elet-viva2';
import { ADOTA, conjuntoU, correnteNoFio, EXPLODE, ficaComPartida, FINO, FIOS_U, formasL1, LUGAR_U, MOVE, NESTA_PAGINA, NOMES_FIO_U, pecaDaMalha, PECA_DO_FIO, PECAS_L1, poseUnica, SAEM_DA_PARTIDA, SEM_FICHA, type FioU } from '../src/pecas/elet-unica';
import { abertura, CAPITULOS, capituloDe, novoDiretor, partidaAcabou, passaParaAlternador, passaParaPartida, tetaDe } from '../src/pecas/elet-diretor';
import { DURA, instante, saida } from '../src/pecas/partida-viva2';
import { PARTES, PRESA, SOLTA, type Giros } from '../src/pecas/partida-viva';
import { grafo, peca } from '../src/pecas/grafo';
import { ficha } from '../src/catalogo';
import { CURSO_MAX, CURSO_PARADA, DESENHO, estadoSusp, PARTES as PARTES_SUSP, quadroDe } from '../src/pecas/susp-viva';
import { refEletrica } from '../src/pecas/eletrica';
import { geometriaInjecao } from '../src/pecas/injecao';
import { MOTO, naCena, porEm } from '../src/pecas/elet-moto';
import { geometriaTrem } from '../src/pecas/trem-forca';
import { carenagem, pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const Z: P = [0, 0, 0], R = Math.PI / 180, LASCAS = 5;
const elet = new Map(['alternador', 'caixas', 'cargas'].flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/elet-${a}.glb`)]));
const part = new Map(['motor', 'trem', 'rotor'].flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/partida-${a}.glb`)]));
type Posta = [string, Solido];
const soma = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], NADA: P3 = [0, 0, 0];
/** Peça da elétrica no lugar dela na moto. `u`: alternador aberto; `mais`: deslocamento por peça do grafo. */
function alt(nome: string, k: number, teta: number, u = 0, mais: Record<string, P3> = {}, z?: number): Posta {
  const v = elet.get(nome)!.slice(), c = conjuntoU(nome), q = c ? { a: 0, o: NADA } : poseAberta(nome, k, teta, u), co = Math.cos(q.a), se = Math.sin(q.a), d = mais[pecaDaMalha(nome)] ?? NADA;
  for (let i = 0; i < v.length; i += 3) {
    const p: P3 = [v[i], v[i + 1], v[i + 2]]; let w: P3;
    if (c) w = porEm(LUGAR_U[c], p);
    else w = [co * p[0] - se * p[1] + q.o[0], se * p[0] + co * p[1] + q.o[1], p[2] + (z ?? q.o[2])];
    w = soma(w, d); v[i] = w[0]; v[i + 1] = w[1]; v[i + 2] = w[2];
  }
  return [k ? `${nome}#${k}` : nome, solido(v)];
}
function trem(nome: string, i: number, g: Giros, ex = 0): Posta {
  const t = part.get(nome)!.map((x, k) => (k % 3 < 2 ? x * (FINO[nome] ?? 1) : x)), q = poseUnica(nome, i, g, ex), ct = Math.cos(q.tau * R), st = Math.sin(q.tau * R), c = Math.cos(q.a * R), s = Math.sin(q.a * R);
  for (let k = 0; k < t.length; k += 3) { const u = t[k] - q.pivo[0], v = t[k + 1] - q.pivo[1], x = ct * u - st * v + q.pivo[0] + q.fora[0], y = st * u + ct * v + q.pivo[1] + q.fora[1]; t[k] = c * x - s * y + q.o[0]; t[k + 1] = s * x + c * y + q.o[1]; t[k + 2] += q.o[2]; }
  return [`${nome}#${i}`, solido(t)];
}
/** Tudo o que a partida mostra: o trem dela e o rotor do alternador. */
const partida = (g: Giros, u = 0): Posta[] => [
  ...Object.keys(PARTES).filter((n) => !SAEM_DA_PARTIDA.has(n) && !(u > 0 && /carcaca|eixo_/.test(n))).flatMap((n) => Array.from({ length: PARTES[n].n ?? 1 }, (_, i) => trem(n, i, g, u ? saida(n, u) : 0))),
  ...EXEMPLARES.filter((x) => ficaComPartida(x.nome)).map((x) => alt(x.nome, x.k, g.rotor * R, 0, {}, u ? PARTES[ADOTA[x.nome]].ex * saida(ADOTA[x.nome], u) : 0)),
];
const batem = (S: Posta[], vale: (a: string, b: string) => boolean = () => true) => { const out: string[] = []; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) if (vale(S[i][0], S[j][0])) { const n = penetra(S[i][1], Z, S[j][1], Z) + penetra(S[j][1], Z, S[i][1], Z); if (n > LASCAS) out.push(`${S[i][0]} × ${S[j][0]}: ${n}`); } return out; };
const g = (eng: number, rotor: number, inclina = PRESA, escorrega = 0): Giros => ({ eng, rotor, inclina, escorrega });

describe('um rotor só (P58, etapa 1)', () => {
  for (const [nome, q] of [['parado', g(0, 0)], ['partindo', g(133.3, 133.3)], ['solta', g(62, 301, SOLTA)], ['tranco', g(-23, -23, PRESA, 97)]] as const)
    it(`o rotor do alternador serve à partida, sem nada atravessar: ${nome}`, () => { expect(batem(partida(q))).toEqual([]); }, 60000);
  it('também na vista explodida da partida, a meio caminho e no fim', () => { for (const u of [0.5, 1]) expect(batem(partida(g(17, 17), u))).toEqual([]); }, 60000);
  it('por que nem tudo do alternador serve: a ponta do virabrequim fura as agulhas, e o estator toca os parafusos', () => {
    const q = g(0, 0); expect(batem([alt('ponta_virabrequim', 0, 0), trem('agulhas', 0, q)])).toHaveLength(1);
    expect(batem([...[2, 3].map((k) => alt('bobina', k, 0)), trem('parafuso_embreagem', 0, q)]).length).toBeGreaterThan(0); expect(ficaComPartida('bobina')).toBe(false); expect(ficaComPartida('ponta_virabrequim')).toBe(false);
  });
  it('o motor de partida não entra no cilindro do motor da moto e está perto do lugar do modelo L1', () => {
    const m = [...part].filter(([n]) => /^motor_/.test(n)).map(([n]) => trem(n, 0, g(0, 0))[1]);
    for (const f of geometriaTrem().filter((x) => x.id === 'motor.cilindro').flatMap((x) => x.formas)) {
      if (f.tipo !== 'cilindro' && f.tipo !== 'caixa') continue; const c = naCena(f.centro), e = f.tipo === 'cilindro' ? f.eixo : f.ex, ex: P3 = [-e[0], e[2], e[1]], L = Math.hypot(...ex); let dentro = 0;
      for (const s of m) for (let i = 0; i < s.t.length; i += 3) { const d: P3 = [s.t[i] - c[0], s.t[i + 1] - c[1], s.t[i + 2] - c[2]], ao = (d[0] * ex[0] + d[1] * ex[1] + d[2] * ex[2]) / L, lado = Math.hypot(d[0], d[1], d[2]) ** 2 - ao ** 2, tr = Math.sqrt(Math.max(0, lado - d[2] ** 2));
        if (f.tipo === 'cilindro' ? Math.abs(ao) < f.comprimento * 500 && lado < (f.raio * 1000) ** 2 : Math.abs(ao) < f.dims[0] * 500 && Math.abs(d[2]) < f.dims[1] * 500 && tr < f.dims[2] * 500) dentro++; }
      expect(dentro).toBe(0);
    }
  });
});

describe('dois relógios, um diretor', () => {
  const c = { historia: 'onda' as const, rpm: 1500, farol: true, ventoinha: false };
  it('da partida para o alternador, e de volta, o rotor não sai do lugar', () => {
    let d = passaParaPartida(novoDiretor(), 1.234, 0.8); expect(tetaDe(d, c)).toBeCloseTo(1.234, 12);
    d = { ...d, tP: DURA }; expect(partidaAcabou(d)).toBe(true); const teta = tetaDe(d, c); d = passaParaAlternador(d, teta, 0, c, false); expect(d.manda).toBe('alternador'); expect(tetaDe(d, c)).toBeCloseTo(teta, 9);
    d = { ...d, tA: 3.7 }; const depois = tetaDe(d, c); expect(depois).toBeGreaterThan(teta); expect(tetaDe(passaParaPartida(d, depois, 10.2), c)).toBeCloseTo(depois, 9);
  });
  it('com os marcos em fase, o acerto é de no máximo 30 graus', () => { for (let i = 0; i < 60; i++) { const teta = i * 0.37, d = passaParaAlternador(novoDiretor(), teta, 0, c, true); expect(Math.abs(tetaDe(d, c) - teta)).toBeLessThanOrEqual(30 * R + 1e-9); } });
  it('na volta do trecho e ao ligar um "e se", o rotor segue de onde estava', () => { const d = passaParaPartida(novoDiretor(), 0, 6.3), teta = tetaDe(d, c); for (const f of ['naoSolta', 'naoEscorrega'] as const) expect(tetaDe(passaParaPartida(d, teta, 0.8, f), c, f)).toBeCloseTo(teta, 9); expect(instante(DURA).rpmRotor).toBeCloseTo(1500, 0); });
  it('os doze passos estão em três capítulos, em ordem, e os endereços antigos abrem o capítulo certo', () => {
    expect(CAPITULOS.flatMap((x) => x.passos)).toEqual(Array.from({ length: 12 }, (_, i) => i)); expect(capituloDe(10)).toBe(2);
    for (const a of ['', 'partida', 'nova', 'nova/partida']) expect(abertura(a)).toEqual({ modo: 'entender', passo: 0 }); for (const a of ['dentro', 'nova/dentro']) expect(abertura(a)).toEqual({ modo: 'entender', passo: 6 });
    expect(abertura('nova/mexer').modo).toBe('mexer'); expect(abertura('desmontar').modo).toBe('desmontar');
  });
});

/** Peças grandes no lugar, com o deslocamento de cada uma, e os fios como sólidos. */
const naMoto = (mais: Record<string, P3> = {}, tampa = false, u = 0): Posta[] => EXEMPLARES.filter((x) => NESTA_PAGINA(x.nome) && x.nome !== 'carcaca' && (tampa || x.nome !== 'tampa_magneto')).map((x) => alt(x.nome, x.k, 0.3, u, mais));
const motorPartida = (mais: Record<string, P3> = {}): Posta[] => [...part.keys()].filter((n) => /^motor_|^pinhao/.test(n)).map((n) => { const [id, s] = trem(n, 0, g(0, 0)), d = mais['eletrica.motor_partida'] ?? NADA, t = s.t.slice(); for (let i = 0; i < t.length; i++) t[i] += d[i % 3]; return [id, solido(t)]; });
const fio = (n: FioU): Posta => { const { pos, ix } = solidoFio(FIOS_U[n]); return [n, solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])))]; };
/** Caixas das peças L1, já no referencial do desenho: centro, os três eixos (frente, lado, alto da caixa) e as meias medidas. */
interface Caixa { c: P3; eixos: P3[]; meia: P3 }
function caixaL1(id: string): Caixa[] { return formasL1(id).filter((f) => f.tipo === 'caixa').map((f) => { const L = Math.hypot(...f.ex), x: P3 = [-f.ex[0] / L, f.ex[2] / L, f.ex[1] / L]; return { c: naCena(f.centro), eixos: [x, [0, 0, 1], [-x[1], x[0], 0]], meia: [f.dims[0] * 500, f.dims[1] * 500, f.dims[2] * 500] }; }); }
const naCaixa = (s: Solido, { c, eixos, meia }: Caixa) => { let n = 0; for (let i = 0; i < s.amostras.length; i += 3) if (eixos.every((e, k) => Math.abs([0, 1, 2].reduce((t, j) => t + (s.amostras[i + j] - c[j]) * e[j], 0)) < meia[k] - 0.2)) n++; return n; };
const LIGA: Record<string, RegExp> = { fase: /capa_estator|pontas_estator|chicote_regulador/, saida: /chicote_regulador/, rele: /fusivel/, bateria: /borne_mais|_rele_1|corpo_rele/, partida: /_rele_2|corpo_rele|motor_borne/, terra: /borne_menos/, farol: /farol/, ventoinha: /ventoinha/, cargas: /^$/, painel: /^$/ };

describe('no lugar, na moto (P58, etapa 2)', () => {
  it('nenhuma peça atravessa outra, com o relé e o motor de partida no lugar', () => {
    const S = [...naMoto(), ...motorPartida()], dono = (n: string) => (/^motor_|^pinhao/.test(n) ? 'motor' : conjuntoU(n.replace(/#.*/, '')) ?? 'alternador'); expect(batem(S, (a, b) => dono(a) !== dono(b))).toEqual([]);
    for (const [n, s] of S) for (const id of ['eletrica.chicote', 'eletrica.caixa_bateria']) for (const c of caixaL1(id)) expect(naCaixa(s, c), `${n} × ${id}`).toBe(0);
  }, 60000);
  it('a bateria e a caixa dela não encostam no amortecedor nem na balança, em todo o curso da roda', () => {
    const susp = (['amortecedor', 'balanca'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/susp-t-${a}.glb`)].map(([n, v]) => [a, n, v] as const));
    const bat = naMoto().filter(([n]) => /_bateria|^borne_m/.test(n)), curso = (c: number, baixa = 0) => { const e = estadoSusp(c); return susp.flatMap(([a, n, v]): Posta[] => {
      const p = PARTES_SUSP[n]; if (!p) return []; const q = quadroDe(a, e, p.anda), t = v.slice();
      // As que andam com o olhal de cima sobem com o quadro: no desenho, o amortecedor tem o comprimento DESENHO.
      const dz = p.anda === 'cima' || p.anda === 'mola' ? e.L - DESENHO : 0;
      for (let i = 0; i < v.length; i += 3) { const [x, y, z] = [v[i], v[i + 1], v[i + 2] + dz], w = [0, 1, 2].map((j) => q.o[j] + q.x[j] * x + q.y[j] * y + q.z[j] * z); t.set(soma(naCena([w[0] / 1000, w[1] / 1000, w[2] / 1000]), [0, baixa, 0]), i); }
      return [[`susp:${n}`, solido(t)]]; }); };
    const deles = (a: string, b: string) => a.startsWith('susp:') !== b.startsWith('susp:');
    for (const c of [0, CURSO_PARADA, CURSO_MAX]) { const S = curso(c); expect(batem([...bat, ...S], deles)).toEqual([]); for (const [n, s] of S) for (const k of caixaL1('eletrica.caixa_bateria')) expect(naCaixa(s, k), `${n} × caixa, curso ${c}`).toBe(0); }
    expect(batem([...bat, ...curso(CURSO_PARADA, 158)], deles).length).toBeGreaterThan(0);   // o teste acusa: na primeira altura (0,62 m, 158 mm mais baixa) ela entrava no amortecedor
  }, 60000);
  it('a bateria, a caixa, os fusíveis e o cânister ficam dentro da moto: a carenagem cobre tudo, dos dois lados', () => {
    const { descoberto } = carenagem('../public/pecas/terceiros/ns200-ug2.glb', MOTO, [150, 900, 100, 600]);
    const fora = (P: ArrayLike<number>, sobe = 0) => { let n = 0; for (let i = 0; i < P.length; i += 3) if (descoberto([P[i], P[i + 1] + sobe, P[i + 2]])) n++; return (100 * n) / (P.length / 3); };
    const caixa = ({ c, eixos, meia }: Caixa) => { const P: number[] = []; for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-1, 1]) for (const w of [-1, 0, 1]) P.push(...[0, 1, 2].map((j) => c[j] + u * meia[0] * eixos[0][j] + v * meia[1] * eixos[1][j] + w * meia[2] * eixos[2][j])); return P; };
    const bat = naMoto().filter(([n]) => /_bateria|^borne_m/.test(n)); expect(bat.length).toBeGreaterThan(2);
    for (const [n, s] of bat) expect(fora(s.amostras), n).toBeLessThan(1);
    for (const k of caixaL1('eletrica.caixa_bateria')) expect(fora(caixa(k)), 'caixa da bateria').toBeLessThan(5);
    const CF = refEletrica().caixaFusiveis; expect(descoberto(naCena(CF)), 'fusíveis').toBe(false);
    const cani = geometriaInjecao().find((g) => /canister/.test(g.id))!.formas.find((f) => f.tipo === 'cilindro')! as unknown as { centro: P; raio: number; comprimento: number }, C = naCena(cani.centro), P: number[] = [];
    for (let a = 0; a < 24; a++) for (const z of [-0.5, 0.5]) P.push(C[0] + 1000 * cani.raio * Math.cos((a * Math.PI) / 12), C[1] + 1000 * cani.raio * Math.sin((a * Math.PI) / 12), C[2] + z * 1000 * cani.comprimento);
    expect(fora(P), 'cânister').toBe(0);
    expect(Math.max(...bat.map(([, s]) => fora(s.amostras, 18)))).toBeGreaterThan(10);   // o teste acusa: na altura de antes (0,778 m), de quando a casca era a da Pulsar antiga, ela furava o banco
  }, 60000);
  it('nenhum fio atravessa peça nem outro fio, fora de onde se liga', () => {
    const P = [...naMoto(), ...motorPartida()], F = NOMES_FIO_U.map(fio), out: string[] = [];
    for (const [f, a] of F) for (const [p, b] of P) if (!LIGA[f.split('_')[0]].test(p)) { const n = penetra(a, Z, b, Z) + penetra(b, Z, a, Z); if (n > 2) out.push(`${f} × ${p}: ${n}`); }
    const E = /^(saida|cargas|rele|painel)$/, RAMO = /^(cargas|farol|ventoinha)$/;
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const [a, b] = [F[i], F[j]]; if ([E, RAMO, /^fase/].slice(0, 2).some((re) => re.test(a[0]) && re.test(b[0]))) continue; if (penetra(a[1], Z, b[1], Z) + penetra(b[1], Z, a[1], Z) > 0) out.push(`${a[0]} × ${b[0]}`); }
    for (const [f, a] of F) for (const id of ['eletrica.chicote', 'eletrica.caixa_bateria']) for (const c of caixaL1(id)) if (!(f === 'painel' && id === 'eletrica.chicote') && naCaixa(a, c)) out.push(`${f} × ${id}`);
    expect(out).toEqual([]);
  }, 60000);
  it('o teste acusa: o relé levado para dentro da bateria', () => { expect(batem(naMoto({ 'eletrica.rele_partida': [130, 110, 70] }).filter(([n]) => /rele|_bateria/.test(n)), (a, b) => /rele/.test(a) !== /rele/.test(b)).length).toBeGreaterThan(0); });
  it('os fios que levam corrente começam onde o anterior termina, e o que entra na emenda é o que sai dela', () => {
    for (const n of ['cargas', 'rele', 'painel'] as const) expect(FIOS_U[n].p[0]).toEqual(FIOS_U.saida.p.at(-1));
    for (const rpm of [1500, 5000]) for (const f of [true, false]) { const e = estadoElet(rpm, f, true), i = (n: FioU) => correnteNoFio(n, e); expect(i('saida')).toBeCloseTo(i('cargas') + i('painel') + i('rele'), 9); expect(i('cargas')).toBeCloseTo(i('farol') + i('ventoinha'), 9); expect(i('bateria')).toBe(i('rele')); }
  });
  it('toda malha e todo fio levam a uma peça do grafo, e as fichas citadas existem', () => {
    for (const n of [...Object.keys(PARTES_ELET).filter(NESTA_PAGINA), ...Object.keys(PARTES)]) expect(() => peca(pecaDaMalha(n)), n).not.toThrow(); for (const id of Object.values(PECA_DO_FIO)) expect(() => peca(id)).not.toThrow();
    for (const [, , cat] of SEM_FICHA) if (cat) expect(ficha(cat), cat).toBeDefined();
    // As 15 peças da página da elétrica continuam todas na tela.
    const tem = new Set([...Object.keys(PARTES_ELET).filter(NESTA_PAGINA).map(pecaDaMalha), ...Object.keys(PARTES).map(pecaDaMalha), ...Object.values(PECA_DO_FIO), ...Object.keys(PECAS_L1)]); for (const p of grafo.pecas.filter((x) => x.sistema === 'sis.eletrica')) expect(tem.has(p.id), p.id).toBe(true);
  });
});

describe('desmontar (P58, etapa 5)', () => {
  const dono = (n: string) => (/^motor_|^pinhao/.test(n) ? 'eletrica.motor_partida' : pecaDaMalha(n.replace(/#.*/, '')));
  it('na vista explodida do sistema nada atravessa nada', () => { expect(batem([...naMoto(EXPLODE, true), ...motorPartida(EXPLODE)], (a, b) => dono(a) !== dono(b))).toEqual([]); }, 60000);
  for (const [nome, passos] of [['bateria', ['eb1', 'eb2', 'eb3']], ['magneto', ['em1', 'em2', 'em3']]] as const) it(`no fim de cada passo do procedimento, nada atravessa nada: ${nome}`, () => {
    const mais: Record<string, P3> = {}; for (const p of passos) { for (const [id, d] of Object.entries(MOVE[p])) mais[id] = soma(mais[id] ?? NADA, d); expect(batem(naMoto(mais, nome === 'magneto'), (a, b) => dono(a) !== dono(b)), p).toEqual([]); }
  }, 60000);
  it('todo passo dos dois procedimentos tem movimento para as peças que cita', () => { for (const pr of grafo.procedimentos.filter((x) => /proc\.(bateria|magneto)/.test(x.id))) for (const p of pr.passos) for (const id of p.pecas) if (id !== 'eletrica.fios_estator') expect(MOVE[p.id][id], `${p.id} ${id}`).toBeDefined(); });
});
