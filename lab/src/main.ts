import { experimentos } from './fatos';
import { montarE001 } from './ui/e001';
import { montarE002 } from './ui/e002';
import { montarE003 } from './ui/e003';
import { montarE004 } from './ui/e004';
import { montarE005 } from './ui/e005';
import { montarRoda } from './ui/e006';
import { montarE008 } from './ui/e008';
import { grafo } from './pecas/grafo';

const MONTAR: Record<string, (el: HTMLElement, arg?: string) => void> = {
  E001: montarE001,
  E002: montarE002,
  E003: montarE003,
  E004: montarE004,
  E005: montarE005,
  E006: (el) => montarRoda(el, false),
  E007: (el) => montarRoda(el, true),
  E008: montarE008,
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
  F5: (el) => { void import('./ui/f5freio').then((m) => m.montarF5Freio(el)); },
  'F5-TREM': (el) => { void import('./ui/f5trem').then((m) => m.montarF5Trem(el)); },
  'F5-FREIOT': (el) => { void import('./ui/f5freiot').then((m) => m.montarF5FreioT(el)); },
  'F5-ARREF': (el) => { void import('./ui/f5arref').then((m) => m.montarF5Arref(el)); },
  'F5-OLEO': (el) => { void import('./ui/f5oleo').then((m) => m.montarF5Oleo(el)); },
  'F5-ELET': (el) => { void import('./ui/f5elet').then((m) => m.montarF5Elet(el)); },
  'F5-INJ': (el) => { void import('./ui/f5inj').then((m) => m.montarF5Inj(el)); },
  'F5-FOTO': (el) => { void import('./ui/f5foto').then((m) => m.montarF5Foto(el)); },
  CAT: (el, arg) => { void import('./ui/catalogo').then((m) => m.montarCatalogo(el, arg)); },
  MOTO: (el, arg) => { void import('./ui/moto').then((m) => m.montarMoto(el, arg || undefined)); },
  MAN: (el, arg) => { void import('./ui/manutencao').then((m) => m.montarManutencao(el, arg || undefined)); },
};

// Duas abas no menu: Experimentos (física) e Peças (catálogo, moto inteira e as páginas 3D da F5).
const PECAS = new Set(['CAT', 'MOTO', 'MAN', 'F5', 'F5-TREM', 'F5-FREIOT', 'F5-ARREF', 'F5-OLEO', 'F5-ELET', 'F5-INJ', 'F5-FOTO']);
const LINKS_PECAS = '<a href="#CAT" data-id="CAT" class="pecas"><strong>Catálogo</strong><span>Fichas das peças: código, 3D, fotos e onde comprar</span></a>'
  + '<a href="#MAN/trem_forca" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Trem de força: valores, quando, como e sintomas</span></a>'
  + '<a href="#MAN/suspensao" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Suspensão e quadro: garfo, direção, balança e amortecedor</span></a>'
  + '<a href="#MAN/eletrica" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Elétrica: bateria, carga, partida e ignição</span></a>'
  + '<a href="#MAN/arrefecimento" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Arrefecimento: líquido, termostato, ventoinha e radiador</span></a>'
  + '<a href="#MAN/motor" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Motor: válvulas, compressão, cilindro, pistão e torques</span></a>'
  + '<a href="#MAN/lubrificacao" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Lubrificação: óleo, filtro, tela e bomba</span></a>'
  + '<a href="#MAN/injecao" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Alimentação: filtro de ar, borboleta, bomba e injetor</span></a>'
  + '<a href="#MAN/freio_traseiro" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Freio traseiro: pastilhas, disco, fluido e pedal</span></a>'
  + '<a href="#MAN/freio_dianteiro" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Freio dianteiro e ABS: pastilhas, disco, fluido e pinça</span></a>'
  + '<a href="#MAN/cambio_escape" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Câmbio, suportes do motor e escapamento</span></a>'
  + '<a href="#MAN/rodas_guidao" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Rodas, pneus e guidão</span></a>'
  + '<a href="#MAN/tanque_luzes" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Tanque, tampas, banco e luzes</span></a>'
  + '<a href="#MAN/cavaletes_banco" data-id="MAN" class="pecas"><strong>Manutenção</strong><span>Cavaletes, pedaleiras, banco e protetores</span></a>'
  + '<a href="#MOTO" data-id="MOTO" class="pecas"><strong>Moto inteira</strong><span>Casca 3D com as peças paramétricas dentro</span></a>'
  + '<a href="#F5" data-id="F5" class="pecas"><strong>F5 · 3D</strong><span>Freio dianteiro no lugar</span></a>'
  + '<a href="#F5-TREM" data-id="F5-TREM" class="pecas"><strong>F5 · 3D</strong><span>Do pistão ao pneu</span></a>'
  + '<a href="#F5-FREIOT" data-id="F5-FREIOT" class="pecas"><strong>F5 · 3D</strong><span>Freio traseiro no lugar</span></a>'
  + '<a href="#F5-ARREF" data-id="F5-ARREF" class="pecas"><strong>F5 · 3D</strong><span>Arrefecimento no lugar</span></a>'
  + '<a href="#F5-OLEO" data-id="F5-OLEO" class="pecas"><strong>F5 · 3D</strong><span>Lubrificação no lugar</span></a>'
  + '<a href="#F5-ELET" data-id="F5-ELET" class="pecas"><strong>F5 · 3D</strong><span>Elétrica no lugar</span></a>'
  + '<a href="#F5-INJ" data-id="F5-INJ" class="pecas"><strong>F5 · 3D</strong><span>Injeção no lugar</span></a>'
  + '<a href="#F5-FOTO" data-id="F5-FOTO" class="pecas"><strong>F5 · Foto</strong><span>O modelo sobre a foto</span></a>';

const nav = document.querySelector<HTMLElement>('#experimentos')!;
const conteudo = document.querySelector<HTMLElement>('#conteudo')!;

const LINKS_EXPERIMENTOS = experimentos
  .map((x) => `<a href="#${x.id}" data-id="${x.id}"><strong>${x.id}</strong><span>${x.titulo}</span></a>`)
  .join('')
  + '<a href="#SENS" data-id="SENS" class="pecas"><strong>Sensibilidade</strong><span>Tornados e validação</span></a>';
const abas = document.createElement('div');
abas.className = 'abas';
abas.setAttribute('role', 'tablist');
abas.innerHTML = '<button type="button" role="tab" data-aba="exp">Experimentos</button><button type="button" role="tab" data-aba="pecas">Peças</button>';
nav.before(abas);
const alternar = document.createElement('button');
alternar.type = 'button';
alternar.className = 'alternar-menu';
alternar.setAttribute('aria-controls', 'experimentos');
abas.append(alternar);
// Menu aberto na primeira visita e ao trocar de aba; recolhe ao escolher uma página.
let menuAberto = true;
function aplicarMenu() {
  nav.hidden = !menuAberto;
  document.querySelector('header')!.classList.toggle('compacto', !menuAberto);
  alternar.setAttribute('aria-expanded', String(menuAberto));
  alternar.textContent = menuAberto ? '▲ Recolher menu' : '☰ Menu';
}
alternar.addEventListener('click', () => { menuAberto = !menuAberto; aplicarMenu(); });
nav.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) { menuAberto = false; aplicarMenu(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuAberto && nav.contains(document.activeElement)) { menuAberto = false; aplicarMenu(); } });
abas.addEventListener('click', (e) => {
  const aba = (e.target as HTMLElement).closest('button')?.dataset.aba;
  if (aba) { menuAberto = true; aplicarMenu(); }
  if (aba === 'exp' && PECAS.has(rota().id)) location.hash = '#E001';
  if (aba === 'pecas' && !PECAS.has(rota().id)) location.hash = '#CAT';
});

function rota() {
  const [cab, ...resto] = location.hash.slice(1).split('/');
  return { id: (cab || 'E001').toUpperCase(), arg: resto.join('/') || undefined };
}

let eraFicha = false;
function abrir() {
  const { id, arg } = rota();
  // Ao entrar na ficha de uma peça o menu começa recolhido (sem reabrir a cada troca de ficha para ficha).
  const ehFicha = id === 'CAT' && !!arg && arg !== 'lista' && !/^((ug2|carburada)(\/|$)|prancha-)/.test(arg);
  if (ehFicha && !eraFicha) menuAberto = false;
  eraFicha = ehFicha;
  const montar = MONTAR[id] ?? MONTAR.E001;
  const naPecas = PECAS.has(id);
  nav.innerHTML = naPecas ? LINKS_PECAS : LINKS_EXPERIMENTOS;
  nav.setAttribute('aria-label', naPecas ? 'Peças' : 'Experimentos');
  abas.querySelectorAll<HTMLButtonElement>('button[data-aba]').forEach((b) => b.setAttribute('aria-selected', String((b.dataset.aba === 'pecas') === naPecas)));
  nav.querySelectorAll('a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.id === id));
  aplicarMenu();
  const secao = document.createElement('section');
  secao.className = 'experimento';
  conteudo.replaceChildren(secao);
  montar(secao, arg);
  const sistemas = grafo.sistemas.filter((s) => s.experimentos.includes(id) && s.pagina && s.pagina !== id);
  if (sistemas.length) {
    const p = document.createElement('p');
    p.className = 'ver3d';
    const paginas = [...new Set(sistemas.map((s) => s.pagina))];
    p.innerHTML = `Peças deste experimento no lugar, em 3D: ${paginas.map((pg) => `<a href="#${pg}">${sistemas.filter((s) => s.pagina === pg).map((s) => s.nome).join(', ')}</a>`).join(' · ')}.`;
    // Páginas carregadas sob demanda (import()) ainda não têm o título aqui: espera o h2 aparecer.
    const pendurar = () => { const t = secao.querySelector('h2'); if (t) t.after(p); return !!t; };
    if (!pendurar()) {
      const obs = new MutationObserver(() => { if (pendurar() || !secao.isConnected) obs.disconnect(); });
      obs.observe(secao, { childList: true, subtree: true });
    }
  }
  document.title = `${id === 'SENS' ? 'Sensibilidade' : id === 'F5' ? 'F5 · Freio em 3D' : id === 'F5-TREM' ? 'F5 · Trem de força em 3D' : id === 'F5-FREIOT' ? 'F5 · Freio traseiro em 3D' : id === 'F5-ARREF' ? 'F5 · Arrefecimento em 3D' : id === 'F5-OLEO' ? 'F5 · Lubrificação em 3D' : id === 'F5-ELET' ? 'F5 · Elétrica em 3D' : id === 'F5-INJ' ? 'F5 · Injeção em 3D' : id === 'F5-FOTO' ? 'F5 · Modelo sobre a foto' : id === 'CAT' ? 'Catálogo de peças' : id === 'MOTO' ? 'Moto inteira em 3D' : id === 'MAN' ? 'Manutenção' : id} · Laboratório NS200`;
}

window.addEventListener('hashchange', () => { abrir(); window.scrollTo({ top: 0 }); });
abrir();
