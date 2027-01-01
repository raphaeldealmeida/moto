// F8 · Catálogo de peças: lista com busca e a ficha de cada peça (códigos, 3D, fotos com proveniência, onde comprar).
import { catalogo, ficha, NIVEIS, type Ficha } from '../catalogo';
import { COTAS_LOTE01 } from '../pecas/lote01';
import { COTAS_LOTE17 } from '../pecas/lote17';
import { COTAS_LOTE18 } from '../pecas/lote18';
import { COTAS_LOTE19 } from '../pecas/lote19';
import { COTAS_LOTE20 } from '../pecas/lote20';
import { COTAS_LOTE21 } from '../pecas/lote21';
import { COTAS_LOTE22 } from '../pecas/lote22';
import { COTAS_LOTE24 } from '../pecas/lote24';
import { grafo } from '../pecas/grafo';
import { h } from './comum';
import { combina, relevancia } from '../busca';
import { manutencoes } from '../manutencao';
import { apareceNaMoto, geometriaDe as geometriaPorId } from '../pecas/todas';
import { medidas } from '../pecas/medidas';
import { chaveDaFicha, itemLimpo } from '../pranchas';

const BASE = import.meta.env.BASE_URL;
/** Origem da foto: a página da loja ou o PDF versionado, que fica na raiz do site (não na pasta do módulo). */
const origemDaFoto = (ft: Ficha['fotos'][number]) => ft.url ?? (ft.documento ? `${BASE.replace(/lab\/$/, '')}${encodeURI(ft.documento)}` : '#');
/** Na galeria: o que a foto mostra, e o nome curto dela na grade (na ficha, a legenda só traz a loja). */
/** Foto de peça parecida, de outra moto (só para mostrar o princípio): a origem diz "NÃO é da NS200", e a legenda repete. */
const deOutraMoto = (ft: Ficha['fotos'][number]) => (/NÃO é da NS200/.test(ft.local ?? '') ? ' · NÃO é da NS200' : '');
const textoDaFoto = (ft: Ficha['fotos'][number]) => (ft.tipo === 'anuncio' && ft.local ? ` data-descricao="${esc(ft.local.charAt(0).toUpperCase() + ft.local.slice(1))}"` : '')
  + ` data-rotulo="${esc(ft.tipo === 'anuncio' ? `${ft.loja ?? 'Anúncio'}${/^foto (\d+)/.exec(ft.local ?? '') ? `, ${/^foto \d+/.exec(ft.local ?? '')![0]}` : ''}${deOutraMoto(ft)}` : (ft.local ?? 'Manual').split(/ \(/)[0].replace(/^p/, 'P'))}"`;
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
  // #CAT e #CAT/ug2/prancha-N[/item]: catálogo por prancha da UG2 (padrão); #CAT/prancha-N[/item] e #CAT/carburada: a carburada (referência); #CAT/lista: lista por sistema; #CAT/<id da peça>: ficha.
  if (!id || /^((ug2|carburada)(\/|$)|prancha-)/.test(id)) { void import('./prancha').then((m) => m.montarPranchas(alvo, id)); return; }
  if (id !== 'lista') { montarFicha(alvo, id); return; }
  alvo.append(h('p', { class: 'peq' }, '<a href="#CAT">Catálogo por desenho</a>'));
  alvo.append(h('h2', {}, 'Buscar por nome ou código'));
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
      && (!q || combina([f.nome, f.id, nomeSistema(f.sistema), ...f.codigos.map((c) => c.codigo)].join(' '), q)));
    if (q) itens.sort((a, b) => relevancia(a.nome, q) - relevancia(b.nome, q));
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
      + '</tbody></table>' + (itens.length ? '' : '<p class="peq">Nenhuma peça com essas palavras. Tente menos palavras (só “pastilha”, por exemplo) ou veja o <a href="#CAT">catálogo por desenho</a>.</p>');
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

const CUBO = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 1.5 14 4.8v6.4L8 14.5 2 11.2V4.8z M2 4.8 8 8.1l6-3.3 M8 8.1v6.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const dataBr = (d: string) => d.split('-').reverse().join('/');

/** O modelo simples da ficha: o dela, ou o da mesma peça em outra versão, inteiro ou só uma forma. */
function geometriaDe(f: Ficha) {
  const { mesmaDe, soForma } = f.modelo3d, x = geometriaPorId(mesmaDe ?? f.id);
  return x && soForma !== undefined ? { ...x, g: { ...x.g, formas: [x.g.formas[soForma]] } } : x;
}

/** Números-chave do 3D (envelope e formas repetidas), tirados das cotas da geometria; vazio se a peça não tem 3D. */
function numerosChave(f: Ficha): { valor: string; rotulo: string }[] {
  const geo = geometriaDe(f);
  if (!geo) return [];
  const grupos = medidas(geo.g);
  const env = grupos[0]?.total ? grupos[0].cotas : [];
  const r = env.map((c) => { const m = c.rotulo.match(/^(.*?)\s*(\d[\d.,]*\s*mm)$/); return m ? { valor: m[2], rotulo: m[1].trim() } : { valor: c.rotulo, rotulo: '' }; });
  const rep = Math.max(...grupos.filter((g) => !geo.g.resumo || g.total).map((g) => g.n), 1);
  if (rep > 1) r.push({ valor: `${rep}`, rotulo: 'formas iguais' });
  return r.slice(0, 4);
}

function montarFicha(alvo: HTMLElement, id: string) {
  const f = ficha(id);
  if (!f) { alvo.append(h('h2', {}, 'Peça não encontrada'), h('p', {}, `Não há ficha "${esc(id)}". <a href="#CAT">Voltar ao catálogo</a>.`)); return; }
  alvo.append(h('p', { class: 'peq' }, '<a href="#CAT/lista">← Buscar outra peça</a>'));
  const geo = geometriaDe(f);
  const chavePr = chaveDaFicha(f);
  const cartao = (titulo: string, html: string, extra = '') => { const c = h('section', { class: `cartao ${extra}`.trim() }); c.innerHTML = `<h3>${titulo}</h3>${html}`; return c; };

  // Destaque: o 3D à esquerda; à direita, quem é a peça, os números-chave e o código principal.
  const hero = h('div', { class: 'ficha-hero' });
  const visual = h('div', { class: 'cartao ficha-visual' });
  const det = f.modelo3d.detalhado;
  const ctl = h('div', { class: 'controles-peca' });
  const lista = h('div', { class: 'peq' });
  if (geo) {
    const palco = h('div', { class: 'palco3d palco-peca' });
    visual.append(palco, ctl);
    void import('./peca3d').then((m) => m.mostrarPeca(palco, geo.g, ctl, lista, det, f.modelo3d.vista));
  } else {
    visual.append(h('div', { class: 'ficha-sem3d' }, `<strong>Ainda sem modelo 3D</strong><p>${esc((() => { const p = f.pendencias.find((x) => x.startsWith('3D:')); return p ? p.slice(3).trim() : 'a peça ainda não foi modelada'; })())}.</p><a href="#MOTO">Ver a moto inteira</a>`));
  }
  const principal = f.codigos.find((c) => c.status === 'confirmado') ?? f.codigos[0];
  const chave = numerosChave(f);
  const id2 = h('div', { class: 'cartao ficha-id' });
  id2.innerHTML = `<div class="selos">${seloNivel(f)}${det ? `<span class="pilula ok">${CUBO} 3D detalhado</span>` : ''}</div>`
    + `<h2>${esc(f.nome)}</h2><p class="funcao">${esc(f.funcao)}</p>`
    + (chave.length ? `<div class="chaves">${chave.map((k) => `<div><b>${esc(k.valor)}</b><small>${esc(k.rotulo)}</small></div>`).join('')}</div>` : '')
    + `<div class="cod-principal">${principal ? `<code>${esc(principal.codigo)}</code> <span class="pilula ${principal.status === 'confirmado' ? 'ok' : 'conferir'}">${principal.status}</span>` : '<small>sem código ainda</small>'}`
    + `${f.catalogoUg2 ? `<small>UG2: prancha ${esc(f.catalogoUg2.prancha)}, item ${esc(f.catalogoUg2.item)} · ${f.catalogoUg2.quantidade} unid.</small>` : ''}`
    + `${f.catalogo?.prancha ? `<small>Carburada: prancha ${f.catalogo.prancha}${f.catalogo.item ? `, item ${f.catalogo.item}` : ''}${f.catalogo.quantidade ? ` · ${f.catalogo.quantidade} unid.` : ''}</small>` : ''}</div>`
    + `<div class="acoes">${(det?.porDentro ?? []).map((p) => `<a class="botao" href="#${p.rota}">${esc(p.texto)}</a>`).join('')}${geo && apareceNaMoto(geo) ? `<a class="botao" href="#MOTO/${geo.g.id}">Ver na moto</a>` : ''}${f.catalogoUg2 ? `<a class="botao" href="#CAT/ug2/prancha-${f.catalogoUg2.prancha}/${encodeURIComponent(f.catalogoUg2.item)}">Ver na prancha (UG2)</a>` : ''}${chavePr ? `<a class="botao" href="#CAT/prancha-${chavePr}/${encodeURIComponent(itemLimpo(f))}">Ver na prancha (carburada)</a>` : ''}</div>`;
  hero.append(visual, id2);
  alvo.append(hero);

  const grade = h('div', { class: 'ficha-grade' });
  alvo.append(grade);

  grade.append(cartao('Códigos por versão', f.codigos.length
    ? f.codigos.map((c) => `<div class="linha"><div><span>${esc(c.variante)}</span><small class="fonte">${esc(c.fonte.local)} — ${/^https?:/.test(c.fonte.documento) ? `<a href="${esc(c.fonte.documento)}" target="_blank" rel="noopener">fonte</a>` : esc(c.fonte.documento)}</small></div><span class="dir"><code>${esc(c.codigo)}</code> <span class="pilula ${c.status === 'confirmado' ? 'ok' : 'conferir'}">${c.status}</span></span></div>`).join('')
    : '<p class="peq">Sem código ainda.</p>'));

  const onde: string[] = [];
  if (f.catalogoUg2) onde.push(`<a class="chip" href="#CAT/ug2/prancha-${f.catalogoUg2.prancha}/${encodeURIComponent(f.catalogoUg2.item)}">Prancha ${f.catalogoUg2.prancha} da UG2, com a figura</a>`);
  if (chavePr) onde.push(`<a class="chip" href="#CAT/prancha-${chavePr}/${encodeURIComponent(itemLimpo(f))}">Prancha ${chavePr} da carburada, com a figura</a>`);
  if (geo && apareceNaMoto(geo)) onde.push(`<a class="chip" href="#MOTO/${geo.g.id}">Na moto inteira, destacada</a>`);
  if (geo?.pagina) onde.push(`<a class="chip" href="#${geo.pagina}">Página do sistema e desmontagem</a>`);
  if (!geo) onde.push('<a class="chip" href="#MOTO">Moto inteira</a>');
  for (const [a, m] of Object.entries(manutencoes).filter(([, m]) => m.pecas.includes(f.id))) onde.push(`<a class="chip" href="#MAN/${a}">Manutenção: ${esc(m.nome)}</a>`);
  grade.append(cartao('Onde fica', `<p class="sistema">${esc(nomeSistema(f.sistema))}</p><div class="chips">${onde.join('')}</div>`
    + (f.trocaObrigatoria !== null ? `<p class="peq">Troca obrigatória ao desmontar: <strong>${f.trocaObrigatoria ? 'sim' : 'não'}</strong></p>` : '')));

  grade.append(cartao(`Fotos de referência · ${f.fotos.length}`, f.fotos.length
    ? `<div class="fotos-catalogo fotos-faixa">${f.fotos.map((ft) => `<figure data-nome="${esc(f.nome)}"${textoDaFoto(ft)}><a href="${BASE}${ft.arquivo}" target="_blank" rel="noopener"><img src="${BASE}${ft.arquivo}" alt="${esc(f.nome)}" loading="lazy"></a><figcaption>${ft.tipo === 'anuncio' ? `${esc(ft.loja ?? '')}${ft.vendedor && ft.vendedor !== ft.loja ? ` · ${esc(ft.vendedor)}` : ''}${deOutraMoto(ft) && '<br><b>NÃO é da NS200</b>'}` : esc(ft.local ?? '')}<br>${dataBr(ft.data)} · <a href="${esc(origemDaFoto(ft))}" target="_blank" rel="noopener">origem</a><span class="so-na-pagina"> · sha256 ${ft.sha256.slice(0, 10)}…</span></figcaption></figure>`).join('')}</div>`
    : '<p class="peq">Sem fotos ainda.</p>', 'larga'));

  grade.append(cartao(`Onde comprar · ${f.compra.length}`, f.compra.length
    ? f.compra.map((c) => `<div class="linha"><div><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.titulo)}</a><small class="fonte">${esc(c.loja)} · visto em ${dataBr(c.data)}${c.verificado ? '' : ' · <em>não verificado</em>'}</small></div><span class="pilula loja">${esc(c.pais)}</span></div>`).join('')
    : '<p class="peq">Nenhuma loja registrada ainda.</p>'));

  const cotas = COTAS_LOTE01[f.id] ?? COTAS_LOTE17[f.id] ?? COTAS_LOTE18[f.modelo3d.mesmaDe ?? f.id] ?? COTAS_LOTE19[f.id] ?? COTAS_LOTE20[f.id] ?? COTAS_LOTE21[f.id] ?? COTAS_LOTE22[f.id] ?? COTAS_LOTE24[f.id];
  const comoFeito = [
    `<p>${f.modelo3d.nivel ? `<strong>${f.modelo3d.nivel}</strong> · ${esc(NIVEIS[f.modelo3d.nivel])}${f.modelo3d.detalhe ? ` (detalhe ${f.modelo3d.detalhe})` : ''}${f.modelo3d.origem ? ` · ${esc(f.modelo3d.origem)}` : ''}` : 'Ainda sem modelo 3D.'}</p>`,
    f.modelo3d.nivel && f.modelo3d.nota ? `<p class="peq">${esc(f.modelo3d.nota)}</p>` : '',
    cotas ? `<details><summary>Cotas e fontes</summary><p class="peq">${esc(cotas)}.</p></details>` : '',
    geo ? `<details><summary>Medidas no modelo</summary></details>` : '',
    det ? `<details><summary>Modelo detalhado: o que falta</summary><p class="peq">${esc(det.nota)}</p></details>` : '',
  ].join('');
  const cm = cartao('Como o 3D foi feito', comoFeito);
  if (geo) { const d = [...cm.querySelectorAll('details')].find((x) => x.querySelector('summary')?.textContent === 'Medidas no modelo'); d?.append(lista); }
  grade.append(cm);

  if (f.pendencias.length) grade.append(cartao('Pendências', `<details><summary>${f.pendencias.length} ${f.pendencias.length > 1 ? 'itens' : 'item'}</summary><ul>${f.pendencias.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></details>`));
}
