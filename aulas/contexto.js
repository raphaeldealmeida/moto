// Fio condutor: "Na aula anterior / Nesta aula / Na próxima" no topo do painel lateral + link do glossário.
const FIO = {
  1: ['', 'Medidas do cilindro: diâmetro, curso, cilindrada e taxa de compressão.', 'O que o pistão faz em cada um dos 4 tempos.'],
  2: ['O pistão sobe e desce dentro do cilindro; a cilindrada e a taxa de compressão dizem quanto ar ele trabalha.', 'Admissão, compressão, explosão e escape nos 720°.', 'Quem abre e fecha as passagens: válvulas e comando.'],
  3: ['O ciclo de 4 tempos exige que as válvulas abram e fechem na hora certa.', 'Comando, balancins, tempos de válvula, cruzamento e folga.', 'O que entra pela válvula de admissão: ar, combustível e a centelha.'],
  4: ['As válvulas deixam entrar o ar; agora a ECU precisa dosar o combustível e acender no instante certo.', 'Injeção, sensores, lambda e avanço de ignição.', 'A explosão aquece e atrita tudo: óleo e líquido protegem o motor.'],
  5: ['A queima gera força, mas também atrito e calor nas peças que deslizam.', 'O circuito do óleo: bomba, filtro, alívio, viscosidade e a luz de pressão.', 'O óleo leva só parte do calor; o líquido de arrefecimento cuida do resto.'],
  6: ['O óleo reduz o atrito, mas o calor da queima ainda precisa sair.', 'Líquido, termostato, radiador e ventoinha.', 'Com o motor protegido, falta levar a força até a roda: embreagem e câmbio.'],
  7: ['O motor está vivo e protegido; a força sai do virabrequim.', 'Primária, embreagem, 6 marchas e relações.', 'Do câmbio à roda: pinhão, corrente e coroa.'],
  8: ['O câmbio escolhe a relação; a transmissão final fecha a conta até a roda.', 'Dentes do pinhão e da coroa, relação final e velocidade.', 'Com a relação total, dá para ver quanta potência e torque chegam ao chão.'],
  9: ['Até aqui o motor era monocilíndrico; e se houver mais cilindros?', 'Configurações de cilindros, ordem de ignição, equilíbrio e som.', 'Como medir o resultado: curvas de potência e torque.'],
  10: ['A configuração do motor e a relação de transmissão definem a força que chega à roda.', 'Curvas de torque e potência, força na roda, 0–100 km/h e velocidade máxima.', 'Uma comparação final: 2 tempos × 4 tempos.'],
  11: ['Você já viu o 4 tempos inteiro, da admissão à roda.', 'O que muda sem válvulas, com lavagem e óleo misturado.', 'Quando algo falha: diagnóstico com os códigos da ECU.'],
  12: ['Todos os sistemas das aulas anteriores têm sensores e códigos de falha.', 'Do sintoma ao código e à peça a verificar.', '']
};
export function mountContexto(num, side) {
  const f = FIO[num]; if (!f || !side) return;
  const d = document.createElement('div'); d.className = 'card'; d.id = 'fio';
  const row = (t, s) => s ? `<div style="margin:2px 0"><span class="src" style="font-weight:650">${t}</span> ${s}</div>` : '';
  d.innerHTML = row('Antes:', f[0]) + row('Nesta aula:', f[1]) + row('Depois:', f[2]) +
    `<div style="margin-top:4px"><a href="glossario.html" target="_blank" rel="noopener" style="color:var(--acc);font-size:13px">📖 Glossário (PMS, cSt, λ, dwell…)</a></div>`;
  side.insertBefore(d, side.firstChild);
}
