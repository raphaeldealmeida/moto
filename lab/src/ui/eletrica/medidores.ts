// Etiquetas com barras presas às peças do alternador: o vaivém da corrente, a tensão e o balanço. Página do alternador e página única (P58).
import * as THREE from 'three';
import { DENTRO, levar } from '../../pecas/elet-moto';
import { retificada, type P3 } from '../../pecas/elet-viva';
import type { FalhaElet, InstanteElet } from '../../pecas/elet-viva2';
import { h, num } from '../comum';
import { V } from './alt-cena';
import { A, type NomeVista } from './alt-passos';
import type { NumerosDaTela } from './graficos';
import type { Livre } from './nomes';

export function criarMedidores(rotulos: HTMLElement, palco: HTMLElement, camera: THREE.PerspectiveCamera, c: { agora: () => InstanteElet; tela: () => NumerosDaTela; falha: () => FalhaElet }) {
  const estreita = () => palco.clientWidth < 560, pa = new THREE.Vector3();
  // ---------- Medidores presos às peças ----------
  /** `em`: a peça; `dx`, `dy`: onde a caixa fica em relação a ela (px, do meio da caixa). */
  interface Medidor { d: HTMLElement; em: P3; dx: number; dy: number; v: NomeVista; ler: () => void; vis: number; /** `em`, `dx` e `dy` em tela estreita, quando são outros. */ celular?: [P3, number, number] }
  const medidor = (v: NomeVista, em: P3, dx: number, dy: number, rot: string, partes: string[], ler: (barras: HTMLElement[], valor: HTMLElement, nome: HTMLElement) => void): Medidor => {
    const d = h('div', { class: 'alt-medidor' }), nome = h('em'), valor = h('b'), barras = partes.map((c) => { const i = h('i'); i.style.background = c; return i; }); nome.innerHTML = rot; d.append(nome, ...barras, valor); rotulos.append(d);
    return { d, em, dx, dy, v, ler: () => ler(barras, valor, nome), vis: 0 };
  };
  /** Etiqueta com o zero no meio: a corrente vai (para a direita) ou volta (para a esquerda). */
  const vaivemDe = (v: NomeVista, em: P3, dx: number, dy: number, rot: string, ler: () => number): Medidor => {
    const m = medidor(v, em, dx, dy, rot, [], () => { const x = ler(); i.style.left = `${50 + Math.min(0, x) * 50}%`; i.style.width = `${Math.abs(x) * 50}%`; }), t = h('div', { class: 'alt-zero' }), i = h('i'); t.append(i); m.d.append('volta', t, 'vai'); m.d.querySelector('b')!.remove(); return m;
  };
  const px = (b: HTMLElement, x: number) => { b.style.width = `${Math.max(0, x).toFixed(1)}px`; }, escV = () => (palco.clientWidth < 560 ? 0.9 : 1.7), escA = () => (palco.clientWidth < 560 ? 4 : 8), LAR = 'var(--cor-recebe)', AZ = 'var(--cor-cede)';
  const medidores: Medidor[] = [
    vaivemDe('bobina', [42.5, -5, 18], 0, 78, 'corrente na bobina', () => c.agora().w[0]),
    ...[0, 1, 2].map((f) => Object.assign(vaivemDe('frente', [-70, 82, 14], -150, 32 * (f - 1), `fio ${f + 1}`, () => c.agora().w[f]), { celular: [[0, -58, 14], 0, 8 + 25 * f] })),
    ...[0, 1, 2].map((f) => Object.assign(vaivemDe('diodos', levar('regulador', [DENTRO.volta, DENTRO.linha[f], DENTRO.fundo]), 165, 0, `fio ${f + 1}`, () => c.agora().w[f]), { celular: [levar('regulador', [-22, DENTRO.linha[2], DENTRO.fundo]), 34, 42 + 25 * f] })),
    Object.assign(vaivemDe('diodos', levar('regulador', [DENTRO.saida, 0, DENTRO.fundo]), -150, 0, 'saída', () => retificada(c.agora().teta)), { celular: [levar('regulador', [22, DENTRO.linha[2], DENTRO.fundo]), -40, 67] }),
    medidor('regulador', [0, -62, 20], 20, 34, 'sem regulador<small class="responde">, daria</small>', ['var(--suave)'], ([b], v) => { px(b, c.tela().vazio * escV()); v.textContent = `${num(c.tela().vazio, 0)} V`; }),
    medidor('regulador', levar('regulador', [0, 104, 0]), -30, -34, 'com regulador', [LAR], ([b], v, n) => { const t = c.falha() === 'naoLimita' ? 'sem limite' : 'com regulador'; if (n.textContent !== t) n.textContent = t; px(b, c.tela().saida * escV()); b.style.background = c.falha() === 'naoLimita' ? 'var(--cor-falha)' : LAR; v.textContent = `${num(c.tela().saida, 1)} V`; }),
    medidor('baixo', [0, -62, 20], 0, 30, 'alternador<small class="responde"> dá</small>', [LAR], ([b], v) => { px(b, c.tela().alternador * escA()); v.textContent = A(c.tela().alternador); }),
    medidor('baixo', [-180, 440, -118], 70, -44, 'a moto gasta', [LAR, AZ], ([a, b], v) => { const doAlt = Math.min(c.tela().alternador, c.tela().consumo); px(a, doAlt * escA()); px(b, (c.tela().consumo - doAlt) * escA()); v.textContent = A(c.tela().consumo); }),
    medidor('baixo', levar('bateria', [0, -48, 0]), 0, 34, 'bateria<small class="responde"> cede</small>', [LAR], ([b], v, n) => { const cede = c.tela().saldo < 0, t = cede ? ' cede' : ' recebe', q = n.lastElementChild!; if (q.textContent !== t) q.textContent = t; b.style.background = cede ? AZ : LAR; px(b, Math.abs(c.tela().saldo) * escA()); v.textContent = A(Math.abs(c.tela().saldo)); }),
  ];
  /** Em tela estreita as etiquetas do mesmo passo ficam em pilha: sem espaço, a pilha sobe inteira, e nenhuma cobre a outra. */
  const pilha = (m: Medidor, dy: number) => (estreita() && m.celular ? Math.max(...medidores.filter((o) => o.v === m.v && o.celular).map((o) => o.celular![2])) - dy : 0);
  function medir(w: number, hh: number, vista: string, parada: boolean, dt: number, l: Livre) {
    for (const m of medidores) {
      m.vis = Math.max(0, Math.min(1, m.vis + (parada && m.v === vista ? dt : -2 * dt) / 0.35)); m.d.style.display = m.vis > 0.02 ? '' : 'none'; if (m.vis <= 0.02) continue; m.d.style.opacity = m.vis.toFixed(2); m.ler();
      const [em, mdx, mdy] = (estreita() && m.celular) || [m.em, m.dx, m.dy]; pa.copy(V(em)).project(camera); const x = ((pa.x + 1) / 2) * w + mdx, y = ((1 - pa.y) / 2) * hh + mdy, L = m.d.offsetWidth, H = m.d.offsetHeight;
      m.d.style.transform = `translate(${Math.max(l.x0, Math.min(l.x1 - L, x - L / 2)).toFixed(1)}px, ${Math.max(l.y0, Math.min(l.y1 - H - pilha(m, mdy), y - H / 2)).toFixed(1)}px)`;
    }
  }
  return { medidores, medir };
}
