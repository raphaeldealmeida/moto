// A cena viva da partida: peças do motor de partida ao virabrequim, a força que passa por elas, clarões, nomes e medidores, em qualquer
// instante da história. Usada pela página da partida (f5partida.ts) e pela página única da elétrica (P58), que muda as cores e o rotor.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EIXOS, PARTES, pose, REDUCAO, type ArquivoPartida, type P3 } from '../../pecas/partida-viva';
import { EVENTOS, saida, suave, type Falha, type Instante } from '../../pecas/partida-viva2';
import { h } from '../comum';
import { DESLIZE, esmaecer, saidaVazia, type deslize, type Deslizavel } from '../deslize';
import { clarao, comCorte, material, type Acabamento, type Estudio } from '../estudio';
import { cortar } from '../mecanismo';
import { ACABAMENTO, C_IE, C_LI, C_ML, CINZA, DEITADO, DO_ROTOR, ELOS, LARANJA, AZUL, MEDIDORES, N, NO_CORTE, NO_TREM, NOMES, VERMELHO, type Elo, type Nome } from './part-passos';

const E = EVENTOS, V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);
/** `adotada`: a peça é de outra cena (o rotor do alternador), e o número é o giro dela em relação à peça da partida (rad). */
export interface VivaPart extends Deslizavel { vis: number; nome: string; i: number; base: THREE.Color; elo?: Elo; adotada?: number }
export type AgoraPart = Instante & { t: number };
/** `p`: passo (0 a 5) ou −1, fora do passeio; `corte`: embreagem em corte; `u`: quanto está desmontado. */
export interface ModoPart { p: number; corte: boolean; u: number }
export interface OpcoesPart {
  /** giro do motor da moto, barra "giro" dos medidores e agulhas. */ cores?: { giro: string; barra: string; agulhas: string; gaiola?: string };
  sem?: Set<string>; pose?: typeof pose; fino?: Record<string, number>; mostra?: (nome: string, padrao: boolean) => boolean; veu?: (nome: string) => number; desvio?: (nome: string) => THREE.Vector3 | undefined; tingir?: (v: VivaPart) => void;
}
export interface QuadroPart { s: AgoraPart; mo: ModoPart; falha: Falha; ida: ReturnType<typeof deslize>; dt: number; quente: boolean; /** esta cena leva o rotor. */ leva: boolean }

export function cenaPartida(est: Estudio, rotulos: HTMLElement, opc: OpcoesPart = {}) {
  const { cena, camera } = est, poseDe = opc.pose ?? pose, cor = opc.cores ?? { giro: AZUL, barra: '#7a63c9', agulhas: '#8a62b8' };
  const vivas: VivaPart[] = []; let faltam = 3, pediu = false;
  const carregar = (pronta?: () => void) => { if (pediu) return; pediu = true; for (const a of ['motor', 'trem', 'rotor'] as ArquivoPartida[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/partida-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES[o.name] || opc.sem?.has(o.name)) return;
      const q = PARTES[o.name], [, acab, cor0] = ACABAMENTO.find(([re]) => re.test(o.name)) ?? [/./, 'aco' as Acabamento, q.cor], cp = o.name === 'agulhas' ? cor.agulhas : (o.name === 'gaiola' && cor.gaiola) || cor0, fino = opc.fino?.[o.name];
      if (fino) (o.geometry as THREE.BufferGeometry).scale(fino, fino, 1);
      for (let i = 0; i < (q.n ?? 1); i++) {
        const me = material(cp, acab, q.risco ?? 1), m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat);
        m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; m.visible = false; m.userData.malha = o.name; cena.add(m);
        vivas.push({ ...me, vis: -1, de: saidaVazia(), nome: o.name, i, m, base: new THREE.Color(cp), elo: ELOS.find((e) => e.re.test(o.name)) });
      }
    });
    if (--faltam === 0) pronta?.();
  }); };

  const contatos = [C_ML, C_LI, C_IE].map((p) => { const s = clarao(LARANJA, 0.006); s.position.copy(V([p[0], p[1], -34])); cena.add(s); return s; });
  const apertos = Array.from({ length: 28 }, () => { const s = clarao(VERMELHO, 0.0024); cena.add(s); return s; });
  const atrito = Array.from({ length: 10 }, () => { const s = clarao(VERMELHO, 0.004); cena.add(s); return s; });

  /** O rotor é de outra cena: as mesmas malhas, que esta gira e acende enquanto leva. `fase`: giro de cada uma em relação ao rotor (rad). */
  const adotar = (de: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; onda: VivaPart['onda']; base: THREE.Color; nome: string; fase: number }[]) => {
    for (const a of de) vivas.push({ m: a.m as VivaPart['m'], mat: a.mat, onda: a.onda, vis: -1, de: saidaVazia(), nome: a.nome, i: 0, base: a.base, elo: ELOS.find((e) => e.re.test(a.nome)), adotada: a.fase });
  };
  const spans = new Map<Nome, HTMLElement>(); for (const x of Object.values(N)) { const d = h('span', {}, x.t); d.style.display = 'none'; rotulos.append(d); spans.set(x, d); }
  /** Caixa de medidor: uma linha por grandeza, com o nome junto da barra. */
  function caixa(linhas: [string, string, number][]) {
    const d = h('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:136px;box-sizing:border-box;padding:4px 6px;border-radius:7px;border:2px solid var(--suave);background:var(--papel);display:grid;gap:3px';
    const barras = linhas.map(([rot, cor, larg]) => {
      const l = h('div'), t = h('b', {}, rot), i = h('i');
      l.style.cssText = 'display:flex;align-items:center;gap:5px;font-size:0.7rem;line-height:1.1'; t.style.cssText = 'width:2.6em;font-weight:600;color:var(--tinta)';
      i.style.cssText = `display:block;height:11px;border-radius:2px;background:${cor};width:${larg}px`; l.append(t, i); d.append(l);
      return i;
    });
    rotulos.append(d); return { d, barras };
  }
  // Cada medidor fica embaixo da sua roda, na direção "baixo" do trem deitado.
  const medidores = MEDIDORES.map(([c, z, voltas, quando, r]) => {
    const { d } = caixa([['giro', cor.barra, Math.max(3, (voltas / REDUCAO) * 80)], ['força', LARANJA, Math.max(3, (1 / voltas) * 80)]]);
    return { d, c, z, r, quando };
  });

  // No corte, uma barra de giro em cada lado da embreagem: a engrenagem e o corpo preso ao rotor.
  const giroLados = [[52, -38, false], [45, 218, true]].map(([raio, graus, doRotor]) => {
    const { d, barras: [i] } = caixa([['giro', cor.barra, 0]]);
    const a = ((graus as number) * Math.PI) / 180;
    return { d, i, p: V([(raio as number) * Math.cos(a), (raio as number) * Math.sin(a), -30]), doRotor: doRotor as boolean };
  });

  let corteF = 0;        // 0 = inteiro, 1 = cortado: o plano de corte avança e recua
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), T = new THREE.Matrix4(), eixoZ = new THREE.Vector3(0, 0, 1), pa = new THREE.Vector3();
  const FATIA = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.0317)], QUARTO = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)];
  const corAux = new THREE.Color(), cLar = new THREE.Color(LARANJA), cGiro = new THREE.Color(cor.giro), cVer = new THREE.Color(VERMELHO), cCinza = new THREE.Color(CINZA);
  /** Se a peça aparece neste passo (quem sai ou entra esmaece, no laço do quadro). */
  const mostra = (nome: string, { p, corte, u }: ModoPart) => !(corte && !NO_CORTE.test(nome)) && !(p === 1 && !NO_TREM.test(nome)) && !(p === 4 && !(NO_TREM.test(nome) && !/carcaca/.test(nome))) && !(u > 0.01 && /carcaca|eixo_/.test(nome));
  function vestir(v: VivaPart, s: AgoraPart, mo: ModoPart, falha: Falha) {
    const { nome, mat, onda, base } = v, { p, corte, u } = mo;
    corAux.copy(base); onda.forca = 0;
    const exploindo = u > 0.01;
    const doRotor = DO_ROTOR.test(nome) || (nome === 'trava' && s.pegou);
    // A força do motor de partida: chega a cada elo num instante e fica correndo por ele enquanto há força.
    const levando = !exploindo && s.rpmEng > 1 && (!s.pegou || s.g.inclina <= 14.5);
    const falhou = falha !== 'nenhuma' && (falha === 'naoSolta' ? s.pegou : s.t >= E.tranco && s.t < E.pegou);
    const elo = v.elo;
    if (elo && !exploindo) {
      const frente = (elo.alcance / 1000) * suave((s.t - elo.chega) / elo.dura);
      const doMotorzinho = !elo.re.test('engrenagem_embreagem') && /pinhao_motor|^lim|intermediaria/.test(nome);
      if (s.tranco && !/pinhao_motor|lim_roda/.test(nome)) {                  // no tranco a força vem de trás
        onda.entra.copy(V(elo.volta)); onda.frente = (elo.alcance / 1000) * suave((s.t - E.tranco - (/virabrequim|rotor|imas|corpo|trava/.test(nome) ? 0 : /engrenagem/.test(nome) ? 0.05 : /inter/.test(nome) ? 0.12 : 0.18)) / 0.15);
        onda.cor.copy(cGiro); onda.forca = 1;
      } else if (levando || (doMotorzinho && s.rpmMotor > 1) || s.tranco) {
        onda.entra.copy(V(elo.entra)); onda.frente = frente; onda.cor.copy(levando || s.tranco ? cLar : cCinza); onda.forca = levando || s.tranco ? (nome === 'trava' || (p === 4 && /^lim_(cubo|tampa)$/.test(nome)) ? 0.45 : 0.9) : 0;
      }
      if (s.pegou && doRotor && nome !== 'trava' && s.rpmRotor > 0) { onda.entra.set(0, 0, 0); onda.frente = 0.07 * suave((s.t - E.pegou) / 0.5); onda.cor.copy(cGiro); onda.forca = 0.8; }
      if (falhou && (falha === 'naoSolta' || /pinhao_motor|lim_|intermediaria/.test(nome)) && nome !== 'virabrequim') { onda.cor.copy(cVer); onda.forca = 0.75 + 0.25 * Math.sin(s.t * 18); onda.frente = 0.2; }
    }
    if (s.tranco && !exploindo && /^(lim_cubo|lim_tampa|intermediaria)$/.test(nome)) corAux.lerp(cGiro, 0.85);
    if (nome === 'trava' && !exploindo) corAux.set(s.g.inclina < 16 && s.rpmEng !== 0 ? '#ffc14a' : '#e9edf2');
    if (/^motor_/.test(nome) && falha === 'naoSolta' && s.pegou) corAux.lerp(cVer, 0.6 + 0.3 * Math.sin(s.t * 14));
    // Vidro: no caminho da força, o rotor deixa ver as travas; na redução, o disco do limitador deixa ver o pinhão.
    let op = nome === 'carcaca' ? 0.12 : 1;
    if (p === 0 && /^(rotor|imas|corpo_embreagem|parafuso_embreagem|arruela_dentada|gaiola)$/.test(nome)) op = /gaiola/.test(nome) ? 0.3 : 0.2;
    if (p === 1 && /^(lim_roda|lim_tampa)$/.test(nome)) op = 0.42;
    if (p === 4 && /^(lim_tampa|marca_cubo)$/.test(nome) && nome === 'lim_tampa') op = 0.45;
    mat.color.copy(corAux);
    (mat.userData.secao as THREE.Color).copy(corAux).lerp(new THREE.Color(0xffffff), 0.15);
    // No corte, a cor da seção diz de quem é cada lado (a hachura fica).
    if (corte) {
      if (/^(engrenagem_embreagem)$/.test(nome)) { const c = levando ? cLar : cCinza; (mat.userData.secao as THREE.Color).copy(c).lerp(new THREE.Color(0xffffff), 0.3); mat.color.copy(base).lerp(c, 0.45); onda.forca *= 0.5; }
      if (/^(corpo_embreagem|virabrequim|parafuso_embreagem)$/.test(nome)) { const c = s.rpmRotor <= 1 ? cCinza : s.pegou || s.tranco ? cGiro : cLar; (mat.userData.secao as THREE.Color).copy(c).lerp(new THREE.Color(0xffffff), 0.1); mat.color.copy(base).lerp(c, 0.55); onda.forca *= 0.35; }
    }
    if (falhou && falha === 'naoSolta' && corte === false && nome === 'engrenagem_embreagem') mat.color.lerp(cVer, 0.5);
    op *= opc.veu?.(nome) ?? 1; opc.tingir?.(v);
    op *= v.vis;
    v.m.visible = v.vis > 0.02;
    const transp = op < 0.999;
    if (mat.transparent !== transp) { mat.transparent = transp; mat.needsUpdate = true; }
    mat.opacity = op; mat.depthWrite = !transp; v.m.renderOrder = transp ? 5 : 0; if (v.vis > 0.6 && op > 0.6) mat.depthWrite = true; v.m.castShadow = !transp;
    const planos = corteF > 0.001 && NO_CORTE.test(nome) ? FATIA : p === -1 && u === 0 && /^(rotor|imas|corpo_embreagem|gaiola)$/.test(nome) ? QUARTO : null;
    if ((mat.clippingPlanes?.length ?? 0) !== (planos?.length ?? 0)) mat.needsUpdate = true;
    cortar(mat, planos); comCorte(mat, !!planos); if (corte) mat.clipIntersection = false;
  }

  function pintar(q_: QuadroPart) {
    const { s, mo, falha, ida, dt, quente } = q_, indo = ida.indo;
    corteF = indo || (corteF > 0 && corteF < 1) ? Math.max(0, Math.min(1, corteF + (mo.corte ? dt : -dt) / DESLIZE)) : mo.corte ? 1 : 0;
    FATIA[0].constant = 0.05 + (-0.0317 - 0.05) * suave(corteF);
    for (const v of vivas) {
      if (v.adotada !== undefined && !q_.leva) continue;             // o rotor é da outra cena enquanto ela manda
      const q = poseDe(v.nome, v.adotada ? 0 : v.i, s.g, mo.u > 0 ? saida(v.nome, mo.u) : 0);
      M.makeTranslation(q.o[0] / 1000, q.o[1] / 1000, q.o[2] / 1000).multiply(R.makeRotationAxis(eixoZ, (q.a * Math.PI) / 180)).multiply(T.makeTranslation((q.fora[0] + q.pivo[0]) / 1000, (q.fora[1] + q.pivo[1]) / 1000, 0))
        .multiply(R.makeRotationAxis(eixoZ, (q.tau * Math.PI) / 180)).multiply(T.makeTranslation(-q.pivo[0] / 1000, -q.pivo[1] / 1000, 0));
      if (v.adotada) M.multiply(R.makeRotationAxis(eixoZ, v.adotada));
      const des = opc.desvio?.(v.nome); if (des) { M.elements[12] += des.x; M.elements[13] += des.y; M.elements[14] += des.z; }
      if (indo) ida.pose(v, M);
      v.m.matrix.copy(M); v.m.matrixWorldNeedsUpdate = true;
      const padrao = mostra(v.nome, mo), quer = opc.mostra ? opc.mostra(v.nome, padrao) : padrao;
      v.vis = v.vis < 0 || quente ? +quer : esmaecer(v.vis, quer, dt);
      vestir(v, s, mo, falha);
      if (indo) ida.cor(v);
    }

    const g = s.g, junto = mo.u < 0.01 && !indo && q_.leva;
    // Contatos entre dentes: acendem quando a força passa por eles.
    contatos.forEach((c, i) => {
      const chega = [1.65, 2.65, 3.2][i];
      const vale = junto && !mo.corte && (s.tranco || (s.rpmEng > 1 && (!s.pegou || s.g.inclina <= 14.5) && s.t > chega));
      c.visible = vale || (junto && !mo.corte && falha === 'naoEscorrega' && s.tranco);
      (c.material as THREE.SpriteMaterial).rotation = s.t * 6;
      c.scale.setScalar(falha === 'naoEscorrega' && s.tranco ? 0.036 + 0.008 * Math.sin(s.t * 40) : 0.009 + 0.003 * Math.sin(s.t * 12 - i * 2) + 0.012 * Math.max(0, 1 - Math.abs(s.t - chega) / 0.3));
    });
    const aperta = junto && s.g.inclina < 15 && s.rpmEng !== 0;
    apertos.forEach((sp, i) => {
      sp.visible = mo.corte && aperta; if (!sp.visible) return;
      const j = Math.floor(i / 2), fora = i % 2 === 1, c = Math.cos((14 * Math.PI) / 180), sn = Math.sin((14 * Math.PI) / 180);
      const sx = 26 + (fora ? 3.1 * c : -3.1 * c), sy = fora ? 3.1 * sn : -3.1 * sn, r = fora ? 31 : 21, ang = ((g.rotor + (360 / 14) * j) * Math.PI) / 180 + Math.atan2(sy, sx);
      sp.position.copy(V([r * Math.cos(ang), r * Math.sin(ang), -30]));
      sp.scale.setScalar(0.0046 + 0.0012 * Math.sin(s.t * 14) + 0.004 * Math.max(0, 1 - Math.abs(s.t - E.prende) / 0.3));
    });
    atrito.forEach((sp, i) => {
      sp.visible = junto && s.escorregando && !mo.corte; if (!sp.visible) return;
      const ang = (i / atrito.length) * Math.PI * 2 + s.t * 9;
      sp.position.copy(V([EIXOS.lim[0] + 12.8 * Math.cos(ang), EIXOS.lim[1] + 12.8 * Math.sin(ang), -37]));
      sp.scale.setScalar(0.006 + 0.004 * Math.abs(Math.sin(s.t * 23 + i * 2.3)));
    });
  }
  function nomes(w: number, hh: number, s: AgoraPart, mo: ModoPart, f: number, fundo: number): { d: HTMLElement; x: number; y: number }[] {
    const lista: { d: HTMLElement; x: number; y: number }[] = [], quais = NOMES[mo.p < 0 ? (mo.u > 0.5 ? 5 : mo.corte ? 2 : 0) : mo.p === 3 && !mo.corte ? 0 : mo.p];
    const zoom = mo.corte && ((mo.p === 2 && f > 0.1 && f < 0.82) || (mo.p === 3 && f > 0.12 && f < 0.63));
    for (const [x, d] of spans) {
      d.style.display = 'none';
      if (!quais.includes(x) || (w < 600 && !x.curto)) continue;
      if (mo.p === 5 && mo.u < 0.97) continue;
      if (mo.p === -1 && mo.u > 0 && mo.u < 1) continue;
      d.textContent = w < 600 || zoom ? x.curto! : x.t;
      const q = PARTES[x.peca], e = EIXOS[q.eixo];
      let [ax, ay] = x.em;
      if (x.peca === 'gaiola' && (x === N.trava || x === N.travas)) {            // a trava mais no alto
        const todas = Array.from({ length: 14 }, (_, i) => (poseDe('trava', i, s.g).a * Math.PI) / 180), a = todas.reduce((m, t) => (Math.sin(t) > Math.sin(m) ? t : m));
        ax = 26 * Math.cos(a); ay = 26 * Math.sin(a);
      } else if (x.peca === 'lim_tampa' || x.peca === 'parafuso_embreagem') {
        const po = poseDe(x.peca, 0, s.g), a = (po.a * Math.PI) / 180;
        if (x.peca === 'parafuso_embreagem') { ax = po.fora[0] * Math.cos(a); ay = po.fora[0] * Math.sin(a); }
        else { ax = Math.cos(a) * x.em[0] - Math.sin(a) * x.em[1]; ay = Math.sin(a) * x.em[0] + Math.cos(a) * x.em[1]; }
      }
      pa.copy(V([e[0] + ax, e[1] + ay, x.em[2] + q.ex * (mo.u > 0 ? saida(x.peca, mo.u) : 0)])).project(camera);
      const px = ((pa.x + 1) / 2) * w, py = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || px < 4 || px > w - 4 || py < 4 || py > fundo) continue;
      d.style.display = ''; lista.push({ d, x: px, y: py });
    }
    return lista;
  }
  /** `x1`: até onde vai a parte livre da cena (px). `f`: fração do passo. */
  function medir(w: number, hh: number, s: AgoraPart, mo: ModoPart, f: number, livre: boolean, x1 = w) {
    medidores.forEach((m) => {
      const vis = mo.p === 1 && s.t > m.quando; m.d.style.display = vis ? '' : 'none'; if (!vis) return;
      const deitado = w >= 600, bx = deitado ? -DEITADO[0] : 0.9, by = deitado ? -DEITADO[1] : -0.45;
      pa.copy(V([m.c[0] + bx * m.r, m.c[1] + by * m.r, m.z])).project(camera);
      m.d.style.transform = `translate(${Math.max(2, Math.min(x1 - 138, ((pa.x + 1) / 2) * w - 68)).toFixed(0)}px, ${(((1 - pa.y) / 2) * hh - (m.r < 0 ? m.d.offsetHeight : 4)).toFixed(0)}px) scale(${(Math.min(1, (s.t - m.quando) * 4) * (w < 600 ? 0.75 : 1)).toFixed(2)})`;
      m.d.style.transformOrigin = 'top center';
    });
    giroLados.forEach((m) => {
      const rpm = Math.abs(m.doRotor ? s.rpmRotor : s.rpmEng), perto = !livre && f > 0.1 && f < (mo.p === 2 ? 0.82 : 0.63);
      const vis = mo.corte && !perto; m.d.style.display = vis ? '' : 'none'; if (!vis) return;
      pa.copy(m.p).project(camera);
      m.i.style.width = `${Math.max(rpm ? 4 : 0, (rpm / 2200) * 80).toFixed(0)}px`;
      m.d.style.transform = `translate(${(((pa.x + 1) / 2) * w - 68).toFixed(0)}px, ${(((1 - pa.y) / 2) * hh - 12).toFixed(0)}px) scale(${w < 600 ? 0.75 : 1})`;
    });
  }
  const some = () => { for (const d of [...spans.values(), ...medidores.map((m) => m.d), ...giroLados.map((m) => m.d)]) d.style.display = 'none'; };
  return { vivas, carregar, adotar, get pronta() { return faltam <= 0; }, get pedida() { return pediu; }, pintar, nomes, medir, some, sobre: [...spans.values(), ...medidores.map((m) => m.d), ...giroLados.map((m) => m.d)], spans };
}
