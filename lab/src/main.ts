// Um programa, três módulos do site: Laboratório (/moto/lab/), Peças (/moto/pecas/) e Manutenção (/moto/manutencao/).
// O HTML de cada um diz qual é (data-modulo). Sem rota no endereço, abre a tela de entrada do módulo.
import { experimentos } from './fatos';
import { enderecoAula, faixaAssuntos, ligacoesDe, nomeAula } from '../../comum/assuntos.js';
import { grafo } from './pecas/grafo';
import { ligarGaleria, prepararFotos } from './ui/galeria';
import { enderecoForaDaqui, GRUPOS_LAB, GRUPOS_MANUTENCAO, GRUPOS_PECAS, lerRota, moduloDaRota, NOME_MODULO, PERGUNTAS_LAB, type Grupo, type Modulo } from './modulos';

const MODULO = (document.documentElement.dataset.modulo ?? 'lab') as Modulo;

const MONTAR: Record<string, (el: HTMLElement, arg?: string, visao?: string) => void> = {
  E001: (el) => { void import('./ui/e001').then((m) => m.montarE001(el)); },
  E002: (el) => { void import('./ui/e002').then((m) => m.montarE002(el)); },
  E003: (el) => { void import('./ui/e003').then((m) => m.montarE003(el)); },
  E004: (el) => { void import('./ui/e004').then((m) => m.montarE004(el)); },
  E005: (el) => { void import('./ui/e005').then((m) => m.montarE005(el)); },
  E006: (el) => { void import('./ui/e006').then((m) => m.montarRoda(el, false)); },
  E007: (el) => { void import('./ui/e006').then((m) => m.montarRoda(el, true)); },
  E008: (el) => { void import('./ui/e008').then((m) => m.montarE008(el)); },
  E010: (el) => { void import('./ui/e010').then((m) => m.montarE010(el)); },
  E011: (el) => { void import('./ui/e011').then((m) => m.montarE011(el)); },
  E012: (el) => { void import('./ui/leva1').then((m) => m.montarE012(el)); },
  E013: (el) => { void import('./ui/leva1').then((m) => m.montarE013(el)); },
  E014: (el) => { void import('./ui/leva1').then((m) => m.montarE014(el)); },
  E015: (el) => { void import('./ui/leva1').then((m) => m.montarE015(el)); },
  E016: (el) => { void import('./ui/leva2').then((m) => m.montarE016(el)); },
  E017: (el) => { void import('./ui/leva2').then((m) => m.montarE017(el)); },
  E018: (el) => { void import('./ui/leva2').then((m) => m.montarE018(el)); },
  E019: (el) => { void import('./ui/leva3').then((m) => m.montarE019(el)); },
  // O 3D (Three.js) só é baixado quando a página F5 abre.
  E009: (el) => { void import('./ui/e009').then((m) => m.montarE009(el)); },
  SENS: (el) => { void import('./ui/sensibilidade').then((m) => m.montarSensibilidade(el)); },
  F5: (el, arg) => { void import('./ui/f5freiod').then((m) => m.montarF5FreioD(el, arg)); },   // `pinca` abre na pergunta da pinça
  'F5-TREM': (el, arg) => {   // o câmbio e as válvulas têm cena própria; `embreagem` abre na primeira pergunta dela, dentro da página do trem
    const cena = arg?.toLowerCase();
    if (cena === 'cambio') void import('./ui/f5cambionovo').then((m) => m.montarF5CambioNovo(el));
    else if (cena?.split('/')[0] === 'valvulas') void import('./ui/f5valvulas').then((m) => m.montarF5Valvulas(el, cena.split('/').slice(1).join('/')));   // `valvulas/tensor` e `valvulas/tensor/separado` abrem no tensor
    else void import('./ui/f5embreagem').then((m) => m.montarF5Embreagem(el, arg));
  },
  'F5-FREIOT': (el) => { void import('./ui/f5freiot').then((m) => m.montarF5FreioT(el)); },   // `pinca` e `nova`, endereços de antes, abrem a mesma página
  'F5-SUSPT': (el) => { void import('./ui/f5susptras').then((m) => m.montarF5SuspTras(el)); },   // `passeio` abre a mesma página, que já começa no passeio
  'F5-DIRECAO': (el) => { void import('./ui/f5direcao').then((m) => m.montarF5Direcao(el)); },
  'F5-QUADRO': (el) => { void import('./ui/f5quadro').then((m) => m.montarF5Quadro(el)); },
  'F5-ARREF': (el, arg) => { void import('./ui/f5arrefece').then((m) => m.montarF5Arrefece(el, arg)); },   // `dentro` começa na bomba aberta
  'F5-OLEO': (el, arg) => { void import('./ui/f5lubrifica').then((m) => m.montarF5Lubrifica(el, arg)); },   // `dentro` começa na bomba aberta
  'F5-ELET': (el, arg) => { void import('./ui/f5unica').then((m) => m.montarF5Unica(el, arg)); },   // `partida`, `dentro`, `mexer` e `desmontar` abrem no ponto certo da mesma página
  'F5-INJ': (el, arg) => { void import('./ui/f5injeta').then((m) => m.montarF5Injeta(el, arg)); },
  'F5-FOTO': (el) => { void import('./ui/f5foto').then((m) => m.montarF5Foto(el)); },
  CAT: (el, arg) => { void import('./ui/catalogo').then((m) => m.montarCatalogo(el, arg)); },
  MOTO: (el, arg, visao) => { void import('./ui/moto').then((m) => m.montarMoto(el, arg || undefined, visao)); },   // `?cam=…`, no fim, abre a visão guardada no endereço (P120)
  MAN: (el, arg) => { void import('./ui/manutencao').then((m) => m.montarManutencao(el, arg || undefined)); },
};

/** Versões anteriores das páginas refeitas no molde (P63): `<rota>/legada` abre a antiga, e `<rota>/legada/x` passa a ela o `x`. */
const LEGADAS: Record<string, (el: HTMLElement, arg?: string) => void> = {
  'F5-INJ': (el, arg) => { void import('./ui/f5inj').then((m) => m.montarF5Inj(el, arg)); },
  'F5-OLEO': (el, arg) => { void import('./ui/f5oleo').then((m) => m.montarF5Oleo(el, arg)); },
  F5: (el, arg) => { void import('./ui/f5freio').then((m) => m.montarF5Freio(el, arg)); },
  'F5-ARREF': (el, arg) => { void import('./ui/f5arref').then((m) => m.montarF5Arref(el, arg)); },
  'F5-SUSPT': (el, arg) => { void import('./ui/f5suspt').then((m) => m.montarF5SuspT(el, arg)); },
  'F5-TREM': (el, arg) => { const cena = arg?.toLowerCase(); if (cena === 'cambio') void import('./ui/f5cambio').then((m) => m.montarF5Cambio(el)); else if (cena === 'valvulas') void import('./ui/f5valv').then((m) => m.montarF5Valv(el)); else void import('./ui/f5trem').then((m) => m.montarF5Trem(el, arg)); },
};
const paragrafo = (classe: string, html: string) => { const p = document.createElement('p'); p.className = classe; p.innerHTML = html; return p; };

const GRUPOS: Grupo[] = MODULO === 'pecas' ? GRUPOS_PECAS : MODULO === 'manutencao' ? GRUPOS_MANUTENCAO : [
  ...GRUPOS_LAB.map((g) => ({ titulo: g.titulo, itens: g.ids.map((id) => ({ rota: id, titulo: PERGUNTAS_LAB[id], texto: `${id} · ${experimentos.find((x) => x.id === id)!.titulo}` })) })),
  { titulo: 'Quanto confiar', itens: [{ rota: 'SENS', titulo: 'Sensibilidade', texto: 'O que mais pesa em cada resultado e o que passou na validação.' }] },
];
const APRESENTACAO: Record<Modulo, string> = {
  lab: 'Experimentos de física da Dominar NS200. Mexa nos valores e veja o que acontece. Cada número mostra de onde veio e quanto se confia nele.',
  pecas: 'Veja a moto montada, desmonte um sistema ou procure uma peça.',
  manutencao: 'O que os manuais mandam medir, quando e como fazer, e o que cada sintoma pode ser.',
};
const OUTROS: Record<Modulo, string> = { lab: 'Outros experimentos', pecas: 'Outras telas de Peças', manutencao: 'Outros guias' };

const tituloDe = new Map(experimentos.map((x) => [x.id, x.titulo]));
const cabecalho = document.querySelector<HTMLElement>('#cabecalho')!;
const conteudo = document.querySelector<HTMLElement>('#conteudo')!;

const listaDeGrupos = (atual?: string) => GRUPOS.map((g) => `<section><h2>${g.titulo}</h2><ul>${g.itens.map((i) =>
  `<li><a href="#${i.rota}"${i.rota === atual ? ' aria-current="page"' : ''}><strong>${i.titulo}</strong>${i.texto ? `<span>${i.texto}</span>` : ''}</a></li>`).join('')}</ul></section>`).join('');

/** Item do menu que corresponde à rota: o exato (`MAN/motor`) ou, nas fichas e pranchas, o do catálogo. */
function itemDaRota(id: string, arg?: string) {
  if (id === 'MAN') arg = arg?.split('/')[0];   // MAN/motor/como é um trecho de MAN/motor
  if (id === 'F5-TREM' && /^valvulas\//i.test(arg ?? '')) arg = 'valvulas';
  const todos = GRUPOS.flatMap((g) => g.itens.map((item) => ({ grupo: g.titulo, item })));
  return todos.find((x) => x.item.rota.toUpperCase() === `${id}${arg ? `/${arg}` : ''}`.toUpperCase()) ?? todos.find((x) => x.item.rota === id);
}

function telaDeEntrada() {
  cabecalho.className = '';
  cabecalho.innerHTML = `<h1>${NOME_MODULO[MODULO]}</h1><p>${APRESENTACAO[MODULO]}</p>`;
  const entrada = document.createElement('div');
  entrada.className = 'entrada';
  entrada.innerHTML = listaDeGrupos();
  conteudo.replaceChildren(entrada);
  document.title = `${NOME_MODULO[MODULO]} · Dominar NS200`;
}

/** Trilha (módulo › grupo › página) e o menu do módulo, fechado até a pessoa pedir. */
function trilha(id: string, arg?: string) {
  const onde = itemDaRota(id, arg);
  const ficha = id === 'CAT' && !!arg && arg !== 'lista' && !/^((ug2|carburada)(\/|$)|prancha-)/.test(arg);
  const [outros, ...resto] = OUTROS[MODULO].split(' ');
  const rotuloMenu = `${outros}<span class="grupo"> ${resto.join(' ')}</span> ▾`; // no celular, só "Outros ▾", para caber a trilha
  const nome = tituloDe.get(id) ?? onde?.item.titulo ?? id;
  cabecalho.className = 'fixo';
  cabecalho.innerHTML = `<div class="trilha"><nav aria-label="Onde você está"><a href="#">${NOME_MODULO[MODULO]}</a> <span aria-hidden="true">›</span> `
    + (ficha ? '<a href="#CAT/lista">Buscar por nome ou código</a> <span aria-hidden="true">›</span> <span>Ficha da peça</span>'
      : `${onde && onde.grupo !== nome ? `<span class="grupo">${onde.grupo} <span aria-hidden="true">›</span> </span>` : ''}<span aria-current="page">${nome}</span>`)
    + `</nav><button type="button" aria-expanded="false" aria-controls="menu-modulo">${rotuloMenu}</button></div>`
    + `<div id="menu-modulo" class="entrada" hidden>${listaDeGrupos(ficha ? undefined : onde?.item.rota)}</div>`;
  const botao = cabecalho.querySelector('button')!, menu = cabecalho.querySelector<HTMLElement>('#menu-modulo')!;
  const abrirMenu = (sim: boolean) => { menu.hidden = !sim; botao.setAttribute('aria-expanded', String(sim)); botao.innerHTML = sim ? 'Fechar ▴' : rotuloMenu; };
  botao.addEventListener('click', () => abrirMenu(!!menu.hidden));
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) abrirMenu(false); });
  cabecalho.onkeydown = (e) => { if (e.key === 'Escape' && !menu.hidden) { abrirMenu(false); botao.focus(); } };
  document.title = `${ficha ? 'Ficha da peça' : nome} · ${NOME_MODULO[MODULO]} · Dominar NS200`;
}

/** Fim da página: anterior e próxima do mesmo módulo e a lista, para não precisar rolar tudo de volta. */
function fimDaPagina(id: string, arg?: string) {
  const nav = document.createElement('nav');
  nav.className = 'fim-pagina';
  nav.setAttribute('aria-label', 'Continuar');
  const itens = GRUPOS.flatMap((g) => g.itens), i = itens.findIndex((x) => x.rota === itemDaRota(id, arg)?.item.rota);
  const link = (x: { rota: string; titulo: string } | undefined, seta: (t: string) => string) => (x ? `<a href="#${x.rota}">${seta(x.titulo)}</a>` : '');
  const vizinhos = id !== 'CAT' && i >= 0;
  nav.innerHTML = (vizinhos ? link(itens[i - 1], (t) => `‹ ${t}`) : '') + `<a href="#">${NOME_MODULO[MODULO]}: ver tudo</a>` + (vizinhos ? link(itens[i + 1], (t) => `${t} ›`) : '');
  return nav;
}

// Links para rota de outro módulo (por exemplo, #E017 numa página de Peças) viram o endereço completo dele.
function acertarLinks(raiz: ParentNode) {
  raiz.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    const hash = a.getAttribute('href')!;
    const fora = enderecoForaDaqui(hash, MODULO);
    if (fora) a.setAttribute('href', fora);
    const t = tituloDe.get(lerRota(hash).id);
    if (t && !a.title) a.title = t;
  });
}
new MutationObserver((ms) => { for (const m of ms) if (m.addedNodes.length) { acertarLinks(m.target as Element); prepararFotos(m.target as Element); } }).observe(document.body, { childList: true, subtree: true });
ligarGaleria();   // clicar numa imagem de referência abre todas as do quadro, sem sair da página

function abrir() {
  const { id, arg, visao } = lerRota(location.hash);
  // Endereços antigos (/moto/lab/#CAT, #MOTO, #MAN, #F5...) seguem para o módulo certo, com o resto do caminho.
  const fora = enderecoForaDaqui(location.hash, MODULO);
  if (fora) { location.replace(fora); return; }
  const alvoSens = /^SENS-(E\d{3})$/.exec(id);
  if (alvoSens && document.querySelector('.sens-exp')) { document.getElementById(`sens-${alvoSens[1]}`)?.scrollIntoView(); return; }
  const rota = alvoSens ? 'SENS' : id;
  window.scrollTo({ top: 0 });
  if (moduloDaRota(rota) !== MODULO || !MONTAR[rota] || (rota === 'MAN' && !arg)) { telaDeEntrada(); return; }
  trilha(rota, arg);
  const secao = document.createElement('section');
  secao.className = 'experimento';
  const onde = arg ? `${rota}/${arg}` : rota, raiz = import.meta.env.BASE_URL.replace(/lab\/$/, '');
  const faixa = faixaAssuntos(onde, raiz);
  // `legada`: a versão anterior, com o resto do caminho e uma linha no alto. Quem tem versão anterior leva a ela, embaixo.
  const [, ehLegada, resto] = /^(legada)(?:\/(.*))?$/i.exec((LEGADAS[rota] && arg) || '') ?? [], caminho = (x: string, y?: string) => `#${x}${y ? `/${y}` : ''}`;
  const alto = ehLegada ? [paragrafo('nota legada', `Esta é a versão anterior desta página. <a href="${caminho(rota, resto)}">Abrir a versão atual</a>.`)] : [];
  const embaixo = LEGADAS[rota] && !ehLegada ? [paragrafo('nota legada', `<a href="${caminho(`${rota}/legada`, arg)}">Versão anterior desta página</a>`)] : [];
  conteudo.replaceChildren(...alto, secao, ...embaixo, ...(faixa ? [faixa] : []), fimDaPagina(rota, arg));
  if (ehLegada) LEGADAS[rota](secao, resto); else MONTAR[rota](secao, arg, visao);
  // Logo abaixo do título: as peças em 3D do experimento e o caminho de volta para a aula.
  const linhas: string[] = [];
  const aulas = ligacoesDe(onde).aulas;
  if (aulas.length) linhas.push(`Entenda antes: ${aulas.map((n) => `<a href="${enderecoAula(n, raiz)}">${nomeAula(n)}</a>`).join(' · ')}.`);
  const sistemas = grafo.sistemas.filter((s) => s.experimentos.includes(rota) && s.pagina && s.pagina !== rota);
  const paginas = [...new Set(sistemas.map((s) => s.pagina))];
  if (paginas.length) linhas.push(`Peças deste experimento no lugar, em 3D: ${paginas.map((pg) => `<a href="#${pg}">${sistemas.filter((s) => s.pagina === pg).map((s) => s.nome).join(', ')}</a>`).join(' · ')}.`);
  if (linhas.length) {
    const p = document.createElement('p');
    p.className = 'ver3d';
    p.innerHTML = linhas.join('<br>');
    // Páginas carregadas sob demanda (import()) ainda não têm o título aqui: espera o h2 aparecer.
    const pendurar = () => { const t = secao.querySelector('h2'); if (t) (t.closest('.ficha-hero') ?? t).after(p); return !!t; };
    if (!pendurar()) {
      const obs = new MutationObserver(() => { if (pendurar() || !secao.isConnected) obs.disconnect(); });
      obs.observe(secao, { childList: true, subtree: true });
    }
  }
}

window.addEventListener('hashchange', abrir);
abrir();
