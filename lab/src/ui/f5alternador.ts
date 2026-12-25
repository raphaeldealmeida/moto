// O alternador por dentro (P56): a aula acontece dentro da moto translúcida, num movimento de câmera só, da moto até uma bobina.
// Uma linha do tempo (elet-viva2.ts), peças e fios no lugar deles (elet-moto.ts) e a corrente como na partida: a peça e o fio acendem.
// Três cores, uma para cada coisa: laranja, corrente do alternador; azul, corrente da bateria; roxo, magnetismo.
// A versão anterior (P46) está no git, até 25/12/2026. Esboços aprovados pelo dono: docs/lotes/esbocos-alternador/esbocos.html.
import * as THREE from 'three';
import { GIRO_MAX, GIRO_MIN, type P3 } from '../pecas/elet-viva';
import { instante, poseAberta, ritmo, type Controles, type FalhaElet, type Historia, type InstanteElet } from '../pecas/elet-viva2';
import { MOTO } from '../pecas/elet-moto';
import { suave } from '../pecas/partida-viva2';
import { h, num } from './comum';
import { arco, deslize, type Olhar } from './deslize';
import { cenaAlternador, V } from './eletrica/alt-cena';
import { A, AVANCO, LEG, LIVRE, MARCOS_BOBINA, NOMES, PASSOS, verm, VISTAS, VREG, type NomeVista, type Painel, type Ver, type VistaAlt } from './eletrica/alt-passos';
import { apoioDoAlternador } from './eletrica/apoio-alt';
import { botao, linha, marca, slider } from './eletrica/controles';
import { disposicao } from './eletrica/disposicao';
import { criarGraficos } from './eletrica/graficos';
import { criarMedidores } from './eletrica/medidores';
import { nasMargens } from './eletrica/nomes';
import { estudio } from './estudio';
import { chamadas, passeio, type Chamada } from './mecanismo';
import { motoFantasma } from './moto-fantasma';

const G = Math.PI / 180;

export function montarF5Alternador(el: HTMLElement) {
  el.append(h('h2', {}, 'Alternador por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 perguntas';
  const outras = h('span', { class: 'nota' }); outras.innerHTML = 'Veja também <a href="#F5-ELET">a elétrica na moto inteira</a> e <a href="#F5-ELET/nova/dentro">a página nova, com tudo junto</a>.'; topo.append(convite, outras); el.append(topo);
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), pe = h('div', { class: 'alt-pe' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, pe); el.append(visual);

  // ---------- Cena (metros; a moto vista do lado esquerdo: frente à esquerda da tela) ----------
  const est = estudio(palco, { chao: MOTO[1] / 1000, perto: 0.012, pisoFundo: false, sombraMeia: 0.9, sombraCentro: [0.1, -0.1, 0] }), { cena, camera, ctl } = est;
  const moto = motoFantasma(cena, V(MOTO), Math.PI); moto.janela = 0.09;
  const viva = cenaAlternador(est), { vivas } = viva;

  // ---------- Estado ----------
  const estado = { t: 0, teta0: 0, passo: 0, livre: false, guiado: true, tocando: true, historia: 'onda' as Historia, rpm: 4000, farol: true, ventoinha: true, falha: 'nenhuma' as FalhaElet, ver: 'tudo' as Ver, vista: 'moto' as NomeVista, painel: undefined as Painel | undefined, ex: 0, exAlvo: 0, nomes: true, camSolta: false, quente: true, ate: null as number | null };
  const controles = (): Controles => ({ historia: estado.historia, rpm: estado.rpm, farol: estado.farol, ventoinha: estado.ventoinha, falha: estado.falha, demora: estado.guiado && estado.historia === 'onda' ? PASSOS[estado.passo].demora : undefined, teta0: estado.teta0 });
  const soltarCam = () => { estado.camSolta = true; }; est.renderer.domElement.addEventListener('pointerdown', soltarCam); est.renderer.domElement.addEventListener('wheel', soltarCam, { passive: true });

  const ida = deslize(camera, ctl); let agora_: InstanteElet = instante(0, controles());
  /** Números da tela na saída de uma troca: as barras andam até o valor novo. */
  let saiu = { rpm: 4000, alternador: 0, consumo: 0, saldo: 0, vazio: 0, saida: 0 }, tela = { ...saiu }; const desvio = { x: 0, y: 0, dx: 0, dy: 0 };
  let saiuAberto = false;   // os fios só voltam quando o alternador já fechou
  const deslizar = () => { if (!vivas.length || estado.quente) return; ida.guardar(vivas); saiuAberto = Math.max(agora_.abre, estado.ex) > 0.05; saiu = { ...tela }; desvio.dx = desvio.x; desvio.dy = desvio.y; };   // na primeira abertura não há de onde sair
  /** Troca de história sem mexer no rotor: o ângulo de agora vira o ponto de partida. `fase`: acerta `t` com o ímã que está na frente (até 30 graus, percorridos na troca). */
  const contar = (historia: Historia, t: number, fase: boolean) => {
    const teta = agora_.teta; estado.historia = historia; estado.t = t; estado.teta0 = 0; estado.ate = null;
    const t0 = teta - instante(t, controles()).teta, passo = 60 * G; estado.teta0 = fase ? Math.round(t0 / passo) * passo : t0;
  };

  // ---------- Disposição (P57) e controles: a linha do tempo é o primeiro ----------
  const mexer = h('details', { class: 'alt-mexer' }) as HTMLDetailsElement; mexer.append(h('summary', {}, 'Mexer sozinho'), comando); mexer.open = matchMedia('(min-width: 760px)').matches;
  const l0 = h('div', { class: 'alt-tempo' }), aba = h('span', { class: 'alt-aba' }), disp = disposicao(el, aba, { lugarDoBotao: l0, aoAbrirControles: () => { mexer.open = true; } }), { tela: tela_, colCena, linhaT, painel, cab, miolo, cheiaB, recolher, reserva, reservar, rotulos: rotulos_ } = disp;
  const tocarOuNao = (x: boolean) => { estado.tocando = x; tocar.textContent = x ? 'Pausar' : 'Tocar'; poeGirar(x); };
  const barraDe = () => (estado.livre || !estado.guiado ? 1 : PASSOS[estado.passo].barra);
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input'); Object.assign(tempo, { type: 'range', min: '0', max: '1', step: '0.001' }); rotTempo.append(h('span', {}, 'Linha do tempo: arraste'), saidaTempo, tempo);
  tempo.addEventListener('input', () => { const b = barraDe(); estado.ate = null; estado.t = Math.floor(estado.t / b) * b + Math.min(0.9999, Number(tempo.value)) * b; tocarOuNao(false); });
  const marcos = linha(), poeMarcos = () => {
    marcos.replaceChildren(); const p = PASSOS[estado.passo], onde: [string, number][] = estado.livre ? (estado.ver === 'regulador' || estado.ver === 'diodos' ? [] : MARCOS_BOBINA) : p.marcos, hist = estado.livre ? 'onda' : p.historia;
    // O rotor anda até o instante pedido e para ali; nada salta.
    for (const [rot, t] of onde) marcos.append(botao(rot, () => { if (estado.historia !== hist) contar(hist, 0, false); const b = barraDe(), base = Math.floor(estado.t / b) * b + t; estado.ate = base >= estado.t - 1e-6 ? base : base + b; if (hist !== 'onda' || b > 1) estado.ate = base; tocarOuNao(false); }));
  };
  const tocar = botao('Pausar', () => { estado.ate = null; tocarOuNao(!estado.tocando); });
  const eSe = botao('', () => { const f = PASSOS[estado.passo].falha!; deslizar(); estado.falha = estado.falha === f.qual ? 'nenhuma' : f.qual; rotuloSe(); tocarOuNao(true); });
  const rotuloSe = () => { const f = PASSOS[estado.passo].falha; eSe.hidden = !f || estado.livre || !estado.guiado; if (f) eSe.textContent = estado.falha === f.qual ? 'Voltar ao normal' : f.botao; };
  const l1 = linha(); l0.prepend(tocar, rotTempo); l1.append(marcos, eSe); linhaT.append(l0, l1);
  const poeRpm = slider('Rotação do motor', GIRO_MIN, GIRO_MAX, 100, 4000, (x) => `${num(x, 0)} voltas por minuto`, (x) => { if (estado.historia === 'regula' || estado.historia === 'estrada') contar('onda', 0, false); estado.rpm = x; }, comando);
  const l2 = linha(), poeFarol = marca('Farol ligado', true, (x) => { estado.farol = x; }, l2), poeVent = marca('Ventoinha do radiador ligada', true, (x) => { estado.ventoinha = x; }, l2);
  const poeGirar = marca('Motor girando', true, (x) => { estado.ate = null; tocarOuNao(x); }, l2); marca('Nomes das peças', true, (x) => { estado.nomes = x; }, l2);
  /** A pessoa escolheu o que ver: a cena sai do roteiro do passo, sem sair do passeio. */
  const soltarPasso = (ver: Ver, vista: NomeVista, painel?: Painel) => { deslizar(); if (estado.historia === 'monta') contar('onda', 0, false); Object.assign(estado, { guiado: false, ver, vista, painel, camSolta: false, falha: 'nenhuma' }); selVer.value = ver; rotuloSe(); };
  const poeEx = slider('Vista explodida do alternador', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { const abrir = x > 0; if (estado.guiado || abrir !== estado.exAlvo > 0) { const ex = agora_.abre || estado.ex; soltarPasso(abrir ? 'alternador' : 'tudo', abrir ? 'aberta' : 'baixo', abrir ? undefined : LIVRE.tudo.painel); estado.ex = ex; } estado.exAlvo = x; }, comando);
  const selVer = (() => { const lab = h('label', { class: 'marca' }), s = document.createElement('select'); s.innerHTML = [['tudo', 'O caminho na moto'], ['alternador', 'O alternador, de perto'], ['regulador', 'O regulador e a bateria'], ['diodos', 'Dentro do regulador']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => { const v = s.value as Ver, ex = agora_.abre || estado.ex; soltarPasso(v, LIVRE[v].vista, LIVRE[v].painel); estado.ex = ex; estado.exAlvo = 0; poeEx(0); if (estado.livre) poeMarcos(); }); lab.append(h('span', {}, 'O que ver'), s); l2.append(lab); return s; })();
  comando.append(l2); const frase = h('p', { class: 'alt-frase responde', 'aria-live': 'polite' }); frase.hidden = true;

  // ---------- Pé do palco: rotação e legenda de cores ----------
  const cRot = h('div'), cLeg = h('div'); pe.append(cRot, cLeg);
  cRot.innerHTML = `<span>Rotação do motor: <b class="r" style="font-variant-numeric:tabular-nums"></b> voltas/min</span><div class="alt-regua"><i></i></div>`;
  const rTxt = cRot.querySelector('.r')!, rBarra = cRot.querySelector('i')!;

  const { medir: medir_ } = criarMedidores(rotulos, palco, camera, { agora: () => agora_, tela: () => tela, falha: () => estado.falha });

  const { el: graficos, quadros, desenhar: desenharPainel } = criarGraficos(GIRO_MIN, GIRO_MAX);

  // ---------- Câmera e área livre ----------
  const TAN = Math.tan(15 * G), estreita = () => palco.clientWidth < 560;
  /** A parte da cena que nada cobre: o assunto fica no centro dela. */
  const livre = () => ({ x0: 8, x1: palco.clientWidth - reserva.dir - 8, y0: estreita() && estado.nomes ? 62 : 8, y1: pe.offsetTop - 6 });
  const vistaDe = (x: NomeVista) => ((estreita() && VISTAS[`${x}EmPe` as keyof typeof VISTAS]) || VISTAS[x]) as VistaAlt;
  const doVista = (x: NomeVista): Olhar => {
    const l = livre(), [a, d, W, H] = vistaDe(x), pxmm = Math.min((l.x1 - l.x0) / W, Math.max(80, l.y1 - l.y0) / H), dist = palco.clientHeight / (2 * TAN * pxmm), alvo = V(a);
    return { alvo, pos: alvo.clone().addScaledVector(new THREE.Vector3(...d).normalize(), dist / 1000), up: new THREE.Vector3(0, 1, 0) };
  };
  /** Vista de agora: entre quais, quanto do caminho entre elas, e de qual são os nomes. */
  function vistaEm(): { a: NomeVista; b: NomeVista; u: number } {
    if (!estado.guiado || estado.livre) return { a: estado.vista, b: estado.vista, u: 0 };
    const p = PASSOS[estado.passo], f = p.historia === 'onda' ? estado.t : estado.t - Math.floor(estado.t), c = p.cam; if (estado.historia !== p.historia) { const v = c[c.length - 1][1]; return { a: v, b: v, u: 0 }; }
    let i = 0; while (i < c.length - 1 && f >= c[i + 1][0]) i++; if (i === c.length - 1) return { a: c[i][1], b: c[i][1], u: 0 };
    return { a: c[i][1], b: c[i + 1][1], u: suave((f - c[i][0]) / (c[i + 1][0] - c[i][0])) };
  }

  // ---------- Nomes: nas margens em tela larga, no alto em tela estreita ----------
  const spans = NOMES.map((n) => { const d = h('span', n.t === 'Folga' ? { class: 'responde' } : {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), tracar = chamadas(palco), tracos = palco.querySelector<SVGElement>('svg.chamadas')!, pa = new THREE.Vector3(); let visNomes = 0;
  function nomear(w: number, hh: number, u: number, vista: NomeVista) {
    const lista: Chamada[] = [], l = livre(), W = w; w = l.x1 + 8;   // com o painel aberto, os nomes ficam na parte livre; a projeção usa a largura toda
    NOMES.forEach((n, i) => {
      const d = spans[i], s = agora_; d.style.display = 'none'; if (!n.v.includes(vista) || (n.larga && w < 760)) return;
      const o = n.ex ? poseAberta(n.ex, 0, s.teta, u).o : [0, 0, 0], q: P3 = [n.em[0], n.em[1], n.em[2] + o[2] + (n.ex ? AVANCO * u : 0)]; if (n.ex === 'chaveta') { const r = 11 + Math.hypot(o[0], o[1]); q[0] = -r * Math.sin(s.teta); q[1] = r * Math.cos(s.teta); }
      pa.copy(V(q)).project(camera); const x = ((pa.x + 1) / 2) * W, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > w || y < 0 || y > l.y1) return; d.style.display = ''; lista.push({ el: d, x, y });
    });
    if (estreita()) { tracar(lista, l.x1 - 46); return; }
    nasMargens(lista, w, l.y1, tracos, disp.cheia ? 74 : 26);
  }
  const leit = h('dl', { class: 'leituras f5 responde' }); let leitura = '', legAgora = '';
  function escrever(s: InstanteElet, vista: NomeVista) {
    const e = s.e, p = PASSOS[estado.passo], lenta = estado.guiado && !estado.livre ? p.lenta : 400, r = num(Math.round(tela.rpm / 100) * 100, 0); if (rTxt.textContent !== r) rTxt.textContent = r; rBarra.style.width = `${((tela.rpm / GIRO_MAX) * 100).toFixed(1)}%`;
    const falhou = estado.falha !== 'nenhuma', lg = `${falhou ? `${verm('Ilustração.')} ` : ''}${LEG[vista]} Na tela, ${num(lenta, 0)} vezes mais devagar.`; if (lg !== legAgora) cLeg.innerHTML = legAgora = lg;
    const lt = ([['Rotação do motor', `${num(e.rpm, 0)} voltas/min`], ['Vaivém da corrente', `${num(e.freq, 0)} vezes por segundo`], ['Corrente do alternador (conta do teste <a href="#E012">E012</a>)', A(e.alternador)], ['Farol e luzes', A(e.farol)], ['Ventoinha', A(e.ventoinha)], ['Central, painel e ABS', A(e.central)], ['Consumo', A(e.consumo)], ['Bateria', `${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}`], ['Passa a sobrar a partir de', `${num(e.inicio, 0)} voltas/min`], ['Tensão na saída do regulador', `${num(s.saida, 1)} V${falhou ? '' : ` (limite: ${num(VREG, 1)} V)`}`], ['Tensão do alternador sozinho', `${num(e.vazio, 0)} V`]] as const).map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''); if (lt !== leitura) leit.innerHTML = leitura = lt;
    const f = falhou && p.falha ? p.falha.aviso : e.saldo < 0 ? `O alternador dá ${A(e.alternador)} e a moto gasta ${A(e.consumo)}: a bateria cede os ${A(-e.saldo)} que faltam.` : `O alternador dá ${A(e.alternador)} e a moto gasta ${A(e.consumo)}: sobram ${A(e.saldo)} para a bateria.`; if (frase.textContent !== f) frase.textContent = f; frase.hidden = !falhou && estado.guiado && !estado.livre;
    const b = barraDe(), fr = estado.t / b - Math.floor(estado.t / b), w0 = s.w[0]; if (document.activeElement !== tempo || estado.tocando) tempo.value = String(fr);
    saidaTempo.textContent = estado.historia === 'monta' ? (s.abre > 0.98 ? 'aberto' : s.abre < 0.02 ? 'fechado' : fr < 0.7 ? 'fechando' : 'abrindo') : estado.historia !== 'onda' || barraDe() > 1 ? `${r} voltas/min` : Math.abs(w0) < 0.12 ? 'ímã na frente da bobina' : Math.abs(w0) > 0.95 ? 'troca de ímã' : w0 > 0 ? 'a corrente vai' : 'a corrente volta';
  }

  // ---------- Quadro: tudo sai do instante ----------
  let t0 = performance.now(), ultimo = 0, temaAntes = '';
  function quadro(agora: number) {
    if (!el.isConnected) { est.descartar(); document.documentElement.classList.remove('alt-trava'); return; }
    // Palco ainda sem tamanho (página carregando): a conta da câmera daria infinito e não voltaria mais.
    if (!palco.clientWidth || !palco.clientHeight) { requestAnimationFrame(quadro); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora; const mudou = est.medir(); reservar(dt, mudou || estado.quente); const w = palco.clientWidth, hh = palco.clientHeight, p = PASSOS[estado.passo], conduz = estado.guiado && !estado.livre;
    const tema = document.documentElement.dataset.tema ?? ''; if (tema !== temaAntes) { temaAntes = tema; moto.tema(tema === 'escuro'); }
    ida.avancar(dt); const indo = ida.indo, k = ida.k;
    if (!indo && vivas.length) {                                     // o relógio só anda depois da chegada
      if (estado.ate !== null) { const d = estado.ate - estado.t; estado.t += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.12, 3 * Math.abs(d))); if (Math.abs(d) < 1e-6) estado.ate = null; }
      else if (estado.tocando) estado.t += dt * ritmo(estado.historia, estado.rpm, conduz ? p.lenta : 400);
    }
    if (estado.guiado) estado.ex = 0; else { estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo; }
    const s = instante(estado.t, controles()); agora_ = s; const e = s.e, u = Math.max(s.abre, estado.ex), vv = vistaEm(), vista = vv.u < 0.5 ? vv.a : vv.b;
    const alvoN = { rpm: e.rpm, alternador: e.alternador, consumo: e.consumo, saldo: e.saldo, vazio: e.vazio, saida: s.saida }; for (const x of Object.keys(alvoN) as (keyof typeof alvoN)[]) tela[x] = indo ? saiu[x] + (alvoN[x] - saiu[x]) * k : alvoN[x];
    const dt1 = estado.quente ? 1 : dt;
    const opVista = vistaDe(vv.a)[4] + (vistaDe(vv.b)[4] - vistaDe(vv.a)[4]) * vv.u, opMoto = indo && k < 0.75 && vista === 'diodos' ? 0.7 : opVista;   // no caminho até o regulador a moto continua visível, para a pessoa saber por onde passa
    moto.op += (opMoto - moto.op) * Math.min(1, dt1 * 4);

    viva.pintar({ s, t: estado.t, u, vista, a: vv.a, b: vv.b, vu: vv.u, ida, dt, quente: estado.quente, monta: conduz && estado.historia === 'monta', abrindo: estado.exAlvo > 0, acende: conduz && estado.passo === 0 && estado.historia === 'onda',
      so: conduz && estado.passo === 2, farol: estado.farol, ventoinha: estado.ventoinha, falha: estado.falha, saldo: tela.saldo, fiosEsperam: indo && saiuAberto && ida.u < 0.7 });

    // Câmera: vai com o instante, a menos que a pessoa tenha pegado o desenho.
    const l = livre(), dx = w / 2 - (l.x0 + l.x1) / 2, dy = hh / 2 - (l.y0 + l.y1) / 2; if (indo && !estado.quente) { desvio.x = desvio.dx + (dx - desvio.dx) * k; desvio.y = desvio.dy + (dy - desvio.dy) * k; } else { const a = estado.quente || mudou ? 1 : Math.min(0.5, dt * 12); desvio.x += (dx - desvio.x) * a; desvio.y += (dy - desvio.y) * a; }
    if (!estado.camSolta) {
      const c = vv.u > 0 ? arco(doVista(vv.a), doVista(vv.b), vv.u) : doVista(vv.a);
      if (indo && !estado.quente) ida.olhar(c); else { const a = mudou || estado.quente || vv.u > 0 ? 1 : Math.min(1, dt * 6); ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.copy(c.up); if (vivas.length) estado.quente = false; }
    }
    camera.setViewOffset(w, hh, desvio.x, desvio.y, w, hh); ctl.update(); camera.updateMatrixWorld();
    const parada = !indo && (vv.u === 0 || vv.a === vv.b) && (u < 0.02 || u > 0.97); visNomes = Math.max(0, Math.min(1, visNomes + (estado.nomes && parada ? dt : -2 * dt) / 0.35)); for (const d of spans) d.style.opacity = visNomes.toFixed(2); tracos.style.opacity = visNomes.toFixed(2); if (visNomes > 0) nomear(w, hh, u, vista); medir_(w, hh, vista, parada, dt, livre());
    est.desenhar();
    if (agora - ultimo > 60) {
      ultimo = agora; escrever(s, vista); graficos.hidden = !estado.painel;
      for (const nome of Object.keys(quadros) as Painel[]) { const q = quadros[nome].d, some = estado.painel !== nome; if (q.hidden !== some) q.hidden = some; if (!some) desenharPainel(nome, s, tela, estado.falha); }
    }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio em perguntas ----------
  const mais = h('details', { class: 'alt-mais' }) as HTMLDetailsElement, maisTxt = h('p'), solto = h('p', { class: 'nota' }, 'Você está mexendo sozinho. Para voltar às perguntas, escolha um número.'); mais.append(h('summary', {}, 'Saiba mais'), maisTxt); solto.hidden = true;
  const irPara = (i: number) => {
    const p = PASSOS[i]; deslizar(); Object.assign(estado, { passo: i, livre: false, guiado: true, falha: 'nenhuma', ver: p.ver, painel: p.painel, rpm: p.rpm, farol: true, ventoinha: true, exAlvo: 0, camSolta: false });
    contar(p.historia, 0, true); poeRpm(p.rpm); poeFarol(true); poeVent(true); poeEx(0); selVer.value = p.ver; poeMarcos(); rotuloSe(); tocarOuNao(true);
    maisTxt.innerHTML = p.mais; mais.open = false; mais.hidden = false; solto.hidden = true; miolo.scrollTop = 0; aba.textContent = `Passo ${i + 1} de ${PASSOS.length}`; rotulos_();
  };
  const volta = passeio(PASSOS.map((p, i) => ({
    titulo: p.pergunta, texto: `<span class="alt-r">${p.opcoes.map((o, j) => `<button type="button" class="alt-opcao" data-r="${j}">${o}</button>`).join('')}</span>`, fazer: () => irPara(i),
  })), () => { deslizar(); Object.assign(estado, { livre: true, guiado: false, falha: 'nenhuma', ver: 'tudo', ...LIVRE.tudo, ex: agora_.abre || estado.ex, exAlvo: 0, camSolta: false }); contar('onda', 0, true); poeEx(0); selVer.value = 'tudo'; poeMarcos(); rotuloSe(); tocarOuNao(true); mais.hidden = true; solto.hidden = false; mexer.open = true; aba.textContent = 'Mexer sozinho'; rotulos_(); }, { numeros: true, sairRot: 'Sair do passeio' });
  volta.el.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-r]'); if (!b) return; const p = PASSOS[estado.passo], ok = Number(b.dataset.r) === p.certa;
    b.parentElement!.innerHTML = `<span class="responde"><b style="color:${ok ? 'var(--ok)' : 'var(--erro)'}">${ok ? 'Isso.' : 'Não é bem isso.'}</b> ${p.resposta}</span>`; if (!p.painel) mais.open = true;   // sem gráfico, o texto ocupa o lugar; antes da escolha ele contaria a resposta
    if (!disp.cheia) palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const { sobre, cotas, refs } = apoioDoAlternador();
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/eletrica.estator">estator</a>, <a href="#CAT/eletrica.rotor">rotor</a>, <a href="#CAT/eletrica.regulador">regulador</a>, <a href="#CAT/eletrica.bateria">bateria</a>. Veja também <a href="#F5-ELET/partida">a partida por dentro</a>.';
  
  const numerosAgora = h('details', { class: 'fatos' }); numerosAgora.append(h('summary', {}, 'Os números de agora'), leit);
  palco.append(cheiaB); colCena.append(palco, linhaT); cab.append(volta.numeros, recolher); miolo.append(volta.el, solto, frase, graficos, mais); painel.append(cab, miolo, volta.nav); tela_.append(colCena, painel, mexer);
  visual.append(tela_, numerosAgora, sobre, cotas, refs, liga);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__alt = { camera, ctl, estado, livre, reserva, palco };   // para medir o centro (P57)
  volta.comecar(); rotulos_(); requestAnimationFrame(quadro);
}
