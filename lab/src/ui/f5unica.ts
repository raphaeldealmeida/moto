// A elétrica numa página só (P58): a bateria dá a partida, o motor gira o alternador, e ele repõe a bateria. Três modos sobre a mesma cena:
// Entender (12 perguntas em três capítulos), Mexer (rotação, cargas e o balanço da corrente) e Desmontar (procedimentos, corte e fichas).
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); o que é de cada assunto está em ./eletrica: cena,
// passos, gráficos, medidores, vistas e textos. Aqui, os dois relógios (partida e alternador) e o que cada controle faz com eles.
import * as THREE from 'three';
import { entradaEletrica } from '../parametros';
import { balancoElet, fraseDoBalanco, leiturasDoBalanco, valorDaPeca } from '../pecas/elet-balanco';
import { abertura, CAPITULOS, capituloDe, novoDiretor, origemDoPasso, partidaAcabou, passaParaAlternador, passaParaPartida, RPM_ENTREGA, tetaDe } from '../pecas/elet-diretor';
import { MOTO } from '../pecas/elet-moto';
import { frequencia, type EstadoElet, type P3 } from '../pecas/elet-viva';
import { instante as instAlt, poseAberta, ritmo, type Controles, type FalhaElet, type Historia, type InstanteElet } from '../pecas/elet-viva2';
import { DURA, EVENTOS, instante as instPart, LENTA, suave, type Falha } from '../pecas/partida-viva2';
import { SOLTA } from '../pecas/partida-viva';
import { h, num } from './comum';
import { A, AVANCO, LEG, LEG_MOTO, MARCOS_BOBINA, NOMES as NOMES_A, PASSOS as PASSOS_A, verm, VREG, type NomeVista, type Painel } from './eletrica/alt-passos';
import { apoioUnico } from './eletrica/apoio-unica';
import { cenaUnica, VERDE_AGUA, type Foco, type Regime, type VerU } from './eletrica/cena-unica';
import { DEFINICAO } from './eletrica/definicao';
import { criarGraficos } from './eletrica/graficos';
import { criarMedidores } from './eletrica/medidores';
import type { AgoraPart, ModoPart } from './eletrica/part-cena';
import { CINZA, desmonte, LARANJA, MARCOS, PASSOS as PASSOS_P } from './eletrica/part-passos';
import { O_QUE_VER, type NomeU } from './eletrica/vistas-unica';
import type { Chamada } from './mecanismo';
import { botao, linha, marca, slider } from './sistema/controles';
import { pagina, trilho, V, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

const G = Math.PI / 180, E = EVENTOS, GIRO_MAX = 10000, CABO = 3.4;
/** Nomes da cena em que a bateria manda a corrente ao motor de partida: só o que está no caminho dela. */
const DO_CABO = new Set(['eletrica.bateria', 'eletrica.rele_partida', 'eletrica.cabo_partida', 'eletrica.motor_partida', 'eletrica.rotor']);

export function montarF5Unica(el: HTMLElement, arg = '') {
  const pg = pagina<VerU, Foco, ReturnType<typeof doSistema>>(el, DEFINICAO, {
    inicio: abertura(arg), palco: { chao: MOTO[1] / 1000, perto: 0.012, pisoFundo: false, sombraMeia: 0.9, sombraCentro: [0.1, -0.1, 0] }, moto: { origem: MOTO, giro: Math.PI, janela: 0.09 }, estado: doSistema(),
  }), { est, estado, ida, palco, rotulos, deslizar, fechar3d, arrumar, escolherVer, soltarOnde, tocarOuNao, livreDoPasso, estreita, livre, projeta, poe } = pg, { camera } = est;
  const viva = cenaUnica(est, rotulos), { alt, part } = viva;

  // ---------- Estado ----------
  const eH4 = entradaEletrica(), eLed = entradaEletrica({}, 'eletrica.farol_led');
  let teta = 0, agora_: InstanteElet = instAlt(0, { historia: 'onda', rpm: 4000, farol: true, ventoinha: true });
  const origem = () => origemDoPasso(estado.passo), passoA = () => PASSOS_A[origem().i], passoP = () => PASSOS_P[origem().i];
  const regime = (): Regime => (livreDoPasso() ? 'livre' : estado.prologo ? 'cabo' : origem().de);
  const eAgora = () => (estado.led ? eLed : eH4), balanco = () => balancoElet(eAgora(), estado.partindo ? 0 : estado.rpm, estado.farol, estado.ventoinha), desligado = () => estado.modo === 'desmontar' && estado.feitos.length > 0;
  const controles = (): Controles => ({ historia: estado.historia, rpm: Math.max(estado.rpm, 1e-6), farol: estado.farol, ventoinha: estado.ventoinha, falha: estado.falhaA, demora: !livreDoPasso() && estado.historia === 'onda' && origem().de === 'alternador' ? passoA().demora : undefined, teta0: estado.d.baseA });

  const ZERO = { rpm: 0, alternador: 0, consumo: 0, saldo: 0, vazio: 0, saida: 0 }; let saiu = { ...ZERO }, tela = { ...ZERO }, saiuAberto = false, uAgora = 0;
  const mandaA = (historia: Historia, t: number, fase: boolean) => { estado.historia = historia; estado.ate = null; estado.partindo = false; estado.cabo = -1; estado.d = passaParaAlternador(estado.d, teta, t, controles(), fase); };
  const mandaP = (t: number) => { estado.ate = null; estado.d = passaParaPartida(estado.d, teta, t, estado.falhaP); };
  const pedirPartida = () => part.carregar(), naPartida = () => estado.d.manda === 'partida', barraDe = () => (livreDoPasso() ? 1 : passoA().barra);

  // ---------- Linha do tempo ----------
  function marcos(): [string, () => void][] {
    const lv = livreDoPasso();
    if (naPartida()) return [...(!lv && estado.passo === 0 ? [['a corrente no cabo', () => comecarCabo()] as [string, () => void]] : []), ...MARCOS.map(([rot, t]): [string, () => void] => [rot, () => { if (estado.prologo) { deslizar(); estado.prologo = false; estado.cabo = -1; } estado.ate = t; tocarOuNao(false); }])];
    const onde = lv ? (estado.ver === 'regulador' || estado.ver === 'diodos' ? [] : MARCOS_BOBINA) : passoA().marcos, hist = lv ? 'onda' : passoA().historia;
    return onde.map(([rot, t]) => [rot, () => { if (estado.historia !== hist) mandaA(hist, 0, false); const b = barraDe(), x = estado.d.tA, base = Math.floor(x / b) * b + t; estado.ate = base >= x - 1e-6 || hist !== 'onda' || b > 1 ? base : base + b; tocarOuNao(false); }]);
  }
  function arrastar(x: number) { estado.prologo = false; if (naPartida()) estado.d = { ...estado.d, tP: x * DURA }; else { const b = barraDe(), t = estado.d.tA; estado.d = { ...estado.d, tA: Math.floor(t / b) * b + Math.min(0.9999, x) * b }; } }

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' });
  const partir = botao('Dar a partida', () => { if (estado.rpm > 0) porRpm(0); pedirPartida(); deslizar(); fechar3d(); mandaP(0); Object.assign(estado, { partindo: true, camSolta: false, cabo: -1 }); escolherVer('tudo'); soltarOnde(); tocarOuNao(true); arrumar(); palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }); partir.classList.add('principal');
  const mudaRpm = (x: number) => { if (estado.partindo) { deslizar(); mandaA('onda', 0, false); arrumar(); } if (x > 0) estado.antes = x; estado.rpm = x; poeGira(x > 0); rotuloPartir(); }, poeRpm = slider('Rotação do motor (0: parado, chave ligada)', 0, GIRO_MAX, 50, estado.rpm, (x) => (x < 1 ? 'parado' : `${num(x, 0)} voltas/min`), mudaRpm, cont), porRpm = (x: number) => { poeRpm(x); mudaRpm(x); };
  const rotuloPartir = () => { partir.disabled = estado.rpm > 0 || estado.partindo; partir.title = partir.disabled ? 'Só com o motor parado' : ''; };
  const lg = linha(), poeGira = marca('Motor girando', true, (x) => porRpm(x ? estado.antes : 0), lg); lg.append(partir); cont.append(lg);
  const poeFarol = marca('Farol e luzes de posição (na moto acendem sozinhos com o motor ligado; desligue só para comparar)', true, (x) => { estado.farol = x; }, cont);
  marca(`Farol de LED, como na UG2: ${num(eLed.farol, 0)} W supostos (desmarcado: a lâmpada H4 de ${num(eH4.farol, 0)} W da FI anterior)`, false, (x) => { estado.led = x; }, cont);
  const poeVent = marca('Ventoinha do radiador (liga sozinha a 98 °C)', false, (x) => { estado.ventoinha = x; }, cont); { const n = h('a', { href: '#E017', class: 'nota' }, 'E017'); cont.lastElementChild!.append(n); }
  const cont2 = h('div', { class: 'comando3d' }); pg.marcaNomes(cont2);
  const lentaL = pg.seletor('Câmera lenta', [['100', '100 vezes mais devagar'], ['20', '20 vezes'], ['400', '400 vezes'], ['500', '500 vezes']], (v) => { estado.lenta = Number(v); }, cont2).parentElement!; lentaL.className = 'el-escolha';
  const saldoTxt = h('p', { class: 'sis-frase' }), leit6 = h('dl', { class: 'leituras f5' }), lugarG = h('div'); pg.pMexer.append(cont, saldoTxt, lugarG, leit6, cont2);

  // ---------- Botão de partida, medidores e gráficos ----------
  const dedo = h('div', { class: 'el-dedo' }), bot = h('i'); dedo.append(bot, h('b', {}, 'botão de partida')); rotulos.append(dedo);
  const { medir: medirA } = criarMedidores(rotulos, palco, camera, { agora: () => agora_, tela: () => tela, falha: () => estado.falhaA });
  const { el: graficos, quadros, desenhar: desenharPainel } = criarGraficos(0, GIRO_MAX, (n) => (n < 1 ? 0 : balancoElet(eH4, n, true, true).alt));

  /** De onde a câmera olha agora. `f`: fração do passo da partida. */
  function vistaEm(f: number): { a: NomeU; b: NomeU; u: number } {
    if (estado.prologo) return { a: 'u:cabo', b: 'u:cabo', u: 0 };
    if (livreDoPasso()) return estado.partindo ? trilho([[0, 'u:cabo'], [E.gira + 0.1, 'u:cabo'], [E.gira + 1.8, 'p:geral'], [DURA, 'p:geral']], estado.d.tP) : { a: estado.vista as NomeU, b: estado.vista as NomeU, u: 0 };
    if (origem().de === 'partida') return trilho(estado.falhaP === 'naoSolta' ? [[0, 'p:geral']] : passoP().cam.map(([x, v]): [number, NomeU] => [x, `p:${v}`]), f);
    const p = passoA(), c = p.cam.map(([x, v]): [number, NomeU] => [x, `a:${v}`]), t = estado.d.tA; return estado.historia !== p.historia ? trilho(c.slice(-1), 0) : trilho(c, p.historia === 'onda' ? t : t - Math.floor(t));
  }

  // ---------- Nomes ----------
  const spansA = NOMES_A.map((n) => pg.nome(n.t, n.t === 'Folga' ? 'responde' : '')), daPartida = (vista: string) => vista.startsWith('p:');
  function nomes(vista: NomeU, geral: (pode?: (id: string) => boolean) => Chamada[]): Chamada[] {
    const { w: W, h: hh } = pg.medidas(), l = livre(), w = l.x1 + 8;
    if (daPartida(vista)) return part.nomes(W, hh, sP, mo, f, l.y1).flatMap(({ d, x, y }) => { if (x > w || y < pg.topoLivre()) { d.style.display = 'none'; return []; } return [{ el: d, x, y }]; });
    for (const d of part.spans.values()) if (d.style.display !== 'none') d.style.display = 'none';
    const v = vista.slice(2) as NomeVista;
    if (vista.startsWith('a:') && !(livreDoPasso() && v === 'baixo')) return NOMES_A.flatMap((n, i) => {
      if (!n.v.includes(v) || (n.larga && w < 760)) return []; const o = n.ex ? poseAberta(n.ex, 0, teta, uAgora).o : [0, 0, 0], q: P3 = [n.em[0], n.em[1], n.em[2] + o[2] + (n.ex ? AVANCO * uAgora : 0)];
      if (n.ex === 'chaveta') { const r = 11 + Math.hypot(o[0], o[1]); q[0] = -r * Math.sin(teta); q[1] = r * Math.cos(teta); } return projeta(spansA[i], V(q));
    });
    return regime() === 'livre' ? geral() : estado.prologo ? geral((id) => DO_CABO.has(id)) : [];
  }

  // ---------- Textos que mudam com o instante ----------
  const quad = (c: string) => `<span class="sis-cor" style="background:${c}"></span>`, LEG_P = `${quad(LARANJA)}força do motor de partida ${quad(VERDE_AGUA)}giro do motor da moto ${quad(CINZA)}sem força`;
  function escrever(vista: NomeU) {
    const lv = livreDoPasso(), deP = naPartida() && !estado.prologo, dez = (x: number) => num(Math.round(x / 10) * 10, 0), r = num(Math.round(tela.rpm / 50) * 50, 0), falhou = estado.falhaA !== 'nenhuma', b = balanco(), s = agora_, e: EstadoElet = s.e;
    const texto = deP ? `Motor de partida: <b>${dez(Math.abs(sP.rpmMotor))}</b> · virabrequim: <b>${dez(Math.abs(sP.rpmRotor))}</b> voltas/min (supostos)` : estado.prologo || desligado() || tela.rpm < 25 ? 'Motor da moto: <b>parado</b>' : `Rotação do motor: <b>${r}</b> voltas/min`;
    const regua = deP ? `${((lv ? estado.d.tP / DURA : f) * 100).toFixed(1)}%` : `${estado.prologo ? 0 : (tela.rpm / GIRO_MAX) * 100}%`;
    const lenta = deP ? LENTA : lv ? estado.lenta : origem().de === 'alternador' ? passoA().lenta : LENTA, v = vista.slice(2) as NomeVista;
    pg.porPe(texto, regua, estado.cabo >= 0 && !vista.startsWith('p:') ? '<b style="color:var(--cor-cede)">Azul</b>: corrente da bateria, pelo relé, até o motor de partida.' : vista.startsWith('p:') ? `${LEG_P}. Na tela, ${lenta} vezes mais devagar.` : `${falhou ? `${verm('Ilustração.')} ` : ''}${vista.startsWith('a:') ? LEG[v] : LEG_MOTO}${desligado() ? '' : ` Na tela, ${num(lenta, 0)} vezes mais devagar.`}`);
    // Painel: frase, números e gráfico.
    const aviso = lv ? '' : estado.falhaP !== 'nenhuma' ? passoP().falha!.aviso : falhou ? passoA().falha!.aviso : ''; pg.frase.hidden = !aviso; poe(pg.frase, aviso);
    poe(saldoTxt, estado.partindo ? 'A partida está rodando: por uns 3 segundos, a bateria alimenta também o motor de partida. Essa corrente está fora desta conta.' : fraseDoBalanco(b, estado.rpm)); poe(leit6, pg.emLista(leiturasDoBalanco(b, estado.partindo ? 0 : estado.rpm)));
    if (pg.numeros.open) {                                              // no passeio, os números são os do passo
      const parado = e.rpm < 1, L: [string, string][] = [['Rotação do motor', parado ? 'parado, com a chave ligada' : `${num(e.rpm, 0)} voltas/min`], ['Vaivém da corrente', `${num(e.freq, 0)} vezes por segundo`], ['Tensão do alternador sozinho (entre fases)', `${num(e.vazio, 0)} V`], ['Tensão na saída do regulador', parado ? 'desligado' : `${num(s.saida, 1)} V${falhou ? '' : ` (limite: ${num(VREG, 1)} V)`}`], ['Corrente do alternador (conta do teste <a href="#E012">E012</a>)', A(e.alternador)], ['Farol e luzes', A(e.farol)], ['Ventoinha', A(e.ventoinha)], ['Central, painel e ABS', A(e.central)], ['Consumo', A(e.consumo)], ['Bateria', `${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}`], ['Passa a sobrar a partir de', Number.isFinite(e.inicio) ? `${num(e.inicio, 0)} voltas/min` : '—']];
      const horas = e.saldo < 0 ? (eAgora().fracUtil * eAgora().cargaBateria) / -e.saldo / 3600 : 0; L.push(['Da carga cheia até não dar mais partida', horas ? `~${num(horas, 1)} h` : 'não descarrega']); poe(pg.leit, pg.emLista(L));
    }
    // Linha do tempo.
    const tA = estado.d.tA, br = naPartida() ? 1 : barraDe(), fr = tA / br - Math.floor(tA / br); const w0 = s.w[0];
    pg.porTempo(naPartida() ? estado.d.tP / DURA : fr, estado.prologo ? 'a bateria manda a corrente' : naPartida() ? (!lv && passoP().ate === passoP().de ? 'peças' : sP.t < E.botao ? 'parado' : sP.tranco ? 'tranco' : sP.t < E.pegou ? (sP.presa ? 'partindo' : 'botão apertado') : sP.t < E.largou ? 'o motor pegou' : 'botão solto')
      : lv && (estado.rpm < 1 || desligado()) ? 'motor parado' : estado.historia === 'monta' ? (s.abre > 0.98 ? 'aberto' : s.abre < 0.02 ? 'fechado' : fr < 0.7 ? 'fechando' : 'abrindo') : estado.historia !== 'onda' || br > 1 ? `${r} voltas/min` : Math.abs(w0) < 0.12 ? 'ímã na frente da bobina' : Math.abs(w0) > 0.95 ? 'troca de ímã' : w0 > 0 ? 'a corrente vai' : 'a corrente volta');
    // Gráfico do passo ou do que se vê.
    const gr = estado.ficha ? undefined : painelGrafico(); graficos.hidden = !gr;
    for (const n of Object.keys(quadros) as Painel[]) { const q = quadros[n].d, some = gr !== n; if (q.hidden !== some) q.hidden = some; if (!some) desenharPainel(n, s, tela, estado.falhaA); }
  }
  const painelGrafico = (): Painel | undefined => (estado.modo === 'desmontar' ? undefined : livreDoPasso() ? O_QUE_VER.find((x) => x.v === estado.ver)!.painel : origem().de === 'alternador' ? passoA().painel : undefined);

  // ---------- Quadro: tudo sai do instante ----------
  /** fração do passo da partida, e o instante dela com o que está aberto. */
  let f = 0, sP!: AgoraPart, mo!: ModoPart, leva = false;
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), pronta = alt.vivas.length > 0 && (!naPartida() || part.pronta || estado.prologo); f = 0;

    // Relógios: um manda por vez, e só andam depois da chegada.
    if (estado.prologo) { if (!indo && pronta) { estado.cabo += dt; if (estado.cabo > CABO && part.pronta) { deslizar(); estado.prologo = false; estado.cabo = -1; estado.relogio = 0; } } }
    else if (naPartida()) {
      const p = lv ? null : passoP(), andando = !indo && pronta;
      if (estado.ate !== null) { const d = estado.ate - estado.d.tP; if (!indo) estado.d = { ...estado.d, tP: estado.d.tP + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.5, 4 * Math.abs(d))) }; if (Math.abs(d) < 1e-6) estado.ate = null; }
      else if (!p) { if (estado.tocando && andando) estado.d = { ...estado.d, tP: Math.min(DURA, estado.d.tP + dt * (estado.d.tP < E.gira ? 0.35 : 1)) }; }
      else if (estado.tocando && andando) {
        const antes = estado.relogio; estado.relogio = (antes + dt) % (p.volta + 0.4); f = Math.min(1, estado.relogio / p.volta);
        if (p.ate > p.de) { const t = p.de + (p.ate - p.de) * f; if (estado.relogio < antes) mandaP(t); else estado.d = { ...estado.d, tP: t }; } else estado.d = { ...estado.d, tP: 0 };   // na volta do trecho, o rotor segue de onde está
      }
      if (p) f = p.ate > p.de ? Math.max(0, Math.min(1, (estado.d.tP - p.de) / (p.ate - p.de))) : Math.min(1, estado.relogio / p.volta);
      if (lv) { const t = estado.d.tP; estado.cabo = t >= E.botao && t < E.largou ? (estado.cabo < 0 ? 0 : estado.cabo + dt) : -1; if (partidaAcabou(estado.d) && estado.partindo) { deslizar(); mandaA('onda', 0, false); porRpm(RPM_ENTREGA); estado.vista = 'a:baixo'; arrumar(); } }
    } else if (!indo && pronta) {
      const t = estado.d.tA, parou = lv && (estado.rpm < 1 || desligado()); let n = t;
      if (estado.ate !== null) { const d = estado.ate - t; n = t + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.12, 3 * Math.abs(d))); if (Math.abs(d) < 1e-6) estado.ate = null; } else if (estado.tocando && !parou) n = t + dt * ritmo(estado.historia, estado.rpm, lv ? estado.lenta : passoA().lenta);
      if (n !== t) estado.d = { ...estado.d, tA: n };
    }
    if (estado.tocando) estado.tC += dt * 0.8;
    const sep = (x: Foco) => (lv && estado.foco === x ? estado.sep : 0), reg = regime();

    // O instante do alternador, com a conta que vale para o modo.
    let s: InstanteElet; const parado = lv && (estado.partindo || estado.rpm < 1 || desligado());
    if (naPartida()) { teta = tetaDe(estado.d, controles(), estado.falhaP); s = { ...instAlt(0, { historia: 'onda', rpm: 1, farol: false, ventoinha: false }), teta, w: [0, 0, 0] }; } else { s = instAlt(estado.d.tA, controles()); teta = s.teta; if (parado) s = { ...s, w: [0, 0, 0] }; }
    if (lv) { const b = balanco(), en = eAgora(), off = desligado(), z = (x: number) => (off ? 0 : x); s = { ...s, saida: parado ? 0 : Math.min(b.vazio, en.Vreg), setas: { ...s.setas, cargas: estado.tC }, e: { rpm: parado ? 0 : estado.rpm, alternador: z(b.alt), consumo: z(b.consumo), saldo: z(b.saldo), vazio: z(b.vazio), inicio: b.inicio, freq: parado ? 0 : frequencia(estado.rpm), diodos: z(2 * en.Vd * b.alt), farol: b.farolAceso && !off ? (en.farol + en.posicao) / en.Vreg : 0, ventoinha: !b.parado && estado.ventoinha && !off ? en.ventoinha : 0, central: z(b.parado ? en.consumoChave : en.base) } }; }
    agora_ = s; const e = s.e, vv = vistaEm(f), u = Math.max(reg === 'alternador' ? s.abre : 0, sep('alternador')); uAgora = u;
    const alvoN = { rpm: e.rpm, alternador: e.alternador, consumo: e.consumo, saldo: e.saldo, vazio: e.vazio, saida: s.saida }; for (const x of Object.keys(alvoN) as (keyof typeof alvoN)[]) tela[x] = indo ? saiu[x] + (alvoN[x] - saiu[x]) * k : alvoN[x];

    // O instante da partida: o da história ou, fora dela, o trem parado com o rotor solto.
    const uP = reg === 'partida' && passoP().ate === passoP().de ? desmonte(f) : sep('partida'), corte = reg === 'partida' ? origem().i === 2 || (origem().i === 3 && estado.falhaP === 'nenhuma') : lv && !!estado.corte, conta = instPart(naPartida() ? estado.d.tP : 0, estado.falhaP), gira = !parado && lv;
    sP = naPartida() ? { ...conta, g: { ...conta.g, rotor: teta / G }, t: estado.d.tP } : { ...conta, g: { ...conta.g, rotor: teta / G, inclina: gira ? SOLTA : conta.g.inclina }, rpmRotor: gira ? estado.rpm : 0, pegou: gira, t: gira ? DURA : 0 };
    mo = { p: reg === 'partida' ? origem().i : reg === 'cabo' ? -2 : -1, corte, u: uP }; leva = reg === 'partida' || reg === 'cabo' || (lv && sep('sistema') === 0 && !(estado.modo === 'desmontar' && estado.proc) && (estado.partindo || corte || estado.foco === 'partida' && estado.sepAlvo + estado.sep > 0 || estado.ver === 'partida')) && (part.pronta || naPartida());
    const vista = vv.u < 0.5 ? vv.a : vv.b;
    return { ...vv, moto: indo && k < 0.75 && vista === 'a:diodos' ? 0.7 : undefined, quieta: daPartida(vista) || ((vv.u === 0 || vv.a === vv.b) && (u < 0.02 || u > 0.97)) };
  }
  const curto = (x: string) => (x.startsWith('a:') ? x.slice(2) : x);
  function pintar({ v: vv, vista, dt, indo }: QuadroDaVista) {
    const lv = livreDoPasso(), reg = regime(), guiaA = reg === 'alternador', s = agora_, e = s.e, sep = lv && estado.foco === 'sistema' ? estado.sep : 0, u = uAgora;
    viva.pintar({
      regime: reg, s, t: estado.d.tA, vista: curto(vista), a: curto(vv.a), b: curto(vv.b), vu: vv.u, ida, dt, quente: estado.quente, u, monta: guiaA && estado.historia === 'monta', abrindo: lv && estado.foco === 'alternador' && estado.sepAlvo > 0, acende: guiaA && origem().i === 0 && estado.historia === 'onda', so: guiaA && origem().i === 2,
      farol: guiaA ? estado.farol : e.farol > 0, ventoinha: guiaA ? estado.ventoinha : e.ventoinha > 0, falha: estado.falhaA, saldo: tela.saldo, fiosEsperam: indo && saiuAberto && ida.u < 0.7, part: { s: sP, mo, falha: estado.falhaP }, leva, ver: lv ? estado.ver : 'tudo', foco: estado.foco, sep,
      tampa: lv && (sep > 0 || (estado.modo === 'desmontar' && estado.proc === 'proc.magneto')), mover: estado.modo === 'desmontar' ? estado.mover : {}, semFase: estado.modo === 'desmontar' && estado.feitos.some((x) => x.startsWith('em')), cabo: estado.prologo ? estado.cabo : lv && estado.partindo ? estado.cabo : -1, ligado: !(lv && desligado()), selecionada: estado.selecionada,
    });
  }
  /** Por cima da cena: os nomes da partida, os medidores e o botão de partida. */
  function porCima({ vista, dt, indo }: QuadroDaVista, op: string, quieta: boolean) {
    const { w, h: hh, peTopo } = pg.medidas(), lv = livreDoPasso(), reg = regime(), l = livre(); for (const d of part.sobre) d.style.opacity = op;
    medirA(w, hh, reg === 'livre' && (estado.ver === 'carga' || estado.partindo) ? '' : vista.startsWith('a:') ? vista.slice(2) : '', quieta && !(lv && desligado()), dt, l); if (part.pronta) part.medir(w, hh, sP, { ...mo, p: indo ? -2 : mo.p, corte: mo.corte && !indo }, f, lv, l.x1);
    const comBotao = (naPartida() || estado.prologo) && !(reg === 'partida' && mo.u > 0) && !(reg === 'partida' && passoP().ate === passoP().de), aperta = estado.prologo ? estado.cabo >= 0 : sP.botao; dedo.hidden = !comBotao; dedo.classList.toggle('apertado', aperta); dedo.style.bottom = `${hh - peTopo + 6}px`;
  }

  // ---------- Passeio, modos e montagem ----------
  const caps = h('div', { class: 'el-caps', role: 'group', 'aria-label': 'Capítulos' }), bCap = CAPITULOS.map((c) => { const b = botao(c.titulo, () => pg.perguntas.ir(c.passos[0])); caps.append(b); return b; }); pg.topo.prepend(caps);
  /** No primeiro passo, a corrente da bateria chega ao motor de partida pelo cabo; depois a câmera vai até as engrenagens. */
  const comecarCabo = () => { deslizar(); pedirPartida(); mandaP(PASSOS_P[0].de); Object.assign(estado, { prologo: true, viuCabo: true, cabo: 0, relogio: 0, camSolta: false, falhaP: 'nenhuma', eSe: false }); tocarOuNao(true); arrumar(); };
  const { perguntas, sobre, cotas, refs, liga: ligacoes } = apoioUnico();
  pg.comecar({
    pecas: viva.todas, pronta: () => alt.vivas.length > 0 && (regime() !== 'partida' || part.pronta), acerta: viva.acerta, andar, pintar, nomes: (q, geral) => nomes(q.vista as NomeU, geral), porCima, escrever: (vista) => escrever(vista as NomeU), arrastar, marcos,
    peca: (id) => ({ visivel: viva.veuDe(id) >= 0.5 && viva.visivel(id), desvio: viva.desvioDe(id) }),
    valor: (id) => (desligado() ? (valorDaPeca(id, eAgora(), balanco(), estado.rpm, estado.led) ? 'sem corrente: a bateria está solta ou o magneto está aberto' : null) : !livreDoPasso() ? null : valorDaPeca(id, eAgora(), balanco(), estado.rpm, estado.led)),
    guardar: () => { saiuAberto = uAgora > 0.05; saiu = { ...tela }; },
    entrar: (n) => {
      const p = origemDoPasso(n); Object.assign(estado, { falhaA: 'nenhuma', falhaP: 'nenhuma', prologo: false, partindo: false, cabo: -1, relogio: 0 });
      if (p.de === 'partida') { pedirPartida(); mandaP(PASSOS_P[p.i].de); if (n === 0 && !estado.viuCabo) comecarCabo(); }
      else { const a = PASSOS_A[p.i]; Object.assign(estado, { rpm: a.rpm, antes: a.rpm, farol: true, ventoinha: true }); mandaA(a.historia, 0, true); poeRpm(a.rpm); poeGira(true); poeFarol(true); poeVent(true); }
    },
    responder: () => { if (origem().de === 'alternador') { if (!passoA().painel) pg.mais.open = true; } else if (!livreDoPasso() && !estado.prologo) { estado.relogio = 0; mandaP(passoP().de); tocarOuNao(true); } },
    aoESe: () => { if (origem().de === 'partida') { estado.falhaP = estado.eSe ? passoP().falha!.qual : 'nenhuma'; estado.relogio = 0; mandaP(passoP().de); } else estado.falhaA = estado.eSe ? passoA().falha!.qual : 'nenhuma'; },
    soltar: () => { const deP = naPartida() && !estado.partindo; Object.assign(estado, { prologo: false, falhaA: 'nenhuma', falhaP: 'nenhuma' }); if (deP || (estado.historia !== 'onda' && !naPartida())) mandaA('onda', 0, false); },
    aoEscolher: ({ ver, separar, corte }) => { if (corte || (separar && separar !== 'alternador') || (ver && ['partida', 'tudo', 'consumo'].includes(ver))) pedirPartida(); if (separar && estado.partindo) mandaA('onda', 0, false); },
    aoModo: (m, antes) => { if (estado.partindo && m === 'mexer') { escolherVer(antes.ver); estado.vista = antes.vista; } pedirPartida(); poeRpm(estado.rpm); },   // com a partida rodando, a câmera é dela
    aoArrumar: () => {
      if (estado.modo === 'mexer') lugarG.append(graficos); else pg.pEnt.insertBefore(graficos, pg.mais);
      const cap = capituloDe(estado.passo); bCap.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cap))); [...pg.perguntas.numeros.children].forEach((b, i) => { (b as HTMLElement).hidden = capituloDe(i) !== cap; }); rotuloPartir();
    },
  }, [perguntas, sobre, cotas, refs, ligacoes]);
  if (import.meta.env.DEV) (window as unknown as Record<string, { t?: () => number }>).__sistema.t = () => (naPartida() ? estado.relogio : estado.d.tA);
}

/** O que a página guarda além do que é do molde. */
const doSistema = () => ({
  d: novoDiretor(), relogio: 0, historia: 'onda' as Historia, falhaA: 'nenhuma' as FalhaElet, falhaP: 'nenhuma' as Falha, rpm: RPM_ENTREGA, antes: RPM_ENTREGA, farol: true, ventoinha: false, led: false, lenta: 100,
  /** história da partida tocando fora do passeio. */ partindo: false, /** segundos da corrente no cabo de partida; negativo: nenhuma. */ cabo: -1, prologo: false, viuCabo: false, tC: 0,
});
