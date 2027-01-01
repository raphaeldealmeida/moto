// P120 · O endereço que guarda a visão da moto inteira: `#MOTO?…` e `#MOTO/<peça>?…`. Aqui só a conta (visão → texto → visão), sem DOM nem Three.js;
// quem lê e aplica é moto.ts. Exemplo: #MOTO?modo=dentro&sep=0.35&foco=motor&cam=0.9,-1.1,0.62&alvo=0.72,0,0.4
//   cam, alvo   de onde se olha e para onde (m: frente, esquerda, cima, no referencial da moto)
//   modo        moto | dentro            cor      vermelha | preta | branca | cinza
//   sep, transp as duas réguas, de 0 a 1 esconder sim | nao ("Esconder o que tapa")
//   foco        x,y,z | motor, roda-d… (os de "Ver de perto") | nao     peca   a peça tocada, quando o foco é numa peça de dentro
//   vista       o botão que está apertado (dir, motor…)                 foto   a foto da comparação (giro-03)
// Só se escreve o que difere do que a tela já abre. Um valor ruim estraga o endereço todo: abre a tela normal, e não meia visão.
import type { Cor } from './moto-cores';

export type P3 = [number, number, number];
/** Vistas prontas: de onde se olha (graus: 0 = frente, 90 = lado esquerdo) e a altura. */
export const VISTAS: [string, string, number, number][] = [['34f', '3/4 de frente', -40, 10], ['frente', 'Frente', 0, 4], ['tras', 'Traseira', 180, 4], ['dir', 'Lado direito', -90, 3], ['esq', 'Lado esquerdo', 90, 3], ['34t', '3/4 de trás', -140, 12], ['cima', 'De cima', -90, 82], ['baixo', 'Por baixo', -60, -38]];
/** Ver de perto: onde fica o centro (m: frente, esquerda, cima), de onde se olha (graus, como nas vistas), a distância (m), o raio que tem de ficar livre e a folga antes dele. */
export interface Regiao { id: string; nome: string; p: P3; az: number; el: number; d: number; raio: number; folga: number }
export const REGIOES: Regiao[] = [
  { id: 'roda-d', nome: 'Roda dianteira', p: [1.363, 0, 0.2959], az: -72, el: 6, d: 1.35, raio: 0.1, folga: 0.12 },
  { id: 'roda-t', nome: 'Roda traseira', p: [0, 0, 0.3069], az: -105, el: 8, d: 1.4, raio: 0.1, folga: 0.12 },
  { id: 'motor', nome: 'Motor', p: [0.72, 0, 0.4], az: -80, el: 8, d: 1.2, raio: 0.12, folga: 0.21 },
  { id: 'painel', nome: 'Painel e guidão', p: [1.03, 0, 1.0], az: 180, el: 38, d: 1.25, raio: 0.1, folga: 0.1 },
  { id: 'suspensao', nome: 'Suspensão', p: [0.4, 0, 0.5], az: -100, el: 8, d: 0.95, raio: 0.08, folga: 0.07 },
  { id: 'escapamento', nome: 'Escapamento', p: [0.62, -0.03, 0.2], az: -70, el: -6, d: 1.15, raio: 0.1, folga: 0.12 },
];

/** Os limites de aproximação da página (m), os mesmos do OrbitControls. */
export const PERTO = 0.12, LONGE = 6;
/** Até onde (m) uma coordenada vale: bem além da moto, só para recusar número sem sentido. */
const FIM = 20;

/** 'tela': o foco com que a tela abre (nenhum em #MOTO; a peça em #MOTO/<peça>). 'nao': a peça deixou de ser o foco. */
export type Foco = 'tela' | 'nao' | { perto: string } | { p: P3; peca?: string };
export interface Visao {
  /** null: a câmera com que a tela abre. */
  camera: { pos: P3; alvo: P3 } | null;
  modo: 'moto' | 'pecas'; cor: Cor; sep: number; transp: number; esconder: boolean; foco: Foco;
  /** o botão de vista ou de "Ver de perto" apertado. */
  vista: string | null; foto: string | null;
}
/** Os nomes que existem hoje: cores, fotos do giro e peças de dentro. */
export interface Nomes { cores: readonly string[]; fotos: readonly string[]; pecas: readonly string[] }

/** O que a tela mostra ao abrir. `pediu`: há uma peça no endereço; `achou`: ela existe em 3D. */
export const padrao = (pediu: boolean, achou: boolean): Visao => ({ camera: null, modo: pediu ? 'pecas' : 'moto', cor: 'vermelha', sep: achou ? 0.3 : 0, transp: achou ? 0.35 : 0.6, esconder: !achou, foco: 'tela', vista: achou ? null : '34f', foto: null });

/** Quatro casas: 0,1 mm nas distâncias. Sem zeros à toa. */
const n4 = (x: number) => String(+x.toFixed(4) || 0), t3 = (p: P3) => p.map(n4).join(',');
const distancia = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cabe = (p: P3) => p.every((x) => Math.abs(x) <= FIM), camOk = (c: { pos: P3; alvo: P3 }) => { const d = distancia(c.pos, c.alvo); return cabe(c.pos) && cabe(c.alvo) && d >= PERTO - 0.001 && d <= LONGE + 0.001; };

/** A visão em texto, sem o `?`; vazio quando é a da abertura. */
export function escreverVisao(v: Visao, base: Visao): string {
  const r: string[] = [], poe = (k: string, x: string) => { r.push(`${k}=${x}`); }, cam = !v.foto && v.camera && camOk(v.camera) ? v.camera : null;
  if (v.foto) poe('foto', v.foto); else if (v.modo !== base.modo) poe('modo', v.modo === 'pecas' ? 'dentro' : 'moto');   // a comparação é sempre com a moto fechada, com a câmera da foto
  if (v.cor !== base.cor) poe('cor', v.cor);
  if (n4(v.sep) !== n4(base.sep)) poe('sep', n4(v.sep));
  if (n4(v.transp) !== n4(base.transp)) poe('transp', n4(v.transp));
  if (v.esconder !== base.esconder) poe('esconder', v.esconder ? 'sim' : 'nao');
  if (!v.foto && v.foco !== 'tela') { const f = v.foco; if (f === 'nao') poe('foco', 'nao'); else if ('perto' in f) poe('foco', f.perto); else if (cabe(f.p)) { poe('foco', t3(f.p)); if (f.peca) poe('peca', f.peca); } }
  if (cam) { if (v.vista) poe('vista', v.vista); poe('cam', t3(cam.pos)); poe('alvo', t3(cam.alvo)); }   // sem `vista`, nenhum botão apertado
  return r.join('&');
}

const num01 = (s: string) => { const x = numero(s); return x !== null && x >= 0 && x <= 1 ? x : null; };
const numero = (s: string) => (/^-?\d{1,3}(\.\d{1,9})?$/.test(s) ? +s : null);
function ponto(s: string): P3 | null { const l = s.split(',').map(numero); return l.length === 3 && l.every((x) => x !== null && Math.abs(x) <= FIM) ? (l as P3) : null; }

/** O texto de volta em visão; null se algo nele não vale (nome que não existe, número fora do limite, pedaço cortado, chave repetida). */
export function lerVisao(texto: string | undefined, base: Visao, nomes: Nomes): Visao | null {
  if (!texto) return null; let t: string; try { t = decodeURIComponent(texto); } catch { return null; }   // há programa de mensagem que troca a vírgula por %2C
  const m = new Map<string, string>(); for (const par of t.split('&')) { const [, k, x] = /^([a-z]+)=(.+)$/.exec(par) ?? []; if (!k || m.has(k)) return null; m.set(k, x); }
  const v: Visao = { ...base }; let pos: P3 | null = null, alvo: P3 | null = null, temVista = false;
  for (const [k, x] of m) {
    if (k === 'cam') { if (!(pos = ponto(x))) return null; }
    else if (k === 'alvo') { if (!(alvo = ponto(x))) return null; }
    else if (k === 'modo') { if (x !== 'moto' && x !== 'dentro') return null; v.modo = x === 'dentro' ? 'pecas' : 'moto'; }
    else if (k === 'cor') { if (!nomes.cores.includes(x)) return null; v.cor = x as Cor; }
    else if (k === 'sep' || k === 'transp') { const q = num01(x); if (q === null) return null; v[k] = q; }
    else if (k === 'esconder') { if (x !== 'sim' && x !== 'nao') return null; v.esconder = x === 'sim'; }
    else if (k === 'foto') { if (!nomes.fotos.includes(x)) return null; v.foto = x; }
    else if (k === 'vista') { if (!VISTAS.some(([id]) => id === x) && !REGIOES.some((r) => r.id === x)) return null; v.vista = x; temVista = true; }
    else if (k === 'foco') { if (x === 'nao') v.foco = 'nao'; else if (REGIOES.some((r) => r.id === x)) v.foco = { perto: x }; else { const p = ponto(x); if (!p) return null; v.foco = { p }; } }
    else if (k !== 'peca') return null;
  }
  const peca = m.get('peca'); if (peca !== undefined) { if (!nomes.pecas.includes(peca) || typeof v.foco === 'string' || !('p' in v.foco)) return null; v.foco = { p: v.foco.p, peca }; }
  if (!pos !== !alvo) return null; if (pos && alvo) { v.camera = { pos, alvo }; if (!camOk(v.camera)) return null; if (!temVista) v.vista = null; }
  return v;
}
