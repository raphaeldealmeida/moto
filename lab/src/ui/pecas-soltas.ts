// Peças dos sistemas fora da página deles: a ficha do catálogo mostra as mesmas malhas dos GLB, viradas como na moto e com as cores da página.
// Cada sistema diz onde o arquivo fica, a cor de cada malha, as que se repetem e as que nascem em código (molas, corrente).
import * as THREE from 'three';
import { GLTFLoader } from './leitor-glb';
import type { V3 } from '../pecas/freio-d';
import { v3 } from './tres';

interface Gerada { pontos: ArrayLike<number>; indice: number[]; fita?: true }
export interface Sistema {
  /** Do referencial do arquivo (m) para a cena. */ lugar: THREE.Matrix4;
  cor: (malha: string) => string;
  /** 0 = espelho, 1 = fosco; sem isto, 0,6. */ aspereza?: (malha: string) => number;
  /** Onde fica cada exemplar, no referencial do arquivo; sem isto, um só, como veio do Blender. */ copias?: (malha: string) => THREE.Matrix4[] | undefined;
  /** Malhas feitas em código, em mm. `naMoto`: como a peça está na moto parada, quando isso muda a forma dela (a mola do amortecedor). */ geradas?: Record<string, (naMoto?: boolean) => Gerada>;
  /** Onde a malha fica em #MOTO, quando `lugar` só serve à ficha (peça centrada, suspensão esticada): o lugar em que a página do sistema a desenha. */ naMoto?: (malha: string) => THREE.Matrix4 | undefined;
  /** Nome na ficha → malhas do arquivo que o formam. */ conjuntos?: Record<string, string[]>;
}

const base = (x: V3, y: V3, z: V3, o: V3 = [0, 0, 0]) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z)).setPosition(v3(o));
const emMetros = (p: readonly number[]) => p.map((x) => x / 1000) as V3;
const giroZ = (a: number, o: readonly number[]) => new THREE.Matrix4().makeRotationZ(a).setPosition(o[0] / 1000, o[1] / 1000, o[2] / 1000);
const RAD = Math.PI / 180;
/** O que se prende ao quadro na casca desceu isto na P122 (m): a casca usa o mesmo número, em ref/blender/casca_lugar.py (QUADRO); test/casca-lugar.test.ts confere. */
export const DESCE_QUADRO = -0.0105;
/** Moto vista do lado esquerdo: X para trás, Y para cima, Z para a esquerda (alternador e partida). */
const DA_ESQUERDA = base([-1, 0, 0], [0, 0, 1], [0, 1, 0]);
/** O mesmo, com a origem no virabrequim, onde a página da elétrica inteira a põe. `moto`: a origem da moto naquele desenho (mm). */
const noVirabrequim = (moto: readonly number[]) => base([-1, 0, 0], [0, 0, 1], [0, 1, 0], [moto[0] / 1000, -moto[2] / 1000, -moto[1] / 1000]);

/** Por começo do nome do arquivo. Cada sistema só é carregado quando uma ficha dele abre. */
const SISTEMAS: [string, (parte: string) => Promise<Sistema>][] = [
  ['valv-', async () => {
    const [{ LUGAR_MOTOR }, { aparencia }, t, v] = await Promise.all([import('./cambio-no-lugar'), import('./valvulas/pecas'), import('../pecas/tensor-vivo'), import('../pecas/valv-viva')]);
    const elos = (par: number) => Array.from({ length: v.ELOS / 2 }, (_, i) => { const x = v.elo(2 * i + par, 0); return giroZ(x.a, [x.em[0], x.em[1], v.Z_CORRENTE]); });
    return {
      lugar: LUGAR_MOTOR, cor: (n) => aparencia(n).cor, conjuntos: { corrente: ['elo_par', 'elo_impar'] },
      copias: (n) => (n === 'elo_par' ? elos(0) : n === 'elo_impar' ? elos(1) : undefined),
      geradas: { mola_tensor: () => ({ pontos: t.posFita(0), indice: t.INDICE_FITA, fita: true }), molas_adm: () => ({ pontos: v.posMolas('adm', 0), indice: v.INDICE_MOLAS }), molas_esc: () => ({ pontos: v.posMolas('esc', 0), indice: v.INDICE_MOLAS }) },
    };
  }],
  ['cambio-', async () => {
    const [{ LUGAR_CAMBIO }, { aparencia }, c] = await Promise.all([import('./cambio-no-lugar'), import('./cambio/pecas'), import('../pecas/cambio-viva')]);
    return { lugar: LUGAR_CAMBIO, cor: (n) => aparencia(n).cor, geradas: { mola_garra: () => ({ pontos: c.posMola(0), indice: c.INDICE_MOLA }) } };
  }],
  ['freio-d-', async (parte) => {
    const [{ eixosDoMestre, referencias }, { PARTES }] = await Promise.all([import('../pecas/freio-d'), import('../pecas/freio-vivo')]);
    const r = referencias(), m = eixosDoMestre(), Y: V3 = [0, r.lado, 0];
    return { cor: (n) => PARTES[n].cor, lugar: parte === 'pinca' ? base(r.t, r.c, Y, r.centroPinca) : parte === 'disco' ? base(r.t, r.c, Y, [r.eixoRoda[0], r.yDisco, r.eixoRoda[2]]) : base(m.x, m.y, m.z, m.o) };
  }],
  ['freio-t-', async (parte) => {
    const [{ refFreioT }, { PARTES_T }] = await Promise.all([import('../pecas/freio-t'), import('../pecas/freio-t-vivo')]);
    const r = refFreioT(), Y: V3 = [0, r.lado, 0], frente = r.t.map((x) => -x) as V3;
    return { cor: (n) => PARTES_T[n]?.cor ?? (n === 'presilha' ? '#b9bec6' : '#8f86a8'), lugar: parte === 'pinca' ? base(frente, r.c, Y, r.centroPinca) : parte === 'disco' ? base(frente, r.c, Y, [r.eixo[0], r.yDisco, r.eixo[2]]) : base([1, 0, 0], [0, 1, 0], [0, 0, 1], parte === 'reserva' ? r.reservatorio : r.fimBraco) };
  }],
  ['susp-t-', async (parte) => {
    const s = await import('../pecas/susp-viva'), e0 = s.estadoSusp(0), parada = s.estadoSusp(s.CURSO_PARADA), em = (e: typeof e0, n?: string) => { const q = s.quadroDe(parte as 'balanca', e, n ? s.PARTES[n]?.anda : undefined); return base(q.x, q.y, q.z, emMetros(q.o)); };
    // na ficha, a balança solta e o amortecedor do comprimento do desenho; em #MOTO, tudo na posição da moto parada: a haste entra no corpo e a mola encurta, como na página da suspensão
    return { lugar: em(e0), naMoto: (n) => em(parada, n).multiply(new THREE.Matrix4().makeTranslation(...emMetros(s.deslocarSusp(n, parada, 0)))), cor: (n) => (n === 'pneu' ? '#24272c' : n === 'aro' ? '#6b727c' : s.PARTES[n].cor), geradas: { mola: (naMoto) => ({ pontos: s.posMola(naMoto ? parada.L : s.DESENHO), indice: s.INDICE_MOLA }) } };
  }],
  ['suporte-motor-', async (parte) => {      // X do arquivo sobe da ponta do motor para as do quadro; Z sai da moto; os 10° para a frente são supostos (prancha 24)
    const a = 10 * RAD, X: V3 = [Math.sin(a), 0, Math.cos(a)], frente: V3 = [Math.cos(a), 0, -Math.sin(a)], tras = frente.map((x) => -x) as V3;
    return { lugar: parte === 'e' ? base(X, frente, [0, 1, 0]) : base(X, tras, [0, -1, 0]), cor: (n) => (n.startsWith('parafuso') ? '#b9bec6' : n === 'braco' ? '#3a3e45' : '#4a4f58') };
  }],
  ['emb-', async () => {
    const [{ refTrem }, { lugaresDetalhe }, { comY }] = await Promise.all([import('../pecas/trem-forca'), import('../pecas/embreagem'), import('../pecas/freio-d')]), r = refTrem(), l = lugaresDetalhe();
    const COR: Record<string, string> = { alma: '#7b7a68', alma_estreita: '#7b7a68', faixa: '#b98645', faixa_estreita: '#b98645', aco: '#a9b1ba', placa: '#8f918c', parafuso: '#aab0b8', mola: '#7d6653', assento: '#55433f', anel: '#3f3330' };   // cores da foto da prancha 17
    return { lugar: base([1, 0, 0], [0, 0, 1], [0, -r.ladoCorrente, 0], comY(r.eixoEntrada, r.yPrimaria)), cor: (n) => COR[n], copias: (n) => l[n].map((p) => new THREE.Matrix4().makeTranslation(...p)) };
  }],
  ['tampa-embreagem', async () => {      // face da junta em z = 0, Z para fora, à direita da moto; giro pelos parafusos nas fotos giro-05 e 06 (P92); no eixo da embreagem desenhada, a haste acaba dentro da bucha do meio. P135: 94,5 % do tamanho, o que as fotos do giro dão e a casca já usava, com a junta a 116,5 mm do meio
    const { refTrem } = await import('../pecas/trem-forca'), r = refTrem();
    const COR: Record<string, string> = { tampa: '#26282c', interior: '#8d9196', chapa: '#d3d0c4', placa: '#2b2d31', retentor: '#1d1e20', injetor: '#b8954e', medalhao: '#1a2233', aro: '#c9ccd0', visor: '#1d1e20', lente: '#8f979f' };
    const g = -18.24 * RAD, c = Math.cos(g), s = Math.sin(g);
    const e = 0.945;
    return { lugar: base([c * e, 0, s * e], [-s * e, 0, c * e], [0, -r.ladoCorrente * e, 0], [r.eixoEntrada[0], -r.ladoCorrente * 0.1165, r.eixoEntrada[2]]), cor: (n) => COR[n] ?? '#b9bec6' };
  }],
  ['tanque-interno', async () => {      // X para a frente, Z para cima, origem no centro do gargalo; na moto, pelos quatro parafusos que o prendem à capa, onde ele cabe inteiro por dentro dela (P92)
    const COR: Record<string, string> = { boca: '#a9adb2', sede_bomba: '#b8ab93', buchas_rosca: '#8a5a3c', soldas: '#5c6067', prisioneiros: '#5b6067', prisioneiros_bomba: '#5b6067' };
    const a = 6.15 * RAD;
    return { lugar: base([Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)], [0.8218, 0, 0.965]), cor: (n) => COR[n] ?? '#4a4e55' };
  }],
  ['capa-tanque', async () => {      // eixos da moto, origem no centro do furo da boca, achado nas fotos do giro (P92); pintada por fora, plástico fosco por dentro
    const COR: Record<string, string> = { capa: '#b3161c', faixa: '#b9bcc0', traseira_preta: '#1d1f22' };
    return { lugar: base([1, 0, 0], [0, 1, 0], [0, 0, 1], [0.8173, 0, 0.9924]), cor: (n) => COR[n] ?? '#26282b', aspereza: (n) => (n === 'capa' ? 0.3 : n === 'faixa' ? 0.45 : 0.9) };
  }],
  ['tampa-central', async () => {      // X para a frente, Z para cima, origem no meio dos dois furos de cima; na moto, deitada 35,1°, pela borda da capa e das abas (P92)
    const a = -35.1 * RAD;
    return { lugar: base([Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)], [0.9551, 0, 0.9343]), cor: () => '#2a2c31' };
  }],
  ['moldura-rabeta', async () => {      // X para a frente, Z para cima, origem entre os quatro furos dos discos; na moto, deitada 16°, pelo encaixe na rabeta (P92)
    const a = 16 * RAD;
    return { lugar: base([Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)], [-0.047, 0, 0.876]), cor: (n) => (n === 'moldura' ? '#2a2c31' : n.startsWith('pino') ? '#17181a' : '#9a9da3') };
  }],
  ['aba-painel', async () => {      // a chapa do fundo no plano X = 0, Z para cima nela; na moto, deitada 45,6°, em volta do painel (P92)
    const a = 45.6 * RAD;
    return { lugar: base([Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)], [1.14, 0, 0.978]), cor: (n) => (n === 'corpo' ? '#2a2c31' : '#33363c') };
  }],
  ...(['lh', 'rh'] as const).map((l): [string, () => Promise<Sistema>] => [`defletor-${l}`, async () => {      // origem no furo de baixo, X para ele e Z para fora; a peça LH vai no lado direito da moto, pelas pranchas 40 e 55 e pelas fotos do giro (P92)
    const s = l === 'lh' ? -1 : 1, a = 26.45 * RAD, c = Math.cos(a), n = Math.sin(a);
    return { lugar: base([-n, 0, -c], [-s * c, 0, s * n], [0, s, 0], [0.938, s * 0.175, 0.511 + DESCE_QUADRO]), cor: () => '#2a2c31' };
  }]),
  ...(['e', 'd'] as const).map((l): [string, () => Promise<Sistema>] => [`tampa-lateral-${l}`, async () => {      // eixos da moto, origem no furo da orelha de cima; lugar pela tela na casca (P92)
    const COR: Record<string, string> = { tela: '#17181a', moldura: '#1b1c1f', parafusos: '#5b6067' };
    return { lugar: base([1, 0, 0], [0, 1, 0], [0, 0, 1], [0.544, l === 'e' ? 0.105 : -0.105, 0.763 + DESCE_QUADRO]), cor: (n) => COR[n] ?? '#2a2c31' };
  }]),
  ['abs-', async () => {      // eixos da moto, origem no centro da unidade (P89)
    const [{ referencias }, { PARTES_ABS }] = await Promise.all([import('../pecas/freio-d'), import('../pecas/abs-unidade')]), LISO: Record<string, number> = { fundido: 0.55, plastico: 0.75, escuro: 0.7, aco: 0.35, latao: 0.4 };
    return { lugar: base([1, 0, 0], [0, 1, 0], [0, 0, 1], referencias().abs), cor: (n) => PARTES_ABS[n].cor, aspereza: (n) => LISO[PARTES_ABS[n].acab] };
  }],
  ['direcao-', async () => {      // origem no eixo de direção, na boca de baixo do tubo do quadro; Z no eixo (P126)
    const { lugarDirecao, PARTES_DIR } = await import('../pecas/direcao-viva'), l = lugarDirecao(), LISO: Record<string, number> = { fundido: 0.6, plastico: 0.8, escuro: 0.7, aco: 0.35, latao: 0.4 };
    return { lugar: base(l.x, l.y, l.z, l.o), cor: (n) => PARTES_DIR[n].cor, aspereza: (n) => LISO[PARTES_DIR[n].acab] };
  }],
  ['quadro', async () => {      // eixos da moto, origem no contato do pneu de trás; a caixa de direção da P126 vem no mesmo arquivo (P128)
    const { PARTES_Q } = await import('../pecas/quadro-vivo'); return { lugar: base([1, 0, 0], [0, 1, 0], [0, 0, 1]), cor: (n) => PARTES_Q[n].cor };
  }],
  ['roda-d', async () => {
    const [{ referencias }, { corRoda }] = await Promise.all([import('../pecas/freio-d'), import('./freiod/roda')]);
    return { lugar: base([1, 0, 0], [0, 1, 0], [0, 0, 1], referencias().eixoRoda), cor: corRoda };
  }],
  ['arref-', async (parte) => {
    const [{ aparencia, lugarDe }, a] = await Promise.all([import('./arref/pecas'), import('../pecas/arref-viva')]);
    return { lugar: lugarDe(parte as 'bomba'), cor: (n) => aparencia(n).cor, geradas: { mola: () => ({ pontos: a.posMola(30), indice: a.INDICE_MOLA }) } };
  }],
  ['oleo-', async () => {
    const [{ aparencia, LUGAR_GLB }, o] = await Promise.all([import('./oleo/pecas'), import('../pecas/oleo-viva')]);
    return { lugar: LUGAR_GLB, cor: (n) => aparencia(n).cor, copias: (n) => { const p = o.poseOleo(n, o.giroOleo(0), 0, 0); return [giroZ(p.a, p.o)]; }, geradas: { mola_alivio: () => ({ pontos: o.posMolaOleo(0), indice: o.INDICE_MOLA_OLEO }) } };
  }],
  ['inj-', async () => {
    const [{ aparencia, ORIGEM }, i, t, { DA_BOCA, refArref }] = await Promise.all([import('./inj/pecas'), import('../pecas/inj-viva'), import('../pecas/inj-tanque'), import('../pecas/arrefecimento')]);
    const lugar = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(ORIGEM[0] / 1000, ORIGEM[1] / 1000, ORIGEM[2] / 1000).multiply(new THREE.Matrix4().makeRotationZ(-t.ADMISSAO)), k = t.ESCALA_MODULO, o = t.noModulo([0, 0, 0]);
    const modulo = lugar.clone().multiply(new THREE.Matrix4().makeTranslation(o[0] / 1000, o[1] / 1000, o[2] / 1000)).multiply(new THREE.Matrix4().makeRotationZ(-t.INCLINA_GLB)).multiply(new THREE.Matrix4().makeScale(k, k, k));   // o módulo da bomba, encaixado na sede do tanque (P98)
    const a = refArref(), sensor = base(a.f, a.e, [0, -1, 0], a.sensor).multiply(new THREE.Matrix4().makeTranslation(-0.07, 0.0147, -DA_BOCA.direita));   // no arquivo ele está na face de trás do cabeçote simples; na moto, na do detalhado, à mesma distância da boca da admissão (P102)
    return { lugar, naMoto: (n) => (n === 'sensor_temperatura' ? sensor : t.NO_MODULO.has(n) ? modulo : undefined), cor: (n) => aparencia(n).cor, geradas: { inj_mola: () => ({ pontos: i.posMolaInj(0), indice: i.INDICE_MOLA_INJ }) } };
  }],
  ['elet-', async () => {
    // Bateria, regulador e relé vêm em volta da própria origem: `copias` os põe na bancada, e `naMoto` desfaz essa volta antes de os pôr no lugar.
    const [e, u] = await Promise.all([import('../pecas/elet-viva'), import('../pecas/elet-unica')]), motor = noVirabrequim(u.ORIGEM_MOTO);
    return { lugar: DA_ESQUERDA, naMoto: (n) => { const c = u.conjuntoU(n), l = c && u.LUGAR_U[c]; return l ? motor.clone().multiply(new THREE.Matrix4().makeTranslation(...emMetros(l.o))).multiply(new THREE.Matrix4().makeRotationZ((l.inclina ?? 0) * RAD)).multiply(new THREE.Matrix4().makeRotationY(l.giro * RAD)).multiply(new THREE.Matrix4().makeTranslation(...emMetros(e.PARTES_ELET[n].em ?? [0, 0, 0])).invert()) : motor; }, cor: (n) => e.PARTES_ELET[n].cor, copias: (n) => Array.from({ length: e.PARTES_ELET[n].vezes ?? 1 }, (_, k) => { const p = e.poseElet(n, k, 0, 0); return giroZ(p.a, p.o); }) };
  }],
  ['partida-', async () => {
    const [p, u] = await Promise.all([import('../pecas/partida-viva'), import('../pecas/elet-unica')]), motor = noVirabrequim(u.ORIGEM_MOTO);
    return {
      lugar: DA_ESQUERDA, naMoto: () => motor, cor: (n) => p.PARTES[n].cor,
      copias: (n) => Array.from({ length: p.PARTES[n].n ?? 1 }, (_, i) => {   // o vértice v vai para o + Rz(a)·(fora + pivo + Rz(tau)·(v − pivo))
        const q = p.pose(n, i, { eng: 0, rotor: 0, escorrega: 0, inclina: p.PRESA }), T = (x: number, y: number) => new THREE.Matrix4().makeTranslation(x / 1000, y / 1000, 0);
        return giroZ(q.a * RAD, q.o).multiply(T(q.fora[0] + q.pivo[0], q.fora[1] + q.pivo[1])).multiply(new THREE.Matrix4().makeRotationZ(q.tau * RAD)).multiply(T(-q.pivo[0], -q.pivo[1]));
      }),
    };
  }],
];

/** Cubo, platô e borracha da coroa: um arquivo por peça, com a origem no eixo dela. */
const AVULSAS: Record<string, string> = { 'embreagem-cubo': 'u17.9', 'embreagem-plato': 'u17.5', 'p36.6-borracha': 'p36.6' };
for (const [arquivo, id] of Object.entries(AVULSAS)) SISTEMAS.push([arquivo, async () => {
  const [{ geometriaDe }, { eixoDa }] = await Promise.all([import('../pecas/todas'), import('../pecas/medidas')]);
  return { lugar: new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(v3(eixoDa(geometriaDe(id)!.g)!.centro)), cor: () => (id === 'p36.6' ? '#24272c' : '#a2a7ad') };
}]);

/** Coroa e pinhão do trem de força, feitos em código por aquela página. */
SISTEMAS.push(['trem-rodas', async () => {
  const { CENTRO, rodasDaCorrente } = await import('./embreagem/pecas'), partes = rodasDaCorrente();
  return { lugar: new THREE.Matrix4(), cor: (n) => `#${new THREE.Color(partes.find((p) => p.nome === n)!.cor).getHexString()}`, geradas: Object.fromEntries(partes.map((p) => [p.nome, () => {
    const a = p.geo.getAttribute('position'), c = v3(CENTRO[p.anda]), pontos = Float32Array.from({ length: a.count * 3 }, (_, i) => (a.array[i] + c.getComponent(i % 3)) * 1000); return { pontos, indice: Array.from({ length: a.count }, (_, i) => i) };
  }])) };
}]);

/** O sistema de um arquivo de `pecas/detalhado/`. */
export function sistemaDe(arquivo: string): Promise<Sistema> {
  const nome = arquivo.replace(/^.*\//, '').replace(/\.glb$/, ''), s = SISTEMAS.find(([k]) => nome.startsWith(k));
  if (!s) throw new Error(`arquivo sem sistema: ${arquivo}`);
  return s[1](nome.slice(s[0].length));
}

/** Monta as malhas pedidas, no lugar. Falha se faltar alguma. */
export function montarSoltas(s: Sistema, nomes: string[], doArquivo: Map<string, THREE.BufferGeometry>, naMoto = false): THREE.Group {
  const g = new THREE.Group(), volta = s.lugar.clone().invert();
  for (const n of nomes.flatMap((x) => s.conjuntos?.[x] ?? [x])) {
    const nova = s.geradas?.[n]?.(naMoto); let geo = doArquivo.get(n);
    if (nova) { geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(Array.from(nova.pontos, (x) => x / 1000), 3)); geo.setIndex(nova.indice); geo.computeVertexNormals(); }
    if (!geo) throw new Error(`peça sem malha: ${n}`);
    const mat = new THREE.MeshStandardMaterial({ color: s.cor(n), metalness: 0, roughness: s.aspereza?.(n) ?? 0.6, side: nova?.fita ? THREE.DoubleSide : THREE.FrontSide });
    for (const k of (nova ? undefined : s.copias?.(n)) ?? [new THREE.Matrix4()]) { const m = new THREE.Mesh(geo, mat); m.name = n; (naMoto && s.naMoto?.(n) ? volta.clone().multiply(s.naMoto(n)!).multiply(k) : k).decompose(m.position, m.quaternion, m.scale); g.add(m); }
  }
  s.lugar.decompose(g.position, g.quaternion, g.scale); return g;
}

/** As malhas pedidas de um arquivo, como saem do Blender, com as geradas em código. */
export async function pecasSoltas(arquivo: string, nomes: string[]): Promise<THREE.Group> {
  const [s, d] = await Promise.all([sistemaDe(arquivo), new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}${arquivo}`)]), malhas = new Map<string, THREE.BufferGeometry>();
  d.scene.traverse((o) => { if (o instanceof THREE.Mesh) malhas.set(o.name, o.geometry); });
  return montarSoltas(s, nomes, malhas);
}
