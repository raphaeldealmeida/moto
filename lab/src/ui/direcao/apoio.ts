// Textos de apoio da direção: perguntas do caderno, o que é suposto, o que cada manual diz, imagens de referência e ligações.
import { h } from '../comum';

const PERGUNTAS = ['Por que a coluna tem um rolamento em cada ponta, e não um só no meio?', 'O guidão dá um toque seco nas freadas. O que você confere primeiro?', 'Se a porca for apertada até o fim, o que muda ao empurrar a moto na garagem?'];
/** Origem de cada coisa: [o quê, valor, de onde vem, selo]. */
export const FONTES_DIR: [string, string, string, 'manual' | 'foto' | 'suposto'][] = [
  ['Tipo dos rolamentos', 'esferas em gaiola, em cima e embaixo', 'UG2: catálogo, prancha 25, itens 17 e 18 (DK181050 e DK181051)', 'manual'],
  ['Forma das mesas, da porca, da capa, do parafuso e da pista', 'pelas fotos', 'UG2: fotos de peças à venda (JF121093, JF151067, DK181075, DK181076)', 'foto'],
  ['Distância entre os tubos do garfo', '190 mm', 'dá a escala de todo o desenho', 'suposto'],
  ['Esferas', '20 embaixo e 18 em cima, de 6 mm', 'nenhuma fonte traz número nem tamanho', 'suposto'],
  ['Perfil das pistas e interior da coluna', 'garganta numa curva só; coluna maciça; rosca de passo 1 mm', 'as fotos mostram uma das quatro pistas, por cima e por baixo; medida nenhuma', 'suposto'],
  ['Tubo da caixa de direção e dente do batente', 'forma e medidas', 'o desenho do quadro da versão anterior, na loja 99rpm, mostra o tubo com as duas bocas alargadas, mas não o dente; o dente foi feito para encostar no ângulo do E009', 'suposto'],
  ['Ângulo do batente', '36° para cada lado', 'calculado pelo raio mínimo de giro de 2,5 m, dos manuais anteriores à UG2 (E009); não é medida', 'suposto'],
  ['Inclinação e trail', '26° e 85 mm', 'manual da versão carburada, com garfo convencional; nem a UG2 nem a FI ABS publicam', 'manual'],
  ['Folga em milímetros e força para virar', 'não achados', 'nenhum manual traz: o desenho só ilustra', 'suposto'],
];
const APERTOS: [string, string, string][] = [
  ['Porca de ajuste', '0,5 a 0,6 kgf·m (4,9 a 5,9 N·m)', 'FI ABS com garfo invertido, de antes do painel TFT (nota de treinamento)'], ['Parafuso de cima', '4,5 a 5,0 kgf·m (44 a 49 N·m)', 'a mesma nota'],
  ['Passos do ajuste', 'no máximo 1/8 de volta na porca por vez', 'manual de serviço da versão carburada (2-41 e 2-42)'], ['Limpar e engraxar os rolamentos', 'a cada revisão, a partir da 2ª', 'UG2 (manual do proprietário da Colômbia), com graxa Limaplex'], ['Engraxar os rolamentos', '10.000, 20.000 e 30.000 km', 'Dominar brasileira, com Shell Gadus S3 V220C2'],
  ['Trava da direção', 'só com o guidão para a esquerda', 'Dominar brasileira e nota da FI ABS; o manual da UG2 da Colômbia diz direita ou esquerda'],
];
const IMAGENS: [string, string, string][] = [
  ['JF121093-mesa-inferior-chapa-1.webp', 'Mesa de baixo com a coluna, de frente', 'Mesa de baixo com a coluna da UG2 (JF121093). ChapaMotoParts.'], ['JF121093-mesa-inferior-chapa-3.webp', 'Mesa de baixo com a coluna, por trás, com os dois ressaltos do batente', 'A mesma peça, por trás: os dois ressaltos do batente, com a face usinada.'],
  ['JF151067-mesa-superior-chapa-1.webp', 'Mesa de cima, vista de cima', 'Mesa de cima da UG2 (JF151067). ChapaMotoParts.'],
  ['JL111246-quadro-99rpm-1.jpg', 'Desenho do quadro da NS200 com os rolamentos da direção separados', 'Quadro da NS200 BS6 (2021 a 2023), de antes da UG2, com a fila dos rolamentos: porca, capa, pista, gaiola e pista em cima; pista, gaiola e pista embaixo. 99rpm.'], ['DK181075-porca-capa-parafuso-chapa-1.webp', 'Porca de ajuste, capa, pista e parafuso', 'Porca de ajuste, capa, pista e parafuso de cima. ChapaMotoParts.'],
];
export function apoioDirecao(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, liga = h('p', { class: 'nota' });
  liga.innerHTML = 'Veja também a conta do esterço e do trail, no <a href="#E009">E009</a>, os prazos, em <a href="#MAN/suspensao">Suspensão e direção</a>, o <a href="#F5-QUADRO">quadro</a>, em que ela gira, e o <a href="#F5">freio dianteiro</a>, que vira junto com o garfo.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det(`<summary>Aperto, graxa e trava: o que cada manual diz</summary><table><tbody>${APERTOS.map(([a, b, c]) => `<tr><td>${a}<br><small>${c}</small></td><td>${b}</td></tr>`).join('')}</tbody></table><p class="nota">Direção é segurança: o ajuste pede a chave certa e torquímetro. Na dúvida, leve à oficina.</p>`),
    det(`<summary>De onde vem cada coisa (e o que é suposto)</summary><table><tbody>${FONTES_DIR.map(([o, v, d, s]) => `<tr><td>${o}<br><small>${d}</small></td><td>${v}</td><td><span class="selo ${s === 'suposto' ? 'estimado' : 'oficial'}">${s}</span></td></tr>`).join('')}</tbody></table>`
      + '<p class="nota">O laranja do quadro e o azul do que gira são cores do desenho. O guidão está onde o modelo da moto o põe, sem manetes nem comandos.</p><p class="nota">Arraste para girar, role para aproximar, clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det(`<summary>Fotos de referência das peças</summary><div class="figs">${IMAGENS.map(([a, alt, l]) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}" alt="${alt}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    liga,
  ];
}
