// Peças de interface comuns aos experimentos: controles, leituras, aviso de previsão e tabela de fatos.
import { experimentos, fato } from '../fatos';
import type { Subst } from '../parametros';

export const G = 9.80665;

export function num(v: number, casas = 2): string {
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}
export const kmh = (v: number) => `${num(v * 3.6, 1)} km/h`;
export const rpm = (w: number) => `${num((w * 30) / Math.PI, 0)} rpm`;

export function h(tag: string, attrs: Record<string, string> = {}, html = ''): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
}

export interface Controle {
  id: string;
  rotulo: string;
  min: number; max: number; passo: number; valor: number;
  fmt: (v: number) => string;
  /** Fato da base: mostra faixa e status, e entra nas substituições. */
  fato?: string;
}

/** Controle preso a um fato: começa no valor da base e anda dentro da faixa (ou numa faixa pedida). */
export function doFato(id: string, rotulo: string, passo: number, fmt: (v: number) => string, faixa?: [number, number]): Controle {
  const f = fato(id);
  return { id, rotulo, min: faixa?.[0] ?? f.faixa[0], max: faixa?.[1] ?? f.faixa[1], passo, valor: f.valor, fmt, fato: id };
}

const CONF: Record<string, string> = { alta: 'alta', media: 'média', baixa: 'baixa' };

/** Monta o formulário de controles. Devolve o estado e uma função que gera as substituições de fatos. */
export function painel(alvo: HTMLElement, controles: Controle[], aoMudar: () => void) {
  const estado = new Map(controles.map((c) => [c.id, c.valor]));
  const form = h('form', { class: 'controles' });
  for (const c of controles) {
    const idHtml = `c-${c.id.replace(/[^a-z0-9]/gi, '-')}`;
    const lab = h('label', { for: idHtml });
    lab.append(h('span', {}, c.rotulo));
    const out = h('output', {});
    lab.append(out);
    const input = document.createElement('input');
    Object.assign(input, { type: 'range', id: idHtml, min: String(c.min), max: String(c.max), step: String(c.passo), value: String(c.valor) });
    const mostrar = () => { out.textContent = c.fmt(estado.get(c.id)!); };
    input.addEventListener('input', () => { estado.set(c.id, Number(input.value)); mostrar(); aoMudar(); });
    lab.append(input);
    if (c.fato) {
      const f = fato(c.fato);
      lab.append(h('small', {}, `base ${c.fmt(f.valor)} · ${f.status}, confiança ${CONF[f.confianca]}`));
    }
    form.append(lab);
    mostrar();
    (input as HTMLInputElement & { _reset?: () => void })._reset = () => { estado.set(c.id, c.valor); input.value = String(c.valor); mostrar(); };
  }
  const reset = h('button', { type: 'button' }, 'Voltar aos valores da base');
  reset.addEventListener('click', () => {
    form.querySelectorAll('input').forEach((i) => (i as HTMLInputElement & { _reset?: () => void })._reset?.());
    aoMudar();
  });
  form.append(reset);
  alvo.append(form);
  return {
    v: (id: string) => estado.get(id)!,
    subst: (): Subst => {
      const s: Subst = {};
      for (const c of controles) if (c.fato) s[c.fato] = estado.get(c.id)!;
      return s;
    },
  };
}

export function leituras(alvo: HTMLElement, linhas: [string, string][]) {
  alvo.innerHTML = linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}

/** Cabeçalho de um experimento: título, perguntas cegas e onde anotar. */
export function cabecalho(alvo: HTMLElement, id: string, titulo: string, perguntas: string[]) {
  const x = experimentos.find((e) => e.id === id)!;
  alvo.append(h('h2', {}, `${id} · ${titulo}`));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de mexer, responda no caderno</strong> (<code>${x.caderno}</code>):<ol>${perguntas.map((p) => `<li>${p}</li>`).join('')}</ol>`;
  alvo.append(av);
}

/** Tabela "fatos usados" do experimento, com status, faixa e fonte. */
export function tabelaFatos(alvo: HTMLElement, id: string) {
  const x = experimentos.find((e) => e.id === id)!;
  const fmtN = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 6 });
  const det = h('details', { class: 'fatos' });
  det.append(h('summary', {}, `Fatos usados (${x.fatos.length})`));
  const wrap = h('div', { class: 'rolagem' });
  const t = document.createElement('table');
  t.innerHTML = '<thead><tr><th>Fato</th><th>Valor</th><th>Faixa</th><th>Status</th><th>Fonte</th></tr></thead>';
  const tb = t.createTBody();
  for (const fid of x.fatos) {
    const f = fato(fid);
    const fonte = f.fonte.documento ? `${f.fonte.documento}, ${f.fonte.local}` : f.fonte.local;
    const uso = f.uso ? `<br><strong>usado para ${f.uso === 'calibracao' ? 'calibrar' : 'validar'}</strong>` : '';
    const tr = tb.insertRow();
    tr.innerHTML = `<td>${f.nome}<br><code>${f.id}</code></td><td>${fmtN(f.valor)} ${f.unidade === '1' ? '' : f.unidade}</td>`
      + `<td>${fmtN(f.faixa[0])} a ${fmtN(f.faixa[1])}</td>`
      + `<td><span class="selo ${f.status}">${f.status}</span><br><small>confiança ${CONF[f.confianca]}</small>${uso}</td>`
      + `<td><small>${fonte}${f.nota ? `<br><em>${f.nota}</em>` : ''}</small></td>`;
  }
  wrap.append(t);
  det.append(wrap);
  alvo.append(det);
}

/** Layout padrão: cena/gráficos à esquerda, controles à direita, leituras e gráficos embaixo. */
export function layout(alvo: HTMLElement) {
  const grade = h('div', { class: 'grade' });
  const visual = h('div', { class: 'visual' });
  const lado = h('div', { class: 'lado' });
  grade.append(visual, lado);
  const dl = h('dl', { class: 'leituras' });
  const graficos = h('div', { class: 'graficos' });
  alvo.append(grade, dl, graficos);
  return { visual, lado, dl, graficos };
}

/** Executa f no próximo quadro, juntando várias mudanças seguidas (útil em simulações mais pesadas). */
export function adiado(f: () => void) {
  let pendente = false;
  return () => {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(() => { pendente = false; f(); });
  };
}

export function caixa(alvo: HTMLElement, classe = 'caixa-grafico') {
  const c = h('div', { class: classe });
  alvo.append(c);
  return c;
}
