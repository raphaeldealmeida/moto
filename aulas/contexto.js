import { AULAS, faixaAssuntos, lembrarPasso, ligarPontos, nomeAula } from '../comum/assuntos.js';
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
  12: ['Todos os sistemas das aulas anteriores têm sensores e códigos de falha.', 'Do sintoma ao código e à peça a verificar.', 'Um sistema que aparece nos códigos de tensão: a parte elétrica.'],
  13: ['Os códigos P0562 e P0563 da aula 12 falam de tensão; aqui se vê de onde ela vem.', 'Alternador, regulador, bateria, partida e o balanço de carga.', 'Para o motor soltar o que queimou: o escape.'],
  14: ['A aula 3 mostrou quando a válvula de escape abre; a 4 explicou a sonda lambda.', 'O caminho dos gases: onda de pressão, silenciador, catalisador e emissões.', 'Parar a moto: freios e ABS.'],
  15: ['Das aulas 13 e 14 sabemos como a moto anda e como respira; falta ver como ela para.', 'Hidráulica do freio, limite do pneu, ABS e distância de parada.', 'O que sustenta tudo isso e muda no mergulho da frenagem: a suspensão.'],
  16: ['Na aula 15 o peso foi para a frente ao frear; aqui se vê o garfo e o amortecedor reagindo.', 'Mola, sag, amortecimento, resposta à lomba, mergulho na frenagem e geometria da direção.', 'O que liga as duas suspensões: o quadro, e a direção que gira na ponta dele.'],
  17: ['A aula 16 mostrou o garfo e o amortecedor; os dois se prendem ao quadro.', 'Quadro perimetral, caminho das forças, cáster e trail, equilíbrio e sinais de defeito.', '']
};
export function mountContexto(num, side) {
  const f = FIO[num]; if (!f || !side) return;
  const d = document.createElement('div'); d.className = 'card'; d.id = 'fio';
  const row = (t, s) => s ? `<div style="margin:2px 0"><span class="src" style="font-weight:650">${t}</span> ${s}</div>` : '';
  d.innerHTML = row('Antes:', f[0]) + row('Nesta aula:', f[1]) + row('Depois:', f[2]) +
    `<div style="margin-top:4px"><a href="glossario.html" target="_blank" rel="noopener" style="color:var(--acc);font-size:13px">📖 Glossário (PMS, cSt, λ, dwell…)</a></div>`;
  side.insertBefore(d, side.firstChild);
  mountCalculos(num, side);
  mountFim(num, side);
}

// Fim da aula: anterior, próxima e a lista, para ninguém precisar rolar tudo de volta.
function mountFim(num, side) {
  const n = document.createElement('nav'); n.id = 'fim-aula'; n.setAttribute('aria-label', 'Continuar');
  const a = (i, t) => AULAS[i] ? `<a href="${AULAS[i][0]}">${t(nomeAula(i))}</a>` : '';
  const antes = num === 1 ? '<a href="motor-monocilindrico.html">‹ Motor em corte</a>' : a(num - 1, t => `‹ ${t}`);
  n.innerHTML = antes + '<a href="index.html">Todas as aulas</a>' + a(num + 1, t => `${t} ›`);
  const fim = side.id === 'side' ? side : side.closest('.wrap') || side, faixa = faixaAssuntos({ aula: num }, '../');
  if (faixa) { faixa.style.order = 98; fim.appendChild(faixa); }
  fim.appendChild(n);
  ligarPontos(num, '../');
  lembrarPasso(num);
}

// "Como o cálculo funciona": de onde vem cada número mostrado na aula. [nome, fórmula, por quê / origem]
const CALC = {
  1: [
    ['Cilindrada', 'V = π/4 × diâmetro² × curso', 'É o volume que o pistão varre ao ir do PMI ao PMS. Com mm, divide-se por 1.000 para obter cm³ (cc).'],
    ['Taxa de compressão', 'TC = (V + Vc) ÷ Vc, logo Vc = V ÷ (TC − 1)', 'Vc é o volume da câmara no PMS. A aula usa a TC informada para achar o volume que sobra comprimido.'],
    ['Raio da manivela', 'R = curso ÷ 2', 'O pino da biela dá um círculo; de cima a baixo ele percorre o diâmetro, que é o curso.'],
    ['Posição do pistão', 'y = R·cos θ + √(L² − R²·sen² θ)', 'Geometria do conjunto biela-manivela (L é o comprimento da biela). Por isso o pistão não anda de forma uniforme.']
  ],
  2: [
    ['Ângulo do ciclo', '4 tempos × 180° = 720°', 'Cada curso do pistão é meia volta; o ciclo completo tem duas voltas.'],
    ['Pressão na compressão', 'P = P₁ × (V_total ÷ V_atual)^k', 'Compressão sem troca de calor (adiabática), com k = 1,3 e P₁ = 0,95 bar. É um modelo ideal: o motor real perde pressão por vazamento e troca de calor.'],
    ['Pico de pressão', 'P_pico = P₁ × TC^k × 2,6', 'A queima eleva a pressão por um fator estimado (2,6); o valor mostrado é teórico, só para comparar com a compressão.']
  ],
  3: [
    ['Duração da abertura', 'duração = 180° + abertura + fechamento', 'No manual da NS200 carburada: admissão 0° + 180° + 30° = 210°; escape 35° + 180° + 0° = 215°. A conferir na versão com injeção.'],
    ['Ângulo do comando', 'ângulo do came = ângulo do virabrequim ÷ 2', 'O comando gira à metade da rotação (relação 2:1), porque cada válvula abre uma vez a cada duas voltas.'],
    ['Levantamento', 'abertura efetiva = levantamento do came × curva − folga', 'A folga é "gasta" antes de a válvula sair da sede; por isso uma folga maior atrasa a abertura. O levantamento (8 mm) e a razão do balancim são estimados, o manual não os traz. A forma da curva é didática.'],
    ['Cruzamento', 'cruzamento = escape ainda aberto após o PMS + admissão já aberta antes do PMS', 'No manual da NS200 carburada é 0° + 0° = 0°. Tempos de catálogo são medidos numa altura de referência; abaixo dela as válvulas ainda ficam minimamente abertas juntas por alguns graus.']
  ],
  4: [
    ['Pressão no coletor', 'MAP = 28 + 70 × acelerador^0,65 (kPa) + ar do furo ÷ ar que o motor puxa por kPa', 'Curva estimada: com o acelerador fechado ainda há pressão, e ela sobe rápido nas primeiras aberturas. Um furo depois da borboleta soma ar e a pressão sobe até o motor puxar tudo; como o MAP mede isso, a ECU injeta para esse ar.'],
    ['Furo no coletor', 'vazão = 0,141 g/s por mm² (orifício com Cd 0,6, fluxo estrangulado)', 'Na marcha lenta a ECU fecha o motor de passo para compensar o furo (estimado: até ~1,7 mm²). Acima disso a rotação sobe; acima de 1.700 rpm o modelo acende o P0507. O limiar do código é estimado.'],
    ['Ar por ciclo', 'm_ar = cilindrada × eficiência volumétrica × ρ', 'ρ = MAP ÷ (287 × T). A eficiência volumétrica (55–90%) é estimada e tem pico perto de 8.000 rpm.'],
    ['Combustível', 'm_comb = m_ar ÷ (A/F × λ alvo) × enriquecimento × correção', 'A/F é a proporção ideal do combustível; λ alvo vale 1 (0,9 em plena carga); a frio entra mais combustível; em malha fechada a sonda ajusta.'],
    ['Sonda e correção', 'λ na sonda = λ real × (1 + ar do furo no escape ÷ gases)', 'A sonda comum só diz rica ou pobre. A ECU sobe e desce a correção aos poucos até o sinal ficar trocando de lado; o desenho mostra a média e uma oscilação de ±2,5% (ritmo estimado). A correção tem limite de ±25% (estimado).'],
    ['Pulso do injetor', 'pulso = m_comb ÷ (densidade × vazão) + tempo morto', 'Tempo para o injetor deixar passar a massa pedida, mais o atraso de abertura. Vazão e tempo morto são estimados e editáveis.'],
    ['Avanço de ignição', 'de 5° a 1.500 rpm até 36° a 10.000 rpm (manual)', 'A queima leva tempo; em rotação maior ela precisa começar mais cedo. A correção por carga é estimada.']
  ],
  5: [
    ['Vazão da bomba', 'Q = 2,2 cc/volta × 0,7 × rpm × rendimento', 'Bomba de deslocamento fixo: mais rotação, mais óleo. O rendimento cai com óleo fino e quando a tela de sucção descobre.'],
    ['Pressão', 'P = 0,18 × Q × (visc ÷ 20)^0,7 + queda no filtro', 'A pressão é a resistência que o óleo encontra para passar. Calibrada para dar cerca de 1,2 bar a 1.400 rpm (manual da versão injetada: acima de 1 bar), supondo óleo a 50 °C, porque o manual não diz a temperatura. A carburada pede 0,6–1,0 bar a 1.300–1.500 rpm e 50 °C.'],
    ['Válvula de alívio', 'se P > P_alívio, o excesso sai da linha', 'Protege o filtro e as vedações quando o óleo está frio e grosso. O valor do alívio é estimado, e nenhum manual diz se o óleo cai no cárter ou volta à entrada da bomba.'],
    ['Luz de pressão', 'acende se P < limite', 'Chave de pressão: fecha o circuito da luz quando a pressão cai demais. O limite é estimado. Com o motor parado e a ignição ligada, não há pressão e a luz acende (autoteste do painel, manual).'],
    ['Viscosidade', 'ν = 150 × e^(−(T − 40) ÷ 29,9) cSt', 'Curva estimada de um 20W50 típico (cerca de 150 cSt a 40 °C e 20 cSt a 100 °C), não a curva certificada do óleo da Bajaj. Os números de 20W50 são classes SAE, não viscosidades.']
  ],
  6: [
    ['Calor gerado', 'Q = 0,8 × P_mec + atrito (0,2 kW por 1.500 rpm) + 0,5 kW', 'P_mec = torque × ω × carga, com a curva de torque da aula 10: no máximo 17,65 kW (24 cv a 9.750 rpm, manual). A parte que vai para o líquido é estimada; o resto do calor sai pelo escape, pelo óleo e pelas paredes. Com o motor desligado pelo P0217, P_mec e o calor vão a zero.'],
    ['Calor retirado', 'Q_r = UA × abertura × (T − T_ambiente)', 'UA (condutância do radiador) = 0,04 + 0,016 × √velocidade, mais 0,10 com a ventoinha. O ar do movimento ajuda a esfriar.'],
    ['Termostato', 'abertura = (T − 88) ÷ (96 − 88), entre 0 e 1', 'Manual de serviço (versão carburada): começa a abrir em 86–90 °C e abre por completo em 94–98 °C. O modelo escolhe 88 e 96 °C, dentro dessas faixas, e supõe abertura em linha reta. Fechado, o líquido continua circulando pelo desvio, só no motor.'],
    ['Temperatura', 'dT/dt = (Q − Q_r) ÷ C', 'C é a capacidade térmica do conjunto (estimada em 20 kJ/K), tratado como um corpo só, com uma temperatura. Se gera mais do que retira, esquenta.']
  ],
  7: [
    ['Rotação do eixo secundário', 'n_sec = rpm ÷ (primária × relação da marcha)', 'Primária 3,273 e marchas de 2,833 a 0,917, do manual de serviço da carburada; o da versão com injeção (Anexo D) confirma a primária, a final 40/14 e a total de 8,57 em 6ª. Relação maior significa giro menor na saída.'],
    ['Torque na roda', 'T_roda = T_motor × primária × marcha × final × 0,9', 'Final = coroa ÷ pinhão = 40 ÷ 14 = 2,857 (aula 8); 0,9 = perdas da transmissão (estimado). Em 1ª: 13,8 × 3,273 × 2,833 × 2,857 × 0,9 ≈ 330 N·m. O que se ganha em força se perde em velocidade.']
  ],
  8: [
    ['Relação final', 'coroa ÷ pinhão', 'Por exemplo, 40 ÷ 14 = 2,86:1: o pinhão dá 2,86 voltas por volta da roda.'],
    ['Relação total', 'primária × marcha × final', 'Multiplicam-se todas as reduções entre o virabrequim e a roda. Na 6ª, 3,273 × 0,917 × 2,857 ≈ 8,57:1, o mesmo valor do manual de serviço da versão injetada (Anexo D).'],
    ['Velocidade', 'v = rpm × 2π × raio da roda × 3,6 ÷ 60 ÷ relação total', 'Voltas da roda por minuto vezes o perímetro. O raio usado é 0,307 m, calculado pela medida nominal do pneu 130/70-17. É velocidade teórica: não desconta resistência do ar, deformação do pneu nem erro do velocímetro.']
  ],
  9: [
    ['Explosões por segundo', 'f = nº de cilindros × rpm ÷ 120', 'Em 4 tempos cada cilindro explode uma vez a cada 2 voltas (120 = 60 × 2).'],
    ['Torque ao longo do ciclo', 'soma de meias senoides de 180° por cilindro', 'Cada cilindro só empurra durante a expansão. Somando os cilindros defasados se vê o quanto o torque oscila.'],
    ['Irregularidade', '(máximo − mínimo) ÷ média do torque', 'Quanto maior, mais o motor pulsa e vibra. Mais cilindros, defasados por igual, dão número menor.']
  ],
  10: [
    ['Potência', 'P = T × ω, com ω = 2π × rpm ÷ 60', 'Potência é força de giro vezes velocidade de giro. Em cv: P(W) ÷ 735,5.'],
    ['Curva de torque', 'T = 18,6 × (1 − k × d^n), com d = (rpm − 8000) ÷ 1000', 'Ancorada no manual: 18,6 N·m a 8.000 rpm e 24 cv a 9.750 rpm. Abaixo de 8.000 rpm, k = 0,016 e n = 2 (parábola); acima, k = 0,01876 e n = 2,366, escolhidos para que a potência atinja o máximo exatamente em 9.750 rpm. A forma entre os pontos é estimada.'],
    ['Força na roda', 'F = T × relação total × 0,9 ÷ raio da roda', 'O fator 0,9 é a eficiência da transmissão (estimada).'],
    ['Aceleração', 'a = (F − resistência) ÷ massa', 'Resistência = ½ × 1,2 × CdA × v² + Crr × massa × g, com CdA = 0,5 m², Crr = 0,02 e massa de 233 kg (moto e piloto). Tudo estimado.'],
    ['0–100 km/h e máxima', 'integração a cada 0,02 s; máxima: maior v em que F ≥ resistência', 'Troca de marcha perto do limitador. Os resultados são ordem de grandeza, não medição.']
  ],
  11: [
    ['Explosões por segundo', '4T: rpm ÷ 120 · 2T: rpm ÷ 60', 'O 2 tempos explode a cada volta; o 4 tempos, a cada duas.'],
    ['Torque do 4T', 'torque do manual ÷ 18,6 × 100', 'É o mesmo modelo da aula 10, em percentual do pico.'],
    ['Torque do 2T', 'curva estimada com pico perto de 8.000 rpm', 'O 2T rende mais na faixa da "expansão" do escape e menos fora dela. A curva e a perda por lavagem (10–35%) são estimadas.']
  ],
  16: [
    ['Sag', 'sag = (carga no eixo − pré-carga) ÷ rigidez da mola', 'Carga = massa × g × fração no eixo (50/50, ou 46/54 com passageiro). Molas de 14 N/mm (garfo, as duas pernas juntas; o mesmo valor do E009) e 30 N/mm (trás), pré-carga de 600 N no garfo e de 100 N por muesca atrás são estimativas.'],
    ['Frequência', 'f = √(k ÷ m) ÷ 2π', 'Massa suspensa do eixo (massa total − ~25 kg não suspensos, dividida por eixo). É a frequência com que a moto balançaria sem amortecedor.'],
    ['Amortecimento', 'c = ζ × 2 × √(k × m); compressão = 55% do retorno', 'ζ da frente 0,45 e da traseira 0,2 + 0,06 × cliques (estimativas). O retorno amortece mais para a roda voltar sem pular.'],
    ['Resposta à lomba', 'm·y″ = k·(w − y) + c·(w′ − y′), com arfagem (meia moto)', 'A lomba é um meio seno de 1,5 m. A roda de trás a recebe entre-eixos ÷ velocidade depois da frente. Corpo com subida e arfagem (raio de giração 0,5 m), massas não suspensas de 11 e 14 kg e pneus como molas que só empurram (a roda pode sair do chão). Integração a cada 0,5 ms; no fim do curso entra uma mola de batente (300 N/mm). Tudo estimado, exceto o entre-eixos.'],
    ['Mergulho na frenagem', 'ΔF = massa × a × h ÷ entre-eixos; mergulho = ΔF ÷ k, até o fim do curso', 'Altura do centro de gravidade h = 0,62 m (estimativa) e entre-eixos de 1,363 m (manual). O trail = (R·sen(caster) − offset) ÷ cos(caster), com R = 296 mm do pneu 100/80-17. O offset (53,4 mm) foi calculado para dar os 85 mm de trail com 26° do manual da versão carburada.']
  ],
  17: [
    ['Trail ao virar o guidão', 'gira a roda em volta do eixo inclinado e mede, no chão, do toque do pneu até a linha do eixo', 'A mesma conta do E009. Entram 26° e 85 mm (manual da carburada) e o raio do pneu, 295,9 mm. Roda fina e moto em pé.'],
    ['Batente', 'seno do ângulo no chão = entre-eixos ÷ raio de giro', 'Dá 36° com o raio mínimo de 2,5 m do manual. É calculado, não medido.'],
    ['Equilíbrio', 'M·q″ + v·C·q′ + (g·K₀ + v²·K₂)·q = torque no guidão', 'q é a inclinação e o giro do guidão. Modelo de Meijaard e outros (2007), o do E008, com massas estimadas. "Sem trail" põe o trail em zero; "sem o giro" tira a inércia de rotação das rodas. Passou de 45°, a aula diz que caiu.'],
    ['Quem corrige no guidão', 'torque = 400 × inclinação + 120 × velocidade da queda − freios do guidão', 'Piloto inventado para a aula, só para mostrar o efeito. Não é medida de ninguém.'],
    ['Peso na frente ao frear', 'fração = (distância do peso à roda de trás + a × altura ÷ g) ÷ entre-eixos', 'Conta do E001 a 0,7 g, com piloto de 80 kg: 83%.']
  ],
  15: [
    ['Desaceleração pedida', 'a = 12 m/s² × força na manete (reduzida com pastilha gasta ou fluido velho)', 'Estimativa: a mão a 100% pede 12 m/s², mais do que o pneu aguenta no seco.'],
    ['Limite do pneu', 'a_máx = μ × g (no máximo 11 m/s²)', 'Seco 0,9 · molhado 0,5 · cascalho 0,35 (estimativas). No seco: 0,9 × 9,81 ≈ 8,8 m/s². Passou disso, a roda trava.'],
    ['Frenagem com e sem ABS', 'com ABS: 93% do limite · sem ABS e travada: 70% de μ × g', 'A roda deslizando freia menos do que uma roda no limite de aderência; o ABS evita o deslize.'],
    ['Distância de parada', 'd = v × 1 s (reação) + v² ÷ (2 × a)', 'Velocidade em m/s. O 1 s de reação é uma estimativa; a parcela v² cresce ao quadrado da velocidade.'],
    ['Pressão na pinça', 'p = 8 MPa × força na manete', 'Estimativa do valor máximo; no ciclo do ABS a válvula OUT alivia metade dela.']
  ],
  14: [
    ['Temperatura dos gases', 'T = 450 + 380 × carga × (rpm ÷ 10000)^0,7 + 150 × carga', 'Estimativa: gases mais quentes com mais carga e rotação. Daí vem a velocidade do som: c = 20,05 × √(T + 273).'],
    ['Rotação sintonizada', 'rpm = 215° × c ÷ (12 × comprimento)', 'A onda precisa ir e voltar durante a abertura da válvula de escape (215°, manual). Coletor mais longo, rotação menor.'],
    ['Volta da onda', 'ângulo = rpm × 6 × (2 × comprimento ÷ c)', '6° por rotação por segundo de virabrequim; é o ângulo que o motor gira enquanto a onda vai e volta.'],
    ['Efeito na potência', 'ganho (pico na rotação sintonizada) − perda (restrição × rpm^1,5)', 'Modelo didático estimado, não é curva medida de dinamômetro.'],
    ['Catalisador', 'eficiência = 95% × 1 ÷ (1 + e^−((T − 280) ÷ 35)) × janela de λ', 'Ativa por volta de 280 °C (estimativa) e trabalha melhor com λ perto de 1. Os índices de CO, HC e NOx são relativos, não g/km.']
  ],
  13: [
    ['Corrente do alternador', '√((V + R × I)² + (X × I)²) = E, com E e X proporcionais à rotação', 'A mesma conta da E012 (I é a corrente em cada fase; a ponte entrega 1,22 × I). Ajustada em 17,2 A a 4.000 rpm (nota de treinamento da FI) e em 55 V em vazio (só a carburada publica). X cresce com a rotação e por isso a corrente tende a um teto.'],
    ['Consumo', 'I_carga = farol 4,6 A + ECU 5 A + ventoinha 4 A', 'Farol: 55 W ÷ 12 V, da lâmpada H4 da FI anterior; o LED da UG2 não tem consumo publicado (a E012 compara com 15 a 36 W supostos). ECU/injeção e ventoinha são estimativas.'],
    ['Tensão no barramento', 'com geração suficiente: 14,4 V · sem: V_bateria − déficit × R', 'O regulador segura 14,4 V (manual) enquanto o alternador cobre o consumo; se não cobre, a bateria sustenta e a tensão cai.'],
    ['Carga da bateria', 'ΔSoC = (I_gerada − I_consumo) × t ÷ capacidade', 'Capacidade de 8 Ah (manual) vezes a saúde da bateria. Em repouso: V = 11,8 + 1,0 × carga (12,8 V cheia).'],
    ['Partida', 'V_partida = V_repouso − I_partida × R_interna', 'Com 42,5 A (o meio de 40 a 45 A, manual de serviço da FI ABS anterior) a tensão cai; abaixo de 9,5 V a ECU reinicia e a moto não pega. R_interna é estimativa e sobe com bateria descarregada ou velha.']
  ],
  12: [
    ['Códigos de falha', 'não há cálculo: tabela do fabricante', 'A ECU compara cada sensor com uma faixa esperada e grava o código quando sai dela. A tabela vem do material de treinamento da NS200 FI.']
  ]
};

// Origem de cada linha do quadro acima (mesma ordem): fórmula (exata), manual (dado do fabricante),
// modelo (simplificação física ou didática) e estimativa (valor que o manual não traz).
const ORIGEM = {"1": [["fórmula", "manual"], ["fórmula", "manual"], ["fórmula"], ["fórmula", "estimativa"]], "2": [["fórmula"], ["modelo"], ["modelo", "estimativa"]], "3": [["manual"], ["fórmula"], ["modelo", "estimativa"], ["manual"]], "4": [["modelo", "estimativa"], ["modelo", "estimativa"], ["modelo", "estimativa"], ["modelo"], ["modelo", "estimativa"], ["estimativa"], ["manual", "estimativa"]], "5": [["modelo", "estimativa"], ["modelo", "manual", "estimativa"], ["estimativa"], ["estimativa", "manual"], ["modelo", "estimativa"]], "6": [["modelo", "manual", "estimativa"], ["modelo", "estimativa"], ["modelo", "manual"], ["modelo", "estimativa"]], "7": [["manual"], ["fórmula", "estimativa"]], "8": [["fórmula"], ["fórmula", "manual"], ["fórmula", "estimativa"]], "9": [["fórmula"], ["modelo"], ["modelo"]], "10": [["fórmula"], ["manual", "estimativa"], ["estimativa"], ["modelo", "estimativa"], ["modelo"]], "11": [["fórmula"], ["manual"], ["estimativa"]], "12": [["manual"]], "13": [["manual", "estimativa"], ["estimativa"], ["manual"], ["manual", "modelo"], ["modelo", "estimativa"]], "14": [["estimativa"], ["manual", "modelo"], ["fórmula"], ["modelo", "estimativa"], ["modelo", "estimativa"]], "15": [["estimativa"], ["estimativa"], ["modelo", "estimativa"], ["fórmula", "estimativa"], ["estimativa"]], "16": [["modelo", "estimativa"], ["fórmula", "estimativa"], ["estimativa"], ["modelo", "estimativa"], ["fórmula", "manual", "estimativa"]], "17": [["fórmula", "manual"], ["fórmula", "manual"], ["modelo", "estimativa"], ["estimativa"], ["modelo", "estimativa"]]};
const ORIG_TXT = {
  'fórmula': 'conta exata (geometria ou física básica)',
  manual: 'número do manual ou da ficha do fabricante',
  modelo: 'simplificação didática do sistema real, que é mais complexo',
  estimativa: 'valor que o manual não traz, escolhido para ser plausível'
};
export const etiqueta = tipo => `<span class="org org-${tipo === 'fórmula' ? 'formula' : tipo}" title="${ORIG_TXT[tipo] || ''}">${tipo}</span>`;

export function mountCalculos(num, side) {
  const c = CALC[num]; if (!c || !side) return;
  const d = document.createElement('details'); d.className = 'card'; d.id = 'calculos';
  d.innerHTML = `<summary style="cursor:pointer;font-weight:650">Como o cálculo funciona · de onde vem cada número</summary>` +
    `<div class="src" style="margin-top:6px">De onde vem cada número: ${Object.keys(ORIG_TXT).map(k => `${etiqueta(k)} ${ORIG_TXT[k]}`).join(' · ')}.</div>` +
    c.map(([n, f, p], i) => `<div style="margin-top:8px"><b>${n}</b> ${(ORIGEM[num]?.[i] || []).map(etiqueta).join(' ')}<br><code style="font-size:12.5px">${f}</code><br><span class="src">${p}</span></div>`).join('');
  const ref = side.querySelector('#stepTitle')?.closest('.card');
  if (ref) ref.after(d); else side.appendChild(d);
}
