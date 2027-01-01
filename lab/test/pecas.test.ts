// F5: contrato do grafo de interfaces e relações geométricas do freio dianteiro gerado a partir dos fatos.
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { grafo, liberados, ordemTopologica, problemasDoGrafo, type Grafo } from '../src/pecas/grafo';
import { geometriaFreioD, noMestre, referencias, norma, sub, type Forma, type Geometria, type V3 } from '../src/pecas/freio-d';
import { geometriaDirecao } from '../src/pecas/direcao';
import { geometriaFreioT } from '../src/pecas/freio-t';
import { geometriaArref } from '../src/pecas/arrefecimento';
import { geometriaOleo } from '../src/pecas/lubrificacao';
import { geometriaEletrica } from '../src/pecas/eletrica';
import { geometriaInjecao } from '../src/pecas/injecao';
import { bielaEm, comprimentoTrajeto, elosParaDistancia, geometriaTrem, raioCoroa, refTrem, trajetoCorrente } from '../src/pecas/trem-forca';

const geos = geometriaFreioD();
const geo = (id: string) => geos.find((g) => g.id === id)!;
const centro = (f: Forma): V3 => (f.tipo === 'tubo' ? f.pontos[0] : f.centro);
const r = referencias();
const raioDoEixo = (p: V3) => Math.hypot(p[0] - r.eixoRoda[0], p[2] - r.eixoRoda[2]);

describe('grafo de interfaces', () => {
  it('cumpre o contrato (referências, ids únicos, peças ligadas, procedimentos sem ciclo)', () => {
    expect(problemasDoGrafo()).toEqual([]);
  });

  it('acusa os erros típicos', () => {
    const ruim: Grafo = JSON.parse(JSON.stringify(grafo));
    ruim.pecas.push({ id: 'solta', nome: 'x', sistema: 'sis.nada', nivel: 'L1', fatos: ['fato.inexistente'], funcao: '' });
    ruim.conexoes.push({ id: 'c.x', de: 'freio.d.disco', para: 'nao.existe', tipo: 'forca', descricao: '' });
    ruim.procedimentos[0].precedencia.push(['pp4', 'pp1']);
    const e = problemasDoGrafo(ruim).join('\n');
    for (const m of ['sistema desconhecido', 'fato desconhecido', 'sem função', 'destino desconhecido', 'peça solta', 'ciclo']) expect(e).toContain(m);
  });

  it('cada peça do grafo tem geometria (numa das páginas), e cada geometria é uma peça do grafo', () => {
    const todas = [...geos, ...geometriaTrem(), ...geometriaDirecao(), ...geometriaFreioT(), ...geometriaArref(), ...geometriaOleo(), ...geometriaEletrica(), ...geometriaInjecao()].map((g) => g.id);
    expect(new Set(todas).size).toBe(todas.length);
    expect(new Set(todas)).toEqual(new Set(grafo.pecas.map((p) => p.id)));
  });

  it('cada peça aparece na página 3D do seu sistema', () => {
    const freioEDirecao = new Set([...geos, ...geometriaDirecao()].map((g) => g.id));
    const naPagina = { F5: freioEDirecao, 'F5-DIRECAO': freioEDirecao, 'F5-TREM': new Set(geometriaTrem().map((g) => g.id)), 'F5-FREIOT': new Set(geometriaFreioT().map((g) => g.id)), 'F5-ARREF': new Set(geometriaArref().map((g) => g.id)), 'F5-OLEO': new Set(geometriaOleo().map((g) => g.id)), 'F5-ELET': new Set(geometriaEletrica().map((g) => g.id)), 'F5-INJ': new Set(geometriaInjecao().map((g) => g.id)) } as Record<string, Set<string>>;
    for (const p of grafo.pecas) {
      const pag = grafo.sistemas.find((s) => s.id === p.sistema)!.pagina;
      expect(naPagina[pag].has(p.id), `${p.id} em ${pag}`).toBe(true);
    }
  });

  it('o caminho da força vai dos dedos ao solo passando pelo fluido', () => {
    // Busca em largura só por conexões de força, fluido e torque.
    const passa = (de: string) => grafo.conexoes.filter((c) => c.de === de && ['forca', 'fluido', 'torque'].includes(c.tipo)).map((c) => c.para);
    const vistos = new Set<string>(['externo.piloto']);
    const fila = ['externo.piloto'];
    while (fila.length) for (const p of passa(fila.shift()!)) if (!vistos.has(p)) { vistos.add(p); fila.push(p); }
    for (const id of ['freio.d.cilindro_mestre', 'abs.unidade', 'freio.d.pistoes', 'freio.d.pastilha_fixa', 'freio.d.disco', 'roda.d', 'externo.solo']) expect(vistos).toContain(id);
  });

  it('procedimento: só libera o que a precedência deixa e tem ordem possível', () => {
    const pr = grafo.procedimentos.find((p) => p.id === 'proc.pastilhas_d')!;
    expect(liberados(pr, new Set())).toEqual(['pp1']);
    expect(liberados(pr, new Set(['pp1']))).toEqual(['pp2']);
    expect(ordemTopologica(pr)).toEqual(['pp1', 'pp2', 'pp3', 'pp4']);
    const pinca = grafo.procedimentos.find((p) => p.id === 'proc.pinca_d')!;
    expect(new Set(liberados(pinca, new Set()))).toEqual(new Set(['pc1', 'pc2']));
    expect(liberados(pinca, new Set(['pc1']))).toEqual(['pc2', 'pc3']);
  });

  it('o torque dos parafusos da pinça no grafo bate com o fato', () => {
    const t = fato('freio.d.torque_pinca');
    expect(t.faixa[0]).toBeCloseTo(2.2 * 9.80665, 1);
    expect(t.faixa[1]).toBeCloseTo(2.8 * 9.80665, 1);
  });
});

describe('geometria do freio dianteiro, a partir dos fatos', () => {
  it('o disco tem o diâmetro e a espessura da base, centrado no eixo', () => {
    const f = geo('freio.d.disco').formas[0];
    expect(f.tipo).toBe('anel');
    if (f.tipo !== 'anel') return;
    expect(2 * f.raioExt).toBeCloseTo(fato('freio.d.disco_diametro').valor, 9);
    expect(f.espessura).toBeCloseTo(fato('freio.d.disco_espessura').valor, 9);
    expect(raioDoEixo(f.centro)).toBeLessThan(1e-12);
  });

  it('as pastilhas ficam no raio efetivo e encostam nas duas faces do disco', () => {
    for (const [id, sinal] of [['freio.d.pastilha_pistao', 1], ['freio.d.pastilha_fixa', -1]] as const) {
      const f = geo(id).formas[0];
      if (f.tipo !== 'caixa') throw new Error('pastilha deveria ser caixa');
      expect(raioDoEixo(f.centro)).toBeCloseTo(r.raioEfetivo, 9);
      const faceInterna = f.centro[1] - (sinal * r.lado * f.dims[1]) / 2;
      expect(faceInterna).toBeCloseTo(r.yDisco + (sinal * r.lado * r.espessuraDisco) / 2, 9);
      expect(f.dims[1]).toBeCloseTo(fato('freio.d.pastilha_espessura').valor, 9);
    }
  });

  it('a pastilha cobre o raio efetivo dentro do disco (não passa da borda)', () => {
    const f = geo('freio.d.pastilha_pistao').formas[0];
    if (f.tipo !== 'caixa') throw new Error();
    expect(r.raioEfetivo + f.dims[0] / 2).toBeLessThanOrEqual(r.raioDisco);
  });

  it('os pistões têm o diâmetro da base e ficam atrás da pastilha do lado deles', () => {
    const pistoes = geo('freio.d.pistoes').formas;
    expect(pistoes).toHaveLength(fato('freio.d.n_pistoes').valor);
    const pad = geo('freio.d.pastilha_pistao').formas[0];
    for (const f of pistoes) {
      if (f.tipo !== 'cilindro' || pad.tipo !== 'caixa') throw new Error();
      expect(2 * f.raio).toBeCloseTo(fato('freio.d.pistao_pinca_diametro').valor, 9);
      const faceDoPistao = f.centro[1] - (r.lado * f.comprimento) / 2;
      expect(faceDoPistao).toBeCloseTo(pad.centro[1] + (r.lado * pad.dims[1]) / 2 + r.lado * 0.0, 2);
      expect(r.lado * (f.centro[1] - pad.centro[1])).toBeGreaterThan(0);
    }
  });

  it('o disco cabe entre as pernas do garfo e a roda fônica fica dentro do disco', () => {
    const dg = fato('garfo.distancia_tubos').valor;
    expect(Math.abs(r.yDisco) + r.espessuraDisco / 2).toBeLessThan(dg / 2 - fato('garfo.diametro_tubo').valor / 2);
    const fon = geo('abs.fonica_d').formas[0];
    if (fon.tipo !== 'anel') throw new Error();
    expect(fon.raioExt).toBeLessThan(r.raioDisco - 0.03);
    expect(fon.furos).toBe(fato('roda.d.fonica_dentes').valor);
  });

  it('a pinça fica atrás do garfo, sem atravessar o tubo', () => {
    // Distância do centro da pinça à linha do tubo (no plano xz) maior que raio do tubo + metade da pinça.
    const p = r.centroPinca;
    const d = sub(p, r.eixoRoda);
    const ao = d[0] * r.u[0] + d[2] * r.u[2];
    const perp = Math.hypot(d[0] - ao * r.u[0], d[2] - ao * r.u[2]);
    expect(perp).toBeGreaterThan(fato('garfo.diametro_tubo').valor / 2 + 0.03);
  });

  it('as mangueiras ligam o que o grafo diz que ligam', () => {
    const ponta = (id: string) => { const f = geo(id).formas[0]; if (f.tipo !== 'tubo') throw new Error(); return [f.pontos[0], f.pontos[f.pontos.length - 1]] as const; };
    const [m0, m1] = ponta('freio.d.mangueira_mestre_abs');
    expect(norma(sub(m0, noMestre([0, 51, 0])))).toBeLessThan(0.025);   // no bocal, que desce do fundo do cilindro (P132)
    expect(norma(sub(m1, r.abs))).toBeLessThan(0.08);
    const [a0, a1] = ponta('freio.d.mangueira_abs_pinca');
    expect(norma(sub(a0, r.abs))).toBeLessThan(0.08);
    expect(norma(sub(a1, centro(geo('freio.d.banjo').formas[0])))).toBeLessThan(0.02);
  });

  it('o cilindro mestre e a manete ficam do lado direito (y negativo)', () => {
    for (const id of ['freio.d.cilindro_mestre', 'freio.d.manete']) expect(centro(geo(id).formas[0])[1]).toBeLessThan(0);
  });

  it('o eixo de direção e o garfo dão um trail coerente com o fato', () => {
    // Offset do garfo implícito (tubos passando pelo eixo da roda): d = R·sen ε − trail·cos ε. Positivo e de 2 a 8 cm.
    const eps = fato('dir.caster').valor, R = fato('pneu.d.raio').valor, t = fato('dir.trail').valor;
    const offset = R * Math.sin(eps) - t * Math.cos(eps);
    expect(offset).toBeGreaterThan(0.02);
    expect(offset).toBeLessThan(0.08);
  });

  it('trocar o lado do disco espelha a pinça e o disco, e não mexe no cilindro mestre', () => {
    const esq = geometriaFreioD({ 'freio.d.lado': 1 }), dir = geometriaFreioD({ 'freio.d.lado': -1 });
    const y = (gs: Geometria[], id: string) => centro(gs.find((g) => g.id === id)!.formas[0])[1];
    expect(y(dir, 'freio.d.disco')).toBeCloseTo(-y(esq, 'freio.d.disco'), 12);
    expect(y(dir, 'freio.d.pinca')).toBeCloseTo(-y(esq, 'freio.d.pinca'), 12);
    expect(y(dir, 'freio.d.cilindro_mestre')).toBeCloseTo(y(esq, 'freio.d.cilindro_mestre'), 12);
    // A base segue a foto do manual BR: disco do lado direito (y negativo).
    expect(y(geos, 'freio.d.disco')).toBeLessThan(0);
  });

  it('os passos dos procedimentos movem peças que têm geometria', () => {
    for (const pr of grafo.procedimentos) for (const p of pr.passos) {
      expect(Number.isFinite(p.movimento.distancia)).toBe(true);
      const todas = [...geos, ...geometriaTrem(), ...geometriaDirecao(), ...geometriaFreioT(), ...geometriaArref(), ...geometriaOleo(), ...geometriaEletrica(), ...geometriaInjecao()];
      for (const id of p.pecas) expect(todas.find((g) => g.id === id)).toBeDefined();
    }
  });
});

describe('trem de força: dentes, corrente e biela, a partir dos fatos', () => {
  const rt = refTrem();
  const gt = geometriaTrem();
  const gtr = (id: string) => gt.find((g) => g.id === id)!;
  const v = (id: string) => fato(id).valor;

  it('as relações oficiais batem com os dentes oficiais (até o arredondamento do manual)', () => {
    for (let i = 1; i <= 6; i++) expect(Math.abs(v(`trans.marcha${i}_z_saida`) / v(`trans.marcha${i}_z_entrada`) - v(`trans.marcha${i}`))).toBeLessThan(1e-3);
    expect(Math.abs(v('trans.z_primaria_movida') / v('trans.z_primaria_motora') - v('trans.primaria'))).toBeLessThan(1e-9);   // P66: o fato é a fração dos dentes
    expect(Math.abs(v('trans.z_coroa') / v('trans.z_pinhao') - v('trans.final'))).toBeLessThan(1e-3);
  });

  it('cada par do câmbio engrena: os raios primitivos somam a distância entre os eixos', () => {
    const ent = gtr('cambio.eixo_entrada').formas.filter((f) => f.tipo === 'engrenagem');
    const sai = gtr('cambio.eixo_saida').formas.filter((f) => f.tipo === 'engrenagem');
    expect(ent).toHaveLength(6);
    expect(norma(sub(rt.eixoEntrada, rt.pinhao))).toBeCloseTo(v('trans.distancia_eixos_cambio'), 12);
    ent.forEach((a, i) => {
      const b = sai[i];
      if (a.tipo !== 'engrenagem' || b.tipo !== 'engrenagem') throw new Error();
      expect(a.raio + b.raio).toBeCloseTo(v('trans.distancia_eixos_cambio'), 12);
      expect(b.raio / a.raio).toBeCloseTo(v(`trans.marcha${i + 1}_z_saida`) / v(`trans.marcha${i + 1}_z_entrada`), 12);
      expect(a.centro[1]).toBeCloseTo(b.centro[1], 12); // mesmo plano
    });
  });

  it('a primária engrena: raios somam a distância virabrequim–eixo de entrada', () => {
    const a = gtr('trans.primaria_motora').formas[0], b = gtr('embreagem.cesta').formas[0];
    if (a.tipo !== 'engrenagem' || b.tipo !== 'engrenagem') throw new Error();
    expect(a.raio + b.raio).toBeCloseTo(norma(sub(rt.virabrequim, rt.eixoEntrada)), 12);
    expect(a.dentes).toBe(22); expect(b.dentes).toBe(72);
  });

  it('pinhão e coroa: raio primitivo da corrente 520 e os dois no mesmo plano (roda alinhada)', () => {
    expect(rt.rPinhao).toBeCloseTo(raioCoroa(0.015875, 14), 12);
    expect(rt.rPinhao * 1000).toBeCloseTo(35.67, 1);
    const p = gtr('trans.pinhao').formas[0], c = gtr('trans.coroa').formas[0];
    if (p.tipo !== 'engrenagem' || c.tipo !== 'engrenagem') throw new Error();
    expect(p.centro[1]).toBeCloseTo(c.centro[1], 12);
    expect(norma(sub([p.centro[0], 0, p.centro[2]], [c.centro[0], 0, c.centro[2]]))).toBeCloseTo(v('trans.distancia_pinhao_coroa'), 12);
  });

  it('a distância pinhão–coroa calculada devolve os 108 elos oficiais com 14/39', () => {
    expect(elosParaDistancia(v('trans.distancia_pinhao_coroa'), v('corrente.passo'), 14, 39)).toBeCloseTo(v('corrente.elos'), 1);
  });

  it('achado: com a coroa de 40 dentes, a mesma corrente fica ~0,5 elo curta', () => {
    const n = elosParaDistancia(v('trans.distancia_pinhao_coroa'), v('corrente.passo'), 14, 40);
    expect(n - v('corrente.elos')).toBeGreaterThan(0.4);
    expect(n - v('corrente.elos')).toBeLessThan(0.7);
  });

  it('o trajeto desenhado da corrente tem o comprimento da fórmula (± 0,15 elo)', () => {
    const L = comprimentoTrajeto(trajetoCorrente(rt)) / v('corrente.passo');
    expect(Math.abs(L - elosParaDistancia(v('trans.distancia_pinhao_coroa'), v('corrente.passo'), v('trans.z_pinhao'), v('trans.z_coroa')))).toBeLessThan(0.15);
  });

  it('biela de comprimento constante e curso de 49 mm em qualquer ângulo', () => {
    for (const th of [0, 0.7, 1.35, 2, Math.PI, 4.4]) {
      const b = bielaEm(rt, th);
      expect(norma(sub(b.pino, b.moente))).toBeCloseTo(v('motor.biela'), 12);
    }
    expect(bielaEm(rt, 0).s - bielaEm(rt, Math.PI).s).toBeCloseTo(v('motor.curso'), 12);
  });

  it('o pistão cabe no cilindro e o cilindro aponta para a frente e para cima', () => {
    expect(rt.cilindro[0]).toBeGreaterThan(0);
    expect(rt.cilindro[2]).toBeGreaterThan(0);
    const p = gtr('motor.pistao').formas[0];
    if (p.tipo !== 'cilindro') throw new Error();
    expect(2 * p.raio).toBeCloseTo(v('motor.diametro'), 12);
  });

  it('embreagem do lado oposto à corrente', () => {
    const cesta = gtr('embreagem.cesta').formas[0];
    if (cesta.tipo !== 'engrenagem') throw new Error();
    expect(Math.sign(cesta.centro[1])).toBe(-Math.sign(rt.yCorrente));
  });
});
