import { experimentos } from './fatos';
import { montarE001 } from './ui/e001';
import { montarE002 } from './ui/e002';
import { montarE003 } from './ui/e003';
import { montarE004 } from './ui/e004';
import { montarE005 } from './ui/e005';
import { montarRoda } from './ui/e006';
import { montarE008 } from './ui/e008';

const MONTAR: Record<string, (el: HTMLElement) => void> = {
  E001: montarE001,
  E002: montarE002,
  E003: montarE003,
  E004: montarE004,
  E005: montarE005,
  E006: (el) => montarRoda(el, false),
  E007: (el) => montarRoda(el, true),
  E008: montarE008,
};

const nav = document.querySelector<HTMLElement>('#experimentos')!;
const conteudo = document.querySelector<HTMLElement>('#conteudo')!;

nav.innerHTML = experimentos
  .map((x) => `<a href="#${x.id}" data-id="${x.id}"><strong>${x.id}</strong><span>${x.titulo}</span></a>`)
  .join('');

function abrir() {
  const id = (location.hash.slice(1) || 'E001').toUpperCase();
  const montar = MONTAR[id] ?? MONTAR.E001;
  nav.querySelectorAll('a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.id === id));
  const secao = document.createElement('section');
  secao.className = 'experimento';
  conteudo.replaceChildren(secao);
  montar(secao);
  document.title = `${id} · Laboratório NS200`;
}

window.addEventListener('hashchange', () => { abrir(); window.scrollTo({ top: 0 }); });
abrir();
