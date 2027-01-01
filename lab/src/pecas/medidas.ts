// Medidas de uma peça a partir das formas da geometria: cada cota é uma linha (dois pontos ISO) com rótulo.
// Formas iguais (os 6 blocos de uma borracha, os discos de um pacote) viram uma cota só, com "× n".
import type { Forma, Geometria, V3 } from './freio-d';
import { esc as escV, norma, soma, sub } from './freio-d';

/** `t`: onde, ao longo da linha (0 = a, 1 = b), fica o rótulo; diâmetros usam lados diferentes para não se sobrepor. */
export interface Cota { rotulo: string; a: V3; b: V3; t?: number }

const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const un = (a: V3): V3 => escV(a, 1 / norma(a));
const mm = (m: number) => `${(m * 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mm`;
/** Duas direções perpendiculares ao eixo; a primeira é a mais próxima de "para cima". */
function perps(eixo: V3): [V3, V3] {
  const e = un(eixo);
  const ref: V3 = Math.abs(e[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  const q = un(cruz(e, ref));
  return [un(cruz(q, e)), q];
}

function cotasDe(f: Forma): { assinatura: string; cotas: Cota[] } {
  switch (f.tipo) {
    case 'anel': {
      const [p, q] = perps(f.eixo), e = un(f.eixo), c = soma(f.centro, escV(e, f.espessura / 2));
      return { assinatura: `anel ${mm(f.raioExt)} ${mm(f.raioInt)} ${mm(f.espessura)}`, cotas: [
        { rotulo: `Ø ${mm(2 * f.raioExt)}`, a: soma(c, escV(p, -f.raioExt)), b: soma(c, escV(p, f.raioExt)), t: 0.85 },
        { rotulo: `Ø int. ${mm(2 * f.raioInt)}`, a: soma(c, escV(q, -f.raioInt)), b: soma(c, escV(q, f.raioInt)), t: 0.2 },
        { rotulo: `espessura ${mm(f.espessura)}`, a: soma(f.centro, soma(escV(p, f.raioExt * 1.15), escV(e, -f.espessura / 2))), b: soma(f.centro, soma(escV(p, f.raioExt * 1.15), escV(e, f.espessura / 2))) },
      ] };
    }
    case 'cilindro': {
      const [p] = perps(f.eixo), e = un(f.eixo), c = soma(f.centro, escV(e, f.comprimento / 2));
      return { assinatura: `cil ${mm(f.raio)} ${mm(f.comprimento)}`, cotas: [
        { rotulo: `Ø ${mm(2 * f.raio)}`, a: soma(c, escV(p, -f.raio)), b: soma(c, escV(p, f.raio)), t: 0.8 },
        { rotulo: `comprimento ${mm(f.comprimento)}`, a: soma(f.centro, soma(escV(p, f.raio * 1.4), escV(e, -f.comprimento / 2))), b: soma(f.centro, soma(escV(p, f.raio * 1.4), escV(e, f.comprimento / 2))) },
      ] };
    }
    case 'engrenagem': {
      const [p] = perps(f.eixo), e = un(f.eixo), c = soma(f.centro, escV(e, f.largura / 2));
      return { assinatura: `eng ${mm(f.raio)} ${f.dentes} ${mm(f.largura)}`, cotas: [
        { rotulo: `Ø primitivo ${mm(2 * f.raio)}, ${f.dentes} dentes`, a: soma(c, escV(p, -f.raio)), b: soma(c, escV(p, f.raio)), t: 0.8 },
        { rotulo: `largura ${mm(f.largura)}`, a: soma(f.centro, soma(escV(p, f.raio * 1.2), escV(e, -f.largura / 2))), b: soma(f.centro, soma(escV(p, f.raio * 1.2), escV(e, f.largura / 2))) },
      ] };
    }
    case 'toro': {
      const [p] = perps(f.eixo), R = f.raio + f.secao;
      return { assinatura: `toro ${mm(f.raio)} ${mm(f.secao)}`, cotas: [{ rotulo: `Ø ${mm(2 * R)}`, a: soma(f.centro, escV(p, -R)), b: soma(f.centro, escV(p, R)) }] };
    }
    case 'caixa': {
      const ex = un(f.ex), ey: V3 = [0, 1, 0], ez = cruz(ex, ey), [dx, dy, dz] = f.dims;
      const canto = soma(f.centro, soma(escV(ex, -dx / 2), soma(escV(ey, -dy / 2), escV(ez, -dz / 2))));
      return { assinatura: `caixa ${f.dims.map(mm).join(' ')}`, cotas: [
        { rotulo: mm(dx), a: canto, b: soma(canto, escV(ex, dx)) },
        { rotulo: mm(dy), a: canto, b: soma(canto, escV(ey, dy)) },
        { rotulo: mm(dz), a: canto, b: soma(canto, escV(ez, dz)) },
      ] };
    }
    case 'prisma': {
      const ys = f.contorno.map(([x, z]) => z), xs = f.contorno.map(([x]) => x);
      const p0 = soma(f.centro, [Math.min(...xs), f.y0, Math.max(...ys)]);
      return { assinatura: `prisma ${f.contorno.length} ${mm(f.y1 - f.y0)}`, cotas: [
        { rotulo: `altura ${mm(f.y1 - f.y0)}`, a: p0, b: soma(p0, [0, f.y1 - f.y0, 0]) },
      ] };
    }
    case 'tubo': {
      let L = 0; for (let i = 1; i < f.pontos.length; i++) L += norma(sub(f.pontos[i], f.pontos[i - 1]));
      return { assinatura: `tubo ${mm(f.raio)} ${mm(L)}`, cotas: [{ rotulo: `Ø ${mm(2 * f.raio)}, comprimento esticado ≈ ${mm(L)}`, a: f.pontos[0], b: f.pontos[0] }] };
    }
  }
}

/** Eixo da peça: o da primeira forma que tem eixo (anel, cilindro, engrenagem, toro). */
export function eixoDa(g: Geometria): { centro: V3; eixo: V3 } | null {
  for (const f of g.formas) if ('eixo' in f) return { centro: f.centro, eixo: un(f.eixo) };
  return null;
}

/** Pontos extremos de cada forma, para o envelope (diâmetro e altura totais em volta do eixo). */
function extremos(f: Forma): V3[] {
  if (f.tipo === 'caixa') {
    const ex = un(f.ex), ey: V3 = [0, 1, 0], ez = cruz(ex, ey), [dx, dy, dz] = f.dims, out: V3[] = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) out.push(soma(f.centro, soma(escV(ex, sx * dx / 2), soma(escV(ey, sy * dy / 2), escV(ez, sz * dz / 2)))));
    return out;
  }
  if (f.tipo === 'tubo') return f.pontos;
  if (f.tipo === 'prisma') return f.contorno.flatMap(([x, z]) => [soma(f.centro, [x, f.y0, z]), soma(f.centro, [x, f.y1, z])] as V3[]);
  const [p, q] = perps(f.eixo), e = un(f.eixo);
  const r = f.tipo === 'anel' ? f.raioExt : f.tipo === 'toro' ? f.raio + f.secao : f.raio;
  const h = f.tipo === 'anel' ? f.espessura : f.tipo === 'cilindro' ? f.comprimento : f.tipo === 'engrenagem' ? f.largura : 2 * f.secao;
  const out: V3[] = [];
  for (const s of [-1, 1]) for (const d of [p, q, escV(p, -1), escV(q, -1)]) out.push(soma(f.centro, soma(escV(e, s * h / 2), escV(d, r))));
  return out;
}

/** Cotas da peça, sem repetir formas iguais. `n` diz quantas formas iguais cada grupo tem. `total`: medida da peça inteira (envelope ou `resumo`), que vem primeiro. */
export interface GrupoDeCotas { n: number; cotas: Cota[]; total?: true }
export function medidas(g: Geometria): GrupoDeCotas[] {
  const grupos = new Map<string, GrupoDeCotas>();
  for (const f of g.resumo ?? []) {
    const { assinatura, cotas } = cotasDe(f), k = `total ${assinatura}`, x = grupos.get(k); if (x) { x.n++; continue; }
    if (f.tipo === 'caixa') { const nomes = ['comprimento', 'largura', 'altura'], ordem = f.noLugar ? [0, 1, 2] : [0, 1, 2].sort((a, b) => f.dims[b] - f.dims[a]); ordem.forEach((i, j) => { cotas[i].rotulo = `${nomes[j]} ${cotas[i].rotulo}`; }); }
    grupos.set(k, { n: 1, cotas, total: true });
  }
  const ax = eixoDa(g);
  if (ax && g.formas.length > 1 && !g.semEnvelope && !g.resumo) {
    let rMax = 0, hMin = Infinity, hMax = -Infinity;
    for (const f of g.formas) for (const pt of extremos(f)) {
      const d = sub(pt, ax.centro), h = d[0] * ax.eixo[0] + d[1] * ax.eixo[1] + d[2] * ax.eixo[2];
      rMax = Math.max(rMax, norma(sub(d, escV(ax.eixo, h)))); hMin = Math.min(hMin, h); hMax = Math.max(hMax, h);
    }
    const [p] = perps(ax.eixo), topo = soma(ax.centro, escV(ax.eixo, hMax));
    grupos.set('envelope', { n: 1, total: true, cotas: [
      { rotulo: `Ø total ${mm(2 * rMax)}`, a: soma(topo, escV(p, -rMax)), b: soma(topo, escV(p, rMax)), t: 0.75 },
      { rotulo: `altura total ${mm(hMax - hMin)}`, a: soma(ax.centro, soma(escV(p, rMax * 1.12), escV(ax.eixo, hMin))), b: soma(ax.centro, soma(escV(p, rMax * 1.12), escV(ax.eixo, hMax))) },
    ] });
  }
  for (const f of g.formas) {
    const { assinatura, cotas } = cotasDe(f);
    const x = grupos.get(assinatura);
    if (x) x.n++; else grupos.set(assinatura, { n: 1, cotas });
  }
  return [...grupos.values()];
}
