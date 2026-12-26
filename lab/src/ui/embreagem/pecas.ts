// As peças do trem de força e da embreagem prontas para a cena: as formas de ../../pecas/trem-forca.ts e embreagem.ts juntas por parte que se move, e o lugar
// das que já existiam modeladas em GLB (câmbio, pistão, biela, virabrequim e roda). Nenhuma medida muda aqui. Three.js sem tela: o teste de colisão usa o mesmo.
import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { valor } from '../../parametros';
import { EIXO_E, PARTES as CAMBIO } from '../../pecas/cambio-viva';
import { FORMAS_POR_DISCO, geometriaEmbreagem, LADO, M, PECAS_EMBREAGEM, refEmbreagem } from '../../pecas/embreagem';
import { comY, type Forma, type V3 } from '../../pecas/freio-d';
import { geometriaTrem, refTrem, trajetoCorrente } from '../../pecas/trem-forca';
import type { Acabamento } from '../estudio';
import { malha, v3 } from '../tres';

export const r = refTrem(), re = refEmbreagem(), lc = r.ladoCorrente;
/** Cores: o que gira com o motor, com o câmbio, e a força. */
export const COR = { motor: '#cf7a26', cambio: '#3f7fc6', forca: 0xffd000, calor: 0xff3d12, marca: 0xe0218a } as const;
/** Com quem a parte anda. */
export type Anda = 'cesta' | 'entrada' | 'acionador' | 'vira' | 'saida' | 'roda' | 'parada';
/** Centro de cada giro (na moto, em metros). */
export const CENTRO: Record<Anda, V3> = { cesta: comY(r.eixoEntrada, r.yPrimaria), entrada: comY(r.eixoEntrada, r.yPrimaria), acionador: comY(r.eixoEntrada, r.yPrimaria), vira: r.virabrequim, saida: r.pinhao, roda: r.eixoTraseiro, parada: [0, 0, 0] };
/** `k`: índice da forma na conta da embreagem (`deslocar`), para as que se afastam sozinhas. */
export interface Parte { nome: string; id: string; anda: Anda; geo: THREE.BufferGeometry; cor: THREE.ColorRepresentation; acab: Acabamento; risco: 1 | -1; k?: number; mola?: true }

/** Junta formas numa malha só, em volta do centro de giro delas. */
export function juntar(formas: Forma[], centro: V3): THREE.BufferGeometry {
  const mat = new THREE.MeshBasicMaterial(), c = v3(centro);
  return mergeGeometries(formas.map((f) => { const m = malha(f, mat); m.updateMatrix(); const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry).applyMatrix4(m.matrix).translate(-c.x, -c.y, -c.z); g.deleteAttribute('uv'); return g; }));
}
/** Coroa ou pinhão com o vale redondo onde o rolete assenta. Raio, dentes, largura e furo são os do trem de força. */
function daCorrente(raio: number, dentes: number, largura: number, furo: number, fase: number): THREE.BufferGeometry {
  const ROLETE = 0.0053, s = new THREE.Shape(), p = (2 * Math.PI) / dentes, alto = raio + 0.0034; let primeiro = true; const por = (x: number, y: number) => { if (primeiro) s.moveTo(x, y); else s.lineTo(x, y); primeiro = false; };
  for (let k = 0; k < dentes; k++) {
    const a = k * p + fase, c = [raio * Math.cos(a), raio * Math.sin(a)];
    for (let i = 0; i <= 8; i++) { const b = a + Math.PI + ((i / 8) * 2 - 1) * -1.15; por(c[0] + ROLETE * Math.cos(b), c[1] + ROLETE * Math.sin(b)); }
    for (const q of [0.4, 0.6]) por(alto * Math.cos(a + q * p), alto * Math.sin(a + q * p));
  }
  s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, furo, 0, 2 * Math.PI, true));
  return new THREE.ExtrudeGeometry(s, { depth: largura - 0.0016, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0006, bevelSegments: 1, curveSegments: 40 }).translate(0, 0, -(largura - 0.0016) / 2).rotateY(-Math.PI / 2);
}

// ---------- Corrente: por onde ela passa, e quantos elos o pinhão puxa ----------
export const ELOS = Math.round(valor('corrente.elos')), Z_PINHAO = valor('trans.z_pinhao'), Z_COROA = valor('trans.z_coroa');
const curva = new THREE.CatmullRomCurve3(trajetoCorrente(r).map(v3), true, 'centripetal'); curva.arcLengthDivisions = 1200;
const AMOSTRAS = 2160, TAB = curva.getSpacedPoints(AMOSTRAS);
/** Pino de número `i` (pode ser fracionário) ao longo da corrente, a partir da coroa, por cima. */
export function pino(i: number, em = new THREE.Vector3()): THREE.Vector3 { const x = ((((i / ELOS) % 1) + 1) % 1) * AMOSTRAS, k = Math.floor(x); return em.copy(TAB[k]).lerp(TAB[(k + 1) % AMOSTRAS], x - k); }
/** Fração da corrente em que o trecho de cima, o que puxa, chega ao pinhão. */
export const ATE_O_PINHAO = (() => { let k = 0, d0 = 1e9; const topo = v3(comY(r.pinhao, r.yCorrente)); for (let i = 0; i < ELOS; i++) { const p = pino(i), d = Math.abs(p.z - topo.z); if (p.y > topo.y && d < d0) { d0 = d; k = i; } } return k / ELOS; })();
/** Giro inicial que põe um vale no rolete do meio do abraço. */
const faseDe = (c: V3) => { const o = v3(comY(c, r.yCorrente)), frente = c === r.pinhao ? -1 : 1; let m = pino(0), d0 = 1e9; for (let i = 0; i < ELOS; i++) { const p = pino(i), d = Math.abs(p.y - o.y) + (Math.sign(p.z - o.z) === frente ? 0 : 1) + Math.abs(Math.hypot(p.y - o.y, p.z - o.z) - (frente < 0 ? r.rPinhao : r.rCoroa)); if (d < d0) { d0 = d; m = p; } } return Math.atan2(m.y - o.y, m.z - o.z); };

// ---------- O que vem das formas simples ----------
const RISCO = new Set(['u17.9', 'embreagem.discos', 'u17.8', 'p18.13', 'p16.6']);
/** Lados e tons: laranja com o motor, azul com o câmbio, cinza o que só empurra. */
const TOM: Record<string, [string, Acabamento]> = {
  'embreagem.cesta': ['#cf7a26', 'escuro'], 'u17.5': ['#2b62a6', 'escuro'], 'u17.9': ['#4f8ed6', 'escuro'], 'u17.7': ['#8fbcec', 'aco'], 'u17.16': ['#1b8c9c', 'aco'], 'u17.10': ['#7fd3e6', 'aco'], 'u17.8': ['#2f6db8', 'aco'], 'u17.11': ['#c8d6e6', 'aco'], 'p18.13': ['#8ea6c0', 'aco'], 'p18.14': ['#b9bec6', 'aco'], 'p16.6': ['#8b9098', 'aco'],
};
const ANDA: Record<string, Anda> = Object.fromEntries(PECAS_EMBREAGEM.map((id) => [id, LADO[id] === 'motor' ? 'cesta' : LADO[id] === 'cambio' ? 'entrada' : 'acionador']));
export function partesSimples(): Parte[] {
  const out: Parte[] = [], mais = (id: string, nome: string, anda: Anda, formas: Forma[], cor: THREE.ColorRepresentation, acab: Acabamento, x: Partial<Parte> = {}) => out.push({ id, nome, anda, geo: juntar(formas, CENTRO[anda]), cor, acab, risco: RISCO.has(id) ? -1 : 1, ...x });
  for (const g of geometriaEmbreagem(r)) {
    const [cor, acab] = TOM[g.id] ?? [g.cor, 'aco'], a = ANDA[g.id];
    if (g.id === 'embreagem.discos') for (let i = 0; i < re.nF; i++) { const f = g.formas.slice(i * FORMAS_POR_DISCO, (i + 1) * FORMAS_POR_DISCO); mais(g.id, `disco_${i}`, a, [f[0]], '#9a5a1c', 'aco', { k: i * FORMAS_POR_DISCO }); mais(g.id, `faixa_${i}`, a, f.slice(1), '#e2a04a', 'escuro', { k: i * FORMAS_POR_DISCO }); }
    else if (g.id === 'u17.7') g.formas.forEach((f, i) => mais(g.id, `aco_${i}`, a, [f], cor, acab, { k: i }));
    else if (g.id === 'u17.10') mais(g.id, 'molas', a, g.formas, cor, acab, { mola: true });
    else if (g.id === 'embreagem.cesta') { const n = g.formas.length; mais(g.id, 'cesta', a, [...g.formas.slice(0, 11), g.formas[n - 2]], cor, acab); mais(g.id, 'rebites', a, g.formas.slice(11, n - 2), '#c9b48c', 'aco'); mais(g.id, 'bucha', a, [g.formas[n - 1]], '#d8b566', 'latao', { risco: -1 }); }
    else mais(g.id, g.id === 'u17.5' ? 'plato' : g.id === 'u17.9' ? 'cubo' : g.id, a, g.formas, cor, acab);
  }
  const trem = geometriaTrem(), de = (id: string) => trem.find((g) => g.id === id)!;
  // O eixo que atravessa a embreagem é o simples: termina logo depois da porca, onde a folga ampliada deixa. O resto dele, com as engrenagens, é o do GLB.
  mais('cambio.eixo_entrada', 'ponta_entrada', 'entrada', [de('cambio.eixo_entrada').formas[0]], '#8aa3bd', 'aco');
  mais('trans.primaria_motora', 'primaria', 'vira', de('trans.primaria_motora').formas, '#d98a33', 'aco'); out.at(-1)!.geo.rotateX(FASE_PRIMARIA);
  mais('motor.virabrequim', 'eixo_vira', 'vira', [de('motor.virabrequim').formas[0]], '#9aa3ad', 'aco');
  mais('roda.t.eixo', 'eixo_roda', 'roda', de('roda.t.eixo').formas, '#9aa3ad', 'aco');
  const naPlano = (g: THREE.BufferGeometry) => { g.translate(-r.yCorrente, 0, 0); g.deleteAttribute('uv'); return g; };
  out.push({ id: 'trans.coroa', nome: 'coroa', anda: 'roda', geo: naPlano(daCorrente(r.rCoroa, Z_COROA, 0.006, 0.04, faseDe(r.eixoTraseiro))), cor: '#d2c49a', acab: 'aco', risco: 1 });
  out.push({ id: 'trans.pinhao', nome: 'pinhao', anda: 'saida', geo: naPlano(daCorrente(r.rPinhao, Z_PINHAO, 0.008, 0.008, faseDe(r.pinhao))), cor: '#c2b07c', acab: 'aco', risco: -1 });
  return out;
}
/** Meio dente entre a engrenagem do virabrequim e a da cesta: um dente de uma entra no vão da outra. */
const FASE_PRIMARIA = ((): number => {
  const z1 = valor('trans.z_primaria_motora'), z2 = valor('trans.z_primaria_movida'), al = Math.atan2(r.virabrequim[2] - r.eixoEntrada[2], r.virabrequim[0] - r.eixoEntrada[0]);
  const f1 = ((al - Math.PI) * z2) / (2 * Math.PI), f2 = (al * z1) / (2 * Math.PI), falta = 0.5 - f1 - f2;   // fração de dente que cada uma tem no ponto de contato
  return (-(falta - Math.round(falta)) * 2 * Math.PI) / z1;
})();

// ---------- Marcas de tinta ----------
/** Um risco pintado: a peça que o leva, o retângulo que a tinta cobre no referencial dela (m) e o ângulo em volta do eixo (rad; 0: frente; 90 graus: em cima). */
export interface Tinta { nome: string; id: string; em: string; /** raios de dentro e de fora; ao longo do eixo, de um lado ao outro; largura. */ raio: [number, number]; eixo: [number, number]; larga: number; a: number }
const GR = Math.PI / 180;
/** O dedo da cesta e, no cubo, o meio entre dois parafusos: os lugares se repetem a cada 45 e a cada 120 graus. */
export const A_CESTA = 22.5 * GR, A_CUBO = 60 * GR;
/** Na cesta (engrenagem, dedo e ponta), no cubo, na placa e na ponta do eixo; no pinhão; e no pneu, para contar a volta. */
export const TINTAS: Tinta[] = [
  { nome: 'marca_cesta', id: 'embreagem.cesta', em: 'cesta', raio: [0.0568, 0.074], eixo: [-0.001, 0.056], larga: 0.0105, a: A_CESTA },
  { nome: 'marca_cubo', id: 'u17.9', em: 'cubo', raio: [0.0435, 0.0565], eixo: [re.sPack1 + 0.001, re.sPack1 + 0.012], larga: 0.0105, a: A_CUBO },
  { nome: 'marca_placa', id: 'u17.8', em: 'u17.8', raio: [0.0235, 0.041], eixo: [re.sPlaca + 0.0006, re.sPlaca + 0.006], larga: 0.0105, a: A_CUBO },
  { nome: 'marca_eixo', id: 'cambio.eixo_entrada', em: 'ponta_entrada', raio: [0.001, 0.03], eixo: [-0.03, 0.0295], larga: 0.005, a: A_CUBO + Math.PI },
  { nome: 'marca_estrias', id: 'cambio.eixo_entrada', em: 'eixo_entrada', raio: [0.001, 0.03], eixo: [-0.024, 0.03], larga: 0.005, a: -A_CUBO },   // a mesma linha, no arquivo do câmbio, que olha para o outro lado
  { nome: 'marca_pinhao', id: 'trans.pinhao', em: 'pinhao', raio: [0.012, 0.045], eixo: [-0.2, 0], larga: 0.007, a: 90 * GR },
  { nome: 'marca_pneu', id: 'roda.t', em: 'pneu', raio: [0.222, 0.33], eixo: [-0.1, 0.1], larga: 0.034, a: 90 * GR },
];
/** A tinta acompanha a forma da peça: recorta a superfície dela e a levanta um fio. `eixoY`: a peça gira em volta do Y dela (a roda). */
export function pintar(peca: THREE.BufferGeometry, t: Tinta, eixoY = false): THREE.BufferGeometry {
  const m = new THREE.Mesh(peca), rm = (t.raio[0] + t.raio[1]) / 2, em = (t.eixo[0] + t.eixo[1]) / 2, alto = t.raio[1] - t.raio[0], comp = t.eixo[1] - t.eixo[0]; m.updateMatrixWorld();
  const g = eixoY ? new DecalGeometry(m, new THREE.Vector3(0, em, rm), new THREE.Euler(), new THREE.Vector3(t.larga, comp, alto)) : new DecalGeometry(m, new THREE.Vector3(em, rm * Math.sin(t.a), -rm * Math.cos(t.a)), new THREE.Euler(t.a - Math.PI / 2, 0, 0), new THREE.Vector3(comp, alto, t.larga));
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), fio = eixoY ? 0.0009 : 0.00035; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * fio, p.getY(i) + n.getY(i) * fio, p.getZ(i) + n.getZ(i) * fio); g.deleteAttribute('uv'); return g;
}

// ---------- O lugar dos GLB ----------
/** Do câmbio: mm, X para a esquerda da moto, Y para cima, Z para a frente, origem no eixo de saída. O eixo fica 1,5 mm para dentro do pinhão, para a ponta caber na embreagem. */
export const DESVIO_CAMBIO = 41.5;
export const LUGAR_CAMBIO = new THREE.Matrix4().makeRotationY(Math.PI).setPosition(v3([r.pinhao[0], -DESVIO_CAMBIO / 1000, r.pinhao[2]]));
/** Onde cortar o eixo de entrada do GLB (mm): dali para a direita vale o simples. */
export const CORTE_EIXO = -22;
/** Fora do desenho: o pinhão (o daqui engrena na corrente) e o que não gira. */
export const DO_CAMBIO = Object.keys(CAMBIO).filter((n) => ['entrada', 'saida'].includes(CAMBIO[n].arquivo) && n !== 'pinhao' && n !== 'anel_o');
/** O que segura o pinhão acompanha o lugar dele. */
export const AJUSTE: Record<string, number> = { placa_pinhao: -2.6, parafusos_pinhao: -2.6 };
export { EIXO_E };
/** Do motor: mm, X para a frente, Y ao longo do cilindro, Z para a direita, origem no eixo do comando, 223 mm acima do virabrequim. */
export const LUGAR_MOTOR = (() => { const e = v3(r.cilindro), f = v3([r.cilindro[2], 0, -r.cilindro[0]]), K = v3(r.virabrequim); return new THREE.Matrix4().makeBasis(f, e, new THREE.Vector3(1, 0, 0)).setPosition(K.addScaledVector(e, 0.223)); })();
