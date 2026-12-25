// A elétrica inteira numa cena só (P58): junta a cena do alternador, a da partida, o relé e as peças que só existem em L1, com um rotor
// só. Aqui se decide o que aparece, o que fica translúcido e para onde cada peça vai; o que acontece em cada instante vem de quem chama.
import * as THREE from 'three';
import { chegadaMoto, FIOS_MOTO, MOTO, type FioMoto } from '../../pecas/elet-moto';
import { ALT, type Fio, type P3 } from '../../pecas/elet-viva';
import type { FalhaElet, InstanteElet } from '../../pecas/elet-viva2';
import { ADOTA, conjuntoU, correnteNoFio, EXPLODE, FINO, FIOS_U, formasL1, LUGAR_U, NESTA_PAGINA, pecaDaMalha, PECA_DO_FIO, PECAS_L1, poseUnica, SAEM_DA_PARTIDA, SEM_FICHA, type FioU } from '../../pecas/elet-unica';
import type { Falha } from '../../pecas/partida-viva2';
import { comCorte, material, type Estudio } from '../estudio';
import { esmaecer, type deslize, type Deslizavel } from '../deslize';
import { cortar } from '../mecanismo';
import { malha } from '../tres';
import { cenaAlternador } from './alt-cena';
import { cenaPartida, type AgoraPart, type ModoPart } from './part-cena';

/** O giro do motor da moto. Laranja é corrente do alternador e força do motor de partida; azul, só corrente da bateria. */
export const VERDE_AGUA = '#129c8c';
export type VerU = 'tudo' | 'carga' | 'partida' | 'consumo' | 'alternador' | 'regulador' | 'diodos';
export type Foco = 'sistema' | 'alternador' | 'partida';
/** `alternador` e `partida`: um passo do passeio, com o que a página de origem mostrava. `cabo`: a corrente da bateria até o motor de partida. */
export type Regime = 'alternador' | 'partida' | 'cabo' | 'livre';
const conj = (...x: string[]) => new Set(x.map((n) => (n.includes('.') ? n : `eletrica.${n}`)));
/** O que fica cheio em cada escolha de "o que ver"; o resto fica translúcido, no lugar. */
export const SO: Partial<Record<VerU, Set<string>>> = {
  carga: conj('rotor', 'estator', 'fios_estator', 'regulador', 'cabo_carga', 'rele_partida', 'bateria', 'cabo_terra', 'motor.virabrequim'),
  partida: conj('bateria', 'rele_partida', 'cabo_partida', 'motor_partida', 'cabo_terra', 'rotor', 'motor.virabrequim', 'motor.carcaca'),
  consumo: conj('bateria', 'chicote', 'farol', 'painel', 'caixa_bateria', 'arref.ventoinha'),
};
const DO_ALT = conj('rotor', 'estator', 'tampa_magneto', 'motor.carcaca', 'motor.virabrequim'), DA_PART = conj('motor_partida', 'rotor', 'motor.carcaca', 'motor.virabrequim');
const DE_PERTO = new Set(['frente', 'aberta', 'bobina', 'folga']), FRACO = 0.12;

export interface QuadroU {
  regime: Regime; s: InstanteElet; t: number; vista: string; a: string; b: string; vu: number; ida: ReturnType<typeof deslize>; dt: number; quente: boolean;
  /** alternador aberto, de 0 a 1 (na história do passo ou em "Separar"). */ u: number; monta: boolean; abrindo: boolean; acende: boolean; so: boolean;
  farol: boolean; ventoinha: boolean; falha: FalhaElet; saldo: number; fiosEsperam: boolean;
  part: { s: AgoraPart; mo: ModoPart; falha: Falha }; /** o trem da partida está na tela, e o rotor vai com ele. */ leva: boolean;
  ver: VerU; foco: Foco; /** sistema inteiro separado, de 0 a 1. */ sep: number; tampa: boolean; mover: Record<string, P3>; semFase: boolean;
  /** corrente da bateria no motor de partida: segundos desde que chegou ao relé; negativo, nenhuma. */ cabo: number; /** há corrente nos fios. */ ligado: boolean; selecionada: string;
}

export function cenaUnica(est: Estudio, rotulos: HTMLElement) {
  const { cena } = est, base = V3(MOTO), dono = new Map<string, string>(), donoDe = (n: string) => { let d = dono.get(n); if (!d) dono.set(n, d = pecaDaMalha(n)); return d; };
  let q!: QuadroU;
  const veus = new Map<string, number>(), anda = new Map<string, THREE.Vector3>(), REALCE = new THREE.Color(0x4a2c10), preto = new THREE.Color(0), aux = new THREE.Vector3();
  const quer = (id: string) => (q.regime !== 'livre' ? 1 : q.foco === 'alternador' && q.u > 0.01 ? (DO_ALT.has(id) ? 1 : FRACO) : q.foco === 'partida' && q.part.mo.u > 0.01 ? (DA_PART.has(id) ? 1 : FRACO) : !SO[q.ver] || SO[q.ver]!.has(id) ? 1 : FRACO);
  const veuDe = (id: string) => veus.get(id) ?? 1;
  const desvioDe = (id: string) => anda.get(id);
  const verDeLonge = () => q.ver === 'tudo' || !!SO[q.ver] || q.ver === 'regulador';
  const mostraAlt = (nome: string, padrao: boolean) => {
    const c = conjuntoU(nome);
    if (q.regime === 'alternador') return c === 'rele' ? false : padrao;
    if (q.regime === 'partida') return false;
    if (q.regime === 'cabo') return c === 'bateria' || c === 'rele';
    if (c) return !(q.vista === 'diodos' && (c === 'bateria' || c === 'rele')) && !DE_PERTO.has(q.vista) && !q.vista.startsWith('p:');
    if (nome === 'tampa_magneto') return padrao || q.tampa;
    if (nome === 'carcaca') return padrao;
    return !q.leva && padrao;
  };
  const mostraPart = (nome: string, padrao: boolean) => (q.regime === 'partida' || q.leva ? padrao && (q.regime !== 'cabo' || /^motor_|^pinhao_motor|^rotor$|^imas$|^virabrequim$/.test(nome)) : q.regime === 'livre' && verDeLonge() && /^motor_|^pinhao_motor/.test(nome));
  const fios: Record<string, Fio> = { ...FIOS_U, bateria_direta: FIOS_MOTO.bateria };
  const pecaDoFio = (n: string) => PECA_DO_FIO[(n === 'bateria_direta' ? 'bateria' : n) as FioU];
  const alt = cenaAlternador(est, {
    nesta: NESTA_PAGINA, lugar: (n) => { const c = conjuntoU(n); return c && LUGAR_U[c]; }, fios, longe: (v) => !DE_PERTO.has(v) && !v.startsWith('p:'),
    mostra: mostraAlt, veu: (n) => veuDe(donoDe(n)), desvio: (n) => desvioDe(donoDe(n)), tingir: (v) => { if (donoDe(v.nome) === q.selecionada) v.mat.emissive.add(REALCE); },
    fioVisivel: (n, padrao) => {
      if (q.regime === 'alternador') return padrao && (n in FIOS_MOTO ? n !== 'bateria' : n === 'bateria_direta');
      if (q.regime === 'partida' || n === 'bateria_direta') return false;
      if (q.regime === 'cabo') return n === 'bateria' || n === 'partida';
      if (n.startsWith('fase')) return padrao && !q.leva && !q.semFase;
      return !DE_PERTO.has(q.vista) && !q.vista.startsWith('p:') && q.u < 0.02 && !(q.vista === 'diodos' && /bateria|rele|partida|terra|painel/.test(n));
    },
    veuFio: (n) => veuDe(pecaDoFio(n)), desvioFio: (n) => desvioDe(pecaDoFio(n)) ?? aux.set(0, 0, 0),
    // O cabo aceso avança do relé ao motor de partida.
    corrente: (n, e) => (!q.ligado ? 0 : q.cabo >= 0 && (n === 'partida' || n === 'bateria') ? (n === 'partida' ? 14 : -14) : q.regime === 'alternador' ? (n === 'cargas' ? e.consumo : n === 'bateria_direta' ? e.saldo : correnteNoFio(n as FioU, e)) : q.regime === 'cabo' ? 0 : correnteNoFio(n as FioU, e)),
    daBateria: (n) => q.cabo >= 0 && (n === 'partida' || n === 'bateria'),
    chegada: (n, t) => q.cabo >= 0 ? (n === 'partida' ? Math.max(0, Math.min(1, (q.cabo - 0.3) / 1.4)) : 1) : n === 'bateria_direta' || n in FIOS_MOTO ? chegadaMoto((n === 'bateria_direta' ? 'bateria' : n) as FioMoto, t) : 0,
  });
  const part = cenaPartida(est, rotulos, {
    cores: { giro: VERDE_AGUA, barra: VERDE_AGUA, agulhas: '#8a909a', gaiola: '#7c7264' }, sem: SAEM_DA_PARTIDA, pose: poseUnica, fino: FINO,
    mostra: mostraPart, veu: (n) => veuDe(donoDe(n)), desvio: (n) => (q.leva && q.regime !== 'cabo' ? undefined : desvioDe(donoDe(n))),
    tingir: (v) => { v.mat.emissive.copy(donoDe(v.nome) === q.selecionada && q.regime !== 'partida' ? REALCE : preto); },
  });

  part.some();

  // ---------- Peças que só existem em L1: a forma simples, no lugar delas ----------
  interface L1 extends Deslizavel { id: string; vis: number; op: number }
  const l1: L1[] = [], CORES: Record<string, number> = { 'eletrica.painel': 0x4a5160, 'eletrica.chicote': 0x3a3f47, 'eletrica.caixa_bateria': 0x6b727d, 'eletrica.motor_partida': 0x3d424b };
  for (const id of Object.keys(PECAS_L1)) for (const f of formasL1(id)) {
    const me = material(CORES[id], 'plastico'), m = malha(f, me.mat); me.mat.side = THREE.FrontSide; m.userData.peca = id;
    const g = new THREE.Group(); g.rotation.y = Math.PI / 2; g.position.copy(base); g.add(m); m.castShadow = true; m.visible = false; cena.add(g);
    l1.push({ ...me, m, de: undefined as never, id, vis: 0, op: id === 'eletrica.caixa_bateria' ? 0.3 : 1 });
  }

  // ---------- Quadro ----------
  let adotou = false; const par: { p: (typeof part.vivas)[number]; a: (typeof alt.vivas)[number] }[] = [], ids = [...new Set([...Object.keys(EXPLODE), 'motor.carcaca', 'motor.virabrequim', 'arref.ventoinha'])];
  function pintar(novo: QuadroU) {
    q = novo; const k = q.quente ? 1 : Math.min(1, q.dt * 5);
    if (!adotou && alt.vivas.some((v) => v.nome === 'copo_rotor')) {
      adotou = true; const de = alt.vivas.filter((v) => v.nome in ADOTA), n0 = part.vivas.length;
      part.adotar(de.map((v) => ({ m: v.m, mat: v.mat, onda: v.onda, base: v.base, nome: ADOTA[v.nome], fase: v.nome === 'ima' ? (2 * Math.PI * v.k) / ALT.imas : 0 })));
      de.forEach((a, i) => par.push({ a, p: part.vivas[n0 + i] }));
    }
    for (const id of ids) {
      const v = veus.get(id) ?? 1, alvo = quer(id); veus.set(id, Math.abs(alvo - v) < 0.005 ? alvo : v + (alvo - v) * k);
      const d = anda.get(id) ?? new THREE.Vector3(), e = EXPLODE[id], m = q.mover[id]; aux.set((e?.[0] ?? 0) * q.sep + (m?.[0] ?? 0), (e?.[1] ?? 0) * q.sep + (m?.[1] ?? 0), (e?.[2] ?? 0) * q.sep + (m?.[2] ?? 0)).multiplyScalar(0.001);
      if (d.distanceToSquared(aux) < 1e-9) d.copy(aux); else d.lerp(aux, k); anda.set(id, d);
    }
    if (!q.leva) for (const { p } of par) if (p.mat.clippingPlanes?.length) { cortar(p.mat, null); comCorte(p.mat, false); }
    alt.pintar({ s: q.s, t: q.t, u: q.u, vista: q.vista, a: q.a, b: q.b, vu: q.vu, ida: q.ida, dt: q.dt, quente: q.quente, monta: q.monta, abrindo: q.abrindo, acende: q.acende || q.cabo >= 0, so: q.so, farol: q.farol, ventoinha: q.ventoinha, falha: q.falha, saldo: q.saldo, fiosEsperam: q.fiosEsperam, deOutro: (v) => q.leva && v.nome in ADOTA });
    if (part.vivas.length > par.length || q.leva) part.pintar({ s: q.part.s, mo: q.part.mo, falha: q.part.falha, ida: q.ida, dt: q.dt, quente: q.quente, leva: q.leva });
    for (const { p, a } of par) if (q.leva) a.vis = p.vis; else p.vis = a.vis;
    for (const x of l1) {
      const motor = x.id === 'eletrica.motor_partida', mostra = motor ? !part.pronta && (q.regime === 'cabo' || (q.regime === 'livre' && verDeLonge())) : q.regime === 'livre' && verDeLonge() && !q.vista.startsWith('p:') && !DE_PERTO.has(q.vista);
      x.vis = q.quente ? +mostra : esmaecer(x.vis, mostra, q.dt); x.m.visible = x.vis > 0.02; if (!x.m.visible) continue;
      alt.opaco(x.mat, x.vis * x.op * veuDe(x.id)); x.m.renderOrder = x.mat.opacity < 1 ? 5 : 0; x.mat.emissive.copy(x.id === q.selecionada ? REALCE : preto); x.m.parent!.position.copy(base).add(anda.get(x.id)!);
    }
    for (const n of Object.keys(alt.fios)) alt.fios[n].m.material.emissive.copy(pecaDoFio(n) === q.selecionada && q.regime !== 'alternador' ? REALCE : preto);
  }

  // ---------- Em que se clicou ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number): { id: string; nome?: string; cat?: string; ponto: THREE.Vector3 } | null {
    ray.setFromCamera(new THREE.Vector2(x, y), est.camera); ray.params.Line = { threshold: 0.002 };
    const alvos = new Map<THREE.Object3D, { id: string; malha?: string }>();
    for (const v of alt.vivas) if (v.m.visible && v.mat.opacity > 0.2) alvos.set(v.m, { id: donoDe(v.nome), malha: v.nome });
    for (const v of part.vivas) if (v.m.visible && v.mat.opacity > 0.1 && !alvos.has(v.m) && v.nome !== 'carcaca') alvos.set(v.m, { id: donoDe(v.nome), malha: v.nome });
    for (const v of l1) if (v.m.visible && v.mat.opacity > 0.2) alvos.set(v.m, { id: v.id });
    for (const n of Object.keys(alt.fios)) { const f = alt.fios[n]; if (f.m.visible && f.m.material.opacity > 0.3) alvos.set(f.m, { id: pecaDoFio(n) }); }
    const hit = ray.intersectObjects([...alvos.keys()], false)[0]; if (!hit) return null; const { id, malha: nome } = alvos.get(hit.object)!, sf = nome ? SEM_FICHA.find(([re]) => re.test(nome)) : undefined;
    return { id, nome: sf?.[1], cat: sf?.[2], ponto: hit.point };
  }
  return { alt, part, l1, pintar, acerta, veuDe, desvioDe, todas: (): Deslizavel[] => [...alt.vivas, ...part.vivas], visivel: (id: string) => alt.vivas.some((v) => donoDe(v.nome) === id && v.m.visible) || part.vivas.some((v) => donoDe(v.nome) === id && v.m.visible) || l1.some((x) => x.id === id && x.m.visible) || Object.keys(alt.fios).some((n) => pecaDoFio(n) === id && alt.fios[n].m.visible) };
}
const V3 = (p: P3) => new THREE.Vector3(p[0] / 1000, p[1] / 1000, p[2] / 1000);
export type CenaUnica = ReturnType<typeof cenaUnica>;
