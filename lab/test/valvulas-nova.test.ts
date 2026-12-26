// P63.5: a conta, o que a tela diz, a ordem do empurrão, a folga e o separar das válvulas no molde. As regras comuns estão em sistema.test.ts; as peças e o movimento, em valv3d.test.ts.
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { batida, descida, DENTES_COMANDO, DENTES_VIRABREQUIM, FOLGA, INDICE_MOLAS, LADOS, LEVANTAMENTO, NOMES_VALV, PARTES_VALV, poseValv, posMolas, tempoDoCiclo } from '../src/pecas/valv-viva';
import { AMPLIA, anguloEm, cartoes, casoDe, CASOS, caminhoDoEmpurrao, daMola, detalheDa, doComando, DURACAO, empurrao, folgaEm, fraseFolga, fraseMarcas, fraseTempos, leituras, momento, momentoDa, PASSO_FOLGA, sobra, tempoDe, tocou, valorDaPeca } from '../src/ui/valvulas/conta';
import { DEFINICAO, PASSOS } from '../src/ui/valvulas/definicao';
import { NOMES } from '../src/ui/valvulas/nomes';
import { idDe, IDS, MARCAS, risco } from '../src/ui/valvulas/pecas';
import { aperto, FORA, separar } from '../src/ui/valvulas/separar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const PASTA = '../public/pecas/detalhado', bruto = new Map((['comando', 'valvulas', 'motor'] as const).flatMap((a) => [...pecasDoGlb(`${PASTA}/valv-${a}.glb`)]));
const mola = (id: 'adm' | 'esc', ab: number) => { const v = posMolas(id, ab), t = new Float64Array(INDICE_MOLAS.length * 3); INDICE_MOLAS.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; }; for (const id of ['adm', 'esc'] as const) bruto.set(`molas_${id}`, mola(id, 0));
const num = (x: number, c: number) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
/** Separado, o motor fica parado em 360 graus, com as quatro válvulas fechadas. */
const E0 = { f: 360 }, SOLTAS = NOMES_VALV.filter((n) => !FORA(n) && n !== 'marcas_roda'), LASCAS = 5;
const prontos = new Map<string, Solido>(SOLTAS.map((n) => { const t = bruto.get(n)!.slice(), { a, centro: c, o } = poseValv(n, E0), k = Math.cos(a), s = Math.sin(a); for (let i = 0; i < t.length; i += 3) { const x = t[i] - c[0], y = t[i + 1] - c[1]; t[i] = c[0] + k * x - s * y + o[0]; t[i + 1] = c[1] + s * x + k * y + o[1]; t[i + 2] += o[2]; } return [n, solido(t, 0.15, 2.5)]; }));
function atravessa(u: number, erro: Record<string, P> = {}): Map<string, number> {
  for (const id of ['adm', 'esc'] as const) prontos.set(`molas_${id}`, solido(mola(id, aperto(u)), 0.15, 2.5));
  const d = new Map(SOLTAS.map((n) => [n, separar(n, u).map((x, i) => x + (erro[n]?.[i] ?? 0)) as P])), out = new Map<string, number>();
  for (const a of SOLTAS) for (const b of SOLTAS) if (a < b) { const n = penetra(prontos.get(a)!, d.get(a)!, prontos.get(b)!, d.get(b)!) + penetra(prontos.get(b)!, d.get(b)!, prontos.get(a)!, d.get(a)!); if (n > LASCAS) out.set(`${a} × ${b}`, n); } return out;
}

describe('válvulas no molde (P63.5)', () => {
  it('os números são os da versão anterior, nos quatro tempos, nas viradas e em várias rotações', () => {
    for (const rpm of [1000, 4000, 9000]) for (const f of [0, 40, 180, 200, 300, 360, 433, 530, 613, 700]) {
      const l = Object.fromEntries(leituras(f, rpm)), a = LADOS.adm.abertura(f), x = LADOS.esc.abertura(f), ab = (v: number) => (v < 0.05 ? 'fechadas' : `abertas ${num(v, 1)} mm`);
      expect(l['Rotação do motor']).toBe(`${num(rpm, 0)} voltas/min`); expect(l['Rotação do comando']).toBe(`${num(rpm / 2, 0)} voltas/min`); expect(l['Cada válvula abre']).toBe(`${num(rpm / 120, 0)} vezes por segundo`);
      expect(l['Válvulas de admissão']).toBe(ab(a)); expect(l['Válvulas de escape']).toBe(ab(x)); expect(l['Pistão']).toBe(descida(f) < 0.5 ? 'no ponto mais alto' : `${num(descida(f), 0)} mm abaixo do ponto mais alto`);
      expect(fraseTempos(f).toLowerCase()).toContain(momento(f)); if (f % 180) expect(momento(f)).toBe(tempoDoCiclo(f).toLowerCase()); else expect(momento(f)).toMatch(/^fim d/);
      const c = cartoes(f, 0); expect(c).toHaveLength(6); expect(c[0][1]).toContain(`${num(f / 360, 2)} de 2 voltas`); expect(c[1][1]).toContain(`${num(f / 720, 2)} de 1 volta`);
      for (const id of IDS) expect(valorDaPeca(id, f, rpm, 0, null) ?? '', id).not.toMatch(/NaN|undefined|Infinity/);
    }
    for (const [f, q, quem] of [[470, 'fechada', 'a mola segura'], [570, 'abrindo', 'o ressalto'], [612.5, 'toda aberta', 'o ressalto segura'], [655, 'fechando', 'a mola']] as const) { expect(momentoDa('esc', f)).toBe(q); expect(cartoes(f, 0)[3][1].startsWith(`${quem}<`)).toBe(true); }
    expect(DENTES_COMANDO).toBe(2 * DENTES_VIRABREQUIM);
  });
  it('a corrente fora do dente: com 0, 1 e 2 dentes nada encosta; com 3, o pistão e a válvula de escape, no mesmo ângulo de antes', () => {
    for (const s of [0, 1, 2]) { expect(batida(s)).toBeNull(); expect(fraseMarcas(360, s)).toContain(s ? `${s} dente` : 'conferem as marcas'); }
    const b = batida(3)!; expect(b.lado).toBe('esc'); expect(tocou(b.f, 3)).toBe(true); expect(tocou(360, 3)).toBe(false); expect(PASSOS[7].roteiroSe!.at(-1)![1]).toBeCloseTo(b.f, 6); expect(doComando(360, 3)).toBeCloseTo(360 - (3 * 720) / 34, 9);
  });
  it('o roteiro de cada passo fecha sem salto, não volta atrás, e o tempo de um ângulo é achado de volta', () => {
    for (const p of PASSOS) { const r = p.roteiro, D = DURACAO(r), giro = r.at(-1)![1] - r[0][1]; if (p.historia !== 'semFolga') expect(giro % 720, p.historia).toBe(0); let a = anguloEm(r, 0); for (let t = 0; t <= 2 * D; t += 0.05) { const b = anguloEm(r, t); expect(b).toBeGreaterThanOrEqual(a - 1e-9); expect(b - a, `${p.historia} ${t}`).toBeLessThan(28); a = b; } if (giro) { const f = r[1][1]; expect(((anguloEm(r, tempoDe(r, f)) - f) % 720 + 720) % 720).toBeLessThan(2); } }
  });
  // O que responde a pergunta fica à vista ao menos metade do passo.
  it('o estado que responde dura ao menos metade do passo', () => {
    const fr = (r: [number, number][], ok: (f: number) => boolean) => { let n = 0, m = 0; for (let t = 0; t < DURACAO(r); t += 0.02) { m++; if (ok(((anguloEm(r, t) % 720) + 720) % 720)) n++; } return n / m; }, de = (h: string) => PASSOS.find((p) => p.historia === h)!.roteiro;
    expect(fr(de('empurra'), (f) => empurrao('esc', f).valvula > 0.9)).toBeGreaterThan(0.5); expect(fr(de('mola'), (f) => daMola('esc', f) > 0.5)).toBeGreaterThan(0.5);
    expect(fr(de('tempos'), (f) => LADOS.adm.abertura(f) > 0.3 || LADOS.esc.abertura(f) > 0.3)).toBeGreaterThan(0.5); expect(fr(de('folga'), (f) => LADOS.esc.ponta(f) < 0.03)).toBeGreaterThan(0.5);
    const D = PASSO_FOLGA.at(-1)![0]; let n = 0; for (let t = 0; t < D; t += 0.02) if (sobra(folgaEm(t)).abre > 2) n++; expect((n * 0.02) / D).toBeGreaterThan(0.5);
  });
  it('o empurrão passa na ordem: ressalto, rolete, balancim, parafuso, válvula; e a mola só manda depois', () => {
    for (const id of ['adm', 'esc'] as const) { const l = LADOS[id]; let a = empurrao(id, l.abre - 22); for (let g = -22; g < (l.fecha - l.abre) / 2; g += 0.5) { const e = empurrao(id, l.abre + g), v = Object.values(e); v.forEach((x, i) => { expect(x).toBeGreaterThanOrEqual(Object.values(a)[i] - 1e-9); if (i) expect(x).toBeLessThanOrEqual(v[i - 1] + 1e-9); }); expect(daMola(id, l.abre + g)).toBe(0); a = e; } expect(Object.values(a).every((x) => x === 1)).toBe(true); expect(daMola(id, l.fecha - 20)).toBe(1); expect(empurrao(id, l.fecha - 20).ressalto).toBe(0); }
    for (let f = 480; f < 640; f += 7) for (const p of caminhoDoEmpurrao('esc', f, 20)) expect(p.every(Number.isFinite)).toBe(true);
  });
  it('a folga: certa, some só o espaço; sem ela, a válvula sai da sede o tanto que a haste cresceu', () => {
    expect(CASOS.fria.vao).toBeCloseTo(FOLGA.esc * AMPLIA, 9); expect(sobra(CASOS.fria).abre).toBe(0); expect(sobra(CASOS.quente).abre).toBe(0); expect(sobra(CASOS.quente).espaco).toBeGreaterThan(0); expect(sobra(CASOS.semFolga)).toEqual({ espaco: 0, abre: CASOS.semFolga.cresce });
    for (const [k, g] of Object.entries(CASOS)) { expect(casoDe(g)).toBe(k); expect(fraseFolga(casoDe(g))).toContain('proporção'); expect(detalheDa(g, 360)!.esc!.abre).toBe(sobra(g).abre); expect(detalheDa(g, 612)!.esc!.sobe).toBe(0); }
    let a = folgaEm(0); for (let t = 0; t <= 2 * PASSO_FOLGA.at(-1)![0]; t += 1 / 60) { const b = folgaEm(t); expect(Math.abs(b.vao - a.vao) + Math.abs(b.cresce - a.cresce)).toBeLessThan(0.2); a = b; } expect(LEVANTAMENTO).toBe(6.5);
  });
  it('cada peça tem ficha e nome; cada nome toca numa peça que existe; as marcas de tinta caem na peça', () => {
    for (const n of NOMES_VALV) expect(IDS.includes(idDe(n)) && (ficha(idDe(n)) !== undefined || DEFINICAO.pecas.has(idDe(n))), n).toBe(true); for (const n of NOMES) expect(PARTES_VALV[n.parte], n.t).toBeDefined(); for (const m of MARCAS) expect(PARTES_VALV[m.em]).toBeDefined(); expect(PASSOS).toHaveLength(8); void risco;
    for (const n of new Set(NOMES.map((x) => x.t))) for (const l of new Set(NOMES.flatMap((x) => x.l))) expect(NOMES.filter((x) => x.t === n && x.l.includes(l)).length, `${n} em ${l}`).toBeLessThanOrEqual(1);
  });
  it('separar: começa montado, acaba na vista explodida de sempre, e nenhuma peça salta', () => {
    for (const n of SOLTAS) { separar(n, 0).forEach((x) => expect(x).toBeCloseTo(0, 9)); const fim = n.startsWith('travas_') ? n.replace('travas_', 'travasb_') : n.replace('travasb_', 'travas_'); separar(n, 1).forEach((x, i) => expect(x, n).toBeCloseTo(PARTES_VALV[fim].ex[i], 6));   // as duas metades da trava saem cada uma para o lado dela
      let a = separar(n, 0); for (let i = 1; i <= 600; i++) { const b = separar(n, i / 600); expect(Math.hypot(...b.map((x, k) => x - a[k])), n).toBeLessThan(9); a = b; } }
  });
  it('separar: nada atravessa nada em 40 pontos do caminho; e o teste acusa quando atravessa', () => {
    expect([...atravessa(0, { valvulas_esc: [3, 0, 0] }).keys()].join()).toContain('valvulas_esc');
    const erros: string[] = []; for (let i = 0; i <= 40; i++) erros.push(...[...atravessa(i / 40)].map(([x, n]) => `${(i / 40).toFixed(3)} ${x}: ${n}`)); expect(erros).toEqual([]);
  }, 400000);
});
