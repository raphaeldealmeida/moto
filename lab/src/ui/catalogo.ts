// F8 · Catálogo de peças: lista com busca e a ficha de cada peça (códigos, 3D, fotos com proveniência, onde comprar).
import { catalogo, ficha, NIVEIS, type Ficha } from '../catalogo';
import { COTAS_LOTE01 } from '../pecas/lote01';
import { grafo } from '../pecas/grafo';
import { h } from './comum';
import { manutencoes } from '../manutencao';
import { geometriaDe } from '../pecas/todas';
import { chaveDaFicha, itemLimpo } from '../pranchas';

const BASE = import.meta.env.BASE_URL;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nomeSistema = (id: string) => grafo.sistemas.find((s) => s.id === id)?.nome ?? id;
const seloDetalhado = (f: Ficha) => f.modelo3d.detalhado
  ? ' <span class="ic-det" role="img" aria-label="modelo 3D detalhado" title="Tem modelo 3D detalhado, feito das fotos (além do paramétrico)"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 1.5 14 4.8v6.4L8 14.5 2 11.2V4.8z M2 4.8 8 8.1l6-3.3 M8 8.1v6.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></span>' : '';
const seloNivel = (f: Ficha) => f.modelo3d.nivel
  ? `<span class="selo-nivel n-${f.modelo3d.nivel}" title="${esc(NIVEIS[f.modelo3d.nivel])}">${f.modelo3d.nivel}</span>`
  : '<span class="selo-nivel n-sem" title="sem modelo 3D ainda">sem 3D</span>';
const selo = (f: Ficha) => seloNivel(f) + seloDetalhado(f);
const codigos = (f: Ficha) => [...new Set(f.codigos.map((c) => c.codigo))].map((c) => {
  const ok = f.codigos.some((x) => x.codigo === c && x.status === 'confirmado');
  return `<code class="${ok ? 'cod-ok' : 'cod-conferir'}" title="${ok ? 'confirmado' : 'a confirmar'}">${c}</code>`;
}).join(' ') || '<small>sem código ainda</small>';

export function montarCatalogo(alvo: HTMLElement, id?: string) {
  // #CAT e #CAT/prancha-N[/item]: catálogo por prancha (como o da Bajaj); #CAT/lista: lista por sistema; #CAT/<id da peça>: ficha.
  if (!id || id.startsWith('prancha-')) { void import('./prancha').then((m) => m.montarPranchas(alvo, id)); return; }
  if (id !== 'lista') { montarFicha(alvo, id); return; }
  alvo.append(h('p', { class: 'peq' }, '<a href="#CAT">← Ver por prancha (como o catálogo da Bajaj)</a>'));
  alvo.append(h('h2', {}, 'Catálogo de peças'));
  alvo.append(h('p', { class: 'peq' }, `${catalogo.length} peças catalogadas até agora. Cada ficha diz de onde vem cada código, o nível do modelo 3D (L0 casca de terceiros, L1 paramétrico, A aproximado, M medido), as fotos de referência com a proveniência e onde comprar. O catálogo cresce em lotes, prancha a prancha do catálogo da Bajaj.`));
  const controles = h('div', { class: 'controles-catalogo' });
  controles.innerHTML = '<input type="search" placeholder="Buscar por nome, código ou sistema" aria-label="Buscar peça">'
    + `<select aria-label="Sistema"><option value="">Todos os sistemas</option>${[...new Set(catalogo.map((f) => f.sistema))].map((s) => `<option value="${s}">${esc(nomeSistema(s))}</option>`).join('')}</select>`;
  alvo.append(controles);
  const lista = h('div', { class: 'lista-catalogo' });
  alvo.append(lista);
  const busca = controles.querySelector('input')!, sistema = controles.querySelector('select')!;

  // Ordenação por clique no título da coluna: 1º clique ascendente, 2º descendente, 3º volta à ordem original.
  type Col = { chave: string; rotulo: string; valor: (f: Ficha) => string | number };
  const COLUNAS: Col[] = [
    { chave: 'nome', rotulo: 'Peça', valor: (f) => f.nome },
    { chave: 'codigo', rotulo: 'Código', valor: (f) => f.codigos[0]?.codigo ?? '' },
    { chave: 'sistema', rotulo: 'Sistema', valor: (f) => nomeSistema(f.sistema) },
    { chave: 'nivel', rotulo: '3D', valor: (f) => (f.modelo3d.nivel ?? '') && `${f.modelo3d.detalhado ? 0 : 1}${f.modelo3d.nivel}` },
    { chave: 'fotos', rotulo: 'Fotos', valor: (f) => f.fotos.length },
    { chave: 'lojas', rotulo: 'Lojas', valor: (f) => f.compra.length },
  ];
  let ordem: { chave: string; dir: 1 | -1 } | null = null;
  const comparar = (a: string | number, b: string | number) => typeof a === 'number' && typeof b === 'number'
    ? a - b : String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' });

  function desenhar() {
    const q = busca.value.trim().toLowerCase(), s = sistema.value;
    const itens = catalogo.filter((f) => (!s || f.sistema === s)
      && (!q || [f.nome, f.id, nomeSistema(f.sistema), ...f.codigos.map((c) => c.codigo)].join(' ').toLowerCase().includes(q)));
    const col = ordem && COLUNAS.find((c) => c.chave === ordem!.chave);
    if (col && ordem) {
      // Vazios (sem código, sem 3D) vão sempre para o fim, em qualquer direção.
      const d = ordem.dir;
      itens.sort((a, b) => {
        const x = col.valor(a), y = col.valor(b);
        if (x === '' || y === '') return x === y ? 0 : x === '' ? 1 : -1;
        return d * comparar(x, y);
      });
    }
    const cab = COLUNAS.map((c) => {
      const ativa = ordem?.chave === c.chave;
      const sel = ativa ? (ordem!.dir === 1 ? 'ascending' : 'descending') : 'none';
      const seta = ativa ? (ordem!.dir === 1 ? ' ▲' : ' ▼') : '';
      return `<th aria-sort="${sel}"><button type="button" class="ordenar" data-col="${c.chave}" title="Ordenar por ${c.rotulo}">${c.rotulo}${seta}</button></th>`;
    }).join('');
    lista.innerHTML = `<table class="catalogo"><thead><tr>${cab}</tr></thead><tbody>`
      + itens.map((f) => `<tr><td><a href="#CAT/${f.id}">${esc(f.nome)}</a></td><td>${codigos(f)}</td><td>${esc(nomeSistema(f.sistema))}</td><td>${selo(f)}</td><td>${f.fotos.length || ''}</td><td>${f.compra.length || ''}</td></tr>`).join('')
      + '</tbody></table>' + (itens.length ? '' : '<p class="peq">Nenhuma peça com esse filtro.</p>');
  }
  lista.addEventListener('click', (e) => {
    const chave = (e.target as HTMLElement).closest<HTMLElement>('button.ordenar')?.dataset.col;
    if (!chave) return;
    ordem = ordem?.chave !== chave ? { chave, dir: 1 } : ordem.dir === 1 ? { chave, dir: -1 } : null;
    desenhar();
    lista.querySelector<HTMLElement>(`button.ordenar[data-col="${chave}"]`)?.focus();
  });
  busca.addEventListener('input', desenhar);
  sistema.addEventListener('change', desenhar);
  desenhar();
}

function montarFicha(alvo: HTMLElement, id: string) {
  const f = ficha(id);
  if (!f) { alvo.append(h('h2', {}, 'Peça não encontrada'), h('p', {}, `Não há ficha "${esc(id)}". <a href="#CAT">Voltar ao catálogo</a>.`)); return; }
    alvo.append(h('p', { class: 'peq' }, '<a href="#CAT">← Catálogo de peças</a>'));
  alvo.append(h('h2', {}, `${esc(f.nome)} ${selo(f)}`));
  alvo.append(h('p', {}, esc(f.funcao)));
  const sec = (titulo: string, html: string) => { const s = h('section', { class: 'ficha-secao' }); s.innerHTML = `<h3>${titulo}</h3>${html}`; alvo.append(s); };

  sec('Códigos', f.codigos.length ? `<ul>${f.codigos.map((c) => `<li><code>${c.codigo}</code> · ${esc(c.variante)} · <strong>${c.status}</strong><br><small>${esc(c.fonte.local)} — ${/^https?:/.test(c.fonte.documento) ? `<a href="${esc(c.fonte.documento)}" target="_blank" rel="noopener">fonte</a>` : esc(c.fonte.documento)}</small></li>`).join('')}</ul>` : '<p class="peq">Sem código ainda.</p>');

  const onde: string[] = [`Sistema: ${esc(nomeSistema(f.sistema))}`];
  const chavePr = chaveDaFicha(f);
  if (chavePr) onde.push(`<a href="#CAT/prancha-${chavePr}/${encodeURIComponent(itemLimpo(f))}">Ver na prancha ${chavePr}, com a figura</a>`);
  if (f.catalogo?.prancha) onde.push(`Catálogo de peças da Bajaj, prancha ${f.catalogo.prancha}${f.catalogo.item ? `, item ${f.catalogo.item}` : ''}${f.catalogo.quantidade ? `, ${f.catalogo.quantidade} unid.` : ''}`);
  const geo = geometriaDe(f.id);
  if (geo) onde.push(`<a href="#MOTO/${f.id}">Ver no lugar, na moto inteira, com a peça destacada</a>`);
  if (geo?.pagina) onde.push(`<a href="#${geo.pagina}">Ver na página do sistema, com os procedimentos de desmontagem</a>`);
  if (!geo) onde.push('<a href="#MOTO">Ver a moto inteira</a> <small>(esta peça ainda não tem 3D)</small>');
  sec('Onde fica', `<p>${onde.join(' · ')}</p>`);

  sec('Modelo 3D', `<p>${f.modelo3d.nivel ? `<strong>${f.modelo3d.nivel}</strong> · ${esc(NIVEIS[f.modelo3d.nivel])}${f.modelo3d.detalhe ? ` (detalhe ${f.modelo3d.detalhe})` : ''}${f.modelo3d.origem ? ` · ${esc(f.modelo3d.origem)}` : ''}` : `Ainda sem modelo 3D.${(() => { const p = f.pendencias.find((x) => x.startsWith('3D:')); return p ? ` Motivo: ${esc(p.slice(3).trim())}.` : ''; })()}`}${f.modelo3d.nivel && f.modelo3d.nota ? `<br><small>${esc(f.modelo3d.nota)}</small>` : ''}${COTAS_LOTE01[f.id] ? `<br><small>Cotas: ${esc(COTAS_LOTE01[f.id])}.</small>` : ''}</p>`);
  if (geo) {
    const palco = h('div', { class: 'palco3d palco-peca' });
    const ctl = h('div', { class: 'controles-peca' });
    const lista = h('div', { class: 'peq' });
    const det = f.modelo3d.detalhado;
    alvo.lastElementChild!.append(ctl, palco, h('p', { class: 'peq' }, `A peça sozinha: arraste para girar, role para aproximar. As medidas são as do modelo ${f.modelo3d.nivel === 'L1' ? '(L1: saem dos fatos do laboratório)' : '(A: estimadas, ver as cotas acima)'}.${det ? ` Modelo detalhado: ${esc(det.nota)}` : ''}`), lista);
    void import('./peca3d').then((m) => m.mostrarPeca(palco, geo.g, ctl, lista, det));
  }

  sec('Fotos de referência', f.fotos.length ? `<div class="fotos-catalogo">${f.fotos.map((ft) => `<figure><a href="${BASE}${ft.arquivo}" target="_blank" rel="noopener"><img src="${BASE}${ft.arquivo}" alt="${esc(f.nome)}" loading="lazy"></a><figcaption>${ft.tipo === 'anuncio' ? `${esc(ft.loja ?? '')}${ft.vendedor && ft.vendedor !== ft.loja ? ` · vendedor ${esc(ft.vendedor)}` : ''}` : esc(ft.local ?? '')}<br>${ft.data} · <a href="${esc(ft.url ?? ft.documento ?? '#')}" target="_blank" rel="noopener">origem</a> · sha256 ${ft.sha256.slice(0, 10)}…</figcaption></figure>`).join('')}</div>` : '<p class="peq">Sem fotos ainda.</p>');

  sec('Onde comprar', f.compra.length ? `<ul>${f.compra.map((c) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.titulo)}</a> · ${esc(c.loja)} (${c.pais}) · visto em ${c.data}${c.verificado ? '' : ' · <em>não verificado</em>'}</li>`).join('')}</ul>` : '<p class="peq">Nenhuma loja registrada ainda.</p>');

  const man = Object.entries(manutencoes).filter(([, m]) => m.pecas.includes(f.id));
  if (man.length) sec('Manutenção', `<ul>${man.map(([a, m]) => `<li><a href="#MAN/${a}">${esc(m.nome)}</a></li>`).join('')}</ul>`);
  if (f.trocaObrigatoria !== null) sec('Troca obrigatória ao desmontar', `<p>${f.trocaObrigatoria ? 'Sim' : 'Não'}</p>`);
  if (f.pendencias.length) sec('Pendências', `<ul>${f.pendencias.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`);
}
