// P10.3: geometria L1 da lubrificação gerada a partir dos fatos (só verificação: confere relações, não valida forma).
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { fato } from '../src/fatos';
import { norma, sub, type Forma, type V3 } from '../src/pecas/freio-d';
import { CAMINHO_OLEO, centrosRotores, FORMAS_ROTORES, geometriaOleo, LOBOS_ROTOR, refOleo } from '../src/pecas/lubrificacao';
import { refArref } from '../src/pecas/arrefecimento';
import { grafo } from '../src/pecas/grafo';
import { geometriaDe } from '../src/pecas/todas';
import { geometriaTrem, refTrem } from '../src/pecas/trem-forca';
import { valor } from '../src/parametros';

const geos = geometriaOleo();
const geo = (id: string) => geos.find((g) => g.id === id)!;
const r = refOleo();
const tubo = (id: string, i = 0) => { const f = geo(id).formas[i]; if (f.tipo !== 'tubo') throw new Error(`${id} não é tubo`); return f.pontos; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Ponto dentro da carcaça que o trem de força desenha (o corpo e o fundo: caixas orientadas no plano xz, ±0,11 m em y).
const carcaca = geometriaTrem().find((g) => g.id === 'motor.carcaca')!.formas as Extract<Forma, { tipo: 'caixa' }>[];
const naCarcaca = (p: V3, folga = 0) => carcaca.some((carcaca) => {
  const d = sub(p, carcaca.centro), ex = carcaca.ex, ez: V3 = [-ex[2], 0, ex[0]];
  return Math.abs(dot(d, ex)) <= carcaca.dims[0] / 2 + folga && Math.abs(d[1]) <= carcaca.dims[1] / 2 + folga && Math.abs(dot(d, ez)) <= carcaca.dims[2] / 2 + folga;
});

describe('lubrificação em 3D (P10.3)', () => {
  it('cada peça do sistema tem geometria na página F5-OLEO e ficha L1 no catálogo, com a fonte das cotas', () => {
    const doSistema = grafo.pecas.filter((p) => p.sistema === 'sis.lubrificacao');
    expect(doSistema.length).toBe(14);
    expect(grafo.sistemas.find((s) => s.id === 'sis.lubrificacao')).toMatchObject({ pagina: 'F5-OLEO', experimentos: ['E018'] });
    for (const p of doSistema) {
      expect(geometriaDe(p.id)?.pagina, p.id).toBe('F5-OLEO');
      const f = ficha(p.id)!;
      expect(f.modelo3d.nivel, p.id).toBe('L1');
      expect(f.modelo3d.nota, p.id).toMatch(/[Cc]otas?|[Ss]em cota/);
      expect(f.fotos.length, p.id).toBeGreaterThan(0);
    }
  });

  it('o filtro tem as cotas do HF155 e a tela, as suposições; os dois ficam dentro da carcaça, um de cada lado', () => {
    const fl = geo('oleo.filtro').formas[0], tl = geo('oleo.tela').formas[0];
    if (fl.tipo !== 'anel' || tl.tipo !== 'anel') throw new Error('filtro e tela são anéis');
    expect(2 * fl.raioExt).toBeCloseTo(fato('oleo.filtro_diametro').valor, 12);
    expect(fl.espessura).toBeCloseTo(fato('oleo.filtro_comprimento').valor, 12);
    expect(2 * tl.raioExt).toBeCloseTo(fato('oleo.tela_diametro').valor, 12);
    expect(tl.espessura).toBeCloseTo(fato('oleo.tela_comprimento').valor, 12);
    expect(r.filtro[1]).toBeLessThan(0);          // filtro à direita
    expect(r.tela[1]).toBeGreaterThan(0);         // tela entra pela esquerda
    for (const s of [1, -1]) {
      expect(naCarcaca([r.filtro[0], r.filtro[1] + s * fl.espessura / 2, r.filtro[2] - fl.raioExt]), 'filtro').toBe(true);
      expect(naCarcaca([r.tela[0], r.tela[1] + s * tl.espessura / 2, r.tela[2] - tl.raioExt]), 'tela').toBe(true);
    }
    // As tampas ficam por fora da carcaça.
    expect(naCarcaca(r.tampaFiltro)).toBe(false);
    expect(naCarcaca(r.tampaTela)).toBe(false);
    // O filtro não bate na bomba d'água do arrefecimento (mesmo lado).
    const ba = refArref().bomba;
    expect(Math.hypot(ba[0] - r.tampaFiltro[0], ba[2] - r.tampaFiltro[2])).toBeGreaterThan(0.04 + r.raioFiltro + 0.008);
  });

  it('a engrenagem da bomba engrena na engrenagem da carcaça da embreagem; a bomba fica dentro da carcaça', () => {
    const tr = refTrem();
    const zpm = valor('trans.z_primaria_motora'), zpv = valor('trans.z_primaria_movida');
    const rpv = (tr.distPrimaria * zpv) / (zpm + zpv);
    const d = Math.hypot(r.engrenagem[0] - tr.eixoEntrada[0], r.engrenagem[2] - tr.eixoEntrada[2]);
    expect(d).toBeCloseTo(rpv + fato('oleo.bomba_engrenagem_diametro').valor / 2, 12);
    expect(r.engrenagem[1]).toBeCloseTo(tr.yPrimaria, 12);
    expect(r.engrenagem[2]).toBeLessThan(tr.eixoEntrada[2]);   // abaixo da embreagem
    expect(naCarcaca(r.bomba)).toBe(true);
  });

  it('bomba trocoidal: rotor interno no eixo da engrenagem, externo excêntrico com um lobo a mais, sem um atravessar o outro', () => {
    const [ext, int] = FORMAS_ROTORES.map((i) => geo('oleo.bomba').formas[i]);
    if (ext.tipo !== 'anel' || int.tipo !== 'engrenagem') throw new Error('rotores');
    const c = centrosRotores(r);
    expect(Math.hypot(int.centro[0] - r.engrenagem[0], int.centro[2] - r.engrenagem[2])).toBeLessThan(1e-12);   // mesmo eixo
    expect(int.dentes).toBe(LOBOS_ROTOR);
    expect(ext.furos).toBe(LOBOS_ROTOR + 1);
    expect(norma(sub(ext.centro, c.externo))).toBeLessThan(1e-12);
    expect(c.excentricidade).toBeGreaterThan(0);
    // Ponta dos lobos do interno (primitivo + 1 módulo) + excentricidade < furo do externo.
    const ponta = int.raio + (2 * int.raio) / int.dentes;
    expect(ponta + c.excentricidade).toBeLessThan(ext.raioInt);
  });

  it('as galerias fecham o caminho: tela → bomba → filtro → virabrequim, cabeçote (interruptor) e câmbio', () => {
    const perto = (a: V3, b: V3, tol: number) => expect(norma(sub(a, b))).toBeLessThan(tol);
    const succ = tubo('oleo.galeria_succao'), rec = tubo('oleo.galeria_recalque');
    perto(succ.at(-1)!, r.bomba, 1e-12);
    expect(Math.abs(succ[0][1] - r.tela[1])).toBeLessThanOrEqual(r.comprimentoTela / 2 + 1e-12);   // sai do fundo da tela
    perto(rec[0], r.bomba, 0.05);
    const aoEixo = Math.hypot(rec.at(-1)![0] - r.filtro[0], rec.at(-1)![2] - r.filtro[2]); expect(aoEixo).toBeGreaterThan(r.raioFiltro); expect(aoEixo).toBeLessThan(r.raioFiltro + 0.006);   // chega ao espaço em volta do papel: o óleo o atravessa de fora para dentro
    const vira = tubo('oleo.galeria_virabrequim');
    perto([vira.at(-1)![0], 0, vira.at(-1)![2]], [r.virabrequim[0], 0, r.virabrequim[2]], 1e-12);
    const cab = tubo('oleo.galeria_cabecote');
    perto(cab.at(-1)!, r.interruptor, 0.01);
    expect(dot(sub(cab.at(-2)!, r.cabecote), r.e)).toBeGreaterThan(-0.05);   // sobe até o cabeçote
    const cam = tubo('oleo.galeria_cambio');
    perto([cam.at(-1)![0], 0, cam.at(-1)![2]], [r.embreagem[0], 0, r.embreagem[2]], 1e-12);
    expect(cam.at(-1)![1]).toBeGreaterThan(0);    // chega ao lado esquerdo
    expect(CAMINHO_OLEO.every((id) => geo(id).formas[0].tipo === 'tubo')).toBe(true);
  });

  it('o interruptor fica no alto do cabeçote, atrás; o bico, abaixo do pistão; a vista explodida move cada peça', () => {
    expect(dot(sub(r.interruptor, r.cabecote), r.f)).toBeLessThan(-0.07);
    expect(Math.abs(dot(sub(r.interruptor, r.cabecote), r.e))).toBeLessThan(0.045);
    expect(dot(sub(r.bico, r.virabrequim), r.e)).toBeLessThan(valor('motor.biela'));
    for (const g of geos) expect(norma(g.explosao), g.id).toBeGreaterThan(0.05);
  });
});

describe('giro das peças da bomba na cena (P10.3)', () => {
  it('cada peça gira em volta do próprio eixo, paralelo ao y da moto: o centro fica parado e a peça não sai do plano', async () => {
    const THREE = await import('three');
    const { girarEmYMoto, malha, v3 } = await import('../src/ui/tres');
    const { centrosRotores, FORMAS_ROTORES } = await import('../src/pecas/lubrificacao');
    const tr = refTrem(), rot = centrosRotores(r);
    const bomba = geo('oleo.bomba');
    const casos: [Forma, V3][] = [
      [geo('oleo.engrenagem_bomba').formas[0], r.engrenagem],
      [bomba.formas[FORMAS_ROTORES[0]], rot.externo],
      [bomba.formas[FORMAS_ROTORES[1]], rot.interno],
      [geometriaTrem().find((g) => g.id === 'embreagem.cesta')!.formas[0], tr.eixoEntrada],
    ];
    for (const [f, centro] of casos) {
      const m = malha(f, new THREE.MeshBasicMaterial());
      const p0 = m.position.clone(), q0 = m.quaternion.clone();
      m.updateMatrixWorld(true);
      const caixa0 = new THREE.Box3().setFromObject(m);
      for (const a of [0.7, 2, 4]) {
        girarEmYMoto(m, centro, a, p0, q0);
        m.updateMatrixWorld(true);
        const cx = new THREE.Box3().setFromObject(m);
        // O eixo y da moto na cena é o x do Three.js: a extensão nele (a espessura da peça) não muda com o giro.
        expect(cx.min.x).toBeCloseTo(caixa0.min.x, 6);
        expect(cx.max.x).toBeCloseTo(caixa0.max.x, 6);
        // A peça fica a mesma distância do centro do giro (não sai em órbita).
        expect(cx.getCenter(new THREE.Vector3()).sub(v3(centro)).setX(0).length()).toBeLessThan(0.01);
      }
    }
  });
});
