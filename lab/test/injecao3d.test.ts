// P10.5: geometria L1 da injeção gerada a partir dos fatos (só verificação: confere relações, não valida forma).
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { fato } from '../src/fatos';
import { naBarra, norma, sub, type Forma, type V3 } from '../src/pecas/freio-d';
import { anguloBoia, geometriaInjecao, refInjecao } from '../src/pecas/injecao';
import { CORPO_MOTO, daGlb, noTanque } from '../src/pecas/inj-tanque';
import { pecasDoGlb } from './glb';
import { grafo } from '../src/pecas/grafo';
import { geometriaDe } from '../src/pecas/todas';
import { refTrem } from '../src/pecas/trem-forca';
import { configTeste, entradaAceleracao, entradaConsumo, valor } from '../src/parametros';
import * as CS from '../src/modelos/consumo';
import { reducaoTotal } from '../src/modelos/trem';

const geos = geometriaInjecao();
const geo = (id: string) => geos.find((g) => g.id === id)!;
const r = refInjecao();
const tubo = (id: string, i = 0) => { const f = geo(id).formas[i]; if (f.tipo !== 'tubo') throw new Error(`${id} não é tubo`); return f.pontos; };
const centro = (f: Forma) => { if (f.tipo === 'tubo') throw new Error('tubo'); return f.centro; };
const dist = (a: V3, b: V3) => norma(sub(a, b));

describe('injeção em 3D (P10.5)', () => {
  it('cada peça do sistema tem geometria na página F5-INJ e ficha L1 no catálogo, com a fonte das cotas', () => {
    const doSistema = grafo.pecas.filter((p) => p.sistema === 'sis.injecao');
    expect(doSistema.length).toBe(17);
    expect(grafo.sistemas.find((s) => s.id === 'sis.injecao')).toMatchObject({ pagina: 'F5-INJ', experimentos: ['E019'] });
    for (const p of doSistema) {
      expect(geometriaDe(p.id)?.pagina, p.id).toBe('F5-INJ');
      const f = ficha(p.id)!;
      expect(f, p.id).toBeDefined();
      expect(f.noGrafo, p.id).toBe(true);
      expect(f.modelo3d.nivel, p.id).toBe('L1');
      expect(f.modelo3d.nota ?? '', p.id).toMatch(/L1/);
      // catálogo local é da carburada: nada fica "confirmado" sem um anúncio que cite a FI ou o catálogo da Bajaj da UG2 FI ABS (lote 14)
      for (const c of f.codigos) {
        if (c.status === 'confirmado') expect((c.fonte.documento.startsWith('https://') && /anúncio/.test(c.variante)) || (c.fonte.documento.includes('ug2-fi-abs') && /UG2/.test(c.variante)), `${p.id} ${c.codigo}`).toBe(true);
        else expect(c.status, `${p.id} ${c.codigo}`).toBe('a confirmar');
      }
    }
  });

  it('os fatos novos têm fonte; as cotas sem fonte são suposições com faixa', () => {
    for (const id of ['injecao.bomba_pressao', 'injecao.bomba_volume_10s']) {
      expect(fato(id).metodo, id).toBe('documento');
      expect(fato(id).fonte.documento, id).toMatch(/^manuais\//);
    }
    for (const id of ['injecao.borboleta_diametro', 'injecao.bomba_flange_diametro', 'injecao.bomba_x', 'injecao.caixa_filtro_x']) {
      const f = fato(id);
      expect(f.metodo, id).toBe(id.startsWith('injecao.bomba') ? 'foto-calibrada' : 'suposicao');
      expect(f.faixa[1], id).toBeGreaterThan(f.faixa[0]);
    }
  });

  it('a admissão sai da face de trás do cabeçote, para trás e para cima, e chega à caixa do filtro', () => {
    expect(r.d[0]).toBeLessThan(0);
    expect(r.d[2]).toBeGreaterThan(0);
    expect(r.cima[2]).toBeGreaterThan(0);
    expect(Math.abs(r.cima[0] * r.d[0] + r.cima[2] * r.d[2])).toBeLessThan(1e-12);
    expect(r.janela[0]).toBeLessThan(r.cabecote[0]);
    // Corpo de borboleta entre a janela e a caixa; o duto da caixa termina na ponta do corpo.
    expect(r.corpo[0]).toBeLessThan(r.janela[0]);
    expect(r.corpo[0]).toBeGreaterThan(r.caixaFiltro[0] + r.dimsCaixa[0] / 2);
    const duto = tubo('injecao.caixa_filtro_ar', 2);
    expect(-sub(duto[0], r.caixaFiltro).reduce((a, x, i) => a + x * r.d[i], 0)).toBeCloseTo(r.dimsCaixa[0] / 2, 9);   // na face da frente da caixa, que pende com a admissão
    // O lugar escrito em inj-tanque.ts, com que o GLB do tanque e da mangueira foi feito, é o daqui.
    expect(r.corpo[0] * 1000).toBeCloseTo(CORPO_MOTO[0], 1); expect(r.corpo[2] * 1000).toBeCloseTo(CORPO_MOTO[1], 1);
    expect(dist(duto.at(-1)!, r.corpo)).toBeLessThan(0.04);
    // O furo do corpo de borboleta é o fato; a borboleta cabe nele.
    const corpo = geo('injecao.corpo_borboleta').formas[0] as Extract<Forma, { tipo: 'anel' }>;
    expect(corpo.raioInt).toBeCloseTo(valor('injecao.borboleta_diametro') / 2, 12);
    const disco = geo('injecao.borboleta').formas[0] as Extract<Forma, { tipo: 'cilindro' }>;
    expect(disco.raio).toBeLessThan(corpo.raioInt);
    expect(dist(disco.centro, r.corpo)).toBeLessThan(1e-12);
  });

  it('o injetor entra no corpo de borboleta, depois do disco, e aponta para o cabeçote (manual da FI, p. 48 e 57)', () => {
    const rel = sub(r.pontaInjetor, r.corpo), ao = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    expect(dist(r.pontaInjetor, r.janela)).toBeLessThan(dist(r.corpo, r.janela));         // depois do disco
    expect(ao(rel, r.d)).toBeLessThan(-0.005); expect(ao(rel, r.d)).toBeGreaterThan(-0.03); // ainda dentro do corpo (60 mm)
    expect(ao(rel, r.cima)).toBeCloseTo(r.raioFuro, 12);                                 // na parede do furo
    expect(ao(r.eixoInjetor, r.d)).toBeLessThan(0); expect(ao(r.eixoInjetor, r.cima)).toBeLessThan(0);
    // Polia e motor de passo à esquerda (y > 0); TPS à direita.
    expect(centro(geo('injecao.corpo_borboleta').formas[1])[1]).toBeGreaterThan(0.03);
    expect(centro(geo('injecao.motor_passo').formas[0])[1]).toBeGreaterThan(0);
    expect(centro(geo('injecao.tps').formas[0])[1]).toBeLessThan(0);
  });

  it('a bomba fica no fundo do tanque (a flange na posição do fato), e a mangueira vai dela ao injetor', () => {
    expect(r.flange[0]).toBeCloseTo(valor('injecao.bomba_x'), 12);
    // A flange está na sede da bomba do tanque detalhado (P98): o fato e a malha dão o mesmo lugar.
    const sede = pecasDoGlb('../public/pecas/detalhado/tanque-interno.glb').get('sede_bomba')!, p: V3[] = []; for (let i = 0; i < sede.length; i += 3) p.push(daGlb(noTanque([sede[i], sede[i + 1], sede[i + 2]])));
    const meio = [0, 1, 2].map((k) => (Math.min(...p.map((q) => q[k])) + Math.max(...p.map((q) => q[k]))) / 2000);
    expect(r.flange[0]).toBeCloseTo(r.corpo[0] + meio[0], 2.5); expect(r.flange[2]).toBeCloseTo(r.corpo[2] + meio[1], 2);
    const corpoBomba = centro(geo('injecao.bomba').formas[1]);
    expect(corpoBomba[2]).toBeGreaterThan(r.flange[2]);                  // a bomba fica para dentro do tanque
    const mg = tubo('injecao.mangueira_combustivel');
    // Duas mangueiras e o filtro em linha entre elas (P103): a primeira sai da bomba, e as pontas das duas ficam nos bicos do filtro.
    const ate = tubo('injecao.mangueira_combustivel', 1), filtro = geo('injecao.filtro_gasolina').formas as Extract<Forma, { tipo: 'cilindro' }>[], bico = (k: number, s: number): V3 => [filtro[k].centro[0] + (s * filtro[k].comprimento) / 2, filtro[k].centro[1], filtro[k].centro[2]];
    expect(dist(ate[0], r.flange)).toBeLessThan(0.04); expect(dist(ate.at(-1)!, bico(1, 1))).toBeLessThan(0.008); expect(dist(mg[0], bico(2, -1))).toBeLessThan(0.008);
    expect(dist(mg.at(-1)!, r.injetor)).toBeLessThan(0.05);
    // A ECU fica sob o banco, atrás da caixa do filtro; o cabo vai da manopla direita à polia.
    expect(r.ecu[0]).toBeLessThan(r.caixaFiltro[0] - r.dimsCaixa[0] / 2);
    const cabo = tubo('injecao.cabo_acelerador');
    expect(cabo[0][1]).toBeGreaterThan(0);
    expect(dist(cabo.at(-1)!, naBarra(-0.205))).toBeLessThan(0.03);   // entra no comando do punho, na barra do guidão (P132)
    expect(r.manopla[1]).toBeLessThan(-0.2);
  });

  it('a boia sobe com o nível e não passa do teto do tanque; a vista explodida move cada peça', () => {
    const angs = [0, 0.25, 0.5, 0.75, 1].map((x) => anguloBoia(r, x));
    for (let i = 1; i < angs.length; i++) expect(angs[i]).toBeLessThanOrEqual(angs[i - 1]);   // negativo = sobe
    expect(r.bracoBoia * Math.sin(-angs.at(-1)!)).toBeLessThan(0.2);
    for (const g of geos) expect(norma(g.explosao), g.id).toBeGreaterThan(0.05);
  });

  it('as contas da página saem do modelo da E019 sem mudá-lo, e caem nas faixas publicadas', () => {
    const e = entradaConsumo();
    const ea = entradaAceleracao(configTeste());
    const v = e.v, p = CS.ponto(e, v);
    const vazao = v / p.economia;
    const w = (v / ea.trem.raioRoda) * reducaoTotal(ea.trem, 6);
    const porCiclo = vazao / (w / (4 * Math.PI));
    // Só verificação: em cruzeiro, menos de 30 mm³ por ciclo, e a bomba manda muito mais do que o motor queima.
    expect(porCiclo * 1e9).toBeGreaterThan(3);
    expect(porCiclo * 1e9).toBeLessThan(30);
    expect(valor('injecao.bomba_volume_10s') / 10 / vazao).toBeGreaterThan(5);
    const Vd = (Math.PI / 4) * valor('motor.diametro') ** 2 * valor('motor.curso');
    const ench = (valor('combustivel.estequiometrica') * porCiclo * e.rhoComb) / (e.rho * Vd);
    expect(ench).toBeGreaterThan(0.1);
    expect(ench).toBeLessThan(1);
    expect(w).toBeLessThan(ea.omegaLimite);
  });

  it('o rotor que a ECU lê fica no virabrequim (contexto da página)', () => {
    expect(grafo.conexoes.find((c) => c.de === 'eletrica.rotor' && c.para === 'injecao.ecu')?.tipo).toBe('sinal');
    expect(refTrem().virabrequim[0]).toBeGreaterThan(r.ecu[0]);
  });
});
