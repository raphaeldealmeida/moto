// Assuntos que atravessam os módulos do site: a aula que explica, a peça no lugar, o guia que cuida e o experimento que testa.
// Fonte única: as aulas (aulas/contexto.js) e o programa do lab (lab/src/main.ts) leem daqui, então ida e volta sempre batem.
// Só entra par que o texto dos dois lados trata de fato; sem par, não aparece link. Conferido em lab/test/assuntos.test.ts.

/** Aulas citadas: número (ou 'motor') → [arquivo, título]. */
export const AULAS = {
  motor: ['motor-monocilindrico.html', 'Motor em corte'],
  1: ['01-cilindro-e-pistao.html', 'Cilindro e pistão'],
  2: ['02-ciclo-4-tempos.html', 'O ciclo de 4 tempos'],
  3: ['03-valvulas-e-comando.html', 'Válvulas e comando'],
  4: ['04-alimentacao-e-ignicao.html', 'Alimentação e ignição'],
  5: ['05-lubrificacao.html', 'Lubrificação'],
  6: ['06-arrefecimento.html', 'Arrefecimento'],
  7: ['07-embreagem-e-cambio.html', 'Embreagem e câmbio'],
  8: ['08-transmissao-final.html', 'Transmissão final'],
  9: ['09-configuracoes-de-cilindros.html', 'Configurações de cilindros'],
  10: ['10-potencia-e-torque.html', 'Potência e torque'],
  11: ['11-dois-e-quatro-tempos.html', '2 tempos × 4 tempos'],
  12: ['12-diagnostico.html', 'Diagnóstico'],
  13: ['13-sistema-eletrico.html', 'Sistema elétrico'],
  14: ['14-escape.html', 'Escape'],
  15: ['15-freios-e-abs.html', 'Freios e ABS'],
  16: ['16-suspensao.html', 'Suspensão e geometria'],
  17: ['17-quadro-e-direcao.html', 'Quadro e direção'],
};

/** Nome de cada página nos links. Guias e experimentos têm de ser iguais aos das telas de entrada (lab/src/modulos.ts). */
export const TITULOS = {
  F5: 'Freio dianteiro em 3D', 'F5/pinca': 'Freio por dentro, em 3D', 'F5-FREIOT': 'Freio traseiro em 3D', 'F5-FREIOT/pinca': 'Freio traseiro por dentro, em 3D', 'F5-DIRECAO': 'Direção em 3D', 'F5-QUADRO': 'Quadro em 3D', 'F5-SUSPT': 'Suspensão traseira em 3D', 'F5-TREM': 'Trem de força em 3D', 'F5-TREM/embreagem': 'Embreagem por dentro, em 3D', 'F5-TREM/rampas': 'Rampas da embreagem, em 3D', 'F5-TREM/cambio': 'Câmbio por dentro, em 3D', 'F5-TREM/valvulas': 'Válvulas por dentro, em 3D', 'F5-ARREF': 'Arrefecimento em 3D', 'F5-ARREF/dentro': 'Arrefecimento por dentro, em 3D',
  'F5-OLEO': 'Lubrificação em 3D', 'F5-OLEO/dentro': 'Bomba de óleo por dentro, em 3D', 'F5-ELET': 'Elétrica em 3D', 'F5-ELET/dentro': 'Alternador por dentro, em 3D', 'F5-ELET/partida': 'Partida por dentro, em 3D', 'F5-INJ': 'Injeção em 3D', 'F5-INJ/dentro': 'Injetor por dentro, em 3D', 'MOTO/p22.1': 'Silencioso na moto',
  'MOTO/p05.1': 'Comando de válvulas na moto', 'MOTO/garfo.tubos': 'Garfo na moto', 'MOTO/roda.d': 'Roda dianteira na moto', 'MOTO/u25.1': 'Quadro na moto',
  'CAT/ug2/prancha-20': 'Escapamento, no desenho da Bajaj',
  'MAN/lubrificacao': 'Óleo e lubrificação', 'MAN/arrefecimento': 'Arrefecimento', 'MAN/injecao': 'Alimentação', 'MAN/motor': 'Motor por dentro',
  'MAN/cambio_escape': 'Câmbio e suportes', 'MAN/escapamento': 'Escapamento', 'MAN/trem_forca': 'Embreagem e corrente', 'MAN/freio_dianteiro': 'Freio dianteiro e ABS',
  'MAN/freio_traseiro': 'Freio traseiro', 'MAN/suspensao': 'Suspensão e direção', 'MAN/rodas_guidao': 'Rodas, pneus e guidão', 'MAN/eletrica': 'Bateria e carga',
  E001: 'Quanto peso vai para a frente ao frear?', E002: 'Quanta força chega ao disco quando você aperta a manete?',
  E003: 'Em quantos metros a moto para, e quando a traseira levanta?', E004: 'Como o vaivém do pistão vira rotação na roda?',
  E005: 'Quanto tempo de 0 a 100, e quando ela empina?', E006: 'O que acontece quando o pneu para de girar?',
  E007: 'O que o ABS faz para a roda não travar?', E009: 'Como a inclinação do garfo afeta a direção?', E010: 'Por que a frente afunda ao frear?',
  E008: 'Por que ela não cai quando está andando?',
  E012: 'Em marcha lenta, a bateria carrega?', E013: 'A embreagem gasta ainda aguenta?', E014: 'Dá para prever a potência só com a física?',
  E015: 'A corrente estica quando a suspensão afunda?', E016: 'Até onde dá para pisar no freio traseiro?', E017: 'Parada no trânsito, ela superaquece?',
  E018: 'Quando a luz do óleo acende?', E019: 'Quantos quilômetros ela faz por litro?',
};

/** `fichas`: começo do id das peças do catálogo que são deste assunto (a ficha e a peça destacada na moto ganham a mesma faixa). */
export const ASSUNTOS = [
  { id: 'pistao', aulas: ['motor', 1], pecas: ['F5-TREM'], guias: ['MAN/motor'], testes: ['E004'], fichas: ['motor.', 'p06.2'] },
  { id: 'ciclo', aulas: [2], pecas: [], guias: [], testes: ['E014'], fichas: [] },
  { id: 'valvulas', aulas: ['motor', 3], pecas: ['F5-TREM/valvulas', 'MOTO/p05.1'], guias: ['MAN/motor'], testes: [], fichas: ['p04.', 'p05.'] },
  { id: 'injecao', aulas: [4], pecas: ['F5-INJ/dentro', 'F5-INJ'], guias: ['MAN/injecao'], testes: ['E019'], fichas: ['injecao.', 'p20.8'] },
  { id: 'oleo', aulas: [5], pecas: ['F5-OLEO/dentro', 'F5-OLEO'], guias: ['MAN/lubrificacao'], testes: ['E018'], fichas: ['oleo.'] },
  { id: 'arrefecimento', aulas: [6], pecas: ['F5-ARREF/dentro', 'F5-ARREF'], guias: ['MAN/arrefecimento'], testes: ['E017'], fichas: ['arref.'] },
  { id: 'embreagem', aulas: [7], pecas: ['F5-TREM/embreagem', 'F5-TREM/rampas', 'F5-TREM'], guias: ['MAN/trem_forca'], testes: ['E013'], fichas: ['embreagem.', 'trans.primaria_motora', 'p18.', 'u17.', 'p16.6'] },
  { id: 'cambio', aulas: [7], pecas: ['F5-TREM/cambio', 'F5-TREM'], guias: ['MAN/cambio_escape'], testes: ['E004'], fichas: ['cambio.'] },
  { id: 'corrente', aulas: [8], pecas: ['F5-TREM'], guias: ['MAN/trem_forca'], testes: ['E015'], fichas: ['trans.pinhao', 'trans.corrente', 'trans.coroa'] },
  { id: 'potencia', aulas: [10], pecas: [], guias: [], testes: ['E014', 'E005', 'E019'], fichas: [] },
  { id: 'diagnostico', aulas: [12], pecas: [], guias: ['MAN/injecao', 'MAN/eletrica', 'MAN/arrefecimento'], testes: [], fichas: [] },
  { id: 'eletrica', aulas: [13], pecas: ['F5-ELET'], guias: ['MAN/eletrica'], testes: ['E012'], fichas: ['eletrica.'] },
  { id: 'escape', aulas: [14], pecas: ['MOTO/p22.1', 'CAT/ug2/prancha-20'], guias: ['MAN/escapamento'], testes: [], fichas: ['p22.', 'u20.'] },
  { id: 'freio_d', aulas: [15], pecas: ['F5/pinca', 'F5'], guias: ['MAN/freio_dianteiro'], testes: ['E002', 'E003', 'E001', 'E006', 'E007'], fichas: ['freio.d.', 'abs.unidade', 'abs.fonica_d', 'abs.sensor_d'] },
  { id: 'freio_t', aulas: [15], pecas: ['F5-FREIOT/pinca', 'F5-FREIOT'], guias: ['MAN/freio_traseiro'], testes: ['E016'], fichas: ['freio.t.', 'abs.fonica_t', 'abs.sensor_t'] },
  { id: 'suspensao', aulas: [16], pecas: ['F5-SUSPT', 'MOTO/garfo.tubos'], guias: ['MAN/suspensao'], testes: ['E010'], fichas: ['garfo.', 'p28.1'] },
  { id: 'direcao', aulas: [16, 17], pecas: ['F5-DIRECAO'], guias: ['MAN/suspensao'], testes: ['E009'], fichas: ['direcao.', 'p27.11', 'p40a.26', 'u25.4', 'u25.8', 'u25.17', 'u25.18', 'u39.16', 'u39.17', 'u55.3'] },
  { id: 'quadro', aulas: [17], pecas: ['F5-QUADRO', 'MOTO/u25.1'], guias: ['MAN/suspensao'], testes: ['E001', 'E010'], fichas: ['u25.1', 'p27.1'] },
  { id: 'equilibrio', aulas: [17], pecas: [], guias: [], testes: ['E008'], fichas: [] },
  { id: 'pneus', aulas: [16], pecas: ['MOTO/roda.d'], guias: ['MAN/rodas_guidao'], testes: [], fichas: ['roda.'] },
];

const ver = (id, texto) => [`MOTO/${id}`, texto];
/** Links no ponto da aula em que o assunto surge: pelo passo (a partir de 1) e pela peça que a pessoa tocou (nome dela na aula). */
export const PONTOS = {
  1: {
    passos: { 2: [ver('motor.pistao', 'Ver o pistão na moto')], 3: [['E004', 'Testar: como o vaivém vira rotação na roda?']] },
    pecas: { Cilindro: [['F5-TREM', 'Ver o cilindro no lugar, em 3D']], Pistão: [ver('motor.pistao', 'Ver o pistão na moto')], Biela: [ver('motor.biela', 'Ver a biela na moto')], Virabrequim: [ver('motor.virabrequim', 'Ver o virabrequim na moto')] },
  },
  2: { passos: { 4: [['E014', 'Testar: dá para prever a potência só com a física?']] }, pecas: {} },
  3: {
    passos: { 2: [['F5-TREM/valvulas', 'Ver as válvulas por dentro, em 3D'], ver('p05.1', 'Ver o comando na moto')], 3: [ver('p05.8', 'Ver a corrente do comando na moto')], 5: [['MAN/motor/como', 'Cuidar: como conferir a folga']] },
    pecas: { 'Válvula de admissão': [ver('p04.2', 'Ver a válvula na moto')], 'Válvula de escape': [ver('p04.3', 'Ver a válvula na moto')], Balancins: [ver('p04.4', 'Ver o balancim na moto')], 'Comando de válvulas': [ver('p05.1', 'Ver o comando na moto')] },
  },
  4: {
    passos: { 2: [ver('injecao.corpo_borboleta', 'Ver o corpo de borboleta na moto')], 3: [['F5-INJ/dentro', 'Ver o injetor por dentro, em 3D'], ver('injecao.injetor', 'Ver o injetor na moto'), ['E019', 'Testar: quantos quilômetros por litro?']] },
    pecas: {
      'Sensor da borboleta (TPS)': [ver('injecao.tps', 'Ver o TPS na moto')], 'Pressão e temp. do ar (TMAP)': [ver('injecao.tmap', 'Ver o TMAP na moto')],
      'Temp. do líquido (CTS)': [ver('arref.sensor_temperatura', 'Ver o sensor na moto')], Injetor: [ver('injecao.injetor', 'Ver o injetor na moto')],
      'Bomba de combustível': [ver('injecao.bomba', 'Ver a bomba na moto')], 'Motor de passo (marcha lenta)': [ver('injecao.motor_passo', 'Ver o motor de passo na moto')],
      'Ventoinha do radiador': [ver('arref.ventoinha', 'Ver a ventoinha na moto')], 'ECU (módulo de injeção)': [ver('injecao.ecu', 'Ver a ECU na moto')],
      'Filtro de ar': [ver('injecao.caixa_filtro_ar', 'Ver a caixa do filtro na moto'), ['MAN/injecao', 'Cuidar: quando trocar o filtro']], 'Corpo de borboleta': [ver('injecao.corpo_borboleta', 'Ver o corpo de borboleta na moto')],
      'Coletor de admissão': [ver('injecao.coletor', 'Ver a luva da admissão na moto')],
    },
  },
  5: {
    passos: { 2: [['F5-OLEO/dentro', 'Ver a bomba de óleo por dentro, em 3D'], ver('oleo.bomba', 'Ver a bomba de óleo na moto')], 3: [ver('oleo.filtro', 'Ver o filtro na moto')], 5: [['E018', 'Testar: quando a luz do óleo acende?']], 6: [['MAN/lubrificacao', 'Cuidar: quando trocar o óleo e o filtro']] },
    pecas: {
      'Tela de sucção': [ver('oleo.tela', 'Ver a tela na moto')], 'Bomba de óleo': [ver('oleo.bomba', 'Ver a bomba na moto')], 'Válvula de alívio': [ver('oleo.valvula_alivio', 'Ver a válvula na moto')],
      'Filtro de óleo': [ver('oleo.filtro', 'Ver o filtro na moto'), ['MAN/lubrificacao', 'Cuidar: quando trocar']], 'Sensor de pressão do óleo': [ver('oleo.interruptor', 'Ver o interruptor na moto')],
      'Luz de pressão do óleo': [['E018', 'Testar: quando ela acende?']],
    },
  },
  6: {
    passos: { 2: [['F5-ARREF/dentro', 'Ver o arrefecimento por dentro, em 3D']], 3: [ver('arref.termostato', 'Ver o termostato na moto')], 4: [ver('arref.radiador', 'Ver o radiador na moto'), ['E017', 'Testar: a ventoinha dá conta em marcha lenta?']], 5: [['MAN/arrefecimento/quando', 'Cuidar: quando verificar e trocar o líquido']], 6: [['MAN/arrefecimento/sintomas', 'Cuidar: sintomas e causas']] },
    pecas: {
      'Bomba d’água': [ver('arref.bomba', 'Ver a bomba d’água na moto')], Termostato: [ver('arref.termostato', 'Ver o termostato na moto')], 'Sensor de temperatura (CTS)': [ver('arref.sensor_temperatura', 'Ver o sensor na moto')],
      Radiador: [ver('arref.radiador', 'Ver o radiador na moto')], 'Ventoinha elétrica': [ver('arref.ventoinha', 'Ver a ventoinha na moto'), ['E017', 'Testar: ela dá conta em marcha lenta?']],
      'Tanque de expansão': [ver('arref.reservatorio', 'Ver o reservatório na moto')], 'Tampa do radiador': [ver('arref.tampa', 'Ver a tampa na moto')],
    },
  },
  7: {
    passos: { 2: [ver('trans.primaria_motora', 'Ver a engrenagem primária na moto')], 3: [['F5-TREM/embreagem', 'Ver a embreagem abrir e fechar, em 3D'], ['E013', 'Testar: gasta, ela ainda aguenta?']], 4: [['F5-TREM/cambio', 'Ver o câmbio por dentro, em 3D'], ver('cambio.eixo_saida', 'Ver o câmbio na moto')], 6: [['F5-TREM/rampas', 'Ver as rampas: acelerando e reduzindo, em 3D'], ['MAN/trem_forca/sintomas', 'Cuidar: sintomas de embreagem gasta']] },
    pecas: {
      'Pinhão do virabrequim (transmissão primária)': [ver('trans.primaria_motora', 'Ver a engrenagem na moto')], 'Cesto da embreagem (engrenagem primária)': [ver('embreagem.cesta', 'Ver o cesto na moto')],
      'Discos da embreagem': [ver('embreagem.discos', 'Ver os discos na moto'), ['E013', 'Testar: gastos, ainda aguentam?']], 'Eixo primário': [ver('cambio.eixo_entrada', 'Ver o eixo na moto')],
      'Engrenagens do câmbio (6 marchas)': [ver('cambio.eixo_saida', 'Ver as engrenagens na moto')], 'Pinhão de saída': [ver('trans.pinhao', 'Ver o pinhão na moto')],
    },
  },
  8: {
    passos: { 1: [ver('trans.corrente', 'Ver a corrente na moto')], 5: [['MAN/trem_forca', 'Cuidar: limpar, lubrificar e ajustar'], ['E015', 'Testar: ela estica quando a suspensão afunda?']] },
    pecas: { 'Pinhão (engrenagem pequena)': [ver('trans.pinhao', 'Ver o pinhão na moto')], 'Coroa (engrenagem grande)': [ver('trans.coroa', 'Ver a coroa na moto')], 'Corrente com O-ring': [ver('trans.corrente', 'Ver a corrente na moto'), ['MAN/trem_forca', 'Cuidar: limpar e lubrificar']] },
  },
  10: { passos: { 3: [['E014', 'Testar: a física prevê os 24 cv?']], 5: [['E005', 'Testar: quanto tempo de 0 a 100?']], 6: [['E019', 'Testar: quantos quilômetros por litro?']] }, pecas: {} },
  13: {
    passos: { 2: [['F5-ELET/dentro', 'Ver o alternador por dentro, em 3D'], ver('eletrica.estator', 'Ver o estator na moto'), ['E012', 'Testar: em marcha lenta, a bateria carrega?']], 3: [ver('eletrica.regulador', 'Ver o regulador na moto')], 4: [ver('eletrica.bateria', 'Ver a bateria na moto')], 5: [['F5-ELET/partida', 'Ver a partida por dentro, em 3D'], ver('eletrica.motor_partida', 'Ver o motor de partida na moto')], 6: [['MAN/eletrica/como', 'Cuidar: como testar a carga']] },
    pecas: {
      'Alternador (estator e rotor)': [ver('eletrica.estator', 'Ver o estator na moto')], 'Retificador / regulador': [ver('eletrica.regulador', 'Ver o regulador na moto')], 'Bateria selada 12 V 8 Ah': [ver('eletrica.bateria', 'Ver a bateria na moto'), ['MAN/eletrica', 'Cuidar da bateria']],
      'Motor de partida': [ver('eletrica.motor_partida', 'Ver o motor de partida na moto')], Farol: [ver('eletrica.farol', 'Ver o farol na moto')], 'Ventoinha do radiador': [ver('arref.ventoinha', 'Ver a ventoinha na moto')],
    },
  },
  14: {
    passos: { 3: [ver('p22.1', 'Ver o silencioso na moto'), ['CAT/ug2/prancha-20', 'Ver o conjunto no desenho da Bajaj']], 6: [['MAN/escapamento', 'Cuidar: o que verificar no escapamento']] },
    pecas: { 'Coletor de escape': [ver('p22.2', 'Ver o tubo de escape na moto')], 'Silenciador': [ver('p22.1', 'Ver o silencioso na moto')] },
  },
  15: {
    passos: { 1: [['F5/pinca', 'Ver o freio por dentro, em 3D'], ['E002', 'Testar: quanta força chega ao disco?']], 2: [['F5-FREIOT/pinca', 'Ver o freio traseiro por dentro, em 3D'], ['MAN/freio_dianteiro', 'Cuidar: pastilha, disco e fluido']], 3: [['E003', 'Testar: em quantos metros ela para?'], ['E001', 'Testar: quanto peso vai para a frente?']], 4: [ver('abs.sensor_d', 'Ver o sensor de roda na moto'), ['E006', 'Testar: o que acontece quando a roda trava?']], 5: [ver('abs.unidade', 'Ver a unidade do ABS na moto'), ['E007', 'Testar: o que o ABS faz?']], 6: [['E016', 'Testar: até onde pisar no freio traseiro?']] },
    pecas: {
      Manete: [ver('freio.d.manete', 'Ver a manete na moto')], 'Cilindro mestre e reservatório': [ver('freio.d.cilindro_mestre', 'Ver o cilindro mestre na moto')], 'Unidade hidráulica do ABS': [ver('abs.unidade', 'Ver a unidade na moto')],
      'Pinça e pastilhas': [ver('freio.d.pastilha_pistao', 'Ver a pastilha na moto'), ['MAN/freio_dianteiro', 'Cuidar: quando trocar']], Disco: [ver('freio.d.disco', 'Ver o disco na moto')], 'Sensor de roda e anel dentado': [ver('abs.sensor_d', 'Ver o sensor na moto')],
    },
  },
  16: {
    passos: { 1: [ver('garfo.tubos', 'Ver o garfo na moto')], 3: [['F5-SUSPT', 'Ver a mola e o amortecedor trabalhando, em 3D']], 5: [['E010', 'Testar: por que a frente afunda ao frear?']], 6: [['F5-DIRECAO', 'Ver a direção por dentro, em 3D'], ['E009', 'Testar: como a inclinação do garfo afeta a direção?'], ['MAN/suspensao', 'Cuidar: óleo do garfo e folgas']] },
    pecas: { 'Garfo invertido (USD)': [ver('garfo.tubos', 'Ver o garfo na moto'), ['MAN/suspensao', 'Cuidar: óleo do garfo']], 'Pneu e roda (massa não suspensa)': [ver('roda.d', 'Ver a roda na moto'), ['MAN/rodas_guidao', 'Cuidar: pressão e sulco']], 'Geometria: caster e trail': [['F5-DIRECAO', 'Ver o trail no chão, em 3D'], ['E009', 'Testar: como a inclinação do garfo afeta a direção?']] },
  },
  17: {
    passos: { 1: [['F5-QUADRO', 'Ver o quadro em 3D'], ver('u25.1', 'Ver o quadro na moto')], 4: [['F5-QUADRO', 'Ver a força passar pelo quadro, em 3D'], ['E001', 'Testar: quanto peso vai para a frente ao frear?'], ['E010', 'Testar: por que a frente afunda ao frear?']], 5: [['F5-DIRECAO', 'Ver a direção por dentro, em 3D'], ['E009', 'Testar: como a inclinação do garfo afeta a direção?']], 6: [['E008', 'Testar: por que ela não cai andando?']], 7: [['MAN/suspensao/como', 'Cuidar: conferir e ajustar a folga'], ['F5-DIRECAO', 'Ver a folga e o aperto, em 3D']] },
    pecas: { 'Quadro perimetral (Perimeter Frame)': [['F5-QUADRO', 'Ver o quadro em 3D'], ver('u25.1', 'Ver o quadro na moto')], 'Caixa de direção': [['F5-DIRECAO', 'Ver os rolamentos por dentro, em 3D']], 'Coluna de direção': [ver('direcao.coluna', 'Ver a coluna na moto')], Guidão: [ver('direcao.guidao', 'Ver o guidão na moto')] },
  },
};

export const nomeAula = (n) => (n === 'motor' ? AULAS[n][1] : `Aula ${n}: ${AULAS[n][1]}`);
const modulo = (rota) => (rota.startsWith('E') ? 'lab' : rota.startsWith('MAN') ? 'manutencao' : 'pecas');
/** Endereço a partir da raiz do site (`/moto/` ou `../`). */
export const enderecoRota = (rota, raiz) => `${raiz}${modulo(rota)}/#${rota}`;
export const enderecoAula = (n, raiz) => `${raiz}aulas/${AULAS[n][0]}`;

/** Assuntos de uma página: aula (`{ aula: 6 }`) ou rota (`F5-ARREF`, `MAN/motor`, `E017`, `CAT/oleo.filtro`, `MOTO/oleo.filtro`). */
/** Trechos do guia que um link pode abrir direto: `MAN/arrefecimento/sintomas`. */
export const TRECHOS = { quando: 'Quando fazer', valores: 'Valores', como: 'Como fazer', sintomas: 'Sintomas e causas' };
// `F5-ELET/dentro` e `/partida` são capítulos da página da elétrica (P58): valem como ela.
const semTrecho = (rota) => rota.replace(/^(MAN\/[^/]+)\/.*/, '$1').replace(/^F5-ELET\/.*/, 'F5-ELET').replace(/^(F5-TREM\/valvulas)\/.*/, '$1');

export function assuntosDe(onde) {
  if (typeof onde === 'object') return ASSUNTOS.filter((a) => a.aulas.includes(onde.aula));
  onde = semTrecho(onde);
  const direto = ASSUNTOS.filter((a) => [...a.pecas, ...a.guias, ...a.testes].includes(onde));
  const peca = /^(?:CAT|MOTO)\/([^/]+)$/.exec(onde)?.[1];
  // "p28.1" é uma peça só; "p04." e "oleo." valem para todas as que começam assim.
  const daPeca = peca ? ASSUNTOS.filter((a) => a.fichas.some((f) => (/\.$/.test(f) ? peca.startsWith(f) : peca === f))) : [];
  return [...new Set([...direto, ...daPeca])];
}
/** O que há sobre o assunto nos outros módulos, sem repetir e sem a própria página. */
export function ligacoesDe(onde) {
  if (typeof onde === 'string') onde = semTrecho(onde);
  const as = assuntosDe(onde), junta = (k) => [...new Set(as.flatMap((a) => a[k]))].filter((x) => x !== onde && !(typeof onde === 'object' && k === 'aulas'));
  return { aulas: junta('aulas'), pecas: junta('pecas'), guias: junta('guias'), testes: junta('testes') };
}

const CSS = `.assuntos{margin-top:28px;font-size:.94rem}.assuntos h3{margin:0 0 8px;font-size:1.05rem}
.assuntos>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:8px}
.assuntos>div>div{background:var(--papel,var(--card,var(--anatomy-card)));border:1px solid var(--linha,var(--line,var(--anatomy-faint)));border-radius:8px;padding:10px 12px 6px}
.assuntos strong{display:block}.assuntos small{color:var(--suave,var(--mut,var(--anatomy-muted)))}
.assuntos a,.no-ponto a{color:var(--diant,var(--acc,var(--anatomy-strong)));text-underline-offset:3px}
.assuntos a{display:flex;align-items:center;min-height:44px;padding:5px 0;line-height:1.3}
@media (max-width:560px){.assuntos>div{grid-template-columns:1fr}}
.no-ponto{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.no-ponto:empty{display:none}
.no-ponto a{display:inline-flex;align-items:center;min-height:44px;padding:4px 12px;font-size:.92rem;line-height:1.25;text-decoration:none;border:1px solid currentColor;border-radius:8px}
.no-ponto.da-peca{align-items:center;margin:0;padding:8px 14px;border-top:1px solid var(--line)}
.no-ponto a:hover{text-decoration:underline}`;
export function estiloAssuntos() {
  if (document.getElementById('estilo-assuntos')) return;
  const s = document.createElement('style'); s.id = 'estilo-assuntos'; s.textContent = CSS; document.head.appendChild(s);
}

/** Faixa do fim da página: Entenda, Veja no lugar, Cuide, Teste. null quando o assunto não existe em outro módulo. */
export function faixaAssuntos(onde, raiz) {
  const l = ligacoesDe(onde), rota = (r) => [enderecoRota(r, raiz), TITULOS[r]];
  const colunas = [['Entenda', 'Aulas', l.aulas.map((n) => [enderecoAula(n, raiz), nomeAula(n)])], ['Veja no lugar', 'Peças', l.pecas.map(rota)],
    ['Cuide', 'Manutenção', l.guias.map(rota)], ['Teste', 'Laboratório', l.testes.map(rota)]].filter((c) => c[2].length);
  if (!colunas.length) return null;
  estiloAssuntos();
  const s = document.createElement('section');
  s.className = 'assuntos'; s.setAttribute('aria-label', 'Este assunto em outros módulos');
  s.innerHTML = `<h3>Este assunto em outros módulos</h3><div>${colunas.map(([verbo, mod, itens]) => `<div><strong>${verbo}</strong><small>${mod}</small>${itens.map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}</div>`).join('')}</div>`;
  return s;
}

/** Na aula: põe os links do passo atual e da peça tocada logo abaixo do texto de cada um. */
export function ligarPontos(num, raiz) {
  const p = PONTOS[num]; if (!p) return;
  estiloAssuntos();
  const html = (ls) => (ls ?? []).map(([r, t]) => `<a href="${enderecoRota(r, raiz)}">${t}</a>`).join('');
  const vigiar = (alvo, observado, quais, classe = '') => {
    if (!alvo) return;
    const d = document.createElement('div'); d.className = `no-ponto ${classe}`; alvo.after(d);
    let antes = '';
    const atualizar = () => { const h = html(quais()); if (h !== antes) { antes = h; d.innerHTML = h; } };
    new MutationObserver(atualizar).observe(observado, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    atualizar();
  };
  const passos = document.getElementById('steps'), peca = document.getElementById('partInfo');
  if (passos) vigiar(document.getElementById('stepText'), passos, () => p.passos[[...passos.children].findIndex((b) => b.classList.contains('on')) + 1]);
  // Os links da peça tocada ficam junto do desenho, onde a pessoa está olhando, e não no fim da coluna de texto.
  if (peca) vigiar(document.getElementById('stage') ?? peca, peca, () => p.pecas[(peca.querySelector('b')?.textContent ?? '').replace(/^\d+\. /, '')], 'da-peca');
}

/** Quem sai da aula por um destes links e volta (botão Voltar ou "Aula 6") cai no passo em que estava. */
export function lembrarPasso(num) {
  const passos = document.getElementById('steps'), chave = `aula-passo-${num}`; if (!passos) return;
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.no-ponto a, .assuntos a')) return;
    try { sessionStorage.setItem(chave, String([...passos.children].findIndex((b) => b.classList.contains('on')))); } catch { /* sem armazenamento: volta ao passo 1 */ }
  });
  setTimeout(() => {
    let i = 0; try { i = Number(sessionStorage.getItem(chave)); sessionStorage.removeItem(chave); } catch { /* idem */ }
    if (i > 0 && passos.children[i]) { passos.children[i].click(); passos.scrollIntoView({ block: 'start' }); }
  });
}
