// A partida por dentro (P55): uma linha do tempo só (partida-viva2.ts) no palco de estúdio (estudio.ts).
// A força passa pelas próprias peças, a câmera voa até o ponto e cada passo é uma pergunta.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { COTAS, DENTES, EIXOS, PARTES, pose, REDUCAO, type P3 } from '../pecas/partida-viva';
import { DURA, EVENTOS, instante, LENTA, saida, suave, type Falha, type Instante } from '../pecas/partida-viva2';
import { h, num } from './comum';
import { clarao, comCorte, estudio, material, type Acabamento, type MaterialDeEstudio } from './estudio';
import { chamadas, cortar, passeio, type Chamada } from './mecanismo';

const LARANJA = '#ff7a00', AZUL = '#2f7de0', VERMELHO = '#e0261e', CINZA = '#8a909a';
const E = EVENTOS;

// ---------- Vistas: para onde olha, de onde, e a largura e a altura (mm) que precisam caber ----------
type Vista = [P3, P3, number, number, [number, number]?];
/** Em tela larga, o trem deitado: o motor de partida à esquerda e o virabrequim à direita. */
const DEITADO: [number, number] = [0.91, -0.41];
const L = EIXOS.lim;
const VISTAS = {
  geral: [[10, 42, -38], [0.46, 0.2, 1], 215, 245], caminho: [[20, 44, -40], [0.24, 0.5, 1], 232, 150, DEITADO],
  trem: [[21, 40, -42], [0.1, 0.22, 1], 222, 172, DEITADO], corte: [[0, 0, -34], [0, 0, 1], 132, 132], travas: [[0, 27, -31], [0, 0, 1], 46, 36],
  limLargo: [[L[0] - 16, L[1] - 14, -40], [0.24, 0.14, 1], 135, 135], limitador: [[L[0], L[1] + 4, -42], [0.3, 0.18, 1], 84, 92],
  aberta: [[18, 40, 50], [1, 0.3, 0.45], 560, 275],
} satisfies Record<string, Vista>;
type NomeVista = keyof typeof VISTAS;

// ---------- Os seis passos ----------
interface Passo {
  pergunta: string; opcoes: string[]; certa: number; resposta: string;
  /** trecho da linha do tempo, e quanto ele dura na tela (s). */ de: number; ate: number; volta: number;
  /** câmera: [fração do trecho, vista]. */ cam: [number, NomeVista][];
  falha?: { qual: Falha; botao: string; aviso: string };
}
const VOLTA = 5.6;
export const PASSOS: Passo[] = [
  { pergunta: 'Você aperta o botão. Por onde a força chega ao motor da moto?', opcoes: ['Por uma corrente', 'De engrenagem em engrenagem', 'Direto no eixo'], certa: 1,
    resposta: 'Pinhão, limitador, intermediária, engrenagem grande, travas, rotor e virabrequim.', de: 0.8, ate: 6.3, volta: VOLTA, cam: [[0, 'caminho']] },
  { pergunta: 'Três engrenagens no caminho. Para quê?', opcoes: ['Girar mais depressa', 'Trocar giro por força', 'Só alcançar o eixo'], certa: 1,
    resposta: `Cada par perde giro e ganha força: ${num(REDUCAO, 0)} voltas do motorzinho viram 1, com muito mais força.`, de: 2, ate: 7.6, volta: VOLTA, cam: [[0, 'trem']] },
  { pergunta: 'A engrenagem grande gira solta no eixo. Como ela agarra o rotor?', opcoes: ['Um pino entra num furo', 'Peças inclinadas se põem em pé', 'Um ímã puxa'], certa: 1,
    resposta: 'As travas ficam mais em pé e apertam as duas pistas: a engrenagem leva o rotor.', de: 0.6, ate: 3.4, volta: VOLTA, cam: [[0, 'corte'], [0.12, 'travas'], [0.62, 'travas'], [0.85, 'corte']] },
  { pergunta: 'O motor da moto pega e dispara. O motorzinho é arrastado?', opcoes: ['Sim, dispara junto', 'Não, algo solta', 'Ele desliga antes'], certa: 1,
    resposta: 'O rotor passa à frente, as travas deitam e sobra folga: a engrenagem não é arrastada.', de: 10.2, ate: 15.6, volta: VOLTA, cam: [[0, 'corte'], [0.14, 'travas'], [0.5, 'travas'], [0.66, 'corte']],
    falha: { qual: 'naoSolta', botao: 'E se a embreagem não soltar?', aviso: 'Ilustração: o motor da moto arrastaria o motorzinho a dezenas de milhares de voltas, e ele se estragaria.' } },
  { pergunta: 'O motor dá um tranco para trás. O que salva os dentes?', opcoes: ['Os dentes aguentam', 'Uma engrenagem que escorrega', 'Uma mola no rotor'], certa: 1,
    resposta: 'A roda do limitador escorrega sobre o centro: veja os riscos cor-de-rosa se separarem.', de: 7.6, ate: 9.6, volta: VOLTA, cam: [[0, 'limLargo'], [0.3, 'limitador']],
    falha: { qual: 'naoEscorrega', botao: 'E se ela não escorregar?', aviso: 'Ilustração: o tranco iria inteiro para os dentes, que podem quebrar.' } },
  { pergunta: 'Do que isso é feito?', opcoes: ['De poucas peças grandes', 'De muitas peças em fila', 'De um bloco só'], certa: 1,
    resposta: 'Elas saem em ordem de montagem, de fora para dentro. O motor de partida vem fechado.', de: 0, ate: 0, volta: 9, cam: [[0, 'geral'], [0.4, 'aberta'], [0.86, 'aberta'], [1, 'geral']] },
];
/** No passo 6, quanto está desmontado em cada fração da volta. */
const desmonte = (f: number) => (f < 0.82 ? suave((f - 0.04) / 0.5) : 1 - suave((f - 0.84) / 0.15));

// ---------- Peças: acabamento e cor de repouso ----------
const ACABAMENTO: [RegExp, Acabamento, string][] = [
  [/^motor_corpo/, 'escuro', '#2e333c'], [/^motor_anel/, 'plastico', '#17181b'], [/^motor_borne/, 'cobre', '#c47a45'], [/^motor_tampa/, 'fundido', '#c5c8cd'],
  [/^pinhao_motor|^lim_roda|^intermediaria/, 'aco', '#c3cad4'], [/^engrenagem/, 'aco', '#aeb6c2'], [/^lim_cubo/, 'aco', '#7f8896'], [/^lim_tampa/, 'aco', '#626b7a'], [/^lim_mola/, 'cobre', '#b8622f'],
  [/^marca/, 'plastico', '#e8186a'], [/^agulhas/, 'aco', '#8a62b8'], [/^trava/, 'aco', '#e9edf2'], [/^gaiola/, 'plastico', '#2f8a5c'], [/^corpo_embreagem/, 'escuro', '#6d7f9f'],
  [/^rotor$/, 'escuro', '#59616f'], [/^imas/, 'escuro', '#3a3f49'], [/^arruela_dentada/, 'latao', '#cfa843'], [/^parafuso|^arruela|^eixo/, 'aco', '#8d95a3'], [/^virabrequim/, 'aco', '#98a1af'], [/^carcaca/, 'fundido', '#a8b0bd'],
];
const DO_ROTOR = /^(rotor|imas|corpo_embreagem|gaiola|virabrequim|arruela_rotor|parafuso_rotor|arruela_dentada|parafuso_embreagem)$/;
const NO_CORTE = /^(virabrequim|engrenagem_embreagem|agulhas|trava|gaiola|corpo_embreagem|parafuso_embreagem)$/;
const NO_TREM = /^(motor_.*|pinhao_motor|lim_.*|marca_.*|intermediaria|engrenagem_embreagem|virabrequim|carcaca|eixo_.*)$/;

/** Caminho da força, na ordem: peças, instante em que a onda chega e o ponto (mm) por onde ela entra. */
const meio = (a: [number, number], b: [number, number], ra: number, rb: number): P3 => [a[0] + ((b[0] - a[0]) * ra) / (ra + rb), a[1] + ((b[1] - a[1]) * ra) / (ra + rb), -40];
const C_ML = meio(EIXOS.motor, EIXOS.lim, 5, 22.5), C_LI = meio(EIXOS.lim, EIXOS.inter, 16.25, 25), C_IE = meio(EIXOS.inter, EIXOS.crank, 14, 60);
interface Elo { re: RegExp; chega: number; dura: number; entra: P3; volta: P3; alcance: number }
const ELOS: Elo[] = [
  { re: /^pinhao_motor$/, chega: 1.3, dura: 0.35, entra: [EIXOS.motor[0], EIXOS.motor[1], -30], volta: C_ML, alcance: 14 },
  { re: /^lim_roda$/, chega: 1.65, dura: 0.55, entra: C_ML, volta: [EIXOS.lim[0], EIXOS.lim[1], -40], alcance: 48 },
  { re: /^lim_(cubo|tampa|mola)$/, chega: 2.2, dura: 0.45, entra: [EIXOS.lim[0], EIXOS.lim[1] + 16, -40], volta: C_LI, alcance: 34 },
  { re: /^intermediaria$/, chega: 2.65, dura: 0.55, entra: C_LI, volta: C_IE, alcance: 48 },
  { re: /^engrenagem_embreagem$/, chega: 3.2, dura: 0.8, entra: C_IE, volta: [0, 0, -30], alcance: 128 },
  { re: /^trava$/, chega: 4.0, dura: 0.45, entra: [0, 0, -30], volta: [0, 0, -30], alcance: 34 },
  { re: /^(corpo_embreagem|parafuso_embreagem)$/, chega: 4.4, dura: 0.45, entra: [0, 0, -30], volta: [0, 0, -30], alcance: 52 },
  { re: /^(rotor|imas)$/, chega: 4.8, dura: 0.45, entra: [0, 0, 0], volta: [0, 0, 0], alcance: 62 },
  { re: /^(virabrequim|parafuso_rotor|arruela_rotor)$/, chega: 5.2, dura: 0.4, entra: [0, 0, -40], volta: [0, 0, -40], alcance: 30 },
];

type Agora = Instante & { t: number };

export function montarF5Partida(el: HTMLElement) {
  const nav = h('p', { class: 'nota' }); nav.innerHTML = '<a href="#F5-ELET">← Elétrica no lugar</a>';
  el.append(nav, h('h2', {}, 'A partida por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 perguntas'; topo.append(convite); el.append(topo);
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); if (matchMedia('(max-width: 640px)').matches) palco.style.height = '560px';
  el.append(visual);

  // ---------- Cena ----------
  const est = estudio(palco), { cena, camera, ctl } = est;
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);
  interface Viva extends MaterialDeEstudio { vis: number; de: { p: THREE.Vector3; q: THREE.Quaternion; cor: THREE.Color; forca: number }; nome: string; i: number; m: THREE.Mesh; base: THREE.Color; elo?: Elo }
  const vivas: Viva[] = [];
  for (const a of ['motor', 'trem', 'rotor']) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/partida-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES[o.name]) return;
      const q = PARTES[o.name], [, acab, cor] = ACABAMENTO.find(([re]) => re.test(o.name)) ?? [/./, 'aco' as Acabamento, q.cor];
      for (let i = 0; i < (q.n ?? 1); i++) {
        const me = material(cor, acab, q.risco ?? 1), m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat);
        m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; cena.add(m);
        vivas.push({ ...me, vis: -1, de: { p: new THREE.Vector3(), q: new THREE.Quaternion(), cor: new THREE.Color(), forca: 0 }, nome: o.name, i, m, base: new THREE.Color(cor), elo: ELOS.find((e) => e.re.test(o.name)) });
      }
    });
  });

  // ---------- Sobre as peças: clarões nos contatos, nas travas e no que escorrega ----------
  const contatos = [C_ML, C_LI, C_IE].map((p) => { const s = clarao(LARANJA, 0.006); s.position.copy(V([p[0], p[1], -34])); cena.add(s); return s; });
  const apertos = Array.from({ length: 28 }, () => { const s = clarao(VERMELHO, 0.0024); cena.add(s); return s; });
  const atrito = Array.from({ length: 10 }, () => { const s = clarao(VERMELHO, 0.004); cena.add(s); return s; });

  // ---------- Estado ----------
  const estado = { t: E.botao, passo: 0, relogio: 0, tocando: true, livre: false, falha: 'nenhuma' as Falha, camSolta: false, quente: true, ex: 0, corte: false };
  const soltarCam = () => { estado.camSolta = true; };
  est.renderer.domElement.addEventListener('pointerdown', soltarCam); est.renderer.domElement.addEventListener('wheel', soltarCam, { passive: true });

  // ---------- Deslize: ao trocar de passo, tudo sai de onde está ----------
  const DESLIZE = 1.5;   // s
  const ida = { u: 1, pos: new THREE.Vector3(), alvo: new THREE.Vector3(), up: new THREE.Vector3() };
  let corteF = 0;        // 0 = inteiro, 1 = cortado: o plano de corte avança e recua
  const deslizar = () => {
    if (!vivas.length || estado.quente) return;   // na primeira abertura não há de onde sair
    for (const v of vivas) { v.m.matrix.decompose(v.de.p, v.de.q, escala); v.de.cor.copy(v.mat.color); v.de.forca = v.onda.forca; }
    ida.u = 0; ida.pos.copy(camera.position); ida.alvo.copy(ctl.target); ida.up.copy(camera.up);
  };
  const escala = new THREE.Vector3(), pos1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1);

  // ---------- Controles: a linha do tempo é o primeiro ----------
  const botao = (rot: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = rot; b.style.cssText = 'padding:7px 12px;border-radius:8px;border:1px solid var(--linha);background:var(--papel);color:var(--tinta);font:inherit;cursor:pointer'; b.addEventListener('click', f); return b; };
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input');
  Object.assign(tempo, { type: 'range', min: '0', max: String(DURA), step: '0.01' }); rotTempo.append(h('span', {}, 'Linha do tempo: arraste'), saidaTempo, tempo);
  tempo.addEventListener('input', () => { estado.t = Number(tempo.value); estado.tocando = false; tocar.textContent = 'Tocar'; });
  const marcos = h('div'); marcos.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
  for (const [rot, t] of [['dedo no botão', E.botao], ['prende', E.prende + 0.6], ['tranco', E.tranco + 0.4], ['o motor pega', E.pegou + 0.3], ['solta', E.solta + 0.6], ['botão solto', E.largou + 1]] as const)
    marcos.append(botao(rot, () => { estado.t = t; estado.tocando = false; tocar.textContent = 'Tocar'; }));
  const tocar = botao('Pausar', () => { estado.tocando = !estado.tocando; tocar.textContent = estado.tocando ? 'Pausar' : 'Tocar'; });
  const eSe = botao('', () => { const f = PASSOS[estado.passo].falha!; deslizar(); estado.falha = estado.falha === f.qual ? 'nenhuma' : f.qual; rotuloSe(); reiniciar(); });
  const rotuloSe = () => { const f = PASSOS[estado.passo].falha; eSe.hidden = !f || estado.livre; if (f) eSe.textContent = estado.falha === f.qual ? 'Voltar ao normal' : f.botao; };
  const linha = h('div'); linha.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between'; linha.append(tocar, eSe);
  const extra = h('div'); extra.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center';
  const marca = (rot: string, f: (v: boolean) => void) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.addEventListener('change', () => { deslizar(); estado.camSolta = false; f(i.checked); }); lab.append(i, h('span', {}, rot)); extra.append(lab); return i; };
  const chEx = marca('Tudo separado', (v) => { estado.ex = v ? 1 : 0; if (v) { estado.corte = false; chCorte.checked = false; } });
  const chCorte = marca('Embreagem em corte', (v) => { estado.corte = v; if (v) { estado.ex = 0; chEx.checked = false; } });
  const frase = h('p', { class: 'frase' });
  comando.append(rotTempo, linha, marcos, extra, frase);
  const reiniciar = () => { estado.relogio = 0; estado.tocando = true; estado.camSolta = false; tocar.textContent = 'Pausar'; };

  // ---------- Cartões (fora das capturas) e legenda (último filho) ----------
  const cartao = h('div'), legenda = h('div');
  cartao.style.cssText = 'grid-column:1/-1;padding:3px 10px;font-variant-numeric:tabular-nums'; legenda.style.cssText = 'grid-column:1/-1;font-size:0.72rem;padding:3px 8px'; giros.append(cartao, legenda); giros.style.gap = '5px';
  const bola = (c: string) => `<span style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c};margin:0 4px 0 8px;vertical-align:-1px"></span>`;
  const chaves = h('div'), barra = h('div'), marcha = h('i');
  barra.style.cssText = 'height:3px;margin-top:3px;background:var(--linha);border-radius:2px;overflow:hidden'; marcha.style.cssText = 'display:block;height:100%;background:var(--suave)'; barra.append(marcha); legenda.append(chaves, barra);
  chaves.innerHTML = `${bola(LARANJA)}força do motor de partida${bola(AZUL)}giro do motor da moto${bola(CINZA)}sem força`;

  // ---------- Botão de partida, nomes e medidores ----------
  const dedo = h('div'); dedo.style.cssText = 'position:absolute;left:8px;bottom:64px;padding:2px 8px 2px 2px;border-radius:20px;background:var(--papel);display:flex;align-items:center;gap:7px;font-size:0.72rem;color:var(--suave)';
  const bot = h('i'); bot.style.cssText = 'width:26px;height:26px;border-radius:50%;border:3px solid var(--suave);transition:transform .15s, background .15s'; dedo.append(bot, h('b', {}, 'botão de partida')); rotulos.append(dedo);
  /** `em`: ponto (mm) a partir do eixo da peça. */
  interface Nome { t: string; curto?: string; peca: string; em: P3 }
  const n = (t: string, peca: string, x: number, y: number, z: number, curto?: string): Nome => ({ t, peca, em: [x, y, z], curto });
  const N = {
    motor: n('Motor de partida', 'motor_corpo', 6, 20, -90, 'Motor de partida'), pinhao: n('Pinhão do motor de partida', 'pinhao_motor', 0, 5, -30), lim: n('Limitador de torque', 'lim_roda', 16, 10, -40, 'Limitador'),
    inter: n('Engrenagem intermediária', 'intermediaria', -22, -9, -47, 'Intermediária'), eng: n('Engrenagem da embreagem', 'engrenagem_embreagem', 50, 30, -40), travas: n('Travas', 'gaiola', 0, 26, -30, 'Travas'),
    rotor: n('Rotor (preso ao virabrequim)', 'rotor', -40, 37, 15, 'Rotor'), vira: n('Virabrequim', 'virabrequim', 3, 3, -9, 'Virabrequim'),
    trava: n('Trava (são 14)', 'gaiola', -1, 26, -31, 'Trava'), fora: n('Corpo preso ao rotor (pista de fora)', 'corpo_embreagem', -25.5, 25.5, -31.7, 'Pista de fora'), miolo: n('Miolo da engrenagem (pista de dentro)', 'engrenagem_embreagem', 14, 11.5, -31.7, 'Pista de dentro'),
    roda: n('Roda de fora', 'lim_roda', -18, 8, -40, 'Roda de fora'), centro: n('Centro com pinhão', 'lim_tampa', -10.6, 5.7, -38.6, 'Centro'), anel: n('Anel de atrito (suposto)', 'lim_mola', 0, -12.5, -41, 'Anel de atrito'),
    corpo: n('Corpo da embreagem', 'corpo_embreagem', 0, -50, -27, 'Corpo'), agulhas: n('Agulhas', 'agulhas', 14.5, -3, -36), gaiola: n('Travas e gaiola', 'gaiola', 0, 29, -37, 'Travas'), paraf: n('Parafusos', 'parafuso_embreagem', 34, -15, -20),
  };
  const NOMES: Nome[][] = [
    [N.motor, N.pinhao, N.lim, N.inter, N.eng, N.travas, N.rotor, N.vira], [N.motor, N.pinhao, N.lim, N.inter, N.eng, N.vira],
    [N.trava, N.fora, N.miolo, N.vira], [N.trava, N.fora, N.miolo, N.vira], [N.roda, N.centro, N.anel, N.pinhao, N.inter],
    [N.motor, N.lim, N.inter, N.eng, N.agulhas, N.gaiola, N.corpo, N.paraf, N.rotor, N.vira],
  ];
  const spans = new Map<Nome, HTMLElement>(); for (const x of Object.values(N)) { const d = h('span', {}, x.t); d.style.display = 'none'; rotulos.append(d); spans.set(x, d); }
  const tracar = chamadas(palco), tracos = palco.querySelector('svg.chamadas')!;
  /** Medidores do passo 2: em cada eixo, quantas voltas (para 1 do virabrequim) e quanta força de giro. */
  const R2 = DENTES.embreagem / DENTES.interPinhao, R1 = R2 * (DENTES.interGrande / DENTES.limPinhao);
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
  const medidores = ([[EIXOS.motor, -30, REDUCAO, 2.2, 34], [EIXOS.lim, -40, R1, 2.8, -36], [EIXOS.inter, -40, R2, 3.4, 38], [EIXOS.crank, -30, 1, 4.2, 34]] as const).map(([c, z, voltas, quando, r]) => {
    const { d } = caixa([['giro', '#7a63c9', Math.max(3, (voltas / REDUCAO) * 80)], ['força', LARANJA, Math.max(3, (1 / voltas) * 80)]]);
    return { d, c, z, r, quando };
  });

  // No corte, uma barra de giro em cada lado da embreagem: a engrenagem e o corpo preso ao rotor.
  const giroLados = [[52, -38, false], [45, 218, true]].map(([raio, graus, doRotor]) => {
    const { d, barras: [i] } = caixa([['giro', '#7a63c9', 0]]);
    const a = ((graus as number) * Math.PI) / 180;
    return { d, i, p: V([(raio as number) * Math.cos(a), (raio as number) * Math.sin(a), -30]), doRotor: doRotor as boolean };
  });

  // ---------- Câmera ----------
  const faixa = () => (palco.clientWidth >= 600 ? 8 : 70), baixo = () => giros.offsetHeight + 12;
  const livre = () => Math.max(0.4, (palco.clientHeight - faixa() - baixo()) / Math.max(1, palco.clientHeight));
  const doVista = (v: Vista) => {
    const asp = palco.clientWidth / Math.max(1, palco.clientHeight), [a, d, lg, al, up] = v, deitado = up && palco.clientWidth >= 600, larg = up && !deitado ? al * 1.1 : lg, alt = up && !deitado ? lg : al, tg = Math.tan((15 * Math.PI) / 180);
    const util = palco.clientWidth >= 600 ? 1 : 0.86;
    const dist = Math.max(larg / (2 * tg * asp * util), alt / (2 * tg * livre())), alvo = V(a);
    return { alvo, pos: alvo.clone().add(new THREE.Vector3(...d).normalize().multiplyScalar(dist / 1000)), up: deitado ? new THREE.Vector3(up[0], up[1], 0) : new THREE.Vector3(0, 1, 0) };
  };
  const camEm = (cam: Passo['cam'], f: number) => {
    let i = 0; while (i < cam.length - 1 && f >= cam[i + 1][0]) i++;
    const a = doVista(VISTAS[cam[i][1]] as Vista);
    if (i === cam.length - 1) return a;
    const b = doVista(VISTAS[cam[i + 1][1]] as Vista), dur = cam[i + 1][0] - cam[i][0];
    const u = suave((f - cam[i][0]) / dur);
    return { alvo: a.alvo.lerp(b.alvo, u), pos: a.pos.lerp(b.pos, u), up: a.up.lerp(b.up, u).normalize() };
  };

  // ---------- Quadro: tudo sai do instante ----------
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), T = new THREE.Matrix4(), eixoZ = new THREE.Vector3(0, 0, 1), pa = new THREE.Vector3();
  const FATIA = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.0317)], QUARTO = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)];
  const corAux = new THREE.Color(), cLar = new THREE.Color(LARANJA), cAzul = new THREE.Color(AZUL), cVer = new THREE.Color(VERMELHO), cCinza = new THREE.Color(CINZA);
  /** O que está em cena: passo (ou modo livre), com corte, explodida e peças escondidas. */
  function modo(f: number) {
    const p = estado.livre ? -1 : estado.passo;
    const corte = p === -1 ? estado.corte : (p === 2 || (p === 3 && estado.falha === 'nenhuma'));
    const u = p === -1 ? estado.ex : p === 5 ? desmonte(f) : 0;
    return { p, corte, u };
  }
  /** Se a peça aparece neste passo (quem sai ou entra esmaece, no laço do quadro). */
  const mostra = (nome: string, { p, corte, u }: ReturnType<typeof modo>) => !(corte && !NO_CORTE.test(nome)) && !(p === 1 && !NO_TREM.test(nome)) && !(p === 4 && !(NO_TREM.test(nome) && !/carcaca/.test(nome))) && !(u > 0.01 && /carcaca|eixo_/.test(nome));
  function vestir(v: Viva, s: Agora, mo: ReturnType<typeof modo>) {
    const { nome, mat, onda, base } = v, { p, corte, u } = mo;
    corAux.copy(base); onda.forca = 0;
    const exploindo = u > 0.01;
    const doRotor = DO_ROTOR.test(nome) || (nome === 'trava' && s.pegou);
    // A força do motor de partida: chega a cada elo num instante e fica correndo por ele enquanto há força.
    const levando = !exploindo && s.rpmEng > 1 && (!s.pegou || s.g.inclina <= 14.5);
    const falhou = estado.falha !== 'nenhuma' && (estado.falha === 'naoSolta' ? s.pegou : s.t >= E.tranco && s.t < E.pegou);
    const elo = v.elo;
    if (elo && !exploindo) {
      const frente = (elo.alcance / 1000) * suave((s.t - elo.chega) / elo.dura);
      const doMotorzinho = !elo.re.test('engrenagem_embreagem') && /pinhao_motor|^lim|intermediaria/.test(nome);
      if (s.tranco && !/pinhao_motor|lim_roda/.test(nome)) {                  // no tranco a força vem de trás
        onda.entra.copy(V(elo.volta)); onda.frente = (elo.alcance / 1000) * suave((s.t - E.tranco - (/virabrequim|rotor|imas|corpo|trava/.test(nome) ? 0 : /engrenagem/.test(nome) ? 0.05 : /inter/.test(nome) ? 0.12 : 0.18)) / 0.15);
        onda.cor.copy(cAzul); onda.forca = 1;
      } else if (levando || (doMotorzinho && s.rpmMotor > 1) || s.tranco) {
        onda.entra.copy(V(elo.entra)); onda.frente = frente; onda.cor.copy(levando || s.tranco ? cLar : cCinza); onda.forca = levando || s.tranco ? (nome === 'trava' || (p === 4 && /^lim_(cubo|tampa)$/.test(nome)) ? 0.45 : 0.9) : 0;
      }
      if (s.pegou && doRotor && nome !== 'trava' && s.rpmRotor > 0) { onda.entra.set(0, 0, 0); onda.frente = 0.07 * suave((s.t - E.pegou) / 0.5); onda.cor.copy(cAzul); onda.forca = 0.8; }
      if (falhou && (estado.falha === 'naoSolta' || /pinhao_motor|lim_|intermediaria/.test(nome)) && nome !== 'virabrequim') { onda.cor.copy(cVer); onda.forca = 0.75 + 0.25 * Math.sin(s.t * 18); onda.frente = 0.2; }
    }
    if (s.tranco && !exploindo && /^(lim_cubo|lim_tampa|intermediaria)$/.test(nome)) corAux.lerp(cAzul, 0.85);
    if (nome === 'trava' && !exploindo) corAux.set(s.g.inclina < 16 && s.rpmEng !== 0 ? '#ffc14a' : '#e9edf2');
    if (/^motor_/.test(nome) && estado.falha === 'naoSolta' && s.pegou) corAux.lerp(cVer, 0.6 + 0.3 * Math.sin(s.t * 14));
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
      if (/^(corpo_embreagem|virabrequim|parafuso_embreagem)$/.test(nome)) { const c = s.rpmRotor <= 1 ? cCinza : s.pegou || s.tranco ? cAzul : cLar; (mat.userData.secao as THREE.Color).copy(c).lerp(new THREE.Color(0xffffff), 0.1); mat.color.copy(base).lerp(c, 0.55); onda.forca *= 0.35; }
    }
    if (falhou && estado.falha === 'naoSolta' && corte === false && nome === 'engrenagem_embreagem') mat.color.lerp(cVer, 0.5);
    op *= v.vis;
    v.m.visible = v.vis > 0.02;
    const transp = op < 0.999;
    if (mat.transparent !== transp) { mat.transparent = transp; mat.needsUpdate = true; }
    mat.opacity = op; mat.depthWrite = !transp; v.m.renderOrder = transp ? 5 : 0; if (v.vis > 0.6 && op > 0.6) mat.depthWrite = true; v.m.castShadow = !transp;
    const planos = corteF > 0.001 && NO_CORTE.test(nome) ? FATIA : p === -1 && u === 0 && /^(rotor|imas|corpo_embreagem|gaiola)$/.test(nome) ? QUARTO : null;
    if ((mat.clippingPlanes?.length ?? 0) !== (planos?.length ?? 0)) mat.needsUpdate = true;
    cortar(mat, planos); comCorte(mat, !!planos); if (corte) mat.clipIntersection = false;
  }

  function nomear(w: number, hh: number, s: Agora, mo: ReturnType<typeof modo>, f: number) {
    const lista: Chamada[] = [], quais = NOMES[mo.p < 0 ? (mo.u > 0.5 ? 5 : mo.corte ? 2 : 0) : mo.p === 3 && !mo.corte ? 0 : mo.p];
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
        const todas = Array.from({ length: 14 }, (_, i) => (pose('trava', i, s.g).a * Math.PI) / 180), a = todas.reduce((m, t) => (Math.sin(t) > Math.sin(m) ? t : m));
        ax = 26 * Math.cos(a); ay = 26 * Math.sin(a);
      } else if (x.peca === 'lim_tampa' || x.peca === 'parafuso_embreagem') {
        const po = pose(x.peca, 0, s.g), a = (po.a * Math.PI) / 180;
        if (x.peca === 'parafuso_embreagem') { ax = po.fora[0] * Math.cos(a); ay = po.fora[0] * Math.sin(a); }
        else { ax = Math.cos(a) * x.em[0] - Math.sin(a) * x.em[1]; ay = Math.sin(a) * x.em[0] + Math.cos(a) * x.em[1]; }
      }
      pa.copy(V([e[0] + ax, e[1] + ay, x.em[2] + q.ex * (mo.u > 0 ? saida(x.peca, mo.u) : 0)])).project(camera);
      const px = ((pa.x + 1) / 2) * w, py = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || px < 4 || px > w - 4 || py < 4 || py > hh - baixo()) continue;
      d.style.display = ''; lista.push({ el: d, x: px, y: py });
    }
    if (w < 600) { tracar(lista, w); return; }
    const fundo = hh - baixo() - 62, ord = [...lista].sort((a, b) => a.x - b.x), esq = ord.slice(0, Math.ceil(ord.length / 2)); let marcas = '';
    for (const [lado, itens] of [[0, esq], [1, ord.slice(esq.length)]] as const) {
      const porY = [...itens].sort((a, b) => a.y - b.y); let antes = -20;
      const ys = porY.map((c) => (antes = Math.max(c.y - 10, antes + 26, 8))); let teto = fundo;
      for (let i = ys.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], teto); teto = ys[i] - 26; }
      porY.forEach((c, i) => {
        const lw = c.el.offsetWidth, x0 = lado ? w - lw - 8 : 8, x1 = lado ? x0 : x0 + lw, y = ys[i] + 9;
        c.el.style.transform = `translate(${x0}px, ${ys[i].toFixed(1)}px)`;
        marcas += `<line x1="${x1}" y1="${y.toFixed(1)}" x2="${c.x.toFixed(1)}" y2="${c.y.toFixed(1)}"/><circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3"/>`;
      });
    }
    tracos.innerHTML = marcas;
  }

  let t0 = performance.now(), alturaLeg = 0;
  function quadro(agora: number) {
    if (!el.isConnected) { est.descartar(); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora;
    const mudou = est.medir(), w = palco.clientWidth, hh = palco.clientHeight;
    const passo = PASSOS[estado.passo];
    // Relógio do passo (dá voltas) ou da história inteira, no modo livre.
    ida.u = Math.min(1, ida.u + dt / DESLIZE);
    const indo = ida.u < 1, k = suave(ida.u);
    let f = 0;
    if (estado.livre) { if (estado.tocando) estado.t = (estado.t + dt) % DURA; }
    else {
      if (estado.tocando && !indo) { estado.relogio = (estado.relogio + dt) % (passo.volta + 0.4); }
      f = Math.min(1, estado.relogio / passo.volta);
      if (passo.ate > passo.de) {
        if (estado.tocando) estado.t = passo.de + (passo.ate - passo.de) * f;
        else f = Math.max(0, Math.min(1, (estado.t - passo.de) / (passo.ate - passo.de)));
      } else if (estado.tocando) estado.t = 0;
    }
    const s = { ...instante(estado.t, estado.falha), t: estado.t }, mo = modo(f);
    corteF = indo || (corteF > 0 && corteF < 1) ? Math.max(0, Math.min(1, corteF + (mo.corte ? dt : -dt) / DESLIZE)) : mo.corte ? 1 : 0;
    FATIA[0].constant = 0.05 + (-0.0317 - 0.05) * suave(corteF);
    for (const v of vivas) {
      const q = pose(v.nome, v.i, s.g, mo.u > 0 ? saida(v.nome, mo.u) : 0);
      M.makeTranslation(q.o[0] / 1000, q.o[1] / 1000, q.o[2] / 1000).multiply(R.makeRotationAxis(eixoZ, (q.a * Math.PI) / 180)).multiply(T.makeTranslation((q.fora[0] + q.pivo[0]) / 1000, (q.fora[1] + q.pivo[1]) / 1000, 0))
        .multiply(R.makeRotationAxis(eixoZ, (q.tau * Math.PI) / 180)).multiply(T.makeTranslation(-q.pivo[0] / 1000, -q.pivo[1] / 1000, 0));
      if (indo) { M.decompose(pos1, q1, escala); M.compose(pos1.lerpVectors(v.de.p, pos1, k), q1.slerp(v.de.q, 1 - k), um); }
      v.m.matrix.copy(M); v.m.matrixWorldNeedsUpdate = true;
      const quer = mostra(v.nome, mo) ? 1 : 0;
      v.vis = v.vis < 0 || estado.quente ? quer : Math.max(0, Math.min(1, v.vis + (quer ? dt : -dt) / (DESLIZE * 0.6)));
      vestir(v, s, mo);
      if (indo) { corAux.copy(v.mat.color); v.mat.color.lerpColors(v.de.cor, corAux, k); v.onda.forca = v.de.forca + (v.onda.forca - v.de.forca) * k; }
    }

    const g = s.g, junto = mo.u < 0.01 && !indo;
    // Contatos entre dentes: acendem quando a força passa por eles.
    contatos.forEach((c, i) => {
      const chega = [1.65, 2.65, 3.2][i];
      const vale = junto && !mo.corte && (s.tranco || (s.rpmEng > 1 && (!s.pegou || s.g.inclina <= 14.5) && s.t > chega));
      c.visible = vale || (junto && !mo.corte && estado.falha === 'naoEscorrega' && s.tranco);
      (c.material as THREE.SpriteMaterial).rotation = s.t * 6;
      c.scale.setScalar(estado.falha === 'naoEscorrega' && s.tranco ? 0.036 + 0.008 * Math.sin(s.t * 40) : 0.009 + 0.003 * Math.sin(s.t * 12 - i * 2) + 0.012 * Math.max(0, 1 - Math.abs(s.t - chega) / 0.3));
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

    // Câmera: voa com o passo, a menos que a pessoa tenha pegado o desenho.
    if (!estado.camSolta) {
      const c = estado.livre ? doVista(VISTAS[estado.ex ? 'aberta' : estado.corte ? 'corte' : 'geral'] as Vista)
        : camEm(estado.falha === 'naoSolta' ? [[0, 'geral']] : passo.cam, f);
      if (indo && !estado.quente) {
        const v0 = ida.pos.clone().sub(ida.alvo), v1 = c.pos.clone().sub(c.alvo), r = v0.length() + (v1.length() - v0.length()) * k;
        const giro = new THREE.Quaternion().setFromUnitVectors(v0.clone().normalize(), v1.clone().normalize());
        ctl.target.lerpVectors(ida.alvo, c.alvo, k);
        camera.position.copy(v0.normalize().applyQuaternion(new THREE.Quaternion().slerp(giro, k)).multiplyScalar(r)).add(ctl.target);
        camera.up.lerpVectors(ida.up, c.up, k).normalize();
      } else {
        const a = mudou || estado.quente ? 1 : Math.min(1, dt * 6);
        ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.lerp(c.up, a).normalize(); if (vivas.length) estado.quente = false;
      }
    }
    camera.setViewOffset(w, hh, 0, (baixo() - faixa()) / 2, w, hh); ctl.update(); camera.updateMatrixWorld();

    // Interface por cima.
    const apertado = s.botao && mo.p !== 5;
    bot.style.background = apertado ? LARANJA : 'transparent'; bot.style.borderColor = apertado ? LARANJA : 'var(--suave)'; bot.style.transform = apertado ? 'scale(0.82)' : 'none';
    dedo.hidden = mo.p === 5; if (alturaLeg !== giros.offsetHeight) { alturaLeg = giros.offsetHeight; dedo.style.bottom = `${alturaLeg + 14}px`; }
    medidores.forEach((m) => {
      const vis = mo.p === 1 && s.t > m.quando; m.d.style.display = vis ? '' : 'none'; if (!vis) return;
      const deitado = w >= 600, bx = deitado ? -DEITADO[0] : 0.9, by = deitado ? -DEITADO[1] : -0.45;
      pa.copy(V([m.c[0] + bx * m.r, m.c[1] + by * m.r, m.z])).project(camera);
      m.d.style.transform = `translate(${Math.max(2, Math.min(w - 138, ((pa.x + 1) / 2) * w - 68)).toFixed(0)}px, ${(((1 - pa.y) / 2) * hh - (m.r < 0 ? m.d.offsetHeight : 4)).toFixed(0)}px) scale(${(Math.min(1, (s.t - m.quando) * 4) * (w < 600 ? 0.75 : 1)).toFixed(2)})`;
      m.d.style.transformOrigin = 'top center';
    });
    giroLados.forEach((m) => {
      const rpm = Math.abs(m.doRotor ? s.rpmRotor : s.rpmEng), perto = !estado.livre && f > 0.1 && f < (mo.p === 2 ? 0.82 : 0.63);
      const vis = mo.corte && !perto; m.d.style.display = vis ? '' : 'none'; if (!vis) return;
      pa.copy(m.p).project(camera);
      m.i.style.width = `${Math.max(rpm ? 4 : 0, (rpm / 2200) * 80).toFixed(0)}px`;
      m.d.style.transform = `translate(${(((pa.x + 1) / 2) * w - 68).toFixed(0)}px, ${(((1 - pa.y) / 2) * hh - 12).toFixed(0)}px) scale(${w < 600 ? 0.75 : 1})`;
    });
    nomear(w, hh, s, mo, f);
    for (const d of [tracos as SVGElement, ...spans.values(), ...medidores.map((m) => m.d), ...giroLados.map((m) => m.d)]) d.style.opacity = ida.u < 0.85 ? '0' : '1';
    marcha.style.width = `${((estado.livre ? estado.t / DURA : f) * 100).toFixed(1)}%`;
    if (estado.tocando) tempo.value = estado.t.toFixed(2);
    const arred = (x: number) => num(Math.round(x / 10) * 10, 0);
    const nomeT = mo.p === 5 ? 'peças' : s.t < E.botao ? 'parado' : s.tranco ? 'tranco' : s.t < E.pegou ? (s.presa ? 'partindo' : 'botão apertado') : s.t < E.largou ? 'o motor pegou' : 'botão solto';
    saidaTempo.textContent = nomeT;
    const txt = `Motor de partida <b>${arred(Math.abs(s.rpmMotor))}</b> · virabrequim <b>${arred(Math.abs(s.rpmRotor))}</b> voltas/min (supostos) · ${LENTA}× mais devagar`;
    if (cartao.dataset.v !== txt) { cartao.dataset.v = txt; cartao.innerHTML = txt; }
    const aviso = !estado.livre && estado.falha !== 'nenhuma' ? passo.falha!.aviso : '';
    if (frase.textContent !== aviso) frase.textContent = aviso;
    est.desenhar();
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio em perguntas ----------
  const irPara = (i: number) => {
    deslizar();
    Object.assign(estado, { passo: i, livre: false, falha: 'nenhuma', ex: 0, corte: false, t: PASSOS[i].de }); chEx.checked = chCorte.checked = false; extra.hidden = true; rotuloSe(); reiniciar();
  };
  const volta = passeio(PASSOS.map((p, i) => ({
    titulo: p.pergunta,
    texto: p.opcoes.map((o, k) => `<button type="button" data-r="${k}" style="margin:2px 6px 2px 0;padding:7px 12px;border-radius:18px;border:1px solid var(--linha);background:var(--papel);color:var(--tinta);font:inherit;cursor:pointer">${o}</button>`).join(''),
    fazer: () => irPara(i),
  })), () => { deslizar(); estado.livre = true; estado.falha = 'nenhuma'; extra.hidden = false; rotuloSe(); reiniciar(); estado.t = 0; });
  volta.el.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest('button[data-r]') as HTMLElement | null; if (!b) return;
    const p = PASSOS[estado.passo], ok = Number(b.dataset.r) === p.certa, alvo = b.parentElement!;
    alvo.innerHTML = `<b style="color:${ok ? 'var(--ok)' : 'var(--erro)'}">${ok ? 'Isso.' : 'Não é bem isso.'}</b> ${p.resposta}`;
    reiniciar(); palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  const cotas = h('details', { class: 'fatos' });
  cotas.innerHTML = `<summary>Medidas e de onde vieram</summary><ul>${COTAS.map((c) => `<li>${c.o}: <b>${c.valor}</b> (${c.origem})</li>`).join('')}</ul><p class="nota">Peças modeladas a partir de fotos e desenhos do manual e do catálogo. <strong>Nada foi medido na moto</strong>. Os "e se" são ilustração, não ensaio.</p>`;
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/eletrica.motor_partida">motor de partida</a>, <a href="#CAT/p23.6">engrenagem da embreagem</a>, <a href="#CAT/p23.9">corpo da embreagem</a>. Veja também <a href="#F5-ELET/dentro">o alternador por dentro</a>.';
  visual.append(palco, volta.el, comando, cotas, liga);
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  requestAnimationFrame(quadro);
  volta.comecar();
}
