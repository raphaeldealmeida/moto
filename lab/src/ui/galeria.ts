// Visualizador das imagens de referência: ocupa a janela, com nome, descrição, avançar, voltar, ampliar e a grade com todas.
// Uma ligação só, em main.ts: toda imagem dentro de <figure> entra sozinha, junto com as vizinhas do mesmo quadro. Para mudar o texto de uma
// imagem use, na <figure>, data-nome, data-descricao e data-rotulo (nome curto, para a grade). Para uma lista que não está na página, `porLista`.
// Clicar com Ctrl, Shift, Cmd ou o botão do meio continua abrindo em outra aba: a imagem fica sempre dentro de um link comum.
import { h } from './comum';

export interface Foto { src: string; nome: string; /** HTML. */ descricao: string; rotulo: string }
type Lista = () => { fotos: Foto[]; inicio: number };
const LISTAS = new WeakMap<Element, Lista>(), IMAGEM = 'figure:not(.moto-foto) img', QUADRO = '.figs, .fotos-catalogo';
/** Esta <figure> abre uma lista própria (por exemplo, todas as pranchas do catálogo), e não só as imagens da página. */
export const porLista = (figura: Element, lista: Lista) => { LISTAS.set(figura, lista); };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Nome e descrição a partir do texto alternativo e da legenda. Quando os dois são iguais, o que vem antes dos dois-pontos é o nome. */
export function nomeEDescricao(alt: string, legenda: string, legendaHtml = esc(legenda)): { nome: string; descricao: string } {
  const a = alt.trim(), l = legenda.trim(); if (!a) return separa(l); if (!l || l === a) return separa(a);
  return l.startsWith(`${a}:`) ? { nome: a, descricao: esc(maiuscula(l.slice(a.length + 1).trim())) } : { nome: a, descricao: maiuscula(legendaHtml.trim()) };
}
function separa(t: string) { const m = /^([^:]{3,90}):\s+(.+)$/s.exec(t); return m ? { nome: m[1], descricao: esc(maiuscula(m[2])) } : { nome: t || 'Imagem de referência', descricao: '' }; }

function fotoDe(img: HTMLImageElement): Foto {
  const fig = img.closest('figure')!, leg = fig.querySelector('figcaption')?.cloneNode(true) as HTMLElement | undefined, d = fig.dataset; leg?.querySelectorAll('.so-na-pagina').forEach((x) => x.remove());
  const t = nomeEDescricao(img.alt, leg?.textContent ?? '', leg?.innerHTML);
  const nome = d.nome ?? t.nome, rodape = d.descricao && leg ? `<br><small>${leg.innerHTML}</small>` : '';
  return { src: img.closest('a')?.href ?? img.src, nome, descricao: d.descricao ? esc(d.descricao) + rodape : t.descricao, rotulo: d.rotulo ?? nome };
}

/** Põe cada imagem de referência dentro de um link para ela mesma: dá foco pelo teclado e deixa o navegador abrir em outra aba. */
export function prepararFotos(raiz: ParentNode) {
  for (const img of raiz.querySelectorAll<HTMLImageElement>(IMAGEM)) {
    let a = img.closest('a'); if (!a) { a = h('a', { href: img.src, target: '_blank', rel: 'noopener' }) as HTMLAnchorElement; img.replaceWith(a); a.append(img); }
    if (!a.classList.contains('abre-galeria')) { a.classList.add('abre-galeria'); a.title = 'Ampliar'; }
  }
}

export function ligarGaleria() {
  document.addEventListener('click', (ev) => {
    if (ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    const a = (ev.target as Element).closest?.<HTMLAnchorElement>('a.abre-galeria'), img = a?.querySelector('img'), fig = a?.closest('figure'); if (!a || !img || !fig) return;
    ev.preventDefault(); const propria = LISTAS.get(fig)?.(); if (propria) { abrirGaleria(propria.fotos, propria.inicio, a); return; }
    const imgs = [...(fig.closest(QUADRO) ?? fig).querySelectorAll<HTMLImageElement>('figure img, img')]; abrirGaleria(imgs.map(fotoDe), imgs.indexOf(img), a);
  });
}

const ic = (d: string) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const IC = { antes: ic('M15 5l-7 7 7 7'), depois: ic('M9 5l7 7-7 7'), grade: ic('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'), cheia: ic('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), fecha: ic('M6 6l12 12M18 6L6 18'), lupa: ic('M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20M10.5 8v5M8 10.5h5') };
let aberta: (() => void) | null = null;

export function abrirGaleria(fotos: Foto[], inicio = 0, origem?: HTMLElement) {
  if (!fotos.length) return; aberta?.();
  const uma = fotos.length === 1, dlg = h('dialog', { class: 'galeria', 'aria-label': 'Imagens de referência' }) as HTMLDialogElement;
  const b = (classe: string, icone: string, nome: string, texto = '') => `<button type="button" class="${classe}" aria-label="${nome}" title="${nome}">${icone}${texto ? `<span>${texto}</span>` : ''}</button>`;
  dlg.innerHTML = `<div class="gal-tela"><header class="gal-topo"><span class="gal-conta"></span><span class="gal-botoes">`
    + (uma ? '' : b('gal-b-grade', IC.grade, 'Ver todas em grade (G)', 'Grade')) + b('gal-b-zoom', IC.lupa, 'Ampliar a imagem (Z, ou a rodinha do mouse)', 'Ampliar') + b('gal-b-cheia', IC.cheia, 'Tela cheia (F)', 'Tela cheia') + b('gal-b-fecha', IC.fecha, 'Fechar (Esc)', 'Fechar')
    + `</span></header><div class="gal-palco">${uma ? '' : b('gal-seta gal-antes', IC.antes, 'Imagem anterior (←)')}<div class="gal-quadro"><img alt=""><p class="gal-falha" hidden>Não deu para carregar esta imagem.</p></div>${uma ? '' : b('gal-seta gal-depois', IC.depois, 'Próxima imagem (→)')}</div>`
    + `<div class="gal-texto" aria-live="polite"><h2></h2><p></p></div><div class="gal-grade" hidden></div></div>`;
  const q = <T extends HTMLElement>(s: string) => dlg.querySelector<T>(s)!, tela = q('.gal-tela'), quadro = q('.gal-quadro'), img = q<HTMLImageElement>('.gal-quadro img'), falha = q('.gal-falha'), conta = q('.gal-conta'), texto = q('.gal-texto'), palco = q('.gal-palco'), grade = q('.gal-grade'), bGrade = dlg.querySelector<HTMLButtonElement>('.gal-b-grade'), bZoom = q<HTMLButtonElement>('.gal-b-zoom');
  let i = 0, emGrade = false, zoom = false, escala = 1;

  // Escala 1 = a imagem inteira cabe no quadro. O ponto (x, y) da janela fica parado enquanto ela cresce ou encolhe; sem ponto, o meio.
  const inteira = () => Math.min(quadro.clientWidth, (quadro.clientHeight * img.naturalWidth) / (img.naturalHeight || 1)), maximo = () => Math.max(8, (2 * img.naturalWidth) / inteira());
  const porEscala = (nova: number, x?: number, y?: number) => {
    if (!img.naturalWidth) return; const Q = quadro.getBoundingClientRect(), px = x ?? Q.left + Q.width / 2, py = y ?? Q.top + Q.height / 2, r = img.getBoundingClientRect(), L = inteira(), A = (L * img.naturalHeight) / img.naturalWidth;
    const [x1, y1, w, a] = zoom ? [r.left, r.top, r.width, r.height] : [Q.left + (Q.width - L) / 2, Q.top + (Q.height - A) / 2, L, A], fx = Math.min(1, Math.max(0, (px - x1) / w)), fy = Math.min(1, Math.max(0, (py - y1) / a));
    escala = Math.min(maximo(), Math.max(1, nova)); if (escala < 1.02) escala = 1; zoom = escala > 1;
    quadro.classList.toggle('perto', zoom); bZoom.setAttribute('aria-pressed', String(zoom)); bZoom.querySelector('span')!.textContent = zoom ? 'Ajustar' : 'Ampliar'; img.style.width = zoom ? `${L * escala}px` : '';
    if (zoom) { const n = img.getBoundingClientRect(); quadro.scrollBy({ left: n.left + fx * n.width - px, top: n.top + fy * n.height - py, behavior: 'instant' }); }
  };
  const porZoom = (sim: boolean, x?: number, y?: number) => porEscala(sim ? Math.max(2, img.naturalWidth / inteira()) : 1, x, y);
  const ir = (n: number) => {
    i = (n + fotos.length) % fotos.length; const f = fotos[i]; if (zoom) porZoom(false); falha.hidden = true; img.hidden = false; img.src = f.src; img.alt = f.nome;
    conta.textContent = `${i + 1} de ${fotos.length}`; texto.querySelector('h2')!.textContent = f.nome; const p = texto.querySelector('p')!; p.innerHTML = f.descricao; p.hidden = !f.descricao; texto.scrollTop = 0;
    if (!uma) for (const v of [i + 1, i - 1]) new Image().src = fotos[(v + fotos.length) % fotos.length].src;      // as vizinhas já ficam prontas
  };
  const porGrade = (sim: boolean) => {
    if (uma) return; if (sim && !grade.childElementCount) grade.innerHTML = fotos.map((f, k) => `<button type="button" data-k="${k}"><img src="${esc(f.src)}" alt="" loading="lazy"><span>${/^\d/.test(f.rotulo) ? '' : `${k + 1}. `}${esc(f.rotulo)}</span></button>`).join('');
    emGrade = sim; if (sim && zoom) porZoom(false); grade.hidden = !sim; palco.hidden = texto.hidden = bZoom.hidden = sim; bGrade!.setAttribute('aria-pressed', String(sim)); bGrade!.querySelector('span')!.textContent = sim ? 'Uma por vez' : 'Grade';
    if (sim) { for (const x of grade.children) x.toggleAttribute('aria-current', +(x as HTMLElement).dataset.k! === i); const a = grade.children[i] as HTMLElement; a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'center' }); } else q('.gal-depois').focus();
  };
  const cheia = async () => { try { if (document.fullscreenElement === tela) await document.exitFullscreen(); else await tela.requestFullscreen(); } catch (e) { console.warn('Tela cheia só na janela:', e); } };

  // O botão de voltar do celular fecha as imagens em vez de sair da página.
  const desmontar = () => { if (aberta !== desmontar) return; aberta = null; removeEventListener('popstate', desmontar); removeEventListener('hashchange', desmontar); if (document.fullscreenElement === tela) void document.exitFullscreen(); dlg.close(); dlg.remove(); document.documentElement.classList.remove('gal-trava'); origem?.focus({ preventScroll: true }); };
  const fechar = () => { desmontar(); if (history.state?.galeria) history.back(); };
  addEventListener('popstate', desmontar); addEventListener('hashchange', desmontar);

  dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (emGrade) porGrade(false); else if (zoom) porZoom(false); else fechar(); });
  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation(); if (e.ctrlKey || e.metaKey || e.altKey) return; const t = e.key.toLowerCase();       // os atalhos da página de baixo não valem aqui
    if (t === 'g') porGrade(!emGrade); else if (t === 'f') void cheia(); else if (t === 'z' && !emGrade) porZoom(!zoom); else if (!emGrade && (t === '+' || t === '=' || t === '-')) porEscala(escala * (t === '-' ? 0.8 : 1.25));
    else if (emGrade) { const k = [...grade.children].indexOf(document.activeElement!), col = getComputedStyle(grade).gridTemplateColumns.split(' ').length, d = { arrowright: 1, arrowleft: -1, arrowdown: col, arrowup: -col }[t]; if (k < 0 || !d) return; (grade.children[k + d] as HTMLElement | undefined)?.focus(); }
    else if (zoom && t.startsWith('arrow')) { quadro.scrollBy({ left: t === 'arrowright' ? 90 : t === 'arrowleft' ? -90 : 0, top: t === 'arrowdown' ? 90 : t === 'arrowup' ? -90 : 0 }); }
    else if (uma) return; else if (t === 'arrowright') ir(i + 1); else if (t === 'arrowleft') ir(i - 1); else if (t === 'home') ir(0); else if (t === 'end') ir(fotos.length - 1); else return;
    e.preventDefault();
  });
  dlg.addEventListener('click', (e) => {
    const a = e.target as Element, k = a.closest<HTMLElement>('.gal-grade button'), link = a.closest('a');
    if (link) { if (link.target !== '_blank' && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); desmontar(); location.replace(link.href); } return; }
    if (k) { ir(+k.dataset.k!); porGrade(false); } else if (a.closest('.gal-antes')) ir(i - 1); else if (a.closest('.gal-depois')) ir(i + 1); else if (a.closest('.gal-b-grade')) porGrade(!emGrade); else if (a.closest('.gal-b-zoom')) porZoom(!zoom);
    else if (a.closest('.gal-b-cheia')) void cheia(); else if (a.closest('.gal-b-fecha')) fechar();
    else if (a === img && !arrastou) porZoom(!zoom, e.clientX, e.clientY);
  });
  // Dedo: arrastar para o lado troca de imagem. Mouse: com a imagem ampliada, arrastar passeia por ela.
  // Rodinha (e pinça do touchpad, que chega com ctrlKey): aproxima e afasta no ponto do cursor.
  quadro.addEventListener('wheel', (e) => { e.preventDefault(); const d = Math.max(-150, Math.min(150, e.deltaY * (e.deltaMode ? 33 : 1))); porEscala(escala * Math.exp(-d * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY); }, { passive: false });
  let x0 = 0, y0 = 0, sx = 0, sy = 0, preso = false, arrastou = false;
  quadro.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; sx = quadro.scrollLeft; sy = quadro.scrollTop; preso = e.isPrimary && !e.button; arrastou = false; });
  quadro.addEventListener('pointermove', (e) => { if (!preso) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (Math.hypot(dx, dy) > 8) arrastou = true; if (zoom && e.pointerType === 'mouse') quadro.scrollTo({ left: sx - dx, top: sy - dy, behavior: 'instant' }); });
  quadro.addEventListener('pointerup', (e) => { const dx = e.clientX - x0; if (preso && !zoom && !uma && Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(e.clientY - y0)) ir(i + (dx < 0 ? 1 : -1)); preso = false; });
  quadro.addEventListener('pointercancel', () => { preso = false; });
  img.draggable = false; img.addEventListener('error', () => { falha.hidden = false; img.hidden = true; });
  tela.addEventListener('fullscreenchange', () => { q('.gal-b-cheia span').textContent = document.fullscreenElement === tela ? 'Sair da tela cheia' : 'Tela cheia'; });
  if (!document.fullscreenEnabled) q('.gal-b-cheia').hidden = true;                                                     // iPhone

  document.body.append(dlg); aberta = desmontar; history.pushState({ ...history.state, galeria: true }, ''); document.documentElement.classList.add('gal-trava'); ir(inicio); dlg.showModal(); (uma ? q('.gal-b-fecha') : q('.gal-depois')).focus();
}
