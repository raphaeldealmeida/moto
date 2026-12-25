// N1 · Página de manutenção de um sistema: valores, quando, como, sintomas e o que a física diz. Tudo com fonte.
import { TRECHOS } from '../../../comum/assuntos.js';
import { manutencoes, type ValorM } from '../manutencao';
import { experimentos, fato } from '../fatos';
import { ficha, NIVEIS } from '../catalogo';
import { h } from './comum';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const fonte = (f: { documento: string | null; local: string }, variante?: string) => `<small class="fonte">${esc((f.documento ?? "").replace(/^manuais\//, ''))}, ${esc(f.local)}${variante ? ` · ${esc(variante)}` : ''}</small>`;
const km = (m: number) => (m === 0 ? 'diário' : `${(m / 1000).toLocaleString('pt-BR')} km`);

function linhaValor(v: ValorM): string {
  if (v.fato) {
    const f = fato(v.fato);
    return `<tr><td>${esc(v.nome)}</td><td>${esc(v.texto)}</td><td>${fonte(f.fonte, f.variante)}</td></tr>`;
  }
  return `<tr><td>${esc(v.nome)}</td><td>${esc(v.texto)}</td><td>${fonte(v.fonte!, v.variante)}</td></tr>`;
}

export function montarManutencao(alvo: HTMLElement, rota = 'trem_forca') {
  const [arq, trecho] = rota.split('/');
  const m = manutencoes[arq];
  if (!m) { alvo.append(h('p', {}, `Sem página de manutenção para "${esc(arq)}".`)); return; }
  alvo.append(h('h2', {}, `Manutenção · ${esc(m.nome)}`));
  alvo.append(h('p', { class: 'peq' }, 'O que o manual manda medir, quando e como, os sintomas e o que os experimentos do laboratório dizem sobre isso. Cada número traz a fonte e a variante da moto. Quando os manuais divergem, a página diz qual valor usa.'));
  alvo.append(h('p', {}, `<strong>Para que serve.</strong> ${esc(m.paraQue)}`));
  const indice = h('nav', { class: 'indice', 'aria-label': 'Nesta página' });
  alvo.append(indice);
  const sec = (t: string, html: string) => { const s = h('section', { class: 'ficha-secao' });
    const b = h('button', { type: 'button' }, t); b.addEventListener('click', () => s.scrollIntoView({ block: 'start' })); indice.append(b); s.innerHTML = `<h3>${t}</h3>${html}`; alvo.append(s);
    if (trecho && t === TRECHOS[trecho]) setTimeout(() => s.scrollIntoView({ block: 'start' }), 80); };
  sec('Quando fazer', `<table class="catalogo"><thead><tr><th>Operação</th><th>Intervalo</th><th>Fonte</th></tr></thead><tbody>${[...m.quando].sort((a, b) => a.intervalo - b.intervalo).map((q) => `<tr><td>${esc(q.operacao)}</td><td>${esc(q.texto)}<br><small>(${km(q.intervalo)})</small></td><td>${fonte(q.fonte, q.variante)}</td></tr>`).join('')}</tbody></table>`);
  sec('Valores', `<table class="catalogo"><thead><tr><th>Item</th><th>Valor</th><th>Fonte</th></tr></thead><tbody>${m.valores.map(linhaValor).join('')}</tbody></table>`);
  sec('Como fazer', m.como.map((c) => `<h4>${esc(c.titulo)}</h4><ol>${c.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>${fonte(c.fonte, c.variante)}`).join(''));
  sec('Sintomas e causas', `<ul>${m.sintomas.map((s) => `<li><strong>${esc(s.sintoma)}.</strong> Causas: ${s.causas.map(esc).join('; ')}.<br>${fonte(s.fonte)}</li>`).join('')}</ul>`);
  sec('O que a física diz', !m.fisica.length ? '<p>Nenhum experimento do laboratório trata deste assunto ainda.</p>' : `<ul>${m.fisica.map((f) => `<li><a href="#${f.experimento}">${esc(experimentos.find((e) => e.id === f.experimento)?.titulo ?? f.experimento)} (${f.experimento})</a>: ${esc(f.texto)}</li>`).join('')}</ul>`);
  sec('Peças envolvidas', `<ul>${m.pecas.map((id) => { const f = ficha(id)!; const nv = f.modelo3d.nivel; return `<li><a href="#CAT/${id}">${esc(f.nome)}</a>${f.catalogo ? ` · prancha ${f.catalogo.prancha}, item ${esc(String(f.catalogo.item))}` : ''}${nv ? ` · <span class="selo-nivel n-${nv}" title="${esc(NIVEIS[nv])}">${nv}</span>` : ''}</li>`; }).join('')}</ul><p class="peq">Veja as peças no lugar em <a href="#MOTO">Moto inteira</a>.</p>`);
}
