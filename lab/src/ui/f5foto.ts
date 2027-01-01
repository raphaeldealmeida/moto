// F5 · Foto: a geometria L1 projetada sobre a foto lateral do manual BR, com o erro de reprojeção de cada peça.
// A câmera sai das âncoras (pneus e disco, de medida oficial); a regra está em docs/margens.md.
import { geometriaDirecao } from '../pecas/direcao';
import { geometriaFreioD } from '../pecas/freio-d';
import { peca as pecaGrafo } from '../pecas/grafo';
import { amostrar, avaliarFoto, casco, fotos, modelo, projetarM, type Camera, type P2, type ResultadoPeca } from '../pecas/reprojecao';
import { geometriaTrem } from '../pecas/trem-forca';
import { h, num } from './comum';

const COR: Record<string, string> = {
  'âncora': '#2f6fb5', passa: '#2e8540', 'a foto não resolve': '#b07d12', falha: '#c0392b', 'âncora ruim': '#c0392b', 'calibrada pela foto': '#7a5aa6',
};
const PERGUNTAS = [
  'Só pela foto, sem conta: o disco dianteiro fica de que lado da moto? Como dá para ter certeza?',
  'Por que uma peça usada para ajustar a câmera não pode ser julgada por essa mesma câmera?',
  'Se o pivô da balança estiver 15 cm mais para trás, o que muda na moto andando (pense na corrente e no agachamento ao acelerar)?',
];

const nomePeca = (id: string) => { try { return pecaGrafo(id).nome.replace(/\s*\([^)]*\)\s*$/, ''); } catch { return id; } };
const path = (pts: P2[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';

export function montarF5Foto(el: HTMLElement, idx = 0) {
  const foto = fotos[idx] ?? fotos[0];
  el.append(h('h2', {}, 'O modelo sobre a foto da moto'));
  if (fotos.length > 1) {
    const sel = h('select', { 'aria-label': 'Foto usada na reprojeção' }) as HTMLSelectElement;
    fotos.forEach((f, i) => { const o = h('option', { value: String(i) }, `${f.variante}: ${f.id}`) as HTMLOptionElement; o.selected = f === foto; sel.append(o); });
    sel.addEventListener('change', () => { el.replaceChildren(); montarF5Foto(el, Number(sel.value)); });
    const pf = h('p', {}, 'Foto: '); pf.append(sel); el.append(pf);
  }
  const av = h('div', { class: 'aviso' });
  av.innerHTML = `<strong>Antes de olhar, responda no caderno</strong> (<code>experimentos/F5-reprojecao.md</code>):<ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`
    + '<p class="nota">Foto: ' + foto.variante + '. Os contornos dos pneus foram tirados por programa; o disco (nas fotos do dono) e os outros pontos foram marcados à mão. '
    + 'Uma câmera de perspectiva fraca é ajustada <strong>só nas âncoras</strong>: os dois pneus e o disco, que têm medida oficial. Com ela, cada peça do modelo é projetada na foto. '
    + 'O erro é a distância entre a marca e a peça, em metros, dividida pelo tamanho da peça. A margem é 2 %.</p>';
  el.append(av);

  const t0 = performance.now();
  const r = avaliarFoto(foto);
  const ms = performance.now() - t0;
  const c = r.global.c;

  const visual = h('div', { class: 'visual' });
  const grade = h('div', { class: 'grade' });
  const lado = h('div', {}), notas = h('div', {});
  grade.append(lado, notas);
  el.append(visual, grade);

  // ---------- foto com o modelo por cima ----------
  const base = import.meta.env.BASE_URL;
  const caixa = h('div', { class: 'foto-reproj' });
  const W = foto.largura, H = foto.altura;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Foto lateral da moto com as peças do modelo projetadas por cima e as marcas medidas');
  caixa.append(svg);
  visual.append(caixa);
  const legenda = h('p', { class: 'legenda3d' });
  visual.append(legenda);

  const estado = { pecas: true, marcas: true, opacidade: 0.35, destaque: '' };
  const controles = h('div', { class: 'controles-foto' });
  controles.innerHTML = '<label><input type="checkbox" data-k="pecas" checked> Todas as peças do modelo</label>'
    + '<label><input type="checkbox" data-k="marcas" checked> Marcas medidas na foto</label>'
    + '<label>Opacidade da foto <input type="range" min="0" max="1" step="0.05" value="1" data-k="foto"></label>';
  visual.prepend(controles);

  const geos = [...geometriaFreioD(), ...geometriaTrem(), ...geometriaDirecao()];
  const mod = modelo({}, foto.lado === 'esquerdo');
  const desenhar = () => {
    const partes: string[] = [`<image href="${base}${foto.publico}" x="0" y="0" width="${W}" height="${H}" class="foto" />`];
    if (estado.pecas) {
      for (const g of geos) {
        const forte = estado.destaque === g.id;
        for (const f of g.formas) {
          const pol = casco(amostrar(f, 32).map((p) => projetarM(c, p, mod.espelho)));
          partes.push(`<path d="${path(pol)}" fill="${g.cor}" fill-opacity="${forte ? 0.55 : g.contexto ? 0.08 : estado.opacidade * 0.5}" stroke="${g.cor}" stroke-opacity="${forte ? 1 : 0.6}" stroke-width="${forte ? 1.6 : 0.6}"><title>${nomePeca(g.id)}</title></path>`);
        }
      }
    }
    // O que o modelo diz de cada marca (linha cheia) e o que a foto mostra (pontos).
    for (const m of foto.marcas) {
      const res = r.pecas.find((p) => p.peca === m.peca)!;
      const cor = COR[res.veredito];
      if (m.tipo === 'contorno') {
        const f = mod.geo.get(m.peca)!.formas[m.forma ?? 0];
        partes.push(`<path d="${path(casco(amostrar(f).map((p) => projetarM(c, p, mod.espelho))))}" fill="none" stroke="${cor}" stroke-width="1.4" />`);
      } else if (m.tipo === 'reta') {
        const { p, d } = mod.retas[m.modelo!];
        const a = projetarM(c, [p[0] - d[0] * 0.1, p[1], p[2] - d[2] * 0.1], mod.espelho), b = projetarM(c, [p[0] + d[0] * 0.8, p[1] + d[1] * 0.8, p[2] + d[2] * 0.8], mod.espelho);
        partes.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${cor}" stroke-width="1.4" stroke-dasharray="6 3" />`);
      } else {
        const q = projetarM(c, mod.pontos[m.modelo!], mod.espelho);
        const o = m.pontos[0];
        partes.push(`<line x1="${o[0]}" y1="${o[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${cor}" stroke-width="1.6" />`
          + `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="none" stroke="${cor}" stroke-width="1.6"><title>${nomePeca(m.peca)}: onde o modelo põe</title></circle>`
          + `<circle cx="${o[0]}" cy="${o[1]}" r="${Math.max(2, m.sigma_px)}" fill="none" stroke="${cor}" stroke-dasharray="2 2"><title>Marca na foto (círculo = σ)</title></circle>`);
      }
      if (estado.marcas) for (const q of m.pontos) partes.push(`<circle cx="${q[0]}" cy="${q[1]}" r="1.3" fill="${cor}" />`);
    }
    svg.innerHTML = partes.join('');
    svg.querySelector<SVGImageElement>('image.foto')!.style.opacity = String(opFoto);
  };
  let opFoto = 1;
  controles.addEventListener('input', (e) => {
    const alvo = e.target as HTMLInputElement;
    if (alvo.dataset.k === 'foto') opFoto = +alvo.value;
    else if (alvo.dataset.k === 'pecas') estado.pecas = alvo.checked;
    else if (alvo.dataset.k === 'marcas') estado.marcas = alvo.checked;
    desenhar();
  });
  desenhar();

  const graus = (x: number) => `${num((x * 180) / Math.PI, 1)}°`;
  legenda.innerHTML = `Câmera ajustada nas âncoras: escala ${num(c[0], 0)} px/m; guinada ${graus(c[1])} (câmera à frente do lado direito), `
    + `arfagem ${graus(c[2])}, giro no plano da foto ${graus(c[3])}. Linha cheia: onde o modelo põe a peça; pontos: o que a foto mostra. `
    + `Cores pelo veredito. Calculado em ${num(ms, 0)} ms. Fonte: ${foto.fonte}.`;

  // ---------- tabela por peça ----------
  const tab = h('div', { class: 'rolagem' });
  const linha = (p: ResultadoPeca) => `<tr data-peca="${p.peca}"><td><span class="ponto" style="background:${COR[p.veredito]}"></span>${nomePeca(p.peca)}</td>`
    + `<td>${num(p.erro * 1000, 1)} mm</td><td>${num(p.comprimento * 1000, 0)} mm</td><td><strong>${num(p.erroRel * 100, 1)} %</strong></td>`
    + `<td>${num(2 * p.sigma * 1000, 0)} mm</td><td>${p.veredito}</td></tr>`;
  tab.innerHTML = '<table class="reproj"><thead><tr><th>Peça</th><th>Erro</th><th>Tamanho</th><th>Erro / tamanho</th><th>2σ da marca</th><th>Veredito</th></tr></thead><tbody>'
    + r.pecas.map(linha).join('') + '</tbody></table>';
  tab.querySelectorAll<HTMLTableRowElement>('tr[data-peca]').forEach((tr) => {
    tr.addEventListener('mouseenter', () => { estado.destaque = tr.dataset.peca!; desenhar(); });
    tr.addEventListener('mouseleave', () => { estado.destaque = ''; desenhar(); });
  });
  lado.append(h('h3', {}, 'Erro de reprojeção por peça'), tab);

  const achados = h('div', { class: 'achados' });
  achados.innerHTML = '<h3>O que a foto mudou</h3><ul>'
    + '<li><strong>Disco do lado direito.</strong> O disco e a roda fônica aparecem na frente dos raios. O fato <code>freio.d.lado</code> era uma suposição (esquerdo) e foi corrigido. A conta sozinha não decide o lado: com câmera ortográfica, o disco à esquerda e a câmera atrás dão o mesmo ajuste que o disco à direita e a câmera à frente. Quem decide é a oclusão.</li>'
    + '<li><strong>Pivô da balança 15 cm mais para trás.</strong> O modelo usava uma constante sem fonte (6 cm à frente do pinhão). Esta foto foi a primeira a dar o lugar dele (553 mm do eixo da roda). Desde 01/01/2027 ele vem das oito fotos do giro da UG2 (571 mm), e a marca daqui, que é de uma foto só, fica a 25 mm dele: virou conferência.</li>'
    + '<li><strong>Garfo:</strong> a inclinação bate com o cáster (25,5° medidos, 26° do manual), mas a linha dos tubos passa ~2 cm atrás do eixo da roda. Pode ser o eixo à frente dos tubos, ou a faixa escura medida não ser o meio do tubo. Fica marcado como falha, para medir em outra foto.</li>'
    + '<li><strong>Tampa da embreagem:</strong> errava 19 mm, além de 2σ. Com o câmbio no lugar lido nas fotos do giro, erra 13 mm, dentro do que esta foto resolve. Ela não entrou naquela conta, e por isso serve de conferência; ainda depende da suposição de que o emblema fica sobre o eixo de entrada.</li>'
    + '<li><strong>Pinça:</strong> fica a 5 mm do lugar, mas a marca à mão tem σ de 6 px (14 mm). A foto não resolve 2 % de uma peça de 12 cm.</li></ul>'
    + '<p class="nota">Primeira rodada, com a regra escrita antes (câmera ajustada em todas as outras peças): quase tudo falhou. O pivô errado puxava a câmera e contaminava o julgamento das outras peças. A regra foi revista depois de ver isso, e as duas rodadas estão no caderno e em <code>docs/margens.md</code>.</p>';
  notas.append(achados);
}
