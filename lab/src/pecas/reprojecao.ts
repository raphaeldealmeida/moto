// Erro de reprojeção da geometria L1 (F5) contra uma foto de lado (regra em docs/margens.md).
// Câmera de perspectiva fraca: gira a moto (guinada ψ em volta de z, arfagem θ em volta de x), projeta
// ortograficamente, gira no plano da foto (φ), escala (s, px/m) e translada (u0, v0).
// Para julgar uma peça, a câmera é ajustada com as marcas das outras (deixa uma peça fora).
import fotosJson from '../../../dados/fotos.json';
import { REPROJECAO_L1 } from '../margens';
import { valor, type Subst } from '../parametros';
import { comY, geometriaFreioD, referencias, type Forma, type Geometria, type V3 } from './freio-d';
import { geometriaTrem, refTrem } from './trem-forca';

export type P2 = [number, number];
export interface Marca {
  id: string; peca: string; tipo: 'contorno' | 'ponto' | 'reta'; forma?: number; modelo?: string;
  sigma_px: number; metodo: string; suposicao?: string; pontos: P2[];
  /** Fatos calibrados com esta marca: a peça deixa de ser julgada por esta foto. */
  calibra?: string[];
}
export interface Foto {
  id: string; arquivo: string; publico: string; fonte: string; variante: string;
  /** Lado da moto que a foto mostra (padrão: direito). Foto do lado esquerdo = foto do lado direito de uma moto espelhada (y → −y) e invertida em u. */
  lado?: 'direito' | 'esquerdo';
  /** Câmera com perspectiva simples (7º parâmetro κ = 1/distância, em 1/m): a escala varia com a profundidade. Padrão: perspectiva fraca. */
  perspectiva?: boolean;
  /** Sinal imposto à guinada (+1 ou −1) quando as âncoras são simétricas em y e não decidem: a foto fica com o pior dos dois. */
  largura: number; altura: number; suposicoes: string[]; marcas: Marca[];
  /** Marcas que ajustam a câmera na regra das âncoras. */
  ancoras: string[];
}
export const fotos = (fotosJson as unknown as { fotos: Foto[] }).fotos;

/** Parâmetros da câmera: [s, ψ, θ, φ, u0, v0] e, com perspectiva, κ (1/m): escala × 1/(1 − κ·proximidade), proximidade em m para o lado da câmera. */
export type Camera = [number, number, number, number, number, number] | [number, number, number, number, number, number, number];

export function projetar(c: Camera, p: V3): P2 {
  const [s, psi, th, phi, u0, v0] = c;
  const x1 = p[0] * Math.cos(psi) - p[1] * Math.sin(psi);
  const y1 = p[0] * Math.sin(psi) + p[1] * Math.cos(psi);
  const z2 = y1 * Math.sin(th) + p[2] * Math.cos(th);
  const k = c[6] ?? 0;
  const f = k ? 1 / (1 - k * -(y1 * Math.cos(th) - p[2] * Math.sin(th))) : 1;  // a câmera fica do lado y < 0 (direito) do modelo
  const a = x1 * f, b = -z2 * f;
  return [u0 + s * (a * Math.cos(phi) - b * Math.sin(phi)), v0 + s * (a * Math.sin(phi) + b * Math.cos(phi))];
}

/** Projeção com o lado da foto: no lado esquerdo, o modelo é espelhado (y → −y) e u troca de sentido. */
export function projetarM(c: Camera, p: V3, espelho: boolean): P2 {
  if (!espelho) return projetar(c, p);
  const q = projetar(c, [p[0], -p[1], p[2]]);
  return [-q[0], q[1]];
}

// ---------- amostragem das formas e casco convexo ----------

function base(eixo: V3): [V3, V3] {
  const n = Math.hypot(...eixo);
  const e: V3 = [eixo[0] / n, eixo[1] / n, eixo[2] / n];
  const aux: V3 = Math.abs(e[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
  const cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const e1 = cr(e, aux); const k1 = Math.hypot(...e1);
  const u: V3 = [e1[0] / k1, e1[1] / k1, e1[2] / k1];
  return [u, cr(e, u)];
}
function circulo(c: V3, eixo: V3, r: number, desl: number, n: number): V3[] {
  const [e1, e2] = base(eixo);
  const k = Math.hypot(...eixo);
  const ex: V3 = [eixo[0] / k, eixo[1] / k, eixo[2] / k];
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [0, 1, 2].map((j) => c[j] + desl * ex[j] + r * (Math.cos(a) * e1[j] + Math.sin(a) * e2[j])) as V3;
  });
}

/** Pontos da superfície externa de uma forma, suficientes para o contorno projetado. */
export function amostrar(f: Forma, n = 48): V3[] {
  switch (f.tipo) {
    case 'toro': {
      const pts: V3[] = [];
      for (let j = 0; j < 8; j++) {
        const b = (2 * Math.PI * j) / 8;
        pts.push(...circulo(f.centro, f.eixo, f.raio + f.secao * Math.cos(b), f.secao * Math.sin(b), n));
      }
      return pts;
    }
    case 'anel': return [...circulo(f.centro, f.eixo, f.raioExt, f.espessura / 2, n), ...circulo(f.centro, f.eixo, f.raioExt, -f.espessura / 2, n)];
    case 'cilindro': return [...circulo(f.centro, f.eixo, f.raio, f.comprimento / 2, n), ...circulo(f.centro, f.eixo, f.raio, -f.comprimento / 2, n)];
    case 'engrenagem': return [...circulo(f.centro, f.eixo, f.raio, f.largura / 2, n), ...circulo(f.centro, f.eixo, f.raio, -f.largura / 2, n)];
    case 'tubo': return f.pontos;
    case 'prisma': return f.contorno.flatMap(([x, z]) => [[f.centro[0] + x, f.centro[1] + f.y0, f.centro[2] + z], [f.centro[0] + x, f.centro[1] + f.y1, f.centro[2] + z]] as V3[]);
    case 'caixa': {
      const ex = f.ex, ez: V3 = [-ex[2], 0, ex[0]];
      const pts: V3[] = [];
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1])
        pts.push([0, 1, 2].map((j) => f.centro[j] + (a * f.dims[0] * ex[j]) / 2 + (j === 1 ? (b * f.dims[1]) / 2 : 0) + (d * f.dims[2] * ez[j]) / 2) as V3);
      return pts;
    }
  }
}

/** Casco convexo (cadeia monótona), no sentido anti-horário. */
export function casco(pts: P2[]): P2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [], hi: P2[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
}

/** Distância com sinal de q à borda de um polígono convexo (positiva fora). */
export function distanciaBorda(poli: P2[], q: P2): number {
  let dmin = Infinity, fora = false;
  for (let i = 0; i < poli.length; i++) {
    const a = poli[i], b = poli[(i + 1) % poli.length];
    const ab: P2 = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2)));
    dmin = Math.min(dmin, Math.hypot(q[0] - a[0] - t * ab[0], q[1] - a[1] - t * ab[1]));
    if (ab[0] * (q[1] - a[1]) - ab[1] * (q[0] - a[0]) < 0) fora = true;
  }
  return fora ? dmin : -dmin;
}

// ---------- o que o modelo diz de cada marca ----------

export interface Modelo {
  /** Foto do lado esquerdo: projetar com `projetarM(..., true)`. */
  espelho: boolean;
  geo: Map<string, Geometria>;
  pontos: Record<string, V3>;
  retas: Record<string, { p: V3; d: V3 }>;
}

export function modelo(s: Subst = {}, espelho = false): Modelo {
  const geo = new Map<string, Geometria>();
  for (const g of [...geometriaFreioD(s), ...geometriaTrem(s)]) geo.set(g.id, g);
  const r = referencias(s), t = refTrem(s);
  const dg = valor('garfo.distancia_tubos', s);
  return {
    espelho,
    geo,
    pontos: {
      'pinca.centro': r.centroPinca,
      'balanca.pivo': comY(t.pivo, -0.12),            // face direita da chapa do quadro
      'embreagem.tampa': comY(t.eixoEntrada, -0.13),  // face da tampa da embreagem, lado direito
      'fonica.centro': (geo.get('abs.fonica_d')!.formas[0] as { centro: V3 }).centro, // centro do anel dentado do ABS dianteiro
      // mola do monoshock, no plano do meio: ponto calibrado na própria foto (fatos monoshock.x_foto e z_foto)
      'monoshock.foto': [t.eixoTraseiro[0] + valor('monoshock.x_foto', s), 0, t.eixoTraseiro[2] + valor('monoshock.z_foto', s)],
    },
    retas: { 'garfo.eixo_direito': { p: comY(r.eixoRoda, -dg / 2), d: r.u } },
  };
}

/** Maior extensão da peça no plano lateral (x, z) do modelo, em metros. */
export function comprimentoPeca(g: Geometria): number {
  const h = casco(g.formas.flatMap((f) => amostrar(f, 48)).map((p) => [p[0], p[2]] as P2));
  let L = 0;
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) L = Math.max(L, Math.hypot(h[i][0] - h[j][0], h[i][1] - h[j][1]));
  return L;
}

/** Resíduos de uma marca em pixels (sem peso). Contorno e reta: um por ponto; ponto: dois (u e v). */
export function residuosMarca(c: Camera, m: Marca, mod: Modelo): number[] {
  if (m.tipo === 'ponto') {
    const q = projetarM(c, mod.pontos[m.modelo!], mod.espelho);
    return [q[0] - m.pontos[0][0], q[1] - m.pontos[0][1]];
  }
  if (m.tipo === 'reta') {
    const { p, d } = mod.retas[m.modelo!];
    const a = projetarM(c, p, mod.espelho), b = projetarM(c, [p[0] + d[0], p[1] + d[1], p[2] + d[2]], mod.espelho);
    const n: P2 = [-(b[1] - a[1]), b[0] - a[0]]; const k = Math.hypot(...n);
    return m.pontos.map((q) => ((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]) / k);
  }
  const g = mod.geo.get(m.peca);
  if (!g) throw new Error(`peça sem geometria: ${m.peca}`);
  const poli = casco(amostrar(g.formas[m.forma ?? 0]).map((p) => projetarM(c, p, mod.espelho)));
  return m.pontos.map((q) => distanciaBorda(poli, q));
}

function residuos(c: Camera, marcas: Marca[], mod: Modelo): number[] {
  return marcas.flatMap((m) => residuosMarca(c, m, mod).map((r) => r / m.sigma_px));
}
const custo = (r: number[]) => r.reduce((a, x) => a + x * x, 0);

function resolver(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((l, i) => [...l, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((l, i) => l[n] / l[i]);
}

/** Levenberg–Marquardt com jacobiano numérico (diferença central). */
function lm(c0: Camera, marcas: Marca[], mod: Modelo): { c: Camera; custo: number } {
  let c = [...c0] as Camera, r = residuos(c, marcas, mod), f = custo(r), mu = 1e-3;
  const passo = [1e-3 * c0[0], 1e-6, 1e-6, 1e-6, 1e-3, 1e-3, 1e-6].slice(0, c0.length);
  for (let it = 0; it < 200; it++) {
    const J = passo.map((h, j) => {
      const a = [...c] as Camera, b = [...c] as Camera; a[j] += h; b[j] -= h;
      const ra = residuos(a, marcas, mod), rb = residuos(b, marcas, mod);
      return ra.map((x, i) => (x - rb[i]) / (2 * h));
    });
    const JtJ = J.map((a) => J.map((b) => a.reduce((s, x, i) => s + x * b[i], 0)));
    const Jtr = J.map((a) => a.reduce((s, x, i) => s + x * r[i], 0));
    let melhorou = false;
    for (let k = 0; k < 20; k++) {
      const A = JtJ.map((l, i) => l.map((x, j) => x + (i === j ? mu * (JtJ[i][i] || 1) : 0)));
      const d = resolver(A, Jtr.map((x) => -x));
      const cn = c.map((x, i) => x + d[i]) as Camera;
      const rn = residuos(cn, marcas, mod), fn = custo(rn);
      if (fn < f) {
        const ganho = f - fn;
        c = cn; r = rn; f = fn; mu = Math.max(mu / 3, 1e-9); melhorou = true;
        if (ganho < 1e-12 * (1 + f)) return { c, custo: f };
        break;
      }
      mu *= 4;
    }
    if (!melhorou) break;
  }
  return { c, custo: f };
}

/** Ajusta a câmera às marcas. Começa da escala e do centro que os pontos sugerem, nos quatro ramos de (ψ, θ). */
export function ajustarCamera(marcas: Marca[], mod: Modelo, sinalGuinada = 0, perspectiva = false): { c: Camera; custo: number } {
  // Centro de cada marca na foto e no modelo (plano lateral), para a escala e a translação iniciais.
  const pares = marcas.map((m) => {
    const obs = m.pontos.reduce<P2>((a, q) => [a[0] + q[0] / m.pontos.length, a[1] + q[1] / m.pontos.length], [0, 0]);
    let p: V3;
    if (m.tipo === 'ponto') p = mod.pontos[m.modelo!];
    else if (m.tipo === 'reta') p = mod.retas[m.modelo!].p;
    else { const f = mod.geo.get(m.peca)!.formas[m.forma ?? 0]; p = 'centro' in f ? f.centro : f.pontos[0]; }
    return { obs, mod: [mod.espelho ? -p[0] : p[0], -p[2]] as P2 };
  });
  const mo = pares.reduce<P2>((a, q) => [a[0] + q.obs[0] / pares.length, a[1] + q.obs[1] / pares.length], [0, 0]);
  const mm = pares.reduce<P2>((a, q) => [a[0] + q.mod[0] / pares.length, a[1] + q.mod[1] / pares.length], [0, 0]);
  const so = pares.reduce((a, q) => a + (q.obs[0] - mo[0]) ** 2 + (q.obs[1] - mo[1]) ** 2, 0);
  const sm = pares.reduce((a, q) => a + (q.mod[0] - mm[0]) ** 2 + (q.mod[1] - mm[1]) ** 2, 0);
  const s0 = Math.sqrt(so / sm);
  let melhor: { c: Camera; custo: number } | null = null;
  for (const [psi, th] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) {
    if (sinalGuinada && Math.sign(psi) !== Math.sign(sinalGuinada)) continue;
    const u0 = mo[0] - s0 * mm[0];  // no espelho, u = −(s·x + u0): o deslocamento inicial troca de sinal
    const ini = [s0, psi, th, 0, mod.espelho ? -u0 : u0, mo[1] - s0 * mm[1]];
    const r = lm((perspectiva ? [...ini, 0.05] : ini) as Camera, marcas, mod);
    if (perspectiva && (r.c[6]! < 0 || r.c[6]! > 0.5)) continue;  // distância de 2 m a infinito
    // ângulos no intervalo (−π, π]; ramo com escala negativa, moto de ponta-cabeça ou de costas (|ψ|, |θ| ou |φ| > 90°) não é foto de moto em pé
    for (const k of [1, 2, 3]) r.c[k] = Math.atan2(Math.sin(r.c[k]), Math.cos(r.c[k]));
    if (r.c[0] <= 0 || Math.abs(r.c[1]) > Math.PI / 2 || Math.abs(r.c[2]) > Math.PI / 2 || Math.abs(r.c[3]) > Math.PI / 2) continue;
    if (!melhor || r.custo < melhor.custo) melhor = r;
  }
  return melhor!;
}

export type Regra = 'deixa-uma-fora' | 'ancoras';
export type Veredito = 'passa' | 'a foto não resolve' | 'falha' | 'âncora' | 'âncora ruim' | 'calibrada pela foto';
export interface ResultadoPeca {
  peca: string; marcas: string[]; comprimento: number; erro: number; erroRel: number; sigma: number;
  veredito: Veredito; camera: Camera;
}
export interface Resultado { foto: Foto; regra: Regra; global: { c: Camera; rmsPx: Record<string, number> }; pecas: ResultadoPeca[] }

const rms = (r: number[]) => Math.sqrt(r.reduce((a, x) => a + x * x, 0) / r.length);

/**
 * Aplica uma das regras de docs/margens.md.
 * - 'deixa-uma-fora' (escrita antes da 1ª rodada): cada peça é julgada por uma câmera ajustada com todas as outras marcas.
 * - 'ancoras' (revista depois da 1ª rodada): a câmera sai só das âncoras (pneus e disco, de medida oficial); as âncoras
 *   mostram o erro do próprio ajuste, as peças calibradas nesta foto não são julgadas por ela, e as demais são julgadas.
 */
export function avaliarFoto(foto: Foto, s: Subst = {}, regra: Regra = 'ancoras', sinalGuinada = 0): Resultado {
  const mod = modelo(s, foto.lado === 'esquerdo');
  const ancoras = foto.marcas.filter((m) => foto.ancoras.includes(m.id));
  const global = ajustarCamera(regra === 'ancoras' ? ancoras : foto.marcas, mod, sinalGuinada, !!foto.perspectiva);
  const rmsPx: Record<string, number> = {};
  for (const m of foto.marcas) rmsPx[m.id] = rms(residuosMarca(global.c, m, mod));
  const pecas = [...new Set(foto.marcas.map((m) => m.peca))].map((peca) => {
    const dela = foto.marcas.filter((m) => m.peca === peca);
    const cam = regra === 'ancoras' ? global.c : ajustarCamera(foto.marcas.filter((m) => m.peca !== peca), mod, sinalGuinada, !!foto.perspectiva).c;
    const erro = rms(dela.flatMap((m) => residuosMarca(cam, m, mod))) / cam[0];
    const comprimento = comprimentoPeca(mod.geo.get(peca)!);
    const sigma = Math.max(...dela.map((m) => m.sigma_px)) / cam[0];
    const erroRel = erro / comprimento;
    let veredito: Veredito = erroRel <= REPROJECAO_L1 ? 'passa' : erro <= 2 * sigma ? 'a foto não resolve' : 'falha';
    if (regra === 'ancoras' && dela.some((m) => foto.ancoras.includes(m.id))) veredito = erroRel <= REPROJECAO_L1 ? 'âncora' : 'âncora ruim';
    else if (regra === 'ancoras' && dela.some((m) => m.calibra?.length)) veredito = 'calibrada pela foto';
    return { peca, marcas: dela.map((m) => m.id), comprimento, erro, erroRel, sigma, veredito, camera: cam };
  });
  return { foto, regra, global: { c: global.c, rmsPx }, pecas };
}

/** Ponto do plano y dado que cai num pixel (inverte a câmera), em metros. */
export function retroprojetar(c: Camera, q: P2, y: number): V3 {
  let x = 0.5, z = 0.4;
  for (let k = 0; k < 30; k++) {
    const p = projetar(c, [x, y, z]), px = projetar(c, [x + 1e-6, y, z]), pz = projetar(c, [x, y, z + 1e-6]);
    const a = (px[0] - p[0]) / 1e-6, b = (pz[0] - p[0]) / 1e-6, cc = (px[1] - p[1]) / 1e-6, d = (pz[1] - p[1]) / 1e-6;
    const r0 = q[0] - p[0], r1 = q[1] - p[1], det = a * d - b * cc;
    x += (d * r0 - b * r1) / det; z += (-cc * r0 + a * r1) / det;
  }
  return [x, y, z];
}
