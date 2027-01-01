// P124: nas vistas do conjunto, a peça inteira cabe na área livre (e não só o ponto do nome), e nenhum nome fica atrás do manômetro ou do termômetro. Conta da câmera e dos nomes do molde, em três tamanhos de tela; quem conferiu os pontos dos nomes foi vistas-motor.test.ts.
import { describe, expect, it } from 'vitest';
import { naMoto, PARTES, QUADROS, type Arquivo, type P3 } from '../src/pecas/arref-viva';
import { PARTES_OLEO, poseOleo, giroOleo } from '../src/pecas/oleo-viva';
import { PARTES as PARTES_C, pose as poseC } from '../src/pecas/cambio-viva';
import { DEFINICAO as CAMBIO } from '../src/ui/cambio/definicao';
import { naCena as naCenaC } from '../src/ui/cambio/pecas';
import { separar } from '../src/ui/oleo/separar';
import { DEFINICAO as ARREF } from '../src/ui/arref/definicao';
import { naCena } from '../src/ui/arref/pecas';
import { DEFINICAO as OLEO } from '../src/ui/oleo/definicao';
import { NOMES as DO_OLEO } from '../src/ui/oleo/nomes';
import { doGlb } from '../src/ui/oleo/pecas';
import { nasMargens, type Obstaculo } from '../src/ui/sistema/nomes';
import { atras, caixaNaTela, livreDe, PALCOS, projetor, sobra, type Palco } from './apoio/enquadra';
import { pecasDoGlb } from './glb';

const umEmTres = (t: Float64Array, f: (p: P3) => P3) => { const o: number[] = []; for (let i = 0; i < t.length; i += 9) o.push(...f([t[i], t[i + 1], t[i + 2]])); return o; };
const arref = new Map((Object.keys(QUADROS) as Arquivo[]).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/arref-${a}.glb`)].filter(([n]) => PARTES[n]).map(([n, t]) => [n, { a, t: umEmTres(t, (p) => naCena(naMoto(a, p))) }] as const)));
const DA_RESERVA = /reservatorio|respiro|ladrao/, LARGAS = PALCOS.filter((p) => !p.estreita), termometro = (p: Palco): Obstaculo => (p.estreita ? { x: 10, y: p.peTopo - 40, w: 178, h: 34 } : { x: 10, y: 10, w: 196, h: 56 });
/** O manômetro e o termômetro do óleo; no passo do calor, maiores (`.ol-visor` em estilo.css). */
const manometro = (p: Palco): Obstaculo => (p.estreita ? { x: 10, y: p.peTopo - 136, w: 112, h: 130 } : { x: 10, y: 10, w: 154, h: 184 });
const fora = (quais: (n: string, a: Arquivo) => boolean, vista: string, p: Palco) => [...arref].filter(([n, x]) => quais(n, x.a)).flatMap(([n, { t }]) => { const s = sobra(caixaNaTela(t, ARREF.vistas(vista, p.estreita), p), p); return s > 1 ? [`${n}: ${s.toFixed(0)} px`] : []; });

describe('a peça inteira cabe na tela (P124)', () => {
  it.each(PALCOS.map((p) => [p.nome, p] as const))('arrefecimento, no passo 1 e por cima, em %s: nada passa da área livre, e a bomba não fica atrás da legenda nem do termômetro', (_, p) => {
    for (const v of ['conjunto', 'cima']) expect(fora((n) => !DA_RESERVA.test(n), v, p), v).toEqual([]);
    for (const [n, { a, t }] of arref) if (a === 'bomba') expect(atras(t, ARREF.vistas('conjunto', p.estreita), p, [termometro(p)]), n).toBe(0);
  });
  it.each(PALCOS.map((p) => [p.nome, p] as const))('radiador de perto, em %s: ele e as mangueiras que aparecem com ele', (_, p) => { expect(fora((n, a) => (a === 'radiador' || n === 'mangueira_fria' || n === 'mangueira_quente') && !DA_RESERVA.test(n), 'radiador', p)).toEqual([]); });
  it.each(PALCOS.map((p) => [p.nome, p] as const))('óleo, passo 5, em %s: pistão e arruela da válvula inteiros, encostado e recuado, e fora do manômetro', (_, p) => {
    const B = pecasDoGlb('../public/pecas/detalhado/oleo-bomba.glb'), v = OLEO.vistas('valvula', p.estreita), g = giroOleo(0);
    for (const ab of [0, 1]) for (const n of ['pistao_alivio', 'arruela_alivio']) {
      const { a, o } = poseOleo(n, g, ab, 0), t = umEmTres(B.get(n)!, ([x, y, z]) => doGlb([x * Math.cos(a) - y * Math.sin(a) + o[0], x * Math.sin(a) + y * Math.cos(a) + o[1], z + o[2]]));
      expect(sobra(caixaNaTela(t, v, p), p), n).toBeLessThan(1); expect(atras(t, v, p, [manometro(p)]), n).toBe(0);
    }
  });
  it.each(LARGAS.map((p) => [p.nome, p] as const))('óleo, passo 5, em %s: nenhum nome fica em cima do manômetro', (_, p) => {
    const f = projetor(OLEO.vistas('valvula', false), p), q = manometro(p), nomes = (quadros: Obstaculo[]) => DO_OLEO.filter((n) => n.l.includes('valvula')).map((n) => { const t = `${n.t}${n.s ? `: ${n.s({ aberta: false })}` : ''}`, [x, y] = f(doGlb(n.em)); return { t, x, y, el: { offsetWidth: 14 + 7.2 * t.length, style: { transform: '' } } as unknown as HTMLElement }; }).map((c, _i, l) => { if (c === l[0]) nasMargens(l, p.w, livreDe(p).y1, { innerHTML: '', firstElementChild: null } as unknown as Element, 26, -20, quadros); return c; }).filter((c) => { const [x, y] = c.el.style.transform.match(/-?[\d.]+/g)!.map(Number); return x < q.x + q.w && x + c.el.offsetWidth > q.x && y < q.y + q.h && y + 22 > q.y; }).map((c) => c.t);
    expect(nomes([q])).toEqual([]); if (p === LARGAS[0]) expect(nomes([]), 'sem declarar o manômetro, o defeito da P116 volta').toContain('Pistão: encostado');
  });
  // P135: a bomba de óleo, o filtro, a embreagem e a troca mudaram de lugar. As vistas de perto seguem as peças, e cada conjunto cabe inteiro.
  const OLEO_3D = (['bomba', 'motor', 'filtro', 'tela'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/oleo-${a}.glb`)].filter(([n]) => PARTES_OLEO[n])), G0 = giroOleo(0);
  const noOleo = (n: string, t: Float64Array, u = 0) => { const { a, o } = poseOleo(n, G0, 0, 0), s = separar(n, u); return umEmTres(t, ([x, y, z]) => doGlb([x * Math.cos(a) - y * Math.sin(a) + o[0] + s[0], x * Math.sin(a) + y * Math.cos(a) + o[1] + s[1], z + o[2] + s[2]])); };
  it.each(PALCOS.map((p) => [p.nome, p] as const))('óleo, em %s: as três engrenagens; a tela, a bomba e o filtro em corte; por baixo; no desmonte; e separados', (_, p) => {
    const ve = (v: string, quais: (n: string, a: string) => boolean, u = 0) => OLEO_3D.filter(([n]) => !n.startsWith('oleo_') && quais(n, PARTES_OLEO[n].arquivo)).flatMap(([n, t]) => { const s = sobra(caixaNaTela(noOleo(n, t, u), OLEO.vistas(v, p.estreita), p), p); return s > 1 ? [`${v} ${n}: ${s.toFixed(0)} px`] : []; });
    expect([...ve('engrenagens', (n) => n.startsWith('engrenagem_')), ...ve('linha', (_n, a) => a !== 'motor'), ...ve('baixo', (n) => /^tampa_(tela|filtro)$/.test(n)), ...ve('motor', (_n, a) => a === 'bomba' || a === 'filtro'), ...ve('desmonta', (_n, a) => a !== 'motor'), ...ve('aberta', (_n, a) => a !== 'motor', 1)]).toEqual([]);
  });
  it.each(PALCOS.map((p) => [p.nome, p] as const))('câmbio, em %s: a estrela e o trinco inteiros no passo do trinco, no lugar novo', (_, p) => {
    const B = new Map([...pecasDoGlb('../public/pecas/detalhado/cambio-troca.glb'), ...pecasDoGlb('../public/pecas/detalhado/cambio-seletor.glb')]), e = { A: 0, B: 0, fi: 0, troca: 0, garra: 0 };
    for (const n of ['estrela', 'braco_trinco', 'rolete', 'pino_trinco', 'garra']) { expect(PARTES_C[n]).toBeDefined(); const { a, c, o } = poseC(n, e, 0), t = umEmTres(B.get(n)!, ([x, y, z]) => naCenaC([x + o[0], c[0] + (y - c[0]) * Math.cos(a) - (z - c[1]) * Math.sin(a) + o[1], c[1] + (y - c[0]) * Math.sin(a) + (z - c[1]) * Math.cos(a) + o[2]])); expect(sobra(caixaNaTela(t, CAMBIO.vistas('trinco', p.estreita), p), p), n).toBeLessThan(1); }
  });
  it('o teste acusa: a vista do conjunto olhada 120 mm mais para cima', () => { const p = PALCOS[0], v = ARREF.vistas('conjunto', false); expect(sobra(caixaNaTela(arref.get('tampa_bomba')!.t, { ...v, a: [v.a[0], v.a[1] + 120, v.a[2]] }, p), p)).toBeGreaterThan(5); });
});
