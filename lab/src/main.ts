import { experimentos } from './fatos';
import { montarE001 } from './ui/e001';
import { montarE002 } from './ui/e002';
import { montarE003 } from './ui/e003';
import { montarE004 } from './ui/e004';
import { montarE005 } from './ui/e005';
import { montarRoda } from './ui/e006';
import { montarE008 } from './ui/e008';
import { grafo } from './pecas/grafo';

const MONTAR: Record<string, (el: HTMLElement) => void> = {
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
  'F5-FOTO': (el) => { void import('./ui/f5foto').then((m) => m.montarF5Foto(el)); },
};

const nav = document.querySelector<HTMLElement>('#experimentos')!;
const conteudo = document.querySelector<HTMLElement>('#conteudo')!;

nav.innerHTML = experimentos
  .map((x) => `<a href="#${x.id}" data-id="${x.id}"><strong>${x.id}</strong><span>${x.titulo}</span></a>`)
  .join('')
  + '<a href="#F5" data-id="F5" class="pecas"><strong>F5 · 3D</strong><span>Freio dianteiro no lugar</span></a>'
  + '<a href="#F5-TREM" data-id="F5-TREM" class="pecas"><strong>F5 · 3D</strong><span>Do pistão ao pneu</span></a>'
  + '<a href="#F5-FOTO" data-id="F5-FOTO" class="pecas"><strong>F5 · Foto</strong><span>O modelo sobre a foto</span></a>'
  + '<a href="#SENS" data-id="SENS" class="pecas"><strong>Sensibilidade</strong><span>Tornados e validação</span></a>';

function abrir() {
  const id = (location.hash.slice(1) || 'E001').toUpperCase();
  const montar = MONTAR[id] ?? MONTAR.E001;
  nav.querySelectorAll('a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.id === id));
  const secao = document.createElement('section');
  secao.className = 'experimento';
  conteudo.replaceChildren(secao);
  montar(secao);
  const sistemas = grafo.sistemas.filter((s) => s.experimentos.includes(id) && s.pagina !== id);
  if (sistemas.length) {
    const p = document.createElement('p');
    p.className = 'ver3d';
    const paginas = [...new Set(sistemas.map((s) => s.pagina))];
    p.innerHTML = `Peças deste experimento no lugar, em 3D: ${paginas.map((pg) => `<a href="#${pg}">${sistemas.filter((s) => s.pagina === pg).map((s) => s.nome).join(', ')}</a>`).join(' · ')}.`;
    secao.querySelector('h2')?.after(p);
  }
  document.title = `${id === 'SENS' ? 'Sensibilidade' : id === 'F5' ? 'F5 · Freio em 3D' : id === 'F5-TREM' ? 'F5 · Trem de força em 3D' : id === 'F5-FOTO' ? 'F5 · Modelo sobre a foto' : id} · Laboratório NS200`;
}

window.addEventListener('hashchange', () => { abrir(); window.scrollTo({ top: 0 }); });
abrir();
