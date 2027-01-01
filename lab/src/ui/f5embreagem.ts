// Trem de força e embreagem no molde das páginas de sistema (P63.3): do pistão ao pneu, e quem aperta, solta e arrasta os discos.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./embreagem.
// Quem manda é a manete, de 0 (solta) a 1 (toda puxada); o motor gira em câmera lenta, e o câmbio faz o que a conta dá.
import { h, num } from './comum';
import { apoioTrem } from './embreagem/apoio';
import { cenaTrem } from './embreagem/cena';
import { apertoNosDiscos, empurrao, empurraoEm, escorregao, explicaRampa, folgaPorFace, GRAUS, lados, legenda, leituras, MANETE_LIVRE, Movimento, naMao, quemEmpurra, situacao, valorDaPeca } from './embreagem/conta';
import { A_CESTA, A_CUBO } from './embreagem/pecas';
import { DEFINICAO, PASSOS, type NomeVistaE, type VerE } from './embreagem/definicao';
import type { FocoE } from './embreagem/separar';
import { visor } from './embreagem/visor';
import type { Marcha } from '../pecas/cambio-viva';
import { botao, linha, marca, slider } from './sistema/controles';
import { andarCurso, doCurso, mandar } from './sistema/curso';
import type { P3 } from './sistema/definicao';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';
import { suave } from './deslize';

/** Segundos para a manete ir de solta a toda puxada. Ao soltar devagar, no trecho em que os discos pegam, `PEGA` por curso inteiro. */
const PUXA = 1.7, PEGA = 26, CAMARA = { normal: 100, voltas: 17, parar: 60 };
/** Passos 5 e 6 (s): os dois lados juntos, o câmbio parado, quanto ele leva para parar. E onde a marca do cubo para (rad; 0: frente; 90 graus: em cima). */
const JUNTOS = { parar: 3.4, sair: 5 }, PARADO = { parar: 9, sair: 3.4 }, FREIA = 0.8, PARA_EM = 100 * GRAUS;
const VOLTA = 2 * Math.PI, resto = (x: number, m = VOLTA) => ((x % m) + m) % m;
/** Com a manete puxada, um lado de cada vez (s): primeiro o motor, depois a moto empurrada. */
const VEZ = 4.6, doLado = (t: number) => { const x = ((t % (2 * VEZ)) + 2 * VEZ) % (2 * VEZ), rampa = (y: number) => suave(Math.max(0, Math.min(1, Math.min(y, VEZ - 0.3 - y) / 0.5))); return { motor: rampa(x), cambio: rampa(x - VEZ) }; };

export function montarF5Embreagem(el: HTMLElement, arg?: string) {
  const onde = arg?.toLowerCase();
  const pg = pagina<VerE, FocoE, ReturnType<typeof doTrem>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: onde === 'embreagem' ? 1 : onde === 'rampas' ? PASSOS.findIndex((p) => p.historia === 'assiste') : 0 }, palco: { chao: 0, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.62, sombraCentro: [0, 0.3, -0.42] }, estado: doTrem() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaTrem(est, pg.moto), passo = () => PASSOS[estado.passo], mov = new Movimento(); cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let f = 0, ritmo = 0, sentido = 0, pintada = false, ida0: { de: number; ate: number } | null = null, rep: { t0: number; A0: number; t1: number; A1: number; x: number; em: 'mola' | 'torre' } | null = null, anda = true; const movido: Record<string, P3> = {};
  const tinta = { cesta: 0, cubo: 0, roda: 0 }, aCesta = () => A_CESTA - mov.aCesta + tinta.cesta, aCubo = () => A_CUBO - mov.aEntrada + tinta.cubo;
  const ritmoDaManete = (sair: boolean) => (m: number, junto: boolean) => (sair && m < 0.57 && m > 0.05 && !junto ? PEGA : PUXA), giroPorS = () => mov.embreagem().wCesta / mov.lenta, ganho = { parar: escorregao(CAMARA.parar, ritmoDaManete(false)), sair: escorregao(CAMARA.normal, ritmoDaManete(true)) };
  /** Quanto o cubo ainda anda depois que a manete começa a ser puxada. */
  const ateParar = () => giroPorS() * (PUXA * MANETE_LIVRE + FREIA / 2);
  /** Pinta a cesta e o cubo de novo, com as marcas escondidas: alinhadas quando os dois lados giram juntos; e, no passo 6, de modo que se alinhem quando ela prender. */
  function pintaDeNovo(hist: string) {
    const pas = 45 * GRAUS, quer = hist === 'parar' ? PARA_EM - ateParar() - giroPorS() * (JUNTOS.parar + 0.1) : hist === 'sair' ? -70 * GRAUS - ganho.sair - giroPorS() * (PARADO.sair + 0.4) : 60 * GRAUS;
    tinta.cesta += Math.floor(resto(quer - aCesta()) / pas) * pas; tinta.roda = (hist === 'parar' ? 45 * GRAUS : 0) - mov.aRoda; tinta.cubo = 0; tinta.cubo = resto((hist === 'sair' ? -70 * GRAUS : aCesta()) - aCubo());
  }
  /** Quanto esperar nas pontas: o tempo do passo e, dali, até as marcas caírem alinhadas ou o cubo parar com a marca à vista. */
  function espera(hist: 'parar' | 'sair') {
    const p = estado.parada; if (estado.vai === 1) return p > PARADO[hist] && resto(-(aCesta() - aCubo() + ganho[hist])) < 0.06 ? 0 : 1e9;
    return p > JUNTOS[hist] && (hist === 'sair' || resto(PARA_EM - aCubo() - ateParar()) < 0.06) ? 0 : 1e9;
  }
  const historia = () => (livreDoPasso() ? '' : passo().historia), parado = () => (livreDoPasso() ? estado.corte === 'meio' : ['molas', 'manete'].includes(passo().historia)) || nasRampas(), nasRampas = () => (livreDoPasso() ? estado.corte === 'rampas' : ['assiste', 'desliza'].includes(passo().historia)), perto = () => (livreDoPasso() ? !!estado.corte || (estado.sepAlvo > 0 && estado.foco === 'embreagem') || estado.proc === 'proc.embreagem' : passo().ver === 'embreagem');

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), nav = linha(); cont.append(nav);
  slider('Rotação do motor', 1500, 10500, 100, estado.rpm, (x) => `${num(x, 0)} rpm`, (x) => { estado.rpm = x; }, cont);
  const poeTorque = slider('Quem empurra quem', -1, 1, 0.05, estado.torque, empurrao, (x) => { estado.torque = x; }, cont);
  pg.seletor('Marcha', [['0', 'Neutro'], ...[1, 2, 3, 4, 5, 6].map((k): [string, string] => [String(k), `${k}ª`])], (v) => { estado.marcha = Number(v) as Marcha; }, nav).value = '1';
  pg.seletor('Câmera lenta', [['20', '20 vezes'], ['100', '100 vezes'], ['500', '500 vezes']], (v) => { estado.lenta = Number(v); }, nav).value = '100';
  /** As três situações, no corte das rampas: o torque e a manete. */
  const SITUACOES: [string, number, number][] = [['Acelerando', 1, 0], ['Reduzindo de uma vez', -1, 0], ['Manete puxada', 0, 1]], situacoes = SITUACOES.map(([t, torque, m]): [string, () => void] => [t, () => { pg.cortarEm('rampas'); estado.torque = torque; poeTorque(torque); estado.ate = m; }]);
  cont.append(h('p', { class: 'nota' }, 'Ver as rampas, no corte de cima:')); { const l = linha(); l.append(...situacoes.map(([t, f]) => botao(t, f))); cont.append(l); }
  marca('Carcaça do motor, transparente', false, (x) => { estado.carcaca = x; }, cont); pg.marcaNomes(cont);
  const cartoes = h('dl', { class: 'leituras f5' }), frase = h('p', { class: 'sis-frase' }), nota = h('p', { class: 'nota' }), leit = h('dl', { class: 'leituras f5' }), leg = h('p', { class: 'nota' }); pg.pMexer.append(cont, frase, nota, cartoes, leit, leg);
  const vis = visor(); pg.palco.append(vis.el);

  // ---------- Quadro: a manete anda, o motor gira ----------
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), hist = historia(), pronta = cena.pronta() && (!!p.abre || lv || cena.montada()) && (lv || !p.corte || cena.cortada() > 0.98) && (lv || pintada || !comMarcas(hist)), m0 = estado.m;
    if (hist !== 'voltas') anda = andarCurso(estado, { dt, indo, k }, { livre: lv, pronta, de: p.de, pontas: lv ? [estado.vai, estado.vai] : [p.de, p.ate], cicla: !lv && p.de !== p.ate, dura: (m) => ritmoDaManete(hist === 'sair' && estado.vai === 0)(m, mov.embreagem().junto), pausa: hist === 'parar' || hist === 'sair' ? espera(hist) : p.pausa ?? 1 });
    else { anda = estado.tocando; if (indo) estado.m = estado.saiu * (1 - k); else if (pronta && anda) estado.relogio += dt; }
    Object.assign(mov, lv ? { rpm: estado.rpm, lenta: estado.lenta } : { rpm: 3000, lenta: hist === 'voltas' ? CAMARA.voltas : hist === 'parar' ? CAMARA.parar : CAMARA.normal, freiaEm: hist === 'parar' ? FREIA : 0 }); if (Math.abs(estado.m - m0) > 1e-5) sentido = Math.sign(estado.m - m0); mov.engata(lv ? estado.marcha : hist === 'voltas' ? estado.conta.marcha : 1); mov.manete = estado.m;
    const livreT = estado.sepAlvo > 0 || estado.proc || (!mov.marcha && !nasRampas()) ? 0 : estado.torque, quer = lv ? livreT : indo ? 0 : empurraoEm(hist, estado.relogio); mov.torque += (quer - mov.torque) * (estado.quente ? 1 : Math.min(1, dt * 7));
    const t = estado.relogio, g = hist === 'gasto' && !indo ? suave(Math.min(1, Math.max(0, (t - 3.8) / 2.6))) : 0; estado.gasto += (g - estado.gasto) * Math.min(1, dt * 5); mov.escorrega = hist === 'gasto' && t > 7.4 && !indo ? 1 - 0.3 * Math.min(1, (t - 7.4) / 1.2) : 0; estado.lado = hist === 'lados' && !indo && cena.aberta() > 0.96 ? doLado((estado.desde += anda ? dt : 0)) : { motor: 0, cambio: 0 };
    // Ao entrar no passo, a embreagem já está como ele a pede: presa, ou com o câmbio parado e uma torre bem no corte.
    if (!lv && indo && ['parar', 'gasto', 'voltas'].includes(hist) && estado.m < 0.02) mov.prende();
    if (!lv && indo && hist === 'sair') { mov.wCubo = 0; ida0 ??= { de: mov.aEntrada, ate: mov.repouso('torre').A }; mov.girarAte(mov.theta, ida0.de + (ida0.ate - ida0.de) * k); } else ida0 = null;
    if (indo) pintada = false; else if (!pintada && cena.pronta() && cena.semMarcas()) { if (!lv && hist !== 'sair' && comMarcas(hist)) mov.prende(); pintaDeNovo(hist); pintada = true; }
    if (parado()) {                                                          // motor parado, com uma mola em cima e uma torre embaixo, bem no corte
      const emCima = nasRampas() ? 'torre' : 'mola'; if (rep?.em !== emCima) { const alvo = mov.repouso(emCima); rep = { t0: mov.theta, A0: mov.aEntrada, t1: alvo.theta, A1: alvo.A, x: 0, em: emCima }; } rep.x = estado.quente ? 1 : Math.min(1, rep.x + dt / 1.3); const u = suave(rep.x); mov.girarAte(rep.t0 + (rep.t1 - rep.t0) * u, rep.A0 + (rep.A1 - rep.A0) * u); ritmo = 0;
      if (nasRampas()) {                                                     // a câmera gira com o cubo: só se vê quanto a cesta anda a mais ou a menos que ele
        const em = mov.embreagem(), d = em.daRoda ? -0.3 * em.rp.alivio : em.aberta ? 0.5 : 0; if (em.aberta) mov.wCubo = 0; else if (!em.daRoda) mov.prende();
        if (anda && !indo && rep.x === 1) { const g = d * (((3000 * Math.PI) / 30 / CAMARA.normal) * dt); rep.t0 += g; rep.t1 += g; }
      }
    } else {
      rep = null; const c = estado.conta, fim = hist === 'voltas' && !indo && c.espera > 0; ritmo += ((anda && !fim && !(hist === 'voltas' && t < 1.2) ? 1 : 0) - ritmo) * Math.min(1, dt * (anda ? 5 : 30)); const q = dt * ritmo;
      if (hist === 'lados') { const w = ((3000 * Math.PI) / 30 / CAMARA.normal) * q * 1.6; mov.wCubo = 0; mov.girarAte(mov.theta + w * estado.lado.motor, mov.aEntrada - (w * estado.lado.cambio) / 3.27); } else mov.passo(q);
      if (hist === 'voltas' && !indo) {                                      // a roda dá uma volta em 1ª; depois, em 6ª
        if (c.espera > 0) { if (anda) c.espera -= dt; if (c.espera <= 0) { c.espera = 0; c.marcha = c.marcha === 1 ? 6 : 1; mov.zerarVoltas(); c.motor = c.roda = 0; } }
        else { c.motor = mov.voltas.motor; c.roda = mov.voltas.roda; if (c.roda >= 1) { c.motor /= c.roda; c.roda = 1; c.espera = 2.4; } }
      } else mov.zerarVoltas();
    }
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    f = indo ? 0 : Math.min(1, Math.max(f, t / (p.dura ?? 9))); const c = trilho(p.cam, f); return { ...c, quieta: c.u === 0 || c.a === c.b };
  }

  // ---------- Desenho ----------
  const LISTA: Partial<Record<NomeVistaE, string>> = { lado: 'lado', cima: 'cima', esquerda: 'esquerda', corrente: 'corrente', cambio: 'cambio', motor: 'motor', semaforo: 'semaforo', fora: 'fora', aberta: '', proc: 'aberta', lados: 'lados', meio: 'meio', folgas: 'folgas', quarto: 'quarto', rampas: 'rampas', rampa: 'rampas' };
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), p = passo(), hist = historia(), em = mov.embreagem(), t = estado.relogio;
    for (const id of new Set([...Object.keys(movido), ...Object.keys(estado.mover)])) { const a = movido[id] ??= [0, 0, 0], b = estado.mover[id] ?? [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * Math.min(1, dt * 5); }
    cena.pintar({
      dt, quente: estado.quente, m: mov, ver: perto() ? 'embreagem' : lv ? estado.ver : p.ver ?? 'tudo', corte: lv ? estado.corte : p.corte ?? '', gasto: estado.gasto, mover: movido, carcaca: lv && estado.carcaca ? 'tudo' : 'cilindro', selecionada: estado.selecionada,
      abre: { embreagem: (lv && estado.foco === 'embreagem' ? estado.sepAlvo : 0) || +(!lv && !!p.abre && !indo && f > 0.1), trem: lv && estado.foco === 'trem' ? estado.sepAlvo : 0 },
      caminho: indo ? null : hist === 'caminho' ? (t > 4.2 ? t - 4.2 : null) : lv && estado.ver === 'caminho' && mov.marcha && !em.aberta ? (estado.desde += dt) : null, molas: hist === 'molas' && !indo && cena.cortada() > 0.98 ? Math.max(0, t - 0.8) : null,
      empurra: hist === 'manete' || (lv && !!estado.corte) ? 1 - em.ap : 0, aperta: !indo && (hist === 'manete' || (lv && estado.corte === 'meio')) ? em.ap + 0.001 : 0, ladosLigados: hist === 'lados', mola: hist === 'gasto' && !indo ? 1 - 0.75 * estado.gasto : 0, tinta, calor: !indo && nasRampas() ? (em.daRoda && anda ? 0.35 + 0.65 * em.rp.alivio : 0) : !indo && em.patina && !parado() && ritmo > 0.1 && hist !== 'lados' ? Math.min(1, 0.35 + (em.daRoda ? 0.65 * em.rp.alivio : 0.9 * (1 - mov.wCubo / em.wCesta))) : 0, lado: estado.lado, marcas: pintada && !parado() && hist !== 'lados' && hist !== 'caminho', veu: hist === 'caminho', lista: hist === 'lados' ? 'passo' : LISTA[vista as NomeVistaE] ?? '',
    });
  }
  function porCima(_: QuadroDaVista, op: string) {
    const hist = historia(), lv = livreDoPasso(), l = lados(mov), rampa = nasRampas(), em = mov.embreagem(), atras = 1 / (1 + 0.3 * em.rp.alivio), gira = rampa || (lv && !parado() && estado.sepAlvo === 0) || ['parar', 'sair', 'gasto'].includes(hist), sem = hist === 'caminho' || (lv && estado.sepAlvo > 0) || (lv && !!estado.proc);
    vis.por(sem ? null : { manete: estado.m, sentido: Math.abs(estado.m - estado.vai) < 1e-5 ? 0 : sentido, giros: !gira ? null : em.daRoda ? { motor: l.motor, cambio: l.cambio, fracao: 1, doMotor: atras } : rampa ? { motor: em.aberta ? 'gira' : 'juntos', cambio: em.aberta ? 'parado' : 'juntos', fracao: em.aberta ? 0 : 1 } : { motor: l.motor, cambio: l.cambio, fracao: l.fracao }, aperto: rampa ? { ...apertoNosDiscos(mov), titulo: 'Aperto nos discos' } : null, voltas: hist === 'voltas' ? estado.conta : null, op: hist === 'voltas' || gira ? '1' : op === '0.00' ? '0' : '1' }); if (!sem) vis.lugar(pg.medidas().peTopo); pg.margem.quadros = rampa && !sem ? [vis.quadro()] : [];   // nas rampas o visor é mais alto, e os nomes desviam dele
  }

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `, MOTOR = cor('#cf7a26', 'gira com o motor'), CAMBIO = cor('#3f7fc6', 'gira com o câmbio'), FORCA = cor('#ffd000', 'força passando'), LEVA = cor('#ffd000', 'seta: para onde o platô é levado'), RISCO = cor('#e0218a', 'risco de tinta, para comparar os giros');
  function escrever() {
    const lv = livreDoPasso(), hist = historia(), l = lados(mov), folga = folgaPorFace(mov), sit = situacao(mov), corta = lv ? !!estado.corte : false;
    const texto = hist === 'caminho' ? 'A força, do pistão ao pneu' : hist === 'lados' ? (estado.lado.cambio > 0 ? '<b>Motor desligado, moto empurrada.</b>' : '<b>Motor ligado, moto parada.</b>') : nasRampas() ? quemEmpurra(mov) : hist === 'voltas' ? `Motor: <b>${num(estado.conta.motor, 1)}</b> voltas · roda: <b>${num(estado.conta.roda, 2)}</b>` : parado() ? `Motor parado · manete <b>${naMao(estado.m)}</b>` : hist === 'gasto' ? (estado.gasto > 0.6 ? 'Discos no limite do desgaste (ampliado 2,5 vezes)' : 'Discos novos') : `Cesta: <b>${l.motor}</b> · cubo: <b>${l.cambio}</b>`;
    const cores = hist === 'caminho' ? FORCA : hist === 'voltas' ? cor('#e0218a', 'risco de tinta na roda, para contar a volta') : nasRampas() ? MOTOR + CAMBIO + (mov.torque > 0.08 ? cor('#ff8a14', 'seta: o empurrão do motor, no sentido do giro') : mov.torque < -0.08 ? cor('#2f8cff', 'seta: o empurrão do câmbio, no sentido do giro') : '') + LEVA + (mov.embreagem().daRoda ? cor('#ff3d12', 'atrito') : '') : MOTOR + CAMBIO + (hist === 'lados' ? '<span>Cor mais clara: girando agora.</span>' : '') + (parado() || corta || hist === 'gasto' ? FORCA : '') + (parado() || hist === 'lados' ? '' : RISCO) + (hist === 'sair' || hist === 'gasto' || (lv && mov.embreagem().patina) ? cor('#ff3d12', 'atrito') : '');
    pg.porPe(texto, `${(100 * estado.m).toFixed(1)}%`, `${cores}${nasRampas() ? '<br>A câmera gira junto com o cubo. O afastamento do platô é exagerado, e o ângulo das rampas é suposto.' : hist === 'manete' || (lv && estado.m > 0.5) ? '<br>Folga desenhada 6 vezes maior.' : hist === 'gasto' ? '<br>Ilustração: quanto escorrega não é medida.' : ''}`); pg.porTempo(estado.m, naMao(estado.m)); pg.frase.hidden = true;
    const ls: [string, string][] = nasRampas() ? [['Quem empurra', mov.torque > 0.08 ? 'o motor' : mov.torque < -0.08 ? 'a roda' : 'ninguém'], ['Força e ângulo das rampas', 'sem número: não há dado publicado']] : parado() ? [['Motor', 'parado, para o corte ficar claro']] : leituras(mov), dois: [string, string][] = [['Motor: cesta e discos de fricção', `${l.motor}<br><small>${l.porque}</small>`], ['Câmbio: cubo, platô e discos de aço', `${l.cambio}<br><small>${l.estado}</small>`]];
    if (estado.modo === 'mexer') { poe(frase, `<strong>${sit}</strong>`); poe(nota, folga); poe(cartoes, parado() && !nasRampas() ? '' : pg.emLista(dois)); poe(leit, pg.emLista(ls)); poe(leg, nasRampas() ? explicaRampa(mov) : parado() ? '' : legenda(mov)); } if (pg.numeros.open) poe(pg.leit, pg.emLista([...ls, ...(parado() || hist === 'lados' ? [] : dois), ['Embreagem', `${sit}. ${folga}`]]));
  }
  const ir = (m: number) => () => { estado.ate = m; if (!livreDoPasso()) pg.tocarOuNao(false); };
  const livrar = () => { mandar(estado, 0); estado.desde = 0; };

  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.medidas().w < 620),
    peca: () => ({ visivel: false }), valor: (id) => (parado() && !nasRampas() ? 'motor parado, para o corte ficar claro' : valorDaPeca(id, mov)),
    marcos: () => (livreDoPasso() && nasRampas() ? situacoes : !livreDoPasso() && passo().de === passo().ate ? [] : [['manete solta', ir(0)], ['onde ela pega', ir(0.5)], ['toda puxada', ir(1)]]),
    arrastar: (x) => { estado.m = estado.vai = x; estado.segura = true; }, guardar: () => { estado.saiu = estado.m; },
    entrar: (n) => { Object.assign(estado, { relogio: 0, desde: 0, vai: PASSOS[n].de, parada: 0, segura: false, ate: null, conta: contagem() }); mov.zerarVoltas(); f = 0; },
    responder: () => { const p = passo(); Object.assign(estado, { relogio: Math.min(estado.relogio, p.historia === 'caminho' ? 4.2 : p.historia === 'molas' ? 0.8 : p.historia === 'gasto' ? 0 : estado.relogio), conta: contagem() }); mov.zerarVoltas(); if (p.de !== p.ate) mandar(estado, p.de); pg.tocarOuNao(true); }, aoESe: () => {},
    soltar: livrar, aoEscolher: livrar, aoModo: () => { livrar(); estado.ate = null; estado.segura = false; pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioTrem());
  if (import.meta.env.DEV) Object.assign((window as unknown as Record<string, object>).__sistema, { t: () => estado.relogio, mov });
}

const comMarcas = (hist: string) => ['', 'parar', 'sair', 'gasto', 'voltas'].includes(hist);
const contagem = () => ({ marcha: 1 as Marcha, motor: 0, roda: 0, /** segundos parada, com a volta completa à vista. */ espera: 0 });
/** O que a página guarda além do que é do molde. */
const doTrem = () => ({ ...doCurso(), rpm: 3000, marcha: 1 as Marcha, lenta: 100, /** quem empurra quem, no modo Mexer: de -1 (a roda) a 1 (o motor). */ torque: 0.5, carcaca: false, gasto: 0, /** relógio das repetições. */ desde: 0, lado: { motor: 0, cambio: 0 }, conta: contagem() });
