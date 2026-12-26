// A cena viva do alternador na moto: peças, fios acesos, diodos e luzes, e como elas ficam em cada instante. Quem chama diz o instante, a
// vista e o que aparece. Usada pela página da elétrica (f5unica.ts).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ALT, EXEMPLARES, faseDoDente, fluxo, PARTES_ELET, retificada, type ArquivoElet, type EstadoElet, type Fio, type P3 } from '../../pecas/elet-viva';
import { poseAberta, TAMPA_SOME, type FalhaElet, type InstanteElet } from '../../pecas/elet-viva2';
import { balanco, chegadaMoto, conduz as conduzDiodo, conjuntoDe, DENTRO, DIODOS, ENTRE_CLAROES, FIOS_DENTRO, FIOS_MOTO, levar, NA_MOTO, NESTA_CENA, NOMES_DENTRO, travessia, type FioDentro, type FioMoto, type Lugar } from '../../pecas/elet-moto';
import { suave } from '../../pecas/partida-viva2';
import { esmaecer, saidaVazia, type deslize, type Deslizavel } from '../deslize';
import { material, type Acabamento, type Estudio } from '../estudio';
import { brilho, fioAceso, luz, type FioAceso } from '../fio-aceso';
import { AVANCO, AZUL, FALHA, LARANJA, LONGE, NORTE, SUL, VREG } from './alt-passos';

const G = Math.PI / 180;
export const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);
export interface VivaAlt extends Deslizavel { nome: string; k: number; base: THREE.Color; vis: number; fora: THREE.Matrix4 | null }
/** O que muda de uma página para outra. Sem opções, é a cena da página do alternador. */
export interface OpcoesAlt {
  nesta?: (nome: string) => boolean; lugar?: (nome: string) => Lugar | null; fios?: Record<string, Fio>; longe?: (vista: string) => boolean;
  /** Muda o que apareceria, a opacidade, a posição (m) e a cor de uma peça. */ mostra?: (nome: string, padrao: boolean) => boolean; veu?: (nome: string) => number; desvio?: (nome: string) => THREE.Vector3 | undefined; tingir?: (v: VivaAlt) => void;
  fioVisivel?: (n: string, padrao: boolean) => boolean; veuFio?: (n: string) => number; desvioFio?: (n: string) => THREE.Vector3 | undefined;
  /** Corrente (A) em cada fio, fora os três do alternador. */ corrente?: (n: string, e: EstadoElet) => number; chegada?: (n: string, t: number) => number; /** fios que levam só corrente da bateria (azul) ou só a do saldo. */ daBateria?: (n: string) => boolean;
}
export interface QuadroAlt {
  s: InstanteElet; /** instante (ondas) para a primeira cena, em que a corrente percorre o caminho. */ t: number; /** alternador aberto, de 0 a 1. */ u: number;
  vista: string; /** vistas de onde a câmera sai e para onde vai, e quanto do caminho. */ a: string; b: string; vu: number;
  ida: ReturnType<typeof deslize>; dt: number; quente: boolean; /** a história é a de abrir e fechar. */ monta: boolean; abrindo: boolean; acende: boolean; so: boolean;
  farol: boolean; ventoinha: boolean; falha: FalhaElet; /** saldo da bateria na tela (A). */ saldo: number; fiosEsperam: boolean; /** peças que outra cena está levando. */ deOutro?: (v: VivaAlt) => boolean;
}
export function cenaAlternador(est: Estudio, opc: OpcoesAlt = {}) {
  const { cena, camera } = est, nesta = opc.nesta ?? NESTA_CENA, lugar = opc.lugar ?? ((nome: string) => { const c = conjuntoDe(nome); return c && NA_MOTO[c]; }), longe = opc.longe ?? ((v: string) => LONGE.has(v as never)), chegada = opc.chegada ?? ((n: string, t: number) => chegadaMoto(n as FioMoto, t));
  const vivas: VivaAlt[] = [], luzes = { laranja: luz('255,132,20'), azul: luz('60,140,235'), falha: luz('226,50,36'), claro: luz('255,214,130'), farol: luz('255,205,90'), norte: luz('122,63,181'), sul: luz('178,140,235') };
  /** Magnetismo em cada dente (1: norte na frente; −1: sul): o dente fica da cor do ímã. */
  const uFlux = { value: Array.from({ length: ALT.dentes }, () => 0) }, uDente = { value: 0 };
  const tingirDentes = (mat: THREE.MeshStandardMaterial) => {
    const antes = mat.onBeforeCompile.bind(mat);
    mat.onBeforeCompile = (sh, r) => { antes(sh, r); sh.uniforms.uFlux = uFlux; sh.uniforms.uDente = uDente;
      sh.fragmentShader = `uniform float uFlux[${ALT.dentes}]; uniform float uDente;\n${sh.fragmentShader}`.replace('#include <opaque_fragment>', `if (uDente > 0.01) { int k = int(mod(floor(atan(vPeca.y, vPeca.x) * ${(ALT.dentes / 2).toFixed(1)} / PI + 0.5) + ${ALT.dentes}.0, ${ALT.dentes}.0)); float fl = uFlux[k];
        outgoingLight = mix(outgoingLight, (fl > 0.0 ? vec3(0.23, 0.055, 0.52) : vec3(0.66, 0.50, 0.95)) * (0.5 + 0.8 * dot(outgoingLight, vec3(0.33))), 0.85 * smoothstep(0.029, 0.034, length(vPeca.xy)) * uDente * abs(fl)); }\n#include <opaque_fragment>`); };
  };
  const acabamento = (nome: string): Acabamento => PARTES_ELET[nome].plastico || nome === 'ima' ? 'plastico' : nome === 'chaveta' ? 'latao' : /carcaca|tampa|regulador|corpo/.test(nome) ? 'fundido' : 'aco';
  for (const a of ['alternador', 'caixas', 'cargas'] as ArquivoElet[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/elet-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES_ELET[o.name] || !nesta(o.name)) return;
      for (const x of EXEMPLARES) if (x.nome === o.name) {
        const c = lugar(x.nome), cor = x.nome === 'ima' ? (x.k % 2 ? SUL : NORTE) : x.nome === 'bobina' ? 0x80695b : /_bateria$/.test(x.nome) ? (x.nome === 'tampa_bateria' ? 0x9aa0a8 : 0x7c828b) : PARTES_ELET[x.nome].cor, me = material(cor, acabamento(x.nome)); me.mat.side = THREE.FrontSide; if (PARTES_ELET[x.nome].vidro) me.mat.envMapIntensity = 0.35;
        if (x.nome === 'nucleo_estator') tingirDentes(me.mat);
        const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat); m.matrixAutoUpdate = false; m.castShadow = !PARTES_ELET[x.nome].vidro; cena.add(m);
        vivas.push({ ...me, m, de: saidaVazia(), nome: x.nome, k: x.k, base: new THREE.Color(cor), vis: -1, fora: c && new THREE.Matrix4().makeRotationZ((c.inclina ?? 0) * G).multiply(new THREE.Matrix4().makeRotationY(c.giro * G)).setPosition(V(c.o)) });
      }
    });
  });
  const fios = Object.fromEntries(Object.entries(opc.fios ?? FIOS_MOTO).map(([n, f]) => [n, fioAceso(cena, f, ENTRE_CLAROES)])) as Record<string, FioAceso>;
  // Dentro do regulador: os fios acendem como os outros; o diodo acende quando conduz e fica escuro quando barra.
  const fiosDentro = Object.fromEntries(NOMES_DENTRO.map((n) => [n, fioAceso(cena, FIOS_DENTRO[n], n.startsWith('barra') ? 45 : 1000)])) as Record<FioDentro, ReturnType<typeof fioAceso>>;
  const eixoD = V(levar('regulador', [1, 0, 0])).sub(V(levar('regulador', [0, 0, 0]))).normalize(), giroD = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixoD);
  const diodos = DIODOS.map((d) => {
    const peca = (cor: number, ac: Acabamento, raio: number, alt: number, x: number) => { const { mat } = material(cor, ac), m = new THREE.Mesh(new THREE.CylinderGeometry(raio / 1000, raio / 1000, alt / 1000, 32), mat); mat.side = THREE.FrontSide; m.quaternion.copy(giroD); m.position.copy(V(levar('regulador', [d.o[0] + x, d.o[1], d.o[2]]))); m.visible = false; cena.add(m); return { m, mat }; };
    return { ...d, corpo: peca(0x2b2f36, 'plastico', DENTRO.raio, DENTRO.comprimento, 0), faixa: peca(0xe6e9ee, 'plastico', DENTRO.raio + 0.12, 2.2, DENTRO.comprimento / 2 - 2.4) };
  });
  const por1 = (m: THREE.Texture, tam: number) => { const s = brilho(m, tam); cena.add(s); return s; };
  const farolLuz = por1(luzes.farol, 0.42); farolLuz.position.copy(V(levar('farol', [0, 0, 60])));
  const naBobina = Array.from({ length: ALT.dentes }, () => por1(luzes.claro, 0.02)), campo = por1(luzes.norte, 0.026); campo.position.copy(V([49.6, 0, 13.6]));
  const vao = (() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.05008, 0.05072, 96, 1, -0.5, 1), new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, depthTest: false })); m.position.z = 0.0134; m.renderOrder = 6; m.visible = false; cena.add(m); return m; })();
  const nomesFio = Object.keys(fios);
  const mostra = (v: VivaAlt, u: number, aberta: boolean, vista: string) => (v.fora ? longe(vista) && !(vista === 'diodos' && conjuntoDe(v.nome) === 'bateria') : v.nome === 'tampa_magneto' ? aberta && u > TAMPA_SOME : v.nome === 'carcaca' ? aberta && u > 0.2 : !(vista === 'bobina' && /sensor/.test(v.nome)));   // de frente, a bateria tapa o regulador: ela sai de cena enquanto se olha dentro dele
  const fioVisivel = (n: string, u: number, vista: string, q: QuadroAlt) => u < 0.02 && !q.monta && !q.abrindo && !(vista === 'diodos' && n.startsWith('bateria')) && (longe(vista) || (vista === 'frente' && n.startsWith('fase')));
  const opaco = (m: THREE.Material, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };
  const M = new THREE.Matrix4(), CL = new THREE.Color(LARANJA), CA = new THREE.Color(AZUL), CF = new THREE.Color(FALHA), preto = new THREE.Color(0);
  /** Aceso ou apagado: o desenho exagera a diferença, para o revezamento ficar claro (dito no "Saiba mais"). */
  const aceso = (i: number) => i ** 4;
  /** De perto, nos diodos, o fio fica aceso enquanto leva corrente: ali importa o caminho, não o pico. */
  const passando = (i: number) => suave(Math.abs(i) / 0.45);
  /** Quanto a caixa do regulador está transparente, de 0 a 1. */
  let raioX = 0;
  let luzGeral = 0, menorClarao = 0.03;   // os clarões só voltam na chegada
  function pintar(q: QuadroAlt) {
    const { s, u, vista, ida, dt, quente, acende, so } = q, e = s.e, aberta = u > 0.001, indo = ida.indo, k = ida.k, junto = !aberta && !q.monta, dt1 = quente ? 1 : dt, semLimite = q.falha === 'naoLimita', chega = (n: string) => (acende ? chegada(n, q.t) : 1);
    luzGeral = Math.max(0, Math.min(1, luzGeral + (indo ? -dt : dt) / 0.4));
    const abreCaixa = suave(q.a === 'diodos' ? (q.b === 'diodos' ? 1 : 1 - 1.6 * q.vu) : q.b === 'diodos' ? 1.6 * q.vu - 0.6 : 0); raioX = indo && !quente ? raioX + (abreCaixa - raioX) * Math.min(1, dt * 3) : raioX + (abreCaixa - raioX) * Math.min(1, dt1 * 8);
    menorClarao = 0.03 - 0.016 * raioX;
    uDente.value = esmaecer(uDente.value, junto && (vista === 'bobina' || vista === 'folga'), dt1); for (let j = 0; j < ALT.dentes; j++) uFlux.value[j] = fluxo(j, s.teta) * (so && j ? 0.25 : 1);
    for (const v of vivas) {
      if (q.deOutro?.(v)) continue;                                  // a partida está levando esta peça
      const { nome, mat } = v, parte = PARTES_ELET[nome];
      if (v.fora) { M.copy(v.fora); if (nome === 'ventoinha_helice') M.multiply(new THREE.Matrix4().makeRotationZ(q.ventoinha && chega('ventoinha') >= 1 ? -s.setas.cargas * 4 : 0.3)); }
      else { const po = poseAberta(nome, v.k, s.teta, u); M.makeRotationZ(po.a).setPosition(po.o[0] / 1000, po.o[1] / 1000, (po.o[2] + AVANCO * u * (nome === 'carcaca' ? 0 : 1)) / 1000); }
      const des = opc.desvio?.(nome); if (des) { M.elements[12] += des.x; M.elements[13] += des.y; M.elements[14] += des.z; }
      if (indo) ida.pose(v, M); v.m.matrix.copy(M); v.m.matrixWorldNeedsUpdate = true;
      const padrao = mostra(v, u, aberta, vista), quer = opc.mostra ? opc.mostra(nome, padrao) : padrao; v.vis = v.vis < 0 || quente ? +quer : esmaecer(v.vis, quer, dt); v.m.visible = v.vis > 0.02;
      mat.color.copy(v.base); v.onda.forca = 0; mat.emissive.copy(preto); let vidro = parte.vidro ?? 1;
      if (nome === 'bobina' && junto) { const i = aceso(s.w[faseDoDente(v.k)]) * (so && v.k ? 0.12 : 1) * (acende ? Math.min(1, q.t * 5) : 1); mat.color.lerp(CL, i); mat.emissive.copy(CL).multiplyScalar(0.75 * i * i * (indo ? k : 1)); }
      if (conjuntoDe(nome) === 'regulador') vidro = 1 - 0.66 * raioX;
      if (nome === 'regulador') { v.onda.entra.copy(V(levar('regulador', [0, 0, 0]))); v.onda.frente = 0.4; v.onda.cor.copy(CF); v.onda.forca = chega('saida') * (semLimite ? Math.min(1, 0.4 + (s.saida - VREG) / 60) : 0.7 * Math.min(1, e.diodos / 40)) * (1 - raioX); }
      if (conjuntoDe(nome) === 'bateria') { v.onda.entra.copy(V(NA_MOTO.bateria.o)); v.onda.frente = 0.4; v.onda.cor.copy(semLimite ? CF : q.saldo < 0 ? CA : CL); v.onda.forca = chega('bateria') * (semLimite ? Math.min(0.9, (s.saida - VREG) / 40) : Math.min(0.85, 0.45 + Math.abs(q.saldo) / 9)); }
      if (conjuntoDe(nome) === 'farol') { const ligado = q.farol && chega('farol') >= 1; if (ligado) mat.emissive.set(nome === 'farol_corpo' ? 0x4a3c10 : 0xffd75a); if (nome === 'farol_lente') vidro = ligado ? 0.55 : 0.3; }
      const veu = opc.veu?.(nome) ?? 1; vidro *= veu; opc.tingir?.(v);
      if (indo) ida.cor(v); opaco(mat, vidro * v.vis); v.m.renderOrder = vidro < 1 ? 5 : 0; if (vidro < 1) mat.depthWrite = false;
    }

    // Fios: acendem com a corrente que passa, e o clarão mostra o sentido.
    const daBateria = e.saldo < 0 ? -e.saldo / e.consumo : 0;       // parte do consumo que vem da bateria
    for (const n of nomesFio) {
      const f = fios[n], padraoF = fioVisivel(n, u, vista, q), quer = (opc.fioVisivel ? opc.fioVisivel(n, padraoF) : padraoF) && !q.fiosEsperam; f.vis = esmaecer(f.vis, quer, dt1); f.m.visible = f.vis > 0.02; const desF = opc.desvioFio?.(n); if (desF) f.desvio.copy(desF); f.veu = opc.veuFio?.(n) ?? 1; opaco(f.m.material, f.vis * f.veu); if (f.veu < 0.5) f.veu = 0;
      const ate = f.q.L * chega(n), carga = q.farol ? e.farol : 0;
      if (n.startsWith('fase')) { const i = Number(n.slice(5)); f.pintar({ cor: CL, mapa: () => luzes.laranja, sentido: s.w[i], forca: 0.95 * (acende && ate < f.q.L ? 1 : aceso(s.w[i]) + (passando(s.w[i]) - aceso(s.w[i])) * raioX) * Math.min(1, ate), clarao: luzGeral * s.w[i] ** 2, desloca: 150 + balanco({ teta: s.teta, pares: ALT.pares }, i), ate }, camera, menorClarao); continue; }
      const amp = opc.corrente ? opc.corrente(n, e) : n === 'saida' ? e.alternador : n === 'cargas' ? e.consumo : n.startsWith('bateria') ? e.saldo : n === 'farol' ? carga : e.ventoinha, sentido = Math.sign(amp) || 1, forca = Math.abs(amp) < 0.05 ? 0 : 0.6 + 0.35 * Math.min(1, Math.abs(amp) / 14);
      const doSaldo = n.startsWith('bateria') || n === 'rele', azulSo = opc.daBateria?.(n) ?? false, vezes = s.setas.cargas, passou = Math.floor(vezes), azulNo = (i: number) => azulSo || (doSaldo ? amp < 0 : n !== 'saida' && ((((i - passou) * 0.618 + 0.31) % 1) + 1) % 1 < daBateria), cor = semLimite ? CF : azulSo || (doSaldo ? amp < 0 : daBateria > 0.99 && n !== 'saida') ? CA : CL;
      f.pintar({ cor, mapa: (i) => semLimite ? luzes.falha : azulNo(i) ? luzes.azul : luzes.laranja, sentido, forca: ate > 0 ? forca : 0, clarao: ate > 0 && forca > 0 ? luzGeral : 0, desloca: sentido * (vezes - passou) * ENTRE_CLAROES, ate }, camera, menorClarao);
    }
    // Dentro do regulador: cada diodo conduz só metade da onda do fio dele; as duas barras levam corrente o tempo todo.
    const visD = Math.min(1, 1.5 * raioX) * (longe(vista) ? 1 : 0), fase = { teta: s.teta, pares: ALT.pares }, correD = (s.teta * ALT.pares * 180) / (2 * Math.PI);
    for (const n of NOMES_DENTRO) {
      const fd = fiosDentro[n]; fd.vis = visD; fd.m.visible = visD > 0.02; opaco(fd.m.material, visD); if (!fd.m.visible) { fd.pintar({ cor: CL, mapa: () => luzes.laranja, sentido: 1, forca: 0, clarao: 0, desloca: 0, ate: 0 }, camera, menorClarao); continue; }
      const f = Number(n.slice(-1)), L = fd.q.L, qual = n.split('_')[0], w1 = qual === 'barra' ? retificada(s.teta) : qual === 'entra' ? s.w[f] : conduzDiodo(qual === 'sobe', s.w[f]), falha = semLimite && qual !== 'entra';
      fd.pintar({ cor: falha ? CF : CL, mapa: () => (falha ? luzes.falha : luzes.laranja), sentido: qual === 'entra' ? s.w[f] : 1, forca: 0.95 * passando(w1), clarao: luzGeral * passando(w1),
        desloca: qual === 'barra' ? correD : qual === 'entra' ? L / 2 + (balanco(fase, f) * L * 0.42) / 42 : L * travessia(qual === 'sobe', f, fase), ate: L }, camera, menorClarao);
    }
    for (const d of diodos) {
      const i = passando(conduzDiodo(d.saida, s.w[d.f])); d.corpo.mat.emissive.copy(semLimite ? CF : CL).multiplyScalar(0.95 * i); d.faixa.mat.emissive.copy(semLimite ? CF : CL).multiplyScalar(0.45 * i);
      for (const x of [d.corpo, d.faixa]) { x.m.visible = visD > 0.02; opaco(x.mat, visD); }
    }

    // Por cima das peças: farol, clarão que anda na bobina, campo que atravessa a folga e a faixa da folga.
    const opFarol = q.farol && longe(vista) && vista !== 'regulador' && vista !== 'diodos' ? luzGeral * suave((chega('farol') - 0.9) * 10) : 0; farolLuz.visible = opFarol > 0.02; farolLuz.material.opacity = 0.85 * opFarol;
    const perto = junto && (vista === 'bobina' || vista === 'frente');
    naBobina.forEach((b, j) => {
      const i = s.w[faseDoDente(j)], f = perto && !(so && j) && j !== 7 ? luzGeral * i * i : 0;   // o dente 7 está atrás da capa dos fios
      b.visible = f > 0.03; if (!b.visible) return; const a = (2 * Math.PI * j) / ALT.dentes, r = 0.0385 - 0.0075 * Math.cos(ALT.pares * s.teta - (faseDoDente(j) * 2 * Math.PI) / 3); b.position.set(r * Math.cos(a), r * Math.sin(a), 0.0195); b.material.opacity = 0.9 * f; b.scale.setScalar(so ? 0.013 : 0.017);
    });
    const fl = fluxo(0, s.teta), opCampo = junto && vista === 'bobina' ? luzGeral * Math.abs(fl) ** 1.5 : 0; campo.visible = opCampo > 0.03; if (campo.visible) { const m = fl > 0 ? luzes.norte : luzes.sul; if (campo.material.map !== m) campo.material.map = m; campo.material.opacity = 0.95 * opCampo; }
    vao.visible = vista === 'folga' && u < 0.02 && !indo;
  }
  return { vivas, luzes, fios, pintar, opaco, get luzGeral() { return luzGeral; }, get menorClarao() { return menorClarao; } };
}
