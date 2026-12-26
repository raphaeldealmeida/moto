// P63.4: a conta, o que a tela diz, a força, o separar e as marcas do câmbio no molde. As regras comuns estão em sistema.test.ts; as peças e as trocas, em cambio3d.test.ts.
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { Caixa, CAMINHO, DENTES, ETAPAS, FINAL, INDICE_MOLA, kmh, NOMES as PECAS, PARTES, pose, posMola, POSICAO, PRIMARIA, relacao, SEQUENCIA, total, type Estado, type Marcha } from '../src/pecas/cambio-viva';
import { valor } from '../src/parametros';
import { cartoes, CHEGA, COMECO, ELOS, empurrao, entreEles, FIM, forcaEm, frase, garra, garfoDe, leituras, LUGAR, maisPerto, Movimento, PARES, quemAnda, resto, valorDaPeca, VOLTA, x1 } from '../src/ui/cambio/conta';
import { DEFINICAO, PASSOS } from '../src/ui/cambio/definicao';
import { NOMES } from '../src/ui/cambio/nomes';
import { IDS, idDe, MARCAS } from '../src/ui/cambio/pecas';
import { separar } from '../src/ui/cambio/separar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const PASTA = '../public/pecas/detalhado', bruto = new Map((['entrada', 'saida', 'seletor', 'troca'] as const).flatMap((a) => [...pecasDoGlb(`${PASTA}/cambio-${a}.glb`)])), MONTADO: Estado = new Caixa(0).estado, DT = 1 / 60;
{ const v = posMola(MONTADO.garra), t = new Float64Array(INDICE_MOLA.length * 3); INDICE_MOLA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); bruto.set('mola_garra', t); }
/** As travas são anéis abertos, e o anel de borracha estica: para sair do canal, passam apertados no eixo delas. Só isso é tolerado. */
const APERTA = (a: string, b: string) => [a, b].some((n) => /^eixo_(entrada|saida)$/.test(n)) && [a, b].some((n) => /^(trava_|anel_o)/.test(n));
const LASCAS = 5, SOLTAS = PECAS.filter((n) => !PARTES[n].fixa), prontos = new Map<string, Solido>(SOLTAS.map((n) => { const t = bruto.get(n)!.slice(), { a, c, o } = pose(n, MONTADO), k = Math.cos(a), s = Math.sin(a); for (let i = 0; i < t.length; i += 3) { const y = t[i + 1] - c[0], z = t[i + 2] - c[1]; t[i] += o[0]; t[i + 1] = c[0] + k * y - s * z + o[1]; t[i + 2] = c[1] + s * y + k * z + o[2]; } return [n, solido(t, 0.12, 2.5)]; }));
function atravessa(u: number, erro: Record<string, P> = {}): string[] {
  const d = new Map(SOLTAS.map((n) => [n, separar(n, u).map((x, i) => x + (erro[n]?.[i] ?? 0)) as P])), out: string[] = [];
  for (const a of SOLTAS) for (const b of SOLTAS) if (a < b && !(u > 0 && u < 1 && APERTA(a, b))) { const n = penetra(prontos.get(a)!, d.get(a)!, prontos.get(b)!, d.get(b)!) + penetra(prontos.get(b)!, d.get(b)!, prontos.get(a)!, d.get(a)!); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); } return out;
}
const troca = (m: Movimento, para: Marcha, ate: number) => { m.caixa.pede(para); while (!m.caixa.troca || m.caixa.troca.t < ate) m.passo(DT); return m; };

describe('câmbio no molde (P63.4)', () => {
  it('os números são os da versão anterior, em seis marchas, no neutro e em várias rotações', () => {
    for (const rpm of [1500, 4000, 9000]) for (const k of SEQUENCIA) {
      const m = new Movimento(k); m.rpm = rpm; m.passo(DT); const l = Object.fromEntries(leituras(m)), v = (x: number, c: number) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
      expect(l['Motor para o eixo de entrada']).toBe(`${v(valor('trans.primaria'), 2)} para 1`); expect(PRIMARIA).toBeCloseTo(valor('trans.primaria'), 2); expect(l['Eixo de saída para a roda']).toBe(`${v(FINAL, 2)} para 1`);
      if (k) { expect(l['Câmbio']).toBe(`${x1(DENTES[k][1] / DENTES[k][0])} para 1, em ${k}ª`); expect(l['Total, do motor à roda']).toBe(`${x1(PRIMARIA * relacao(k) * FINAL)} para 1, em ${k}ª`); expect(l['Velocidade nesta marcha']).toBe(`${v(kmh(k, rpm), 0)} km/h, em ${k}ª`); expect(frase(m.caixa)).toContain(x1(relacao(k))); }
      else { expect(l['Total, do motor à roda']).toBe('nada passa'); expect(frase(m.caixa)).toMatch(/^Neutro/); }
      const c = cartoes(m); expect(c).toHaveLength(5); if (k) expect(c[1][1]).toContain(`${v(rpm / PRIMARIA, 0)} / ${v(rpm / PRIMARIA / relacao(k), 0)}`); else expect(c[4][1]).toContain('nenhuma');
      for (const id of IDS) expect(valorDaPeca(id, m) ?? '', id).not.toMatch(/NaN|undefined|Infinity/);
    }
    expect(PASSOS[7].mais).toContain(x1(total(1))); expect(PASSOS[7].mais).toContain(x1(total(6)));
  });
  // No atalho entre dois passos, as seis trocas cabem em 1,3 s: os eixos giram mais depressa, mas nenhum quadro pula mais que meio dente do pinhão da 1ª (0,45 rad).
  it('trocar de passo leva a marcha até a do passo sem saltos, de qualquer uma para qualquer uma', () => {
    for (const de of SEQUENCIA) for (const para of SEQUENCIA) {
      const m = new Movimento(de); m.passo(DT); m.corre(para, 1.3); let n = 0; while (m.trocando && n++ < 400) { const { A, B, fi } = m.caixa.estado; m.passo(DT); const e = m.caixa.estado; expect(Number.isFinite(e.A + e.B + e.fi + e.troca + e.garra)).toBe(true); expect(Math.abs(e.A - A)).toBeLessThan(0.45); expect(Math.abs(e.fi - fi)).toBeLessThan(45); void B; }
      expect(n, `${de}→${para}`).toBeLessThan(130); expect(m.caixa.marcha).toBe(para);
    }
  });
  it('o alinhamento previsto é o que acontece: os riscos terminam juntos quando a garra entra (passo 3)', () => {
    for (const antes of [0.2, 1.7, 3.1]) { const m = new Movimento(0); for (let t = 0; t < antes; t += DT) m.passo(DT); const p = m.previsto(2); m.caixa.pede(2); for (let i = 0; i < 3000 && m.trocando; i++) m.passo(DT); const d = resto(entreEles(2, m.caixa.A, m.caixa.B) - p); expect(Math.min(d, VOLTA - d)).toBeLessThan(0.02); }
  });
  it('a força segue o caminho, na ordem e sem voltar atrás: eixo de entrada, o par, a que prende, eixo de saída, pinhão', () => {
    for (const k of PARES) {
      let a = forcaEm(k, 0); expect(a.entra).toBe(COMECO); expect(Object.keys(a.pecas)).toEqual([...CAMINHO[k].slice(1, -2), 'pinhao']);
      for (let t = 0; t < CHEGA(k) + 0.1; t += 0.03) { const b = forcaEm(k, t), l = Object.values(b.pecas); expect(b.entra).toBeGreaterThanOrEqual(a.entra); expect(b.sai).toBeGreaterThanOrEqual(a.sai); l.forEach((x, i) => { expect(x).toBeGreaterThanOrEqual(Object.values(a.pecas)[i]); if (i) expect(x).toBeLessThanOrEqual(l[i - 1]); }); if (b.sai > b.pega) expect(l.slice(0, -1).every((x) => x === 1)).toBe(true); a = b; }
      expect(a.sai).toBe(FIM); expect(a.pecas.pinhao).toBe(1);
    }
  });
  it('o empurrão do pé chega na ordem: pedal, haste, eixo, unha, tambor, garfo, engrenagem', () => {
    for (const [de, para] of [[2, 3], [3, 4], [0, 1], [5, 6], [4, 3]] as [Marcha, Marcha][]) {
      const m = new Movimento(de); m.passo(DT); m.caixa.pede(para); const quando = new Map<string, number>(); while (m.trocando) { m.passo(DT / 4); const e = empurrao(m.caixa), t = m.caixa.troca?.t ?? 1; for (const x of ELOS) { expect(e[x]).toBeGreaterThanOrEqual(0); expect(e[x]).toBeLessThanOrEqual(1); if (e[x] > 0.5 && !quando.has(x)) quando.set(x, t); } }
      const l = ELOS.map((x) => quando.get(x)!); expect(l.every((x) => x !== undefined), `${de}→${para}`).toBe(true); for (let i = 1; i < l.length; i++) expect(l[i], `${de}→${para} ${ELOS[i]}`).toBeGreaterThanOrEqual(l[i - 1]); expect(l[4]).toBeGreaterThanOrEqual(ETAPAS[0]);
    }
    const m = troca(new Movimento(2), 3, 0.3); expect(quemAnda(m.caixa)).toMatchObject({ peca: 's5', k: 2, sai: true }); expect(garfoDe('s5')).toBe('garfo_5'); troca(m, 3, 0.7); expect(quemAnda(m.caixa)).toMatchObject({ peca: 's5', k: 3, sai: false }); expect(garra(m.caixa, 3).entrou).toBeGreaterThan(2);
  });
  it('o controle: cada marcha no lugar do tambor, e arrastar cai na mais próxima', () => { for (const m of SEQUENCIA) { expect(LUGAR(m)).toBeCloseTo(POSICAO[m] / 300, 12); expect(maisPerto(LUGAR(m) + 0.01)).toBe(m); } expect(maisPerto(-1)).toBe(1); expect(maisPerto(2)).toBe(6); });
  it('cada peça tem ficha e nome; cada nome toca numa peça que existe, e as marcas também', () => {
    for (const n of PECAS) expect(ficha(idDe(n)), n).toBeDefined(); for (const n of NOMES) expect(PARTES[n.parte], n.t).toBeDefined(); for (const l of Object.values(MARCAS)) for (const t of l) expect(PARTES[t.em]).toBeDefined(); expect(PASSOS).toHaveLength(8); expect(DEFINICAO.perguntas).toBe(PASSOS);
    for (const n of new Set(NOMES.map((x) => x.t))) for (const l of new Set(NOMES.flatMap((x) => x.l))) expect(NOMES.filter((x) => x.t === n && x.l.includes(l) && (!x.so || x.so === 's5')).length, `${n} em ${l}`).toBeLessThanOrEqual(1);
  });
  it('separar: começa montado, acaba na vista explodida de sempre, e nenhuma peça salta', () => {
    for (const n of SOLTAS) { separar(n, 0).forEach((x) => expect(x).toBeCloseTo(0, 9)); separar(n, 1).forEach((x, i) => expect(x).toBeCloseTo(PARTES[n].ex[i], 6)); let a = separar(n, 0); for (let i = 1; i <= 600; i++) { const b = separar(n, i / 600); expect(Math.hypot(...b.map((x, k) => x - a[k])), n).toBeLessThan(9); a = b; } }
  });
  it('separar: nada atravessa nada em 40 pontos do caminho; e o teste acusa quando atravessa', () => {
    expect(atravessa(0, { garfo_5: [2, 0, 0] }).join()).toContain('garfo_5'); expect(atravessa(1)).toEqual([]);
    const erros: string[] = []; for (let i = 0; i <= 40; i++) erros.push(...atravessa(i / 40).map((x) => `${(i / 40).toFixed(3)} ${x}`)); expect(erros).toEqual([]);
  }, 400000);
});
