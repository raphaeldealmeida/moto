// Controles das páginas de sistema: botão, controle deslizante, caixa de marcar e linha.
import { h } from '../comum';

export const botao = (rot: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sis-botao'; b.textContent = rot; b.addEventListener('click', f); return b; };
export const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
  const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
  Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
  const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
  return (x: number) => { i.value = String(x); mostra(); };
};
export const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; }; };
export const linha = () => { const d = h('div'); d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center'; return d; };
