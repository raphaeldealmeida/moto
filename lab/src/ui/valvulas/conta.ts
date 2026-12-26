// As válvulas na página do molde: em que ângulo do ciclo cada passo está, o que empurra o quê, a folga, e o que a tela diz. Tudo sai das contas de
// ../../pecas/valv-viva.ts, as mesmas da versão anterior da página. Milímetros, no referencial do motor: X para a frente, Y ao longo do cilindro, Z para a direita. Puro.
import { valor } from '../../parametros';
import { batida, COROA, DENTES_COMANDO, DENTES_VIRABREQUIM, descida, FOLGA, GRAUS_POR_DENTE, LADOS, LEVANTAMENTO, tempoDoCiclo, type EstadoValv, type LadoId, type P3 } from '../../pecas/valv-viva';
import { num } from '../comum';
import { suave } from '../deslize';

export const RPM_LENTA = Math.round((valor('motor.rot_marcha_lenta') * 30) / Math.PI / 50) * 50, RPM_MAX = Math.round((valor('motor.rot_limite') * 30) / Math.PI / 100) * 100;
/** Quantas vezes a folga aparece maior, e quanto a haste quente aparece mais comprida (mm): só ilustração, o manual não diz. */
export const AMPLIA = 60, CRESCE = 3.1;
export const volta = (x: number, m = 720) => ((x % m) + m) % m;
const u01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- O tempo de cada passo ----------
/** Cada ponto: [segundo do passo, ângulo do ciclo (graus)]. O último é o primeiro, uma ou duas voltas depois: o passo recomeça sem salto. */
export type Roteiro = [number, number][];
export const DURACAO = (r: Roteiro) => r[r.length - 1][0];
/** Entre dois pontos anda com começo e fim suaves; o ângulo não volta para trás. */
export function anguloEm(r: Roteiro, t: number): number {
  const D = DURACAO(r), n = Math.floor(t / D), x = t - n * D; let i = 1; while (i < r.length - 1 && x > r[i][0]) i++;
  const [t0, a] = r[i - 1], [t1, b] = r[i]; return n * (r[r.length - 1][1] - r[0][1]) + a + (b - a) * suave((x - t0) / (t1 - t0));
}
/** O segundo do passo em que o ciclo está mais perto de `f`: por onde continuar quando a pessoa solta o controle. */
export function tempoDe(r: Roteiro, f: number): number { let m = 0, d0 = 1e9; for (let t = 0; t < DURACAO(r); t += 0.02) { const d = Math.abs(volta(anguloEm(r, t) - f + 360) - 360); if (d < d0 - 1e-9) { d0 = d; m = t; } } return m; }

// ---------- Quem empurra ----------
export type Momento = 'fechada' | 'abrindo' | 'toda aberta' | 'fechando';
export function momentoDa(id: LadoId, f: number): Momento { const l = LADOS[id], x = l.abertura(f); return x <= 0 ? 'fechada' : x > LEVANTAMENTO - 0.05 ? 'toda aberta' : l.ponta(f + 1) > l.ponta(f) + 1e-6 ? 'abrindo' : 'fechando'; }
/** Quanto do empurrão do ressalto já chegou (0 a 1) a cada peça, na ordem; sai do ângulo, então vale também com a pessoa arrastando. */
export interface Empurrao { ressalto: number; rolete: number; balancim: number; parafuso: number; valvula: number }
const ANDA = 34;
export function empurrao(id: LadoId, f: number): Empurrao {
  const l = LADOS[id], g = volta(f - (l.abre - 22)), some = 1 - u01((g - (l.fecha - l.abre) / 2 - 22) / 14), x = g > 400 ? 0 : some, c = (de: number, ate: number) => x * u01((g / ANDA - de) / (ate - de));   // some logo depois do ponto mais alto, quando a mola passa a mandar
  return { ressalto: c(0, 0.15), rolete: c(0.1, 0.35), balancim: c(0.3, 0.6), parafuso: c(0.55, 0.8), valvula: c(0.75, 1) };
}
/** Quanto a mola manda (0 a 1): tudo enquanto a válvula fecha; depois de fechada, segura. */
export function daMola(id: LadoId, f: number): number { const l = LADOS[id], meio = (l.abre + l.fecha) / 2, g = volta(f - meio); return u01((g - 6) / 18) * (1 - u01((g - 560) / 30)); }
/** Por onde o empurrão anda, do ressalto à válvula: sobe no rolete, passa pelo eixo do balancim e desce pela haste. */
export function caminhoDoEmpurrao(id: LadoId, f: number, z: number): P3[] {
  const l = LADOS[id], [cx, cy] = l.rolete(f), ab = l.abertura(f), n = (k: number, w = 0): P3 => { const q = l.no(k, w); return [q[0], q[1], z]; };
  return [[cx * 0.4, 5.5, z], [cx, cy + 3, z], [l.A[0], l.A[1] + 3.5, z], n(96 - ab), n(10 - ab)];
}
/** A seta da mola: do assento dela até o prato, ao lado das espiras. */
export function caminhoDaMola(id: LadoId, ab: number, w: number, z: number): P3[] { const l = LADOS[id]; return [44, 60, 82 - ab].map((k) => { const q = l.no(k, w); return [q[0], q[1], z] as P3; }); }

// ---------- A folga ----------
export type CasoFolga = 'fria' | 'quente' | 'semFolga' | 'demais';
/** Distância desenhada do parafuso à haste fria e quanto a haste cresceu (mm no desenho). */
export interface Folga { vao: number; cresce: number }
export const CASOS: Record<CasoFolga, Folga> = { fria: { vao: FOLGA.esc * AMPLIA, cresce: 0 }, quente: { vao: FOLGA.esc * AMPLIA, cresce: CRESCE }, semFolga: { vao: 0, cresce: CRESCE }, demais: { vao: 2 * FOLGA.esc * AMPLIA, cresce: 0 } };
/** O que sobra de espaço, e quanto a válvula fica longe da sede porque a haste não tem para onde crescer. */
export const sobra = ({ vao, cresce }: Folga) => ({ espaco: Math.max(0, vao - cresce), abre: Math.max(0, cresce - vao) });
export const entreFolgas = (a: Folga, b: Folga, k: number): Folga => ({ vao: a.vao + (b.vao - a.vao) * k, cresce: a.cresce + (b.cresce - a.cresce) * k });
/** O passo da folga: fria com o espaço certo; esquenta e ainda fecha; esfria, e o parafuso desce até encostar; esquenta outra vez, e a válvula não chega à sede. */
export const PASSO_FOLGA: [number, Folga][] = [[0, CASOS.fria], [1.6, CASOS.fria], [3, CASOS.quente], [4.6, CASOS.quente], [5.4, CASOS.fria], [6.4, { vao: 0, cresce: 0 }], [7.2, { vao: 0, cresce: 0 }], [8.8, CASOS.semFolga], [18, CASOS.semFolga], [19.2, CASOS.fria]];
export function folgaEm(t: number): Folga { const D = PASSO_FOLGA[PASSO_FOLGA.length - 1][0], x = volta(t, D); let i = 1; while (i < PASSO_FOLGA.length - 1 && x > PASSO_FOLGA[i][0]) i++; const [t0, a] = PASSO_FOLGA[i - 1], [t1, b] = PASSO_FOLGA[i]; return entreFolgas(a, b, suave((x - t0) / (t1 - t0))); }
export const casoDe = (g: Folga): CasoFolga => (g.vao > CASOS.fria.vao * 1.4 ? 'demais' : g.vao < 0.6 ? 'semFolga' : g.cresce > CRESCE / 2 ? 'quente' : 'fria');
/** O afastamento desenhado, para a pose das peças: só enquanto a válvula está fechada pelo ressalto o espaço existe. */
export function detalheDa(g: Folga, f: number): EstadoValv['detalhe'] { const l = LADOS.esc, fica = l.folga > 0 ? u01(1 - l.ponta(f) / l.folga) : 0, s = sobra(g); return { esc: { sobe: g.vao * fica, abre: s.abre * fica } }; }

// ---------- A corrente fora do dente ----------
const guardadas = new Map<number, ReturnType<typeof batida>>();
export const batidaDe = (s: number) => { if (!guardadas.has(s)) guardadas.set(s, batida(s)); return guardadas.get(s)!; };
/** Ângulo do comando, em graus do virabrequim, com `salto` dentes de atraso. */
export const doComando = (f: number, salto: number) => f - salto * GRAUS_POR_DENTE;

// ---------- O que a tela diz (os mesmos textos e números da versão anterior) ----------
/** O tempo do ciclo em palavras; nas viradas, o fim do tempo que acaba. */
const ACABA = ['fim do escape', 'fim da admissão', 'fim da compressão', 'fim da queima'];
export const momento = (x: number) => { const f = volta(x), n = Math.round(f / 180); return Math.abs(f - n * 180) < 1 ? ACABA[n % 4] : tempoDoCiclo(f).toLowerCase(); };
const visto = (v: number) => (v < 0.05 ? 0 : v), aberta = (v: number) => (v > 0 ? `abertas ${num(v, 1)} mm` : 'fechadas'), Grande = (t: string) => t.replace(/^./, (q) => q.toUpperCase());
/** Quanto cada par está aberto agora (mm), com a corrente `salto` dentes fora. */
export const abertas = (f: number, salto = 0) => ({ adm: visto(LADOS.adm.abertura(doComando(f, salto))), esc: visto(LADOS.esc.abertura(doComando(f, salto))) });
export function leituras(f: number, rpm: number, salto = 0): [string, string][] {
  const { adm, esc } = abertas(f, salto), d = descida(f);
  return [['Rotação do motor', `${num(rpm, 0)} voltas/min`], ['Rotação do comando', `${num(rpm / 2, 0)} voltas/min`], ['Tempo do ciclo', momento(f)], ['Válvulas de admissão', aberta(adm)], ['Válvulas de escape', aberta(esc)], ['Pistão', d < 0.5 ? 'no ponto mais alto' : `${num(d, 0)} mm abaixo do ponto mais alto`], ['Cada válvula abre', `${num(rpm / 120, 0)} vezes por segundo`]];
}
export function fraseTempos(x: number): string {
  const f = volta(x), { adm, esc } = abertas(f);
  return `${Grande(momento(f))}: ${({ Admissão: 'o pistão desce e puxa ar com gasolina pelas válvulas de admissão, abertas.', Compressão: adm > 0 ? 'o pistão começa a subir; as válvulas de admissão estão acabando de fechar.' : 'o pistão sobe com todas as válvulas fechadas e aperta a mistura.', Queima: esc > 0 ? 'o pistão está no fim da descida; as de escape já começaram a abrir.' : 'a faísca acende a mistura, que queima e empurra o pistão. O brilho é só ilustração.', Escape: 'o pistão sobe e empurra os gases queimados pelas válvulas de escape, abertas.' } as const)[tempoDoCiclo(f)]}`;
}
const TXT_FOLGA: Record<CasoFolga, string> = {
  fria: `Motor frio: entre o parafuso e a haste sobra um espaço de ${num(FOLGA.esc, 2)} mm. A válvula encosta na sede e fecha de todo.`, quente: 'Motor quente: o parafuso ficou no mesmo lugar, e a haste cresceu para cima. Ela comeu parte da folga, mas ainda sobra espaço, e a válvula continua fechando de todo.',
  semFolga: 'Regulada sem espaço nenhum: quando a haste cresce, ela não tem para onde subir, porque o parafuso está encostado. A válvula é empurrada para baixo e não chega à sede. Na queima, o gás quente escapa por ali e queima a válvula e a sede (o estrago não está desenhado).', demais: 'Espaço grande demais: o parafuso anda no vazio antes de tocar a haste. A válvula abre mais tarde e abre menos, e o motor respira pior. A cada volta o parafuso bate na haste, e isso faz barulho e gasta as peças. O espaço a mais se vê bem no quadro ampliado.',
};
export const fraseFolga = (c: CasoFolga) => `${TXT_FOLGA[c]} ${c === 'semFolga' ? '' : `Só a folga está ampliada, ${AMPLIA} vezes. `}${c === 'quente' || c === 'semFolga' ? 'O tanto que a haste cresce é ilustração. ' : ''}As outras peças estão na proporção do desenho.`;
/** A válvula encostou no pistão, com a corrente fora do dente. */
export const tocou = (x: number, salto: number) => { const b = batidaDe(salto); return !!b && Math.abs(volta(x) - b.f) < 1; };
export function fraseMarcas(x: number, salto: number): string {
  const b = batidaDe(salto), f = volta(x), dentes = `${salto} ${salto === 1 ? 'dente' : 'dentes'}`;
  if (Math.abs(f - 360) > 0.5) return tocou(f, salto) ? `Com ${dentes} pulados, o pistão chegou ao alto com a válvula de escape ainda aberta, e os dois encostaram (em vermelho). O motor de verdade pode bater com mais ou com menos dentes: o manual só avisa que a válvula pode bater.` : 'O pistão sobe no escape, e as válvulas fecham antes de ele chegar.';
  return salto === 0 ? 'Fim da compressão, pistão no alto: é nesta posição que se conferem as marcas.' : `O pistão está na mesma posição de antes, mas a roda do comando ficou ${dentes} para trás: as válvulas abrem e fecham atrasadas. ${b ? 'Toque em “Girar o motor” para ver o que acontece.' : 'O motor funciona mal.'}`;
}
export type Cartao = [string, string];
const cartao = (t: string, v: string, s: string): Cartao => [t, `${v}<br><small>${s}</small>`];
export function cartoes(x: number, salto: number): Cartao[] {
  const f = volta(x), q = momentoDa('esc', doComando(f, salto)), ab = abertas(f, salto).esc, b = batidaDe(salto), conferindo = Math.abs(f - 360) < 0.5;
  return [
    cartao('Virabrequim', `${num(f / 360, 2)} de 2 voltas`, `roda de ${DENTES_VIRABREQUIM} dentes`), cartao('Eixo de comando', `${num(f / 720, 2)} de 1 volta`, `roda de ${DENTES_COMANDO} dentes, o dobro`),
    cartao('Válvula de escape', q, ab > 0 ? `${num(ab, 1)} mm longe da sede` : 'encostada na sede'),
    cartao('Quem move a de escape', { abrindo: 'o ressalto', fechando: 'a mola', fechada: 'a mola segura', 'toda aberta': 'o ressalto segura' }[q], { abrindo: 'empurra o balancim', fechando: 'empurra a válvula de volta', fechada: 'o bico está longe do rolete', 'toda aberta': 'o bico está debaixo do rolete' }[q]),
    cartao(conferindo ? 'Marcas da roda' : 'Desde a conferência', conferindo ? (salto ? `fora por ${salto} ${salto === 1 ? 'dente' : 'dentes'}` : 'no lugar') : `mais ${num(volta(f - 360), 0)}°`, conferindo ? (salto ? 'pistão no alto, mas o T não está em cima' : 'pistão no alto, T em cima, riscos na linha do cabeçote') : `agora: ${momento(f)}`),
    cartao('Válvula e pistão', tocou(f, salto) ? 'encostaram' : conferindo || !b ? 'longe um do outro' : 'não se tocam', 'neste desenho, com medidas supostas'),
  ];
}
/** O valor de cada peça agora, para a ficha. */
export function valorDaPeca(id: string, f: number, rpm: number, salto: number, vao: number | null): string | null {
  const { adm, esc } = abertas(f, salto), par = (v: number) => (v > 0 ? `${num(v, 1)} mm longe da sede` : 'fechada'), g = (x: number) => `${num(x, 0)} voltas por minuto`;
  if (id === 'p04.2') return par(adm); if (id === 'p04.3') return vao === 0 ? 'não fecha toda (ilustração)' : par(esc);
  if (id === 'p04.4') return `folga de ${num(FOLGA.adm, 2)} mm, motor frio`; if (id === 'p04.5') return `folga de ${num(FOLGA.esc, 2)} mm, motor frio`;
  if (id === 'p05.1' || id === 'p05.6' || id === 'p05.7') return g(rpm / 2); if (id === 'motor.virabrequim') return g(rpm);
  if (id === 'p04.10') return `a do escape está ${esc > 0 ? `${num(esc, 1)} mm mais curta` : 'no comprimento de montada'}`;
  if (id === 'motor.pistao') { const d = descida(f); return d < 0.5 ? 'no ponto mais alto' : `${num(d, 0)} mm abaixo do ponto mais alto`; }
  return null;
}
/** Altura da coroa do pistão agora (mm). */
export const coroa = (f: number) => COROA - descida(f);
