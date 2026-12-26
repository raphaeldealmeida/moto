// P10.4: geometria L1 da elétrica gerada a partir dos fatos (só verificação: confere relações, não valida forma).
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { fato } from '../src/fatos';
import { norma, sub, type Forma, type V3 } from '../src/pecas/freio-d';
import { geometriaEletrica, refEletrica, Y_ESTATOR, Y_ROTOR, Y_TAMPA } from '../src/pecas/eletrica';
import { grafo } from '../src/pecas/grafo';
import { geometriaDe } from '../src/pecas/todas';
import { refTrem } from '../src/pecas/trem-forca';
import { entradaEletrica } from '../src/parametros';
import * as EL from '../src/modelos/eletrica';

const geos = geometriaEletrica();
const geo = (id: string) => geos.find((g) => g.id === id)!;
const r = refEletrica();
const tubo = (id: string, i = 0) => { const f = geo(id).formas[i]; if (f.tipo !== 'tubo') throw new Error(`${id} não é tubo`); return f.pontos; };
const perto = (a: V3, b: V3, tol: number) => expect(norma(sub(a, b))).toBeLessThan(tol);
const centro = (f: Forma) => { if (f.tipo === 'tubo') throw new Error('tubo'); return f.centro; };

describe('elétrica em 3D (P10.4)', () => {
  it('cada peça do sistema tem geometria na página F5-ELET e ficha L1 no catálogo, com a fonte das cotas', () => {
    const doSistema = grafo.pecas.filter((p) => p.sistema === 'sis.eletrica');
    expect(doSistema.length).toBe(15);
    expect(grafo.sistemas.find((s) => s.id === 'sis.eletrica')).toMatchObject({ pagina: 'F5-ELET', experimentos: ['E012'] });
    for (const p of doSistema) {
      expect(geometriaDe(p.id)?.pagina, p.id).toBe('F5-ELET');
      const f = ficha(p.id)!;
      expect(f, p.id).toBeDefined();
      expect(f.noGrafo, p.id).toBe(true);
      expect(f.modelo3d.nivel, p.id).toBe('L1');
      expect(f.modelo3d.nota ?? '', p.id).toMatch(/L1/);
    }
  });

  it('os fatos de geometria novos têm fonte; as cotas sem fonte são suposições com faixa', () => {
    for (const id of ['eletrica.estator_diametro', 'eletrica.bateria_comprimento', 'eletrica.bateria_largura', 'eletrica.bateria_altura']) {
      expect(fato(id).metodo, id).toBe('documento');
      expect(fato(id).fonte.documento, id).toMatch(/^https:\/\//);
    }
    for (const id of ['eletrica.rotor_diametro', 'eletrica.regulador_lado', 'eletrica.motor_partida_diametro']) {
      const f = fato(id);
      expect(f.metodo, id).toBe('suposicao');
      expect(f.faixa[1], id).toBeGreaterThan(f.faixa[0]);
    }
  });

  it('o rotor fica no eixo do virabrequim, do lado esquerdo, por fora do estator e por dentro da tampa', () => {
    const K = refTrem().virabrequim;
    for (const id of ['eletrica.estator', 'eletrica.rotor', 'eletrica.tampa_magneto']) {
      for (const f of geo(id).formas) {
        const c = centro(f);
        expect(Math.hypot(c[0] - K[0], c[2] - K[2]), id).toBeLessThan(1e-12);
        expect(c[1], id).toBeGreaterThan(0.09);                 // lado esquerdo, fora do miolo da carcaça
      }
    }
    expect(r.raioEstator).toBeLessThan(r.raioRotor - 0.008);   // cabe dentro do copo do rotor (parede de 8 mm)
    expect(Y_ESTATOR[0]).toBeGreaterThanOrEqual(Y_ROTOR[0]);
    expect(Y_ESTATOR[1]).toBeLessThanOrEqual(Y_ROTOR[1]);
    expect(Y_TAMPA[1]).toBeGreaterThan(Y_ROTOR[1]);
    const tampa = geo('eletrica.tampa_magneto').formas[0] as Extract<Forma, { tipo: 'anel' }>;
    expect(tampa.raioInt).toBeGreaterThan(r.raioRotor);
  });

  it('a bateria fica na caixa sob o banco, com o regulador e o relé por perto; os cabos ligam o que o diagrama de carga liga', () => {
    const B = r.bateria;
    expect(B[0]).toBeLessThan(refTrem().pivo[0]);              // atrás do pivô da balança: sob o banco
    expect(B[2] + r.dimsBateria[2] / 2).toBeLessThan(0.85);     // abaixo do banco (~0,8 m)
    // Figuras do chicote (nota de treinamento da FI, p. 31 e 33 impressas): regulador à esquerda e relé à direita, os dois à frente da bateria.
    expect(norma(sub(r.regulador, B))).toBeLessThan(0.25); expect(r.regulador[1]).toBeGreaterThan(0); expect(r.regulador[0]).toBeGreaterThan(B[0]);
    expect(norma(sub(r.rele, B))).toBeLessThan(0.2); expect(r.rele[1]).toBeLessThan(0); expect(r.rele[0]).toBeGreaterThan(B[0]);
    // A bateria é inclinada (a traseira mais alta), com o borne + na frente e os dois bornes do lado esquerdo dela.
    for (const id of ['eletrica.bateria_x', 'eletrica.bateria_z', 'eletrica.bateria_inclinacao']) expect(fato(id).metodo, id).toBe('foto-calibrada');
    expect(r.frenteBat[2]).toBeLessThan(0); const [mais, menos] = geo('eletrica.bateria').formas.slice(2).map(centro);
    expect(mais[0]).toBeGreaterThan(menos[0] + 0.1); expect(mais[2]).toBeLessThan(menos[2]); for (const b of [mais, menos]) expect(b[1]).toBeGreaterThan(B[1]);
    // Fios do estator: saem do magneto e chegam ao regulador.
    const fios = tubo('eletrica.fios_estator');
    expect(fios[0][1]).toBeGreaterThan(Y_ESTATOR[1]);
    expect(norma(sub(fios.at(-1)!, r.regulador))).toBeLessThan(r.ladoRegulador);
    // Cabo de carga: do regulador, passando pelo relé (fusível), ao borne + (na frente, em cima).
    const carga = tubo('eletrica.cabo_carga');
    expect(norma(sub(carga[0], r.regulador))).toBeLessThan(r.ladoRegulador);
    expect(Math.min(...carga.map((p) => norma(sub(p, r.rele))))).toBeLessThan(0.03);
    expect(norma(sub(carga.at(-1)!, mais))).toBeLessThan(0.01);
    // Terra: do borne − (atrás) à carcaça; partida: do relé ao motor de partida.
    const terra = tubo('eletrica.cabo_terra');
    expect(norma(sub(terra[0], menos))).toBeLessThan(0.01);
    expect(norma(sub(terra.at(-1)!, r.motorPartida))).toBeLessThan(0.1);
    const partida = tubo('eletrica.cabo_partida');
    expect(norma(sub(partida[0], r.rele))).toBeLessThan(0.05);
    expect(norma(sub(partida.at(-1)!, r.motorPartida))).toBeLessThan(0.1);
  });

  it('o farol fica à frente do garfo e o painel em cima dele; a vista explodida move cada peça', () => {
    expect(r.farol[0]).toBeGreaterThan(1.05);
    expect(r.painel[2]).toBeGreaterThan(r.farol[2]);
    for (const g of geos) expect(norma(g.explosao), g.id).toBeGreaterThan(0.05);
  });

  it('a página usa o modelo da E012 sem mudar a conta: marcha lenta com farol carrega, com farol e ventoinha descarrega', () => {
    const e = entradaEletrica();
    const lenta = EL.corrente(e, e.w_lenta, e.Vreg);
    expect(lenta - EL.consumo(e, true, false)).toBeGreaterThan(0);
    expect(lenta - EL.consumo(e, true, true)).toBeLessThan(0);
  });
});

describe('giro do rotor do magneto na cena (P10.4)', () => {
  it('o rotor gira em volta do eixo do virabrequim, paralelo ao y da moto: o centro fica parado e a peça não sai do plano', async () => {
    const THREE = await import('three');
    const { girarEmYMoto, malha, v3 } = await import('../src/ui/tres');
    const K = refTrem().virabrequim;
    for (const f of geo('eletrica.rotor').formas) {
      const m = malha(f, new THREE.MeshBasicMaterial());
      const p0 = m.position.clone(), q0 = m.quaternion.clone();
      m.updateMatrixWorld(true);
      const caixa0 = new THREE.Box3().setFromObject(m);
      for (const a of [0.7, 2, 4]) {
        girarEmYMoto(m, K, a, p0, q0);
        m.updateMatrixWorld(true);
        const cx = new THREE.Box3().setFromObject(m);
        expect(cx.min.x).toBeCloseTo(caixa0.min.x, 6);
        expect(cx.max.x).toBeCloseTo(caixa0.max.x, 6);
        expect(cx.getCenter(new THREE.Vector3()).sub(v3(K)).setX(0).length()).toBeLessThan(0.01);
      }
    }
  });
});
