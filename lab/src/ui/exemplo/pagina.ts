// Exemplo mínimo do molde: a cena, o que anda com o tempo e o que cada controle faz. Copie a pasta, troque as peças e ligue a rota em main.ts.
import * as THREE from 'three';
import { h, num } from '../comum';
import { saidaVazia, type Deslizavel } from '../deslize';
import { material } from '../estudio';
import { slider } from '../sistema/controles';
import { pagina, trilho, V } from '../sistema/pagina';
import { DEFINICAO, RODA } from './definicao';

export function montarExemplo(el: HTMLElement) {
  const pg = pagina(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: 0, sombraMeia: 0.6 }, estado: { t: 0, voltas: 0.3 } }), { est, estado, ida } = pg;

  // Cena: cada peça é um item deslizável (deslize.ts), com a matriz escrita à mão, para as trocas de passo serem contínuas.
  const peca = (id: string, g: THREE.BufferGeometry, cor: string, onde: THREE.Matrix4) => { const me = material(cor, 'fundido'), m = new THREE.Mesh(g, me.mat); m.matrixAutoUpdate = false; m.castShadow = true; m.userData.peca = id; est.cena.add(m); return { ...me, m, de: saidaVazia(), onde } satisfies Deslizavel & { onde: THREE.Matrix4 }; };
  const c = V(RODA), itens = [
    peca('roda.t', new THREE.CylinderGeometry(0.3, 0.3, 0.11, 6).rotateZ(Math.PI / 2), '#59616f', new THREE.Matrix4().setPosition(c)),
    peca('quadro.balanca', new THREE.BoxGeometry(0.03, 0.04, 0.45), '#a8b0bd', new THREE.Matrix4().setPosition(c.x + 0.08, c.y, c.z - 0.22)),
  ], M = new THREE.Matrix4(), ray = new THREE.Raycaster();

  const cont = h('div', { class: 'comando3d' }); slider('Voltas por segundo, na tela', 0, 1, 0.05, estado.voltas, (x) => num(x, 2), (x) => { estado.voltas = x; }, cont); pg.marcaNomes(cont); pg.pMexer.append(cont);

  pg.comecar({
    pecas: () => itens, pronta: () => true, peca: () => ({ visivel: true }), valor: () => null,
    acerta: (x, y) => { ray.setFromCamera(new THREE.Vector2(x, y), est.camera); const a = ray.intersectObjects(itens.map((i) => i.m))[0]; return a ? { id: a.object.userData.peca as string, ponto: a.point } : null; },
    andar: ({ dt, indo }) => { if (!indo && estado.tocando) estado.t += dt * estado.voltas; return pg.livreDoPasso() ? { a: estado.vista, b: estado.vista, u: 0 } : trilho(DEFINICAO.perguntas[estado.passo].cam, estado.t % 1); },
    pintar: ({ indo }) => itens.forEach((v, i) => {
      M.copy(v.onde); if (!i) { M.multiply(new THREE.Matrix4().makeRotationX(-2 * Math.PI * estado.t)); M.elements[12] += 0.3 * estado.sep; }
      if (indo) ida.pose(v, M); v.m.matrix.copy(M); v.m.matrixWorldNeedsUpdate = true;
    }),
    nomes: (_, geral) => geral(), porCima: () => {}, escrever: () => { pg.porPe('Roda', `${(estado.t % 1) * 100}%`, 'Exemplo do molde.'); pg.porTempo(estado.t % 1, `${num(estado.t % 1, 2)} de volta`); },
    arrastar: (x) => { estado.t = Math.floor(estado.t) + x; }, marcos: () => [['meia volta', () => { estado.t = 0.5; pg.tocarOuNao(false); }]],
    guardar: () => {}, entrar: () => { estado.t = 0; }, responder: () => { pg.mais.open = true; }, aoESe: () => {}, soltar: () => {}, aoEscolher: () => {}, aoModo: () => {}, aoArrumar: () => {},
  }, []);
}
