// Página de sensibilidade: um tornado por experimento, a faixa do modelo, o veredito da validação
// (regra de docs/margens.md) e a lista de fatos que mais vale pesquisar, juntando todos os experimentos.
import { experimentos, fato } from '../fatos';
import { SAIDAS, barra, fatosVariaveis, montarTornado, type Barra, type Tornado } from '../sensibilidade';
import { h, num } from './comum';

const NS = 'http://www.w3.org/2000/svg';
const CONF: Record<string, string> = { alta: 'alta', media: 'média', baixa: 'baixa' };

function desenharTornado(alvo: HTMLElement, t: Tornado, casas: number, unidade: string, max = 10) {
  const barras = t.barras.slice(0, max);
  const W = 640, linha = 26, m = { e: 250, d: 70, t: 26, b: 28 };
  const H = m.t + m.b + linha * barras.length;
  const vals = barras.flatMap((b) => [b.vBaixo, b.vAlto]).concat([t.base]);
  const vpub = t.validacao?.valor;
  if (vpub !== undefined) vals.push(vpub);
  let x0 = Math.min(...vals), x1 = Math.max(...vals);
  const folga = (x1 - x0) * 0.06 || 1; x0 -= folga; x1 += folga;
  const X = (v: number) => m.e + ((v - x0) / (x1 - x0)) * (W - m.e - m.d);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'tornado');
  const el = (tag: string, a: Record<string, string | number>, txt?: string) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
    if (txt !== undefined) e.textContent = txt;
    svg.append(e); return e;
  };
  // Faixa do modelo (RSS) ao fundo.
  el('rect', { x: X(t.faixaRss[0]), y: m.t - 6, width: Math.max(1, X(t.faixaRss[1]) - X(t.faixaRss[0])), height: H - m.t - m.b + 12, fill: 'var(--faixa)' });
  barras.forEach((b, i) => {
    const y = m.t + i * linha;
    const nome = b.nome.length > 40 ? `${b.nome.slice(0, 39)}…` : b.nome;
    el('text', { x: m.e - 8, y: y + linha / 2 + 4, 'text-anchor': 'end', class: 'rot' }, nome);
    for (const [v, cor] of [[b.vBaixo, 'var(--diant)'], [b.vAlto, 'var(--tras)']] as [number, string][]) {
      const a = Math.min(X(v), X(t.base)), w = Math.abs(X(v) - X(t.base));
      el('rect', { x: a, y: y + 4, width: Math.max(w, 1), height: linha - 8, fill: cor, opacity: 0.85 });
    }
    el('text', { x: W - m.d + 6, y: y + linha / 2 + 4, class: 'peq' }, b.status === 'estimado' ? 'estimado' : b.status);
  });
  el('line', { x1: X(t.base), x2: X(t.base), y1: m.t - 8, y2: H - m.b + 4, stroke: 'var(--tinta)', 'stroke-width': 1.5 });
  el('text', { x: X(t.base), y: m.t - 12, 'text-anchor': 'middle', class: 'peq' }, `base ${num(t.base, casas)} ${unidade}`);
  if (vpub !== undefined) {
    el('line', { x1: X(vpub), x2: X(vpub), y1: m.t - 8, y2: H - m.b + 4, stroke: 'var(--ok)', 'stroke-width': 2, 'stroke-dasharray': '5 3' });
    el('text', { x: X(vpub), y: H - m.b + 18, 'text-anchor': 'middle', class: 'peq ok' }, `publicado ${num(vpub, casas)}`);
  }
  el('text', { x: m.e, y: H - 4, class: 'peq' }, 'azul: fato na ponta de baixo da faixa · laranja: na ponta de cima · faixa clara: faixa do modelo (RSS)');
  alvo.append(svg);
}

export function montarSensibilidade(el: HTMLElement) {
  el.append(h('h2', {}, 'Sensibilidade: o que cada incerteza faz com cada resultado'));
  const av = h('div', { class: 'aviso' });
  av.innerHTML = '<p style="margin:0">Cada fato usado por um experimento vai, <strong>um de cada vez</strong>, até a ponta de baixo e a de cima da sua faixa, com os outros na base. '
    + 'A <strong>faixa do modelo</strong> junta os desvios pela raiz da soma dos quadrados (erros independentes); a soma direta (pior caso) aparece ao lado. '
    + 'Regra de validação (<code>docs/margens.md</code>): o valor publicado precisa cair dentro da faixa do modelo. Dado usado para calibrar não conta e não varia aqui (o CdA da E005 é recalibrado a cada variação).</p>';
  el.append(av);
  const resumo = h('div', { class: 'rolagem' });
  el.append(h('h3', {}, 'Resumo'), resumo);
  const prioridade = h('div', { class: 'rolagem' });
  el.append(h('h3', {}, 'O que mais vale pesquisar (juntando os experimentos)'), prioridade);
  const corpo = h('div', { class: 'sens' });
  el.append(corpo);

  const ids = experimentos.map((x) => x.id).filter((id) => SAIDAS[id]);
  const prontos = new Map<string, Tornado>();
  const caixas = new Map<string, HTMLElement>();
  for (const id of ids) {
    const sec = h('section', { class: 'caixa-grafico sens-exp', id: `sens-${id}` });
    sec.innerHTML = `<h3><a href="#${id}">${id}</a> · ${SAIDAS[id].rotulo}</h3><p class="peq">calculando…</p>`;
    corpo.append(sec); caixas.set(id, sec);
  }

  function veredito(t: Tornado, casas: number) {
    const v = t.validacao!;
    const f = fato(v.id);
    const dist = v.valor < t.faixaRss[0] ? t.faixaRss[0] - v.valor : v.valor > t.faixaRss[1] ? v.valor - t.faixaRss[1] : 0;
    return v.dentro
      ? `<p class="ok"><strong>Validação: passou.</strong> ${f.nome}: ${num(v.valor, casas)} dentro da faixa do modelo.</p>`
      : `<p class="erro"><strong>Validação: falhou</strong> por ${num(dist, casas)}: ${f.nome} ${num(v.valor, casas)} fora da faixa do modelo. ${v.sobrepoe ? 'A faixa entre testes publicados (' + num(v.faixaPublicada[0], casas) + ' a ' + num(v.faixaPublicada[1], casas) + ') encosta na do modelo: a falha é pequena perto da incerteza dos dois lados.' : ''}</p>`;
  }

  function mostrar(id: string, t: Tornado) {
    const s = SAIDAS[id], sec = caixas.get(id)!;
    const rel = (t.faixaRss[1] - t.faixaRss[0]) / Math.abs(t.base) * 100;
    sec.innerHTML = `<h3><a href="#${id}">${id}</a> · ${s.rotulo}</h3>`
      + `<p>Base <strong>${num(t.base, s.casas)} ${s.unidade}</strong> · faixa do modelo ${num(t.faixaRss[0], s.casas)} a ${num(t.faixaRss[1], s.casas)} ${s.unidade} (${num(rel, 0)} % da base) · pior caso ${num(t.faixaSoma[0], s.casas)} a ${num(t.faixaSoma[1], s.casas)}</p>`
      + (t.validacao ? veredito(t, s.casas) : '');
    desenharTornado(sec, t, s.casas, s.unidade);
    const det = h('details', { class: 'fatos' });
    det.innerHTML = `<summary>Todas as ${t.barras.length} variações</summary><div class="rolagem"><table><thead><tr><th>Fato</th><th>Faixa</th><th>Status</th><th>Na ponta de baixo</th><th>Na ponta de cima</th></tr></thead><tbody>`
      + t.barras.map((b) => { const f = fato(b.id); return `<tr><td>${b.nome}<br><code>${b.id}</code></td><td>${num(b.baixo, 4)} a ${num(b.alto, 4)} ${f.unidade === '1' ? '' : f.unidade}</td><td><span class="selo ${f.status}">${f.status}</span><br><small>confiança ${CONF[f.confianca]}</small></td><td>${num(b.vBaixo, s.casas)}</td><td>${num(b.vAlto, s.casas)}</td></tr>`; }).join('')
      + '</tbody></table></div>';
    sec.append(det);
    desenharResumo();
  }

  function desenharResumo() {
    resumo.innerHTML = `<table><thead><tr><th>Exp.</th><th>Saída</th><th>Base</th><th>Faixa do modelo</th><th>Mais influentes</th><th>Validação</th></tr></thead><tbody>`
      + ids.map((id) => {
        const t = prontos.get(id), s = SAIDAS[id];
        if (!t) return `<tr><td><a href="#sens-${id}">${id}</a></td><td>${s.rotulo}</td><td colspan="4"><small>calculando…</small></td></tr>`;
        const val = t.validacao ? (t.validacao.dentro ? '<span class="ok">passou</span>' : '<span class="erro">falhou</span>') : '<small>sem dado publicado</small>';
        return `<tr><td><a href="#sens-${id}">${id}</a></td><td>${s.rotulo}</td><td>${num(t.base, s.casas)} ${s.unidade}</td><td>${num(t.faixaRss[0], s.casas)} a ${num(t.faixaRss[1], s.casas)}</td><td><small>${t.barras.slice(0, 3).map((b) => b.nome).join('; ')}</small></td><td>${val}</td></tr>`;
      }).join('') + '</tbody></table>';
    // Prioridade: soma, sobre os experimentos, do maior efeito relativo de cada fato. Fatos oficiais de confiança alta ficam no fim.
    const peso = new Map<string, { soma: number; exps: string[] }>();
    for (const [id, t] of prontos) for (const b of t.barras) {
      const ef = Math.max(Math.abs(b.vBaixo - t.base), Math.abs(b.vAlto - t.base)) / Math.abs(t.base);
      if (!Number.isFinite(ef) || ef < 0.005) continue;
      const p = peso.get(b.id) ?? { soma: 0, exps: [] };
      p.soma += ef; p.exps.push(id); peso.set(b.id, p);
    }
    const lista = [...peso.entries()].map(([id, p]) => ({ id, ...p, f: fato(id) }))
      .filter((x) => !(x.f.status === 'oficial' && x.f.confianca === 'alta'))
      .sort((a, b) => b.soma - a.soma).slice(0, 12);
    prioridade.innerHTML = `<table><thead><tr><th>#</th><th>Fato</th><th>Status hoje</th><th>Efeito somado</th><th>Experimentos</th></tr></thead><tbody>`
      + lista.map((x, i) => `<tr><td>${i + 1}</td><td>${x.f.nome}<br><code>${x.id}</code></td><td><span class="selo ${x.f.status}">${x.f.status}</span> <small>confiança ${CONF[x.f.confianca]}</small></td><td>${num(x.soma * 100, 0)} %</td><td>${x.exps.join(', ')}</td></tr>`).join('')
      + `</tbody></table><p class="peq">Efeito somado: para cada experimento, a maior variação relativa da saída quando o fato vai à ponta da faixa; somado entre os experimentos. Fatos oficiais com confiança alta não entram na lista (já estão resolvidos). ${prontos.size < ids.length ? 'Ainda calculando os experimentos com simulação.' : ''}</p>`;
  }

  // Calcula aos poucos: uma variação por vez, devolvendo o controle à página entre elas.
  const fila: { id: string; ids: string[]; base: number; barras: Barra[] }[] = ids.map((id) => ({ id, ids: fatosVariaveis(id), base: NaN, barras: [] }));
  desenharResumo();
  let i = 0;
  function passo() {
    if (!el.isConnected || i >= fila.length) return;
    const item = fila[i];
    const t0 = performance.now();
    while (performance.now() - t0 < 30) {
      if (Number.isNaN(item.base)) { item.base = SAIDAS[item.id].f({}); continue; }
      if (item.barras.length < item.ids.length) { item.barras.push(barra(item.id, item.ids[item.barras.length])); continue; }
      const t = montarTornado(item.id, item.base, item.barras);
      prontos.set(item.id, t); mostrar(item.id, t);
      i++;
      break;
    }
    if (i < fila.length) {
      const sec = caixas.get(fila[i].id)!.querySelector('.peq');
      if (sec && !prontos.has(fila[i].id)) sec.textContent = `calculando… ${fila[i].barras.length} de ${fila[i].ids.length} fatos`;
    }
    setTimeout(passo, 0);
  }
  setTimeout(passo, 0);
}
