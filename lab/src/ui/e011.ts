// E011 · D3 em 3D: a moto inteira andando, com direção, balança, garfo e pneus. Modelo "moto3d".
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { NQ, rotEixo, simular, varredura, limiar, type EntradaMoto3d, type Modos, type SaidaMoto3d, type V3 } from '../modelos/moto3d';
import { entradaMoto3d, valor } from '../parametros';
import { geometriaDirecao } from '../pecas/direcao';
import { geometriaFreioD, type Geometria } from '../pecas/freio-d';
import { geometriaTrem } from '../pecas/trem-forca';
import { adiado, cabecalho, caixa, doFato, h, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';
import { malha } from './tres';

const graus = (r: number) => (r * 180) / Math.PI;
const FRENTE = new Set(['roda.d', 'roda.d.eixo', 'freio.d.disco', 'abs.fonica_d', 'abs.sensor_d', 'freio.d.pinca', 'freio.d.suporte', 'freio.d.parafusos_pinca',
  'freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa', 'freio.d.pino', 'freio.d.travas', 'freio.d.mola', 'freio.d.sangrador', 'freio.d.banjo', 'freio.d.presilha']);
const GIRA_D = new Set(['roda.d', 'freio.d.disco', 'abs.fonica_d']);
const DIRECAO = new Set(['garfo.tubos', 'direcao.guidao', 'freio.d.cilindro_mestre', 'freio.d.manete', 'direcao.coluna', 'direcao.mesa_superior', 'direcao.mesa_inferior',
  'direcao.rolamentos', 'freio.d.mangueira_abs_pinca']);
const TRASEIRA = new Set(['roda.t', 'roda.t.eixo', 'quadro.balanca', 'trans.coroa']);
const GIRA_T = new Set(['roda.t', 'trans.coroa']);

// ---------- matrizes 4×4 no referencial ISO (x frente, y esquerda, z cima) e a troca para o Three.js ----------
type M4 = THREE.Matrix4;
const C = new THREE.Matrix4().set(0, -1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0, 1);
const Ci = C.clone().invert();
const rot4 = (R: number[][]) => new THREE.Matrix4().set(R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1);
const trans4 = (p: V3) => new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]);
const emVolta = (p: V3, R: number[][]): M4 => trans4(p).multiply(rot4(R)).multiply(trans4([-p[0], -p[1], -p[2]]));
const ry = (a: number) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
const rz = (a: number) => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
const rx = (a: number) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const mul3 = (A: number[][], B: number[][]) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));

export function montarE011(alvo: HTMLElement) {
  cabecalho(alvo, 'E011', 'A moto inteira em 3D: equilíbrio, contraesterço, weave e wobble', [
    'Andando reto a 72 km/h, de mãos soltas, a NS200 se endireita sozinha ou cai devagar para um lado?',
    'Para começar uma curva à direita, para que lado o guidão vai no primeiro instante?',
    'Acima de que velocidade o guidão da NS200 começa a balançar sozinho (wobble), sem amortecedor de direção?',
  ]);
  const { visual, lado, dl, graficos } = layout3d(alvo);
  const palco = h('div', { class: 'palco3d' });
  visual.append(palco);
  const tempo = h('div', { class: 'controles-foto' });
  tempo.innerHTML = '<button type="button" data-k="play">▶ andar</button>'
    + '<label>Instante <input type="range" min="0" max="1" step="0.001" value="0" data-k="t"> <span data-k="tv"></span></label>'
    + '<label>Câmera lenta <input type="range" min="1" max="8" step="1" value="2" data-k="lento"> <span data-k="lv"></span></label>';
  visual.append(tempo);
  const p = painel(lado, [
    { id: 'v', rotulo: 'Velocidade', min: 20, max: 150, passo: 1, valor: 72, fmt: (v) => `${num(v, 0)} km/h` },
    { id: 'torque', rotulo: 'Toque no guidão (positivo: empurra para virar à esquerda)', min: -20, max: 20, passo: 0.5, valor: 8, fmt: (v) => `${num(v, 1)} N·m` },
    { id: 'duracao', rotulo: 'Duração do toque', min: 0.05, max: 1, passo: 0.05, valor: 0.3, fmt: (v) => `${num(v, 2)} s` },
    doFato('dir.amortecimento', 'Amortecimento da direção', 0.1, (v) => `${num(v, 1)} N·m·s/rad`, [0.2, 8]),
    doFato('pneu.rigidez_deriva', 'Rigidez de deriva dos pneus', 0.5, (v) => `${num(v, 1)} /rad`),
    doFato('pneu.comprimento_relaxacao', 'Comprimento de relaxação dos pneus', 0.01, (v) => `${num(v * 100, 0)} cm`),
    doFato('dir.trail', 'Trail', 0.001, (v) => `${num(v * 1000, 0)} mm`, [0.06, 0.11]),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
  ], adiado(calcular));
  const gModos = caixa(graficos), gFreq = caixa(graficos), gTempo = caixa(graficos), gPlanta = caixa(graficos);
  tabelaFatos(alvo, 'E011');

  // ---------- cena ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  palco.append(renderer.domElement);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 400);
  const ctl = new OrbitControls(camera, renderer.domElement);
  ctl.enableDamping = true;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.0); sol.position.set(-3, 6, 2); cena.add(sol);
  const chao = new THREE.GridHelper(400, 400, 0x8a8f99, 0x8a8f99);
  (chao.material as THREE.Material).opacity = 0.25; (chao.material as THREE.Material).transparent = true;
  chao.position.set(0, 0, -150);
  cena.add(chao);
  const rastro = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf0a020 }));
  cena.add(rastro);

  const Rt = valor('pneu.t.raio'), L = valor('moto.entre_eixos');
  interface Grupo { g: Geometria; obj: THREE.Group }
  const grupos: Grupo[] = [];
  for (const g of [...geometriaFreioD(), ...geometriaDirecao(), ...geometriaTrem()]) {
    if (g.contexto && !['quadro.balanca', 'quadro.tanque', 'motor.carcaca'].includes(g.id)) continue;
    const obj = new THREE.Group(); obj.matrixAutoUpdate = false;
    const ctx = g.contexto && g.id !== 'quadro.balanca';
    for (const f of g.formas) {
      const mat = new THREE.MeshStandardMaterial({ color: g.cor, metalness: 0.25, roughness: 0.55, side: THREE.DoubleSide, transparent: ctx, opacity: ctx ? 0.35 : 1, depthWrite: !ctx });
      obj.add(malha(f, mat));
    }
    cena.add(obj);
    grupos.push({ g, obj });
  }
  // Piloto e quadro como blocos simples (não há peças deles na F5).
  const bloco = (dx: number, dy: number, dz: number, cor: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(dy, dz, dx), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8, transparent: true, opacity: 0.55 }));
    const o = new THREE.Group(); o.matrixAutoUpdate = false; o.add(m); cena.add(o); return { o, m };
  };
  const pilotoBloco = bloco(0.3, 0.34, 0.55, 0x4f6d8f);

  let e: EntradaMoto3d = entradaMoto3d();
  let r: SaidaMoto3d | null = null;
  let giros: { R: number; F: number }[] = [];
  let anim = 0;
  const ctlT = (k: string) => tempo.querySelector<HTMLInputElement>(`[data-k="${k}"]`)!;
  let ultimo = new THREE.Vector3();

  function calcular() {
    const s = p.subst();
    const v = p.v('v') / 3.6;
    e = entradaMoto3d(s, v, p.v('torque'), 0.5, p.v('duracao'), { tFim: 4.0, amostra: 20 });
    r = simular(e);
    // Ângulo das rodas: integra a rotação de cada uma (só para o desenho).
    giros = [{ R: 0, F: 0 }];
    for (let i = 1; i < r.estados.length; i++) {
      const dt = r.serie.t[i] - r.serie.t[i - 1], a = r.estados[i], b0 = giros[i - 1];
      giros.push({ R: b0.R + a[NQ + 9] * dt, F: b0.F + a[NQ + 10] * dt });
    }
    rastro.geometry.dispose();
    rastro.geometry = new THREE.BufferGeometry().setFromPoints(r.serie.x.map((x, i) => new THREE.Vector3(-r!.serie.y[i], 0.002, -x)));
    // Modos ao longo da velocidade.
    const vs: number[] = [];
    for (let k = 40; k <= 160; k += 5) vs.push(k / 3.6);
    const ms = varredura(e, vs);
    const serieDe = (m: (x: Modos) => number | undefined) => ms.map((x, i) => [vs[i] * 3.6, m(x)] as [number, number]).filter((pp) => pp[1] !== undefined && Number.isFinite(pp[1]) && pp[1] > -20);
    const vWob = limiar(e, 'wobble', 10, 60);
    grafico(gModos, {
      titulo: 'Crescimento de cada modo (acima de zero: cresce sozinho)',
      eixoX: { rotulo: 'velocidade (km/h)', min: 40, max: 160 }, eixoY: { rotulo: 'parte real (1/s)' },
      series: [
        { nome: 'capsize (cair devagar)', cor: 'var(--tras)', pontos: serieDe((x) => x.capsize?.re) },
        { nome: 'weave (balanço da moto)', cor: 'var(--tinta)', pontos: serieDe((x) => x.weave?.re) },
        { nome: 'wobble (guidão)', cor: 'var(--diant)', pontos: serieDe((x) => x.wobble?.re) },
        { nome: '', cor: 'var(--suave)', tracejado: true, largura: 1, pontos: [[40, 0], [160, 0]] },
      ],
      marcadores: [{ x: p.v('v'), rotulo: 'agora' }, ...(vWob ? [{ x: vWob * 3.6, rotulo: `wobble instável: ${num(vWob * 3.6, 0)} km/h` }] : [])],
    });
    grafico(gFreq, {
      titulo: 'Frequência dos modos (onde amortecem menos de 20/s)', eixoX: { rotulo: 'velocidade (km/h)', min: 40, max: 160 }, eixoY: { rotulo: 'Hz', min: 0 },
      series: [
        { nome: 'weave', cor: 'var(--tinta)', pontos: serieDe((x) => x.weave?.f) },
        { nome: 'wobble', cor: 'var(--diant)', pontos: serieDe((x) => x.wobble?.f) },
      ],
    });
    const t = r.serie.t;
    grafico(gTempo, {
      titulo: 'O toque no guidão e o que a moto faz', eixoX: { rotulo: 'tempo (s)', min: 0, max: e.tFim }, eixoY: { rotulo: 'graus' },
      series: [
        { nome: 'esterço (+ esquerda)', cor: 'var(--diant)', pontos: r.serie.delta.map((d, i) => [t[i], graus(d)]) },
        { nome: 'inclinação (+ direita)', cor: 'var(--tras)', pontos: r.serie.phi.map((d, i) => [t[i], graus(d)]) },
        { nome: 'rumo (+ esquerda)', cor: 'var(--tinta)', pontos: r.serie.psi.map((d, i) => [t[i], graus(d)]) },
      ],
      faixas: [{ x0: e.cenario.t0, x1: e.cenario.t0 + e.cenario.duracao, rotulo: 'toque' }],
    });
    grafico(gPlanta, {
      titulo: 'Trajetória vista de cima', eixoX: { rotulo: 'para a frente (m)' }, eixoY: { rotulo: 'para a esquerda (m)' },
      series: [{ nome: 'eixo traseiro', cor: 'var(--tinta)', pontos: r.serie.x.map((x, i) => [x, r!.serie.y[i]]) }],
    });
    const m = ms.reduce((a, b) => (Math.abs(b.v - v) < Math.abs(a.v - v) ? b : a));
    const R = r.resumo;
    const i1 = r.serie.t.findIndex((tt) => tt >= e.cenario.t0 + 0.1);
    leituras(dl, [
      ['Capsize', m.capsize ? `${m.capsize.re > 0 ? 'cai devagar' : 'se endireita'}: ${num(m.capsize.re, 2)} /s (tempo para dobrar ${m.capsize.re > 0 ? num(Math.LN2 / m.capsize.re, 1) + ' s' : '—'})` : '—'],
      ['Weave', m.weave ? `${num(m.weave.f, 2)} Hz, ${m.weave.re < 0 ? 'amortece' : 'cresce'} (${num(m.weave.re, 2)} /s)` : '—'],
      ['Wobble', m.wobble ? `${num(m.wobble.f, 1)} Hz, ${m.wobble.re < 0 ? 'amortece' : 'cresce'} (${num(m.wobble.re, 2)} /s)` : '—'],
      ['Wobble fica instável acima de', vWob ? `${num(vWob * 3.6, 0)} km/h` : 'não fica entre 36 e 216 km/h'],
      ['Logo depois do toque', i1 > 0 ? `guidão ${num(graus(r.serie.delta[i1]), 2)}°, inclinação ${num(graus(r.serie.phi[i1]), 2)}°` : '—'],
      ['No fim', R.caiu ? `caiu em ${num(R.tCaiu!, 2)} s` : `inclinada ${num(graus(R.phiFim), 1)}°, rumo ${num(graus(R.psiFim), 1)}°, ${num(R.yFim, 1)} m para o lado`],
    ]);
    const b = r.estados[0];
    ultimo = new THREE.Vector3(-b[1], 0, -b[0]);
    ctl.target.set(-b[1], 0.5, -b[0] - 0.6);
    camera.position.set(-b[1] - 3.2, 1.9, -b[0] + 2.6);
    desenhar();
  }

  function desenhar() {
    if (!r) return;
    const k = Math.min(r.estados.length - 1, Math.round(+ctlT('t').value * (r.estados.length - 1)));
    ctlT('tv').textContent = `${num(r.serie.t[k], 2)} s`;
    ctlT('lv').textContent = `${ctlT('lento').value}×`;
    const y = r.estados[k];
    const [x, yy, z, psi, phi, th, al, de, s] = y;
    const R = mul3(mul3(rz(psi), rx(phi)), ry(-th));
    const Ab: V3 = [0, 0, Rt];
    const W = trans4([x, yy, z]).multiply(rot4(R)).multiply(trans4([-Ab[0], -Ab[1], -Ab[2]]));
    const piv: V3 = [e.bP[0], 0, e.bP[2] + Rt];
    const Sm: V3 = [e.bS[0], 0, e.bS[2] + Rt];
    const F0: V3 = [L, 0, valor('pneu.d.raio')];
    const Mtras = emVolta(piv, ry(al - e.al0));
    const Mdir = emVolta(Sm, rotEixo(e.u0, de));
    const Mfrente = Mdir.clone().multiply(trans4([e.u0[0] * s, 0, e.u0[2] * s]));
    const A0: V3 = [0, 0, Rt];
    for (const { g, obj } of grupos) {
      let M = W.clone();
      if (TRASEIRA.has(g.id)) {
        M.multiply(Mtras);
        if (GIRA_T.has(g.id)) M.multiply(emVolta(A0, ry(giros[k].R)));
      } else if (FRENTE.has(g.id)) {
        M.multiply(Mfrente);
        if (GIRA_D.has(g.id)) M.multiply(emVolta(F0, ry(giros[k].F)));
      } else if (DIRECAO.has(g.id)) M.multiply(Mdir);
      obj.matrix.copy(C.clone().multiply(M).multiply(Ci));
    }
    const pos = (o: THREE.Group, c: V3) => { o.matrix.copy(C.clone().multiply(W.clone().multiply(trans4(c))).multiply(Ci)); };
    pos(pilotoBloco.o, [valor('piloto.x_cg'), 0, valor('piloto.altura_cg')]);
    // A câmera acompanha a moto.
    const agora = new THREE.Vector3(-yy, 0, -x);
    const d = agora.clone().sub(ultimo);
    camera.position.add(d); ctl.target.add(d);
    ultimo = agora;
  }

  function tamanho() {
    const w = palco.clientWidth || 600, hh = Math.round(w * 0.62);
    renderer.setSize(w, hh); camera.aspect = w / hh; camera.updateProjectionMatrix();
  }
  new ResizeObserver(tamanho).observe(palco);
  tamanho();
  const quadro = () => {
    if (!alvo.isConnected) { renderer.dispose(); return; }
    ctl.update(); renderer.render(cena, camera); requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);

  ctlT('t').addEventListener('input', desenhar);
  ctlT('lento').addEventListener('input', desenhar);
  ctlT('play').addEventListener('click', () => {
    cancelAnimationFrame(anim);
    const inicio = performance.now();
    const passo = (agoraMs: number) => {
      if (!alvo.isConnected || !r) return;
      const f = Math.min(1, (agoraMs - inicio) / 1000 / (e.tFim * +ctlT('lento').value));
      ctlT('t').value = String(f);
      desenhar();
      if (f < 1) anim = requestAnimationFrame(passo);
    };
    anim = requestAnimationFrame(passo);
  });
  calcular();
}

function layout3d(alvo: HTMLElement) {
  const grade = h('div', { class: 'grade f5' });
  const visual = h('div', { class: 'visual' });
  const lado = h('div', { class: 'lado' });
  grade.append(visual, lado);
  const dl = h('dl', { class: 'leituras' });
  const graficos = h('div', { class: 'graficos' });
  alvo.append(grade, dl, graficos);
  return { visual, lado, dl, graficos };
}
