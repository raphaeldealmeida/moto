// Catálogo por prancha: barra de pranchas, figura, tabela de itens e busca no catálogo todo (modelo: catálogo da BikeAparts).
import { NIVEIS, catalogo, type Ficha } from '../catalogo';
import { combina, relevancia } from '../busca';
import { catalogoPadrao, catalogosDePranchas, chaveDaFicha, fichaDoItemUg2, fichasDaPrancha, itemLimpo, rotuloPrancha, type IdCatalogo, type ItemUg2 } from '../pranchas';
import ug2Json from '../../../dados/catalogo-ug2.json';
import { grafo } from '../pecas/grafo';
import { h } from './comum';
import { porLista } from './galeria';

const ug2 = (ug2Json as unknown as { pranchas: { numero: string; itens: ItemUg2[] }[] }).pranchas;
const itensUg2 = (chave: string) => ug2.find((p) => p.numero === chave)?.itens ?? [];
const BASE = import.meta.env.BASE_URL;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nomeSistema = (id: string) => grafo.sistemas.find((s) => s.id === id)?.nome ?? id;

const seloDetalhado = (f: Ficha) => f.modelo3d.detalhado
  ? ' <span class="ic-det" role="img" aria-label="modelo 3D detalhado" title="Tem modelo 3D detalhado, feito das fotos (além do paramétrico)"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 1.5 14 4.8v6.4L8 14.5 2 11.2V4.8z M2 4.8 8 8.1l6-3.3 M8 8.1v6.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></span>' : '';
const seloNivel = (f: Ficha) => f.modelo3d.nivel
  ? `<span class="selo-nivel n-${f.modelo3d.nivel}" title="${esc(NIVEIS[f.modelo3d.nivel])}">${f.modelo3d.nivel}</span>`
  : '<span class="selo-nivel n-sem" title="sem modelo 3D ainda">sem 3D</span>';
const selo = (f: Ficha) => seloNivel(f) + seloDetalhado(f);

function codigos(f: Ficha) {
  return [...new Set(f.codigos.map((c) => c.codigo))].map((c) => {
    const ok = f.codigos.some((x) => x.codigo === c && x.status === 'confirmado');
    return `<code class="${ok ? 'cod-ok' : 'cod-conferir'}" title="${ok ? 'confirmado' : 'a confirmar'}">${c}</code>`;
  }).join(' ') || '<small>sem código</small>';
}

/** Observações da linha: troca obrigatória, variante e o que falta (3D, loja). */
function observacoes(f: Ficha) {
  const o: string[] = [];
  if (f.trocaObrigatoria) o.push('<span class="selo-obs troca" title="troca obrigatória ao desmontar">troca</span>');
  if (f.pendencias.some((p) => p.startsWith('variante:'))) o.push('<span class="selo-obs variante" title="a peça é de outra versão da moto: abra a ficha">variante</span>');
  if (f.compra.length) o.push(`<span class="selo-obs loja" title="anúncios verificados">${f.compra.length} loja${f.compra.length > 1 ? 's' : ''}</span>`);
  return o.join(' ');
}

export function montarPranchas(alvo: HTMLElement, arg?: string) {
  // arg: "ug2", "ug2/prancha-37", "ug2/prancha-37/7" (a linha do item 7 em destaque), "prancha-28" ou "carburada/prancha-28/3"; sem arg, a UG2.
  const m = /^(?:(ug2|carburada)\/?)?(?:prancha-([0-9]+A?)(?:\/(.+))?)?$/i.exec(arg ?? '');
  const idCat: IdCatalogo = m?.[1] ? (m[1].toLowerCase() as IdCatalogo) : m?.[2] ? 'carburada' : catalogoPadrao;
  const dadosCat = catalogosDePranchas[idCat];
  const pranchas = dadosCat.pranchas;
  const chave = m?.[2] ? m[2].toUpperCase() : pranchas[0].chave;
  const destaque = m?.[3];
  const atual = pranchas.find((p) => p.chave === chave) ?? pranchas[0];
  const rota = (c: string, it?: string) => (idCat === 'ug2' ? `#CAT/ug2/prancha-${c}` : `#CAT/prancha-${c}`) + (it ? `/${encodeURIComponent(it)}` : '');
  const nItens = (c: string) => (idCat === 'ug2' ? itensUg2(c).length : fichasDaPrancha(c).length);

  alvo.append(h('h2', {}, 'Catálogo por desenho'));
  alvo.append(h('p', { class: 'peq' }, `<a href="#CAT/lista">Buscar por nome ou código</a> · ${catalogo.length} peças catalogadas · ${pranchas.length} pranchas neste catálogo.`));

  // Seletor de catálogo + faixa de fatos (versão, documento): deixa claro de que moto é o código.
  const seletor = h('div', { class: 'seletor-catalogo', role: 'tablist', 'aria-label': 'Catálogo' });
  seletor.innerHTML = (['ug2', 'carburada'] as IdCatalogo[]).map((id) => {
    const on = id === idCat;
    return `<a role="tab" aria-selected="${on}" class="${on ? 'ativo' : ''}" href="${id === 'ug2' ? '#CAT/ug2' : '#CAT/carburada'}">${esc(catalogosDePranchas[id].rotulo)}${id === catalogoPadrao ? ' <small>(padrão)</small>' : ''}</a>`;
  }).join('');
  alvo.append(seletor);
  const faixa = h('div', { class: 'faixa-catalogo' });
  faixa.innerHTML = `<span><b>Moto</b> Bajaj Pulsar NS200 / Dominar NS200</span><span><b>Catálogo</b> ${esc(dadosCat.catalogo)}</span>`
    + `<span><b>Documento</b> <small>${esc(dadosCat.documento.split('/').pop()!)}</small></span>`
    + (idCat === 'ug2' ? '<span title="Numeração das pranchas e dos itens da própria Bajaj, de 27/03/2026. A carburada tem outra numeração: cada ficha mostra as duas."><b>Numeração</b> a da UG2</span>'
      : '<span title="Este catálogo é da carburada, sem ABS, com garfo convencional. A moto do dono é da UG2: use o catálogo da UG2."><b>Referência</b> não é da geração da moto</span>');
  alvo.append(faixa);

  const busca = h('div', { class: 'controles-catalogo' });
  busca.innerHTML = '<input type="search" placeholder="Buscar nos dois catálogos por nome (português ou inglês) ou código (tecle / para focar)" aria-label="Buscar no catálogo todo">';
  alvo.append(busca);
  const entrada = busca.querySelector('input')!;

  const quadro = h('div', { class: 'catalogo-pranchas' });
  const barra = h('nav', { class: 'barra-pranchas', 'aria-label': 'Pranchas' });
  const filtro = h('input', { type: 'search', placeholder: 'Filtrar prancha', 'aria-label': 'Filtrar prancha' }) as HTMLInputElement;
  const listaP = h('ol', {});
  barra.append(filtro, listaP);
  const miolo = h('div', { class: 'miolo-prancha' });
  quadro.append(barra, miolo);
  alvo.append(quadro);

  function desenharBarra() {
    const q = filtro.value.trim().toLowerCase();
    listaP.innerHTML = pranchas
      .filter((p) => !q || `${p.chave} ${p.titulo} ${p.titulo_pt}`.toLowerCase().includes(q))
      .map((p) => `<li${p.chave === atual.chave ? ' class="atual"' : ''}><a href="${rota(p.chave)}">${esc(rotuloPrancha(p))}</a> <small>${nItens(p.chave)}</small></li>`).join('');
  }
  filtro.addEventListener('input', desenharBarra);
  desenharBarra();
  const liAtual = listaP.querySelector<HTMLElement>('li.atual');
  if (liAtual) barra.scrollTop = Math.max(0, liAtual.offsetTop - barra.offsetTop - 60);   // a prancha atual aparece na barra sem mexer na página

  /** Linhas da prancha atual: {ficha, rótulo do item, quantidade, descrição Bajaj, observação}. */
  function linhasDaPrancha() {
    if (idCat === 'carburada') return fichasDaPrancha(atual.chave).map((f) => ({ f, it: itemLimpo(f), qtd: f.catalogo?.quantidade ?? '', desc: '', obs: '' }));
    return itensUg2(atual.chave).map((it) => ({ f: fichaDoItemUg2(atual.chave, it), it: it.item, qtd: it.qtd as number | string, desc: it.descricao, obs: it.obs }));
  }
  function prancha() {
    const linhasP = linhasDaPrancha();
    const fs = linhasP.map((l) => l.f).filter((f): f is Ficha => !!f);
    const com3d = fs.filter((f) => f.modelo3d.nivel).length, comLoja = fs.filter((f) => f.compra.length).length;
    const linhas = linhasP.map(({ f, it, qtd, desc, obs }, k) => {
      const alvoLinha = destaque !== undefined && it.toLowerCase() === decodeURIComponent(destaque).toLowerCase();
      const nome = f ? `<a href="#CAT/${f.id}">${esc(f.nome)}</a>` : '<small>sem ficha</small>';
      return `<tr id="item-${k}"${alvoLinha ? ' class="linha-destaque"' : ''}><td>${esc(it) || '<small>—</small>'}</td><td>${f ? codigos(f) : ''}</td>`
        + `<td>${nome}${desc ? `<br><small class="desc-en">${esc(desc)}${obs ? ` · ${esc(obs)}` : ''}</small>` : ''}</td><td>${qtd}</td><td>${f ? selo(f) : ''}</td><td>${f ? observacoes(f) : ''}</td></tr>`;
    }).join('');
    miolo.innerHTML = `<h3>${esc(rotuloPrancha(atual))} <small>· ${esc(atual.titulo)}</small></h3>`
      + `<div class="prancha-duas"><figure class="figura-prancha"><a href="${BASE}${atual.imagem}" target="_blank" rel="noopener"><img src="${BASE}${atual.imagem}" alt="Prancha ${esc(atual.chave)}: ${esc(atual.titulo)}" loading="lazy"></a>`
      + `<figcaption>Prancha ${esc(atual.chave)} do catálogo de peças da Bajaj (${esc(dadosCat.rotulo)}). Clique para ampliar e passar por todas.</figcaption></figure>`
      + `<div class="tabela-prancha"><p class="peq">${linhasP.length} itens · ${com3d} com 3D · ${comLoja} com loja</p>`
      + `<table class="catalogo"><thead><tr><th>Ref</th><th>Código</th><th>Peça</th><th>Qtd</th><th>3D</th><th></th></tr></thead><tbody>${linhas}</tbody></table>`
      + (linhasP.length ? '' : '<p class="peq">Nenhuma ficha nesta prancha ainda.</p>') + '</div></div>'
      + `<p class="peq">${pranchaAnterior()} · ${pranchaSeguinte()}</p>`;
    porLista(miolo.querySelector('.figura-prancha')!, () => ({ inicio: pranchas.indexOf(atual), fotos: pranchas.map((p) => ({ src: BASE + p.imagem, nome: `${rotuloPrancha(p)} · ${p.titulo}`, rotulo: rotuloPrancha(p),
      descricao: `Catálogo de peças da Bajaj (${esc(dadosCat.rotulo)}).${p.chave === atual.chave ? '' : ` <a href="${rota(p.chave)}">Ver as peças desta prancha</a>`}` })) }));
    miolo.querySelector('.linha-destaque')?.scrollIntoView({ block: 'center' });
  }
  const idx = pranchas.findIndex((p) => p.chave === atual.chave);
  const pranchaAnterior = () => idx > 0 ? `<a href="${rota(pranchas[idx - 1].chave)}">← ${esc(rotuloPrancha(pranchas[idx - 1]))}</a>` : '';
  const pranchaSeguinte = () => idx < pranchas.length - 1 ? `<a href="${rota(pranchas[idx + 1].chave)}">${esc(rotuloPrancha(pranchas[idx + 1]))} →</a>` : '';

  // Descrição em inglês da UG2 por ficha, para a busca achar "bolt" além de "parafuso"
  const descEn = new Map<string, string>();
  for (const p of ug2) for (const it of p.itens) { const f = fichaDoItemUg2(p.numero, it); if (f) descEn.set(f.id, `${descEn.get(f.id) ?? ''} ${it.descricao}`); }

  function resultadosBusca(q: string) {
    const achados = catalogo.filter((f) => combina([f.nome, f.id, nomeSistema(f.sistema), descEn.get(f.id) ?? '', ...f.codigos.map((c) => c.codigo)].join(' '), q)).sort((a, b) => relevancia(a.nome, q) - relevancia(b.nome, q)).slice(0, 80);
    miolo.innerHTML = `<h3>Busca: “${esc(q)}”</h3><p class="peq">${achados.length === 80 ? 'Primeiros 80 resultados. ' : `${achados.length} resultado(s). `}Clique na prancha para ir à figura, com a linha em destaque.</p>`
      + (achados.length ? `<table class="catalogo"><thead><tr><th>UG2</th><th>Carburada</th><th>Código</th><th>Peça</th><th>Sistema</th></tr></thead><tbody>${achados.map((f) => {
        const u = f.catalogoUg2 ? `<a href="#CAT/ug2/prancha-${f.catalogoUg2.prancha}/${encodeURIComponent(f.catalogoUg2.item)}">${esc(f.catalogoUg2.prancha)}/${esc(f.catalogoUg2.item)}</a>` : '<small>—</small>';
        const ch = chaveDaFicha(f);
        const c = ch ? `<a href="#CAT/prancha-${ch}/${encodeURIComponent(itemLimpo(f))}">${esc(ch)}/${esc(itemLimpo(f))}</a>` : '<small>—</small>';
        return `<tr><td>${u}</td><td>${c}</td><td>${codigos(f)}</td><td><a href="#CAT/${f.id}">${esc(f.nome)}</a></td><td>${esc(nomeSistema(f.sistema))}</td></tr>`;
      }).join('')}</tbody></table>` : '');
  }
  entrada.addEventListener('input', () => { const q = entrada.value.trim().toLowerCase(); quadro.classList.toggle('buscando', q.length >= 2); if (q.length >= 2) resultadosBusca(q); else prancha(); });
  document.addEventListener('keydown', function atalho(e) {
    if (!entrada.isConnected) { document.removeEventListener('keydown', atalho); return; }
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); entrada.focus(); }
  });
  prancha();
  // Celular: a lista de pranchas fica em cima da figura. Quem escolheu uma prancha quer ver a figura, não a lista de novo.
  if (m?.[2] && destaque === undefined && matchMedia('(max-width: 900px)').matches) miolo.scrollIntoView({ block: 'start' });
}
