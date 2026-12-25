// A partida por dentro (P55): uma linha do tempo só (partida-viva2.ts) no palco de estúdio (estudio.ts).
// A força passa pelas próprias peças, a câmera voa até o ponto e cada passo é uma pergunta.
import * as THREE from 'three';
import { COTAS, type P3 } from '../pecas/partida-viva';
import { DURA, EVENTOS, instante, LENTA, suave, type Falha } from '../pecas/partida-viva2';
import { h, num } from './comum';
import { deslize } from './deslize';
import { cenaPartida, type AgoraPart, type ModoPart } from './eletrica/part-cena';
import { AZUL, CINZA, desmonte, LARANJA, MARCOS, PASSOS, VISTAS, type Passo, type VistaPart } from './eletrica/part-passos';
import { estudio } from './estudio';
import { chamadas, passeio, type Chamada } from './mecanismo';

const E = EVENTOS;

export function montarF5Partida(el: HTMLElement) {
  const nav = h('p', { class: 'nota' }); nav.innerHTML = '<a href="#F5-ELET">← Elétrica no lugar</a> · <a href="#F5-ELET/nova/partida">Página nova, com tudo junto</a>';
  el.append(nav, h('h2', {}, 'A partida por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 perguntas'; topo.append(convite); el.append(topo);
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), giros = h('div', { class: 'giros' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, giros); if (matchMedia('(max-width: 640px)').matches) palco.style.height = '560px';
  el.append(visual);

  // ---------- Cena ----------
  const est = estudio(palco), { camera, ctl } = est;
  const viva = cenaPartida(est, rotulos), { vivas } = viva; viva.carregar();
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);

  // ---------- Estado ----------
  const estado = { t: E.botao, passo: 0, relogio: 0, tocando: true, livre: false, falha: 'nenhuma' as Falha, camSolta: false, quente: true, ex: 0, corte: false };
  const soltarCam = () => { estado.camSolta = true; };
  est.renderer.domElement.addEventListener('pointerdown', soltarCam); est.renderer.domElement.addEventListener('wheel', soltarCam, { passive: true });

  // ---------- Deslize: ao trocar de passo, tudo sai de onde está ----------
  const ida = deslize(camera, ctl);
  const deslizar = () => { if (vivas.length && !estado.quente) ida.guardar(vivas); };   // na primeira abertura não há de onde sair

  // ---------- Controles: a linha do tempo é o primeiro ----------
  const botao = (rot: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = rot; b.style.cssText = 'padding:7px 12px;border-radius:8px;border:1px solid var(--linha);background:var(--papel);color:var(--tinta);font:inherit;cursor:pointer'; b.addEventListener('click', f); return b; };
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input');
  Object.assign(tempo, { type: 'range', min: '0', max: String(DURA), step: '0.01' }); rotTempo.append(h('span', {}, 'Linha do tempo: arraste'), saidaTempo, tempo);
  tempo.addEventListener('input', () => { estado.t = Number(tempo.value); estado.tocando = false; tocar.textContent = 'Tocar'; });
  const marcos = h('div'); marcos.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
  for (const [rot, t] of MARCOS)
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
  const tracar = chamadas(palco), tracos = palco.querySelector('svg.chamadas')!;

  // ---------- Câmera ----------
  const faixa = () => (palco.clientWidth >= 600 ? 8 : 70), baixo = () => giros.offsetHeight + 12;
  const livre = () => Math.max(0.4, (palco.clientHeight - faixa() - baixo()) / Math.max(1, palco.clientHeight));
  const doVista = (v: VistaPart) => {
    const asp = palco.clientWidth / Math.max(1, palco.clientHeight), [a, d, lg, al, up] = v, deitado = up && palco.clientWidth >= 600, larg = up && !deitado ? al * 1.1 : lg, alt = up && !deitado ? lg : al, tg = Math.tan((15 * Math.PI) / 180);
    const util = palco.clientWidth >= 600 ? 1 : 0.86;
    const dist = Math.max(larg / (2 * tg * asp * util), alt / (2 * tg * livre())), alvo = V(a);
    return { alvo, pos: alvo.clone().add(new THREE.Vector3(...d).normalize().multiplyScalar(dist / 1000)), up: deitado ? new THREE.Vector3(up[0], up[1], 0) : new THREE.Vector3(0, 1, 0) };
  };
  const camEm = (cam: Passo['cam'], f: number) => {
    let i = 0; while (i < cam.length - 1 && f >= cam[i + 1][0]) i++;
    const a = doVista(VISTAS[cam[i][1]] as VistaPart);
    if (i === cam.length - 1) return a;
    const b = doVista(VISTAS[cam[i + 1][1]] as VistaPart), dur = cam[i + 1][0] - cam[i][0];
    const u = suave((f - cam[i][0]) / dur);
    return { alvo: a.alvo.lerp(b.alvo, u), pos: a.pos.lerp(b.pos, u), up: a.up.lerp(b.up, u).normalize() };
  };

  // ---------- Quadro: tudo sai do instante ----------
  /** O que está em cena: passo (ou modo livre), com corte, explodida e peças escondidas. */
  function modo(f: number): ModoPart {
    const p = estado.livre ? -1 : estado.passo;
    const corte = p === -1 ? estado.corte : (p === 2 || (p === 3 && estado.falha === 'nenhuma'));
    const u = p === -1 ? estado.ex : p === 5 ? desmonte(f) : 0;
    return { p, corte, u };
  }
  function nomear(w: number, hh: number, s: AgoraPart, mo: ModoPart, f: number) {
    const lista: Chamada[] = viva.nomes(w, hh, s, mo, f, hh - baixo()).map(({ d, x, y }) => ({ el: d, x, y }));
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
    // Palco ainda sem tamanho (página carregando): a conta da câmera daria infinito e não voltaria mais.
    if (!w || !hh) { requestAnimationFrame(quadro); return; }
    const passo = PASSOS[estado.passo];
    // Relógio do passo (dá voltas) ou da história inteira, no modo livre.
    ida.avancar(dt);
    const indo = ida.indo;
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
    viva.pintar({ s, mo, falha: estado.falha, ida, dt, quente: estado.quente, leva: true });

    // Câmera: voa com o passo, a menos que a pessoa tenha pegado o desenho.
    if (!estado.camSolta) {
      const c = estado.livre ? doVista(VISTAS[estado.ex ? 'aberta' : estado.corte ? 'corte' : 'geral'] as VistaPart)
        : camEm(estado.falha === 'naoSolta' ? [[0, 'geral']] : passo.cam, f);
      if (indo && !estado.quente) ida.olhar(c);
      else {
        const a = mudou || estado.quente ? 1 : Math.min(1, dt * 6);
        ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.lerp(c.up, a).normalize(); if (vivas.length) estado.quente = false;
      }
    }
    camera.setViewOffset(w, hh, 0, (baixo() - faixa()) / 2, w, hh); ctl.update(); camera.updateMatrixWorld();

    // Interface por cima.
    const apertado = s.botao && mo.p !== 5;
    bot.style.background = apertado ? LARANJA : 'transparent'; bot.style.borderColor = apertado ? LARANJA : 'var(--suave)'; bot.style.transform = apertado ? 'scale(0.82)' : 'none';
    dedo.hidden = mo.p === 5; if (alturaLeg !== giros.offsetHeight) { alturaLeg = giros.offsetHeight; dedo.style.bottom = `${alturaLeg + 14}px`; }
    viva.medir(w, hh, s, mo, f, estado.livre);
    nomear(w, hh, s, mo, f);
    for (const d of [tracos as SVGElement, ...viva.sobre]) d.style.opacity = ida.u < 0.85 ? '0' : '1';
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
