// P120: um DOM pequeno, só com o que a página da moto inteira usa, para o Vitest rodar a página de verdade sem navegador nem dependência nova.
// Não desenha nem mede texto: a caixa do palco é a que o teste disser. Seletor sem espaço (`.a[b="c"], d`); HTML simples, sem entidades além das comuns.
type Ouvinte = { f: (e: Evento) => void; captura: boolean };
export interface Evento { type: string; target?: No; defaultPrevented?: boolean; [x: string]: unknown }
const SOLTAS = new Set(['input', 'img', 'br', 'path', 'circle']), camelo = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), traco = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

class Alvo {
  ouvintes = new Map<string, Ouvinte[]>();
  addEventListener(t: string, f: Ouvinte['f'], o?: boolean | { capture?: boolean }) { const l = this.ouvintes.get(t) ?? []; l.push({ f, captura: typeof o === 'object' ? !!o.capture : !!o }); this.ouvintes.set(t, l); }
  removeEventListener(t: string, f: Ouvinte['f']) { this.ouvintes.set(t, (this.ouvintes.get(t) ?? []).filter((x) => x.f !== f)); }
  chamar(e: Evento, captura: boolean) { for (const o of [...(this.ouvintes.get(e.type) ?? [])]) if (o.captura === captura) o.f.call(this, e); }
}
export class No extends Alvo {
  atributos = new Map<string, string>(); filhos: (No | string)[] = []; pai: No | null = null; style: Record<string, string> = {}; value = ''; selecionado = false; tamanho: [number, number] | null = null;
  constructor(readonly tag: string, readonly ownerDocument: Documento) { super(); }
  // ---------- atributos
  setAttribute(k: string, v: string) { this.atributos.set(k, String(v)); } getAttribute(k: string) { return this.atributos.get(k) ?? null; } toggleAttribute(k: string, x: boolean) { if (x) this.atributos.set(k, ''); else this.atributos.delete(k); }
  get hidden() { return this.atributos.has('hidden'); } set hidden(x: boolean) { this.toggleAttribute('hidden', x); }
  get className() { return this.getAttribute('class') ?? ''; } set className(x: string) { this.setAttribute('class', x); }
  classList = { contains: (c: string) => this.className.split(/\s+/).includes(c), toggle: (c: string, x?: boolean) => { const tem = this.classList.contains(c), quer = x ?? !tem; if (tem !== quer) this.className = quer ? `${this.className} ${c}`.trim() : this.className.split(/\s+/).filter((y) => y !== c).join(' '); return quer; }, add: (c: string) => { this.classList.toggle(c, true); }, remove: (c: string) => { this.classList.toggle(c, false); } };
  dataset = new Proxy({} as Record<string, string>, { get: (_, k) => this.atributos.get(`data-${traco(String(k))}`), set: (_, k, v) => { this.atributos.set(`data-${traco(String(k))}`, String(v)); return true; }, has: (_, k) => this.atributos.has(`data-${traco(String(k))}`) });
  // ---------- árvore
  append(...l: (No | string)[]) { for (const x of l) { if (x instanceof No) { x.remove(); x.pai = this; } this.filhos.push(x); } } appendChild(x: No) { this.append(x); return x; }
  remove() { if (this.pai) this.pai.filhos = this.pai.filhos.filter((x) => x !== this); this.pai = null; }
  get isConnected(): boolean { return this.tag === 'html' || (this.pai?.isConnected ?? false); } getRootNode() { return this.ownerDocument; }
  get textContent(): string { return this.filhos.map((x) => (typeof x === 'string' ? x : x.textContent)).join(''); } set textContent(x: string) { this.filhos = x ? [x] : []; }
  get innerHTML() { return this.filhos.map((x) => (typeof x === 'string' ? x : x.outerHTML)).join(''); }
  get outerHTML(): string { return `<${this.tag}${[...this.atributos].map(([k, v]) => ` ${k}="${v}"`).join('')}>${this.innerHTML}</${this.tag}>`; }
  set innerHTML(s: string) {
    this.filhos = []; let em: No = this; // eslint-disable-next-line @typescript-eslint/no-this-alias
    for (const m of s.matchAll(/<\/(\w+)>|<([\w]+)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/g)) {
      if (m[4]) em.filhos.push(m[4]); else if (m[1]) { if (em.pai && em !== this) em = em.pai; }
      else { const n = new No(m[2], this.ownerDocument); for (const a of m[3].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) { n.setAttribute(a[1], a[2] ?? ''); if (a[1] === 'value') n.value = a[2]; } em.append(n); if (!SOLTAS.has(m[2])) em = n; }
    }
  }
  matches(sel: string) { return sel.split(',').some((c) => { const m = /^([\w]*)((?:\.[\w-]+|\[[\w-]+(?:="[^"]*")?\])*)$/.exec(c.trim()); if (!m) throw new Error(`seletor fora do DOM mínimo: ${c}`); return (!m[1] || m[1] === this.tag) && [...m[2].matchAll(/\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/g)].every(([, cl, at, v]) => (cl ? this.classList.contains(cl) : this.atributos.has(at) && (v === undefined || this.atributos.get(at) === v))); }); }
  closest(sel: string): No | null { return this.matches(sel) ? this : this.pai?.closest(sel) ?? null; }
  querySelectorAll(sel: string): No[] { return this.filhos.flatMap((x) => (typeof x === 'string' ? [] : [...(x.matches(sel) ? [x] : []), ...x.querySelectorAll(sel)])); } querySelector(sel: string) { return this.querySelectorAll(sel)[0] ?? null; }
  // ---------- medidas, foco e eventos
  private medida(): [number, number] { return this.tamanho ?? this.pai?.medida() ?? [0, 0]; } get clientWidth() { return this.medida()[0]; } get clientHeight() { return this.medida()[1]; } getBoundingClientRect() { const [width, height] = this.medida(); return { x: 0, y: 0, left: 0, top: 0, width, height, right: width, bottom: height }; }
  focus() { this.ownerDocument.activeElement = this; this.disparar('focus', {}, false); } select() { this.selecionado = true; } setPointerCapture() { /* nada */ } releasePointerCapture() { /* nada */ }
  disparar(type: string, o: Record<string, unknown> = {}, sobe = true) {
    const e: Evento = { type, target: this, button: 0, pointerId: 1, isPrimary: true, pointerType: 'mouse', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...o }; let parou = false; e.preventDefault = () => { e.defaultPrevented = true; }; e.stopPropagation = () => { parou = true; };
    const linha: Alvo[] = []; for (let n: No | null = this; n; n = n.pai) linha.push(n); linha.push(this.ownerDocument); for (const n of [...linha].reverse()) if (!parou) n.chamar(e, true); for (const n of sobe ? linha : [this]) if (!parou) n.chamar(e, false); return e;
  }
  click() { this.disparar('click'); }
}
export class Documento extends Alvo {
  activeElement: No | null = null; fullscreenElement: No | null = null; documentElement: No = new No('html', this); body = new No('body', this);
  constructor() { super(); this.documentElement.append(this.body); } createElement(t: string) { return new No(t, this); } createElementNS(_: string, t: string) { return new No(t, this); } querySelector(s: string) { return this.documentElement.querySelector(s); }
}
export { camelo };
