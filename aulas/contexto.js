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
  mountCalculos(num, side);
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
    ['Duração da abertura', 'duração = 180° + abertura + fechamento', 'No manual da NS200: admissão 0° + 180° + 30° = 210°; escape 35° + 180° + 0° = 215°.'],
    ['Ângulo do comando', 'ângulo do came = ângulo do virabrequim ÷ 2', 'O comando gira à metade da rotação (relação 2:1), porque cada válvula abre uma vez a cada duas voltas.'],
    ['Levantamento', 'abertura efetiva = levantamento do came × curva − folga', 'A folga é "gasta" antes de a válvula sair da sede; por isso uma folga maior atrasa a abertura. O levantamento (8 mm) é estimado, o manual não o traz.'],
    ['Cruzamento', 'cruzamento = escape ainda aberto após o PMS + admissão já aberta antes do PMS', 'Na NS200 do manual é 0°, ou seja, sem cruzamento.']
  ],
  4: [
    ['Pressão no coletor', 'MAP = 28 + 70 × acelerador^0,65 (kPa)', 'Curva estimada: com o acelerador fechado ainda há pressão, e ela sobe rápido nas primeiras aberturas.'],
    ['Ar por ciclo', 'm_ar = cilindrada × eficiência volumétrica × ρ', 'ρ = MAP ÷ (287 × T). A eficiência volumétrica (55–90%) é estimada e tem pico perto de 8.000 rpm.'],
    ['Combustível', 'm_comb = m_ar ÷ (A/F × λ alvo) × enriquecimento × correção', 'A/F é a proporção ideal do combustível; λ alvo vale 1 (0,9 em plena carga); a frio entra mais combustível; em malha fechada a sonda ajusta.'],
    ['Pulso do injetor', 'pulso = m_comb ÷ (densidade × vazão) + tempo morto', 'Tempo para o injetor deixar passar a massa pedida, mais o atraso de abertura. Vazão e tempo morto são estimados e editáveis.'],
    ['Avanço de ignição', 'de 5° a 1.500 rpm até 36° a 10.000 rpm (manual)', 'A queima leva tempo; em rotação maior ela precisa começar mais cedo. A correção por carga é estimada.']
  ],
  5: [
    ['Vazão da bomba', 'Q = 2,2 cc/volta × 0,7 × rpm × rendimento', 'Bomba de deslocamento fixo: mais rotação, mais óleo. O rendimento cai com óleo fino e quando a tela de sucção descobre.'],
    ['Pressão', 'P = 0,112 × Q × (visc ÷ 20)^0,7 + queda no filtro', 'A pressão é a resistência que o óleo encontra para passar. Calibrada para dar cerca de 0,8 bar a 1.500 rpm e 50 °C (manual: 0,6–1,0 bar).'],
    ['Válvula de alívio', 'se P > P_alívio, o excesso volta ao cárter', 'Protege o filtro e as vedações quando o óleo está frio e grosso. O valor do alívio é estimado.'],
    ['Luz de pressão', 'acende se P < limite', 'Chave de pressão: fecha o circuito da luz quando a pressão cai demais. O limite é estimado.']
  ],
  6: [
    ['Calor gerado', 'Q = 0,8 × P_mec + 0,5 kW', 'Parte da energia do combustível vira calor no líquido. A fração é estimada; P_mec cresce com a rotação e o acelerador.'],
    ['Calor retirado', 'Q_r = UA × abertura × (T − T_ambiente)', 'UA (condutância do radiador) = 0,04 + 0,016 × √velocidade, mais 0,10 com a ventoinha. O ar do movimento ajuda a esfriar.'],
    ['Termostato', 'abertura = (T − 88) ÷ (96 − 88), entre 0 e 1', 'Manual: começa a abrir em 86–90 °C e abre por completo em 94–98 °C.'],
    ['Temperatura', 'dT/dt = (Q − Q_r) ÷ C', 'C é a capacidade térmica do conjunto (estimada em 20 kJ/K). Se gera mais do que retira, esquenta.']
  ],
  7: [
    ['Rotação do eixo secundário', 'n_sec = rpm ÷ (primária × relação da marcha)', 'Primária 3,273 e marchas de 2,833 a 0,917, do manual de serviço. Relação maior significa giro menor na saída.'],
    ['Torque multiplicado', 'T_saída = T_motor × primária × relação da marcha', 'O que se ganha em força se perde em velocidade: a potência é a mesma (menos perdas).']
  ],
  8: [
    ['Relação final', 'coroa ÷ pinhão', 'Por exemplo, 40 ÷ 14 = 2,86:1: o pinhão dá 2,86 voltas por volta da roda.'],
    ['Relação total', 'primária × marcha × final', 'Multiplicam-se todas as reduções entre o virabrequim e a roda. Na 6ª, 3,273 × 0,917 × 2,857 ≈ 8,57:1.'],
    ['Velocidade', 'v = rpm × 2π × raio da roda × 3,6 ÷ 60 ÷ relação total', 'Voltas da roda por minuto vezes o perímetro. O raio usado é 0,307 m (pneu 130/70-17).']
  ],
  9: [
    ['Explosões por segundo', 'f = nº de cilindros × rpm ÷ 120', 'Em 4 tempos cada cilindro explode uma vez a cada 2 voltas (120 = 60 × 2).'],
    ['Torque ao longo do ciclo', 'soma de meias senoides de 180° por cilindro', 'Cada cilindro só empurra durante a expansão. Somando os cilindros defasados se vê o quanto o torque oscila.'],
    ['Irregularidade', '(máximo − mínimo) ÷ média do torque', 'Quanto maior, mais o motor pulsa e vibra. Mais cilindros, defasados por igual, dão número menor.']
  ],
  10: [
    ['Potência', 'P = T × ω, com ω = 2π × rpm ÷ 60', 'Potência é força de giro vezes velocidade de giro. Em cv: P(W) ÷ 735,5.'],
    ['Curva de torque', '18,6 N·m × (1 − k × ((rpm − 8000) ÷ 1000)²)', 'Parábola ancorada no manual (18,6 N·m a 8.000 rpm). A forma entre os pontos é estimada e se ajusta ao pico de potência do manual (24 cv).'],
    ['Força na roda', 'F = T × relação total × 0,9 ÷ raio da roda', 'O fator 0,9 é a eficiência da transmissão (estimada).'],
    ['Aceleração', 'a = (F − resistência) ÷ massa', 'Resistência = ½ × 1,2 × CdA × v² + Crr × massa × g, com CdA = 0,5 m², Crr = 0,02 e massa de 233 kg (moto e piloto). Tudo estimado.'],
    ['0–100 km/h e máxima', 'integração a cada 0,02 s; máxima: maior v em que F ≥ resistência', 'Troca de marcha perto do limitador. Os resultados são ordem de grandeza, não medição.']
  ],
  11: [
    ['Explosões por segundo', '4T: rpm ÷ 120 · 2T: rpm ÷ 60', 'O 2 tempos explode a cada volta; o 4 tempos, a cada duas.'],
    ['Torque do 4T', 'torque do manual ÷ 18,6 × 100', 'É o mesmo modelo da aula 10, em percentual do pico.'],
    ['Torque do 2T', 'curva estimada com pico perto de 8.000 rpm', 'O 2T rende mais na faixa da "expansão" do escape e menos fora dela. A curva e a perda por lavagem (10–35%) são estimadas.']
  ],
  12: [
    ['Códigos de falha', 'não há cálculo: tabela do fabricante', 'A ECU compara cada sensor com uma faixa esperada e grava o código quando sai dela. A tabela vem do material de treinamento da NS200 FI.']
  ]
};

export function mountCalculos(num, side) {
  const c = CALC[num]; if (!c || !side) return;
  const d = document.createElement('details'); d.className = 'card'; d.id = 'calculos';
  d.innerHTML = `<summary style="cursor:pointer;font-weight:650">Como o cálculo funciona</summary>` +
    c.map(([n, f, p]) => `<div style="margin-top:8px"><b>${n}</b><br><code style="font-size:12.5px">${f}</code><br><span class="src">${p}</span></div>`).join('');
  const ref = side.querySelector('#stepTitle')?.closest('.card');
  if (ref) ref.after(d); else side.appendChild(d);
}
