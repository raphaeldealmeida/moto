// Catálogo por prancha: barra de pranchas, figura, tabela de itens e busca no catálogo todo (modelo: catálogo da BikeAparts).
import { NIVEIS, catalogo, type Ficha } from '../catalogo';
import { catalogoDaPrancha, chaveDaFicha, fichasDaPrancha, itemLimpo, pranchas, rotuloPrancha } from '../pranchas';
import { grafo } from '../pecas/grafo';
import { h } from './comum';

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
  // arg: "prancha-28" ou "prancha-28/3" (a linha do item 3 fica em destaque); sem arg, a primeira prancha.
  const m = /^prancha-([0-9]+A?)(?:\/(.+))?$/i.exec(arg ?? '');
  const chave = m ? m[1].toUpperCase() : pranchas[0].chave;
  const destaque = m?.[2];
  const atual = pranchas.find((p) => p.chave === chave) ?? pranchas[0];

  const nFichas = (c: string) => fichasDaPrancha(c).length;
  alvo.append(h('h2', {}, 'Catálogo de peças'));
  alvo.append(h('p', { class: 'peq' }, `<a href="#CAT/lista">Ver como lista por sistema</a> · ${catalogo.length} peças catalogadas em ${pranchas.length} pranchas.`));

  // Faixa de fatos do catálogo (versão, documento, revisão): deixa claro de que moto é o código.
  const faixa = h('div', { class: 'faixa-catalogo' });
  faixa.innerHTML = `<span><b>Moto</b> Bajaj Pulsar NS200 / Dominar NS200</span><span><b>Catálogo</b> ${esc(catalogoDaPrancha.catalogo)}</span>`
    + `<span><b>Documento</b> <small>${esc(catalogoDaPrancha.documento.split('/').pop()!)}</small></span>`
    + '<span title="Códigos da versão com injeção e ABS (Euro IV) vêm dos catálogos de 2019 em manuais/ e entram nas fichas como variante"><b>Euro IV (FI, ABS)</b> códigos nas fichas</span>';
  alvo.append(faixa);

  const busca = h('div', { class: 'controles-catalogo' });
  busca.innerHTML = '<input type="search" placeholder="Buscar no catálogo todo por nome ou código (tecle / para focar)" aria-label="Buscar no catálogo todo">';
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
      .map((p) => `<li${p.chave === atual.chave ? ' class="atual"' : ''}><a href="#CAT/prancha-${p.chave}">${esc(rotuloPrancha(p))}</a> <small>${nFichas(p.chave)}</small></li>`).join('');
  }
  filtro.addEventListener('input', desenharBarra);
  desenharBarra();
  const liAtual = listaP.querySelector<HTMLElement>('li.atual');
  if (liAtual) barra.scrollTop = Math.max(0, liAtual.offsetTop - barra.offsetTop - 60);   // a prancha atual aparece na barra sem mexer na página

  function prancha() {
    const itens = fichasDaPrancha(atual.chave);
    const com3d = itens.filter((f) => f.modelo3d.nivel).length, comLoja = itens.filter((f) => f.compra.length).length;
    const linhas = itens.map((f) => {
      const it = itemLimpo(f), alvoLinha = destaque !== undefined && it.toLowerCase() === destaque.toLowerCase();
      return `<tr id="item-${esc(f.id)}"${alvoLinha ? ' class="linha-destaque"' : ''}><td>${esc(it) || '<small>—</small>'}</td><td>${codigos(f)}</td>`
        + `<td><a href="#CAT/${f.id}">${esc(f.nome)}</a></td><td>${f.catalogo?.quantidade ?? ''}</td><td>${selo(f)}</td><td>${observacoes(f)}</td></tr>`;
    }).join('');
    miolo.innerHTML = `<h3>${esc(rotuloPrancha(atual))} <small>· ${esc(atual.titulo)}</small></h3>`
      + `<div class="prancha-duas"><figure class="figura-prancha"><a href="${BASE}${atual.imagem}" target="_blank" rel="noopener"><img src="${BASE}${atual.imagem}" alt="Prancha ${esc(atual.chave)}: ${esc(atual.titulo)}" loading="lazy"></a>`
      + `<figcaption>Prancha ${esc(atual.chave)} do catálogo de peças da Bajaj. Clique para ampliar.</figcaption></figure>`
      + `<div class="tabela-prancha"><p class="peq">${itens.length} itens · ${com3d} com 3D · ${comLoja} com loja</p>`
      + `<table class="catalogo"><thead><tr><th>Ref</th><th>Código</th><th>Peça</th><th>Qtd</th><th>3D</th><th></th></tr></thead><tbody>${linhas}</tbody></table>`
      + (itens.length ? '' : '<p class="peq">Nenhuma ficha nesta prancha ainda.</p>') + '</div></div>'
      + `<p class="peq">${pranchaAnterior()} · ${pranchaSeguinte()}</p>`;
    miolo.querySelector('.linha-destaque')?.scrollIntoView({ block: 'center' });
  }
  const idx = pranchas.findIndex((p) => p.chave === atual.chave);
  const pranchaAnterior = () => idx > 0 ? `<a href="#CAT/prancha-${pranchas[idx - 1].chave}">← ${esc(rotuloPrancha(pranchas[idx - 1]))}</a>` : '';
  const pranchaSeguinte = () => idx < pranchas.length - 1 ? `<a href="#CAT/prancha-${pranchas[idx + 1].chave}">${esc(rotuloPrancha(pranchas[idx + 1]))} →</a>` : '';

  function resultadosBusca(q: string) {
    const achados = catalogo.filter((f) => [f.nome, f.id, ...f.codigos.map((c) => c.codigo)].join(' ').toLowerCase().includes(q)).slice(0, 80);
    miolo.innerHTML = `<h3>Busca: “${esc(q)}”</h3><p class="peq">${achados.length === 80 ? 'Primeiros 80 resultados. ' : `${achados.length} resultado(s). `}Clique para ir à prancha, com a linha em destaque.</p>`
      + (achados.length ? `<table class="catalogo"><thead><tr><th>Prancha</th><th>Ref</th><th>Código</th><th>Peça</th><th>Sistema</th></tr></thead><tbody>${achados.map((f) => {
        const ch = chaveDaFicha(f);
        const p = ch ? `<a href="#CAT/prancha-${ch}/${encodeURIComponent(itemLimpo(f))}">${esc(ch)}</a>` : '<small>—</small>';
        return `<tr><td>${p}</td><td>${esc(itemLimpo(f))}</td><td>${codigos(f)}</td><td><a href="#CAT/${f.id}">${esc(f.nome)}</a></td><td>${esc(nomeSistema(f.sistema))}</td></tr>`;
      }).join('')}</tbody></table>` : '');
  }
  entrada.addEventListener('input', () => { const q = entrada.value.trim().toLowerCase(); if (q.length >= 2) resultadosBusca(q); else prancha(); });
  document.addEventListener('keydown', function atalho(e) {
    if (!entrada.isConnected) { document.removeEventListener('keydown', atalho); return; }
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); entrada.focus(); }
  });
  prancha();
}
