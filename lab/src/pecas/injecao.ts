// Geometria L1 da injeção eletrônica (P10.5), gerada a partir dos fatos: o caminho da gasolina (tela de sucção e módulo da
// bomba no fundo do tanque, com o regulador de pressão embutido → mangueira de alta pressão → injetor, preso no corpo de
// borboleta), o caminho do ar
// (caixa do filtro → corpo de borboleta com a borboleta, o TPS, o TMAP e o motor de passo da marcha lenta → luva de
// borracha → janela de admissão do cabeçote), o cabo do acelerador, a ECU sob o banco, a boia do medidor de combustível e
// o EVAP (cânister e válvula de purga).
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Arranjo: manual de serviço da FI ABS (cap. 5: localização das peças, p. 46 impressa; remoção do tanque, do corpo de
// borboleta e do injetor, p. 69–74 do PDF), nota de treinamento da FI USD (bomba Aisan e filtro de sucção, p. 52–55;
// esquema do EVAP, p. 56–57) e pranchas 19 e 20 do catálogo (carburada: luva, TPS e caixa do filtro).
// Lados e lugar do injetor: manual da FI ABS, p. 48 (vista de cima) e fotos do corpo de borboleta (p. 51, 52 e 57), e prancha 18 da
// UG2: o injetor entra no corpo de borboleta, depois do disco; polia do cabo e motor de passo à esquerda, TPS à direita.
// O cilindro é inclinado para a frente: a admissão sai do cabeçote para trás e para cima, rumo à caixa do filtro, sob o tanque.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { esc, referencias, soma, sub, unit, type Geometria, type V3 } from './freio-d';
import { DUTO_AR } from './inj-caixa';
import { CAPA_CABO } from './inj-viva';
import { BRACO, daGlb, FILTRO, INCLINA, MANGUEIRA, MANGUEIRA_FILTRO, nivelDe, noFiltro, noTanque, PIVO_NA_MOTO, PIVO_SENSOR, SEDE, type P3 } from './inj-tanque';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];

// Constantes de arranjo (sem fonte; só posicionam o desenho e não entram em conta nenhuma).
const DIREITA = -1;               // TPS e EVAP: lado direito (o cabo sai da manopla direita e cruza para a polia)
const ESQUERDA = 1;               // polia do cabo, motor de passo (manual da FI, p. 48 e 57) e boia (desenho): lado esquerdo
/** Boca da admissão no cabeçote detalhado (ref/blender/valv_ug2.py, ponta do pescoço): a partir do virabrequim, ao longo do cilindro e para trás. */
const BOCA_CABECOTE = { aoLongo: 0.18, atras: 0.08 };
/** Da boca do cabeçote ao eixo da borboleta, no eixo da admissão e para baixo dele: sobram 6 mm entre as duas pontas, e a borracha vence os 4 mm de diferença de altura (P101). */
const DA_BOCA = { vao: 0.05035, abaixo: 0.0043 };
const COMPRIMENTO_LUVA = 0.0204;  // luva de borracha entre o cabeçote e o corpo de borboleta
const COMPRIMENTO_CORPO = 0.06;
const DEPOIS_DO_DISCO = 0.0215;   // o injetor fura o corpo de borboleta esta distância depois do disco (foto da p. 57, escala suposta)
const PONTA_INJETOR = 0.036;      // do meio do injetor até a ponta do bico

export interface RefInjecao {
  /** Janela de admissão no cabeçote e direção da admissão (do cabeçote para fora, para trás e para cima). */
  janela: V3; d: V3; cima: V3;
  /** Centro do corpo de borboleta (= eixo da borboleta) e raio do furo. */
  corpo: V3; raioFuro: number;
  /** Ponta do injetor (na parede do corpo de borboleta, depois do disco), meio dele e o rumo do jato. */
  pontaInjetor: V3; injetor: V3; eixoInjetor: V3;
  caixaFiltro: V3; dimsCaixa: V3;
  /** Tanque detalhado (ficha u41.1, inclinado como na P92): eixo longitudinal e normal do fundo para cima. */
  exTanque: V3; zTanque: V3;
  flange: V3; raioFlange: number; pivoBoia: V3; bracoBoia: number;
  ecu: V3; canister: V3; purga: V3; manopla: V3;
  cabecote: V3; e: V3; f: V3;
}

/** Do referencial dos GLB da injeção (mm, no eixo da borboleta, inclinado com a admissão) para a moto (m). */
export const daInjecao = (corpo: V3, p: P3): V3 => { const [x, y, z] = daGlb(p); return [corpo[0] + x / 1000, corpo[1] - z / 1000, corpo[2] + y / 1000]; };

export function refInjecao(s: Subst = {}): RefInjecao {
  const tr = refTrem(s);
  const fr = referencias(s);
  const K = tr.virabrequim, e = tr.cilindro;
  const f: V3 = [e[2], 0, -e[0]];                                       // perpendicular ao cilindro, para a frente
  const cabecote = soma(K, esc(e, tr.manivela + tr.biela + 0.08));      // centro da caixa do cabeçote (trem de força)
  const inc = valor('injecao.admissao_inclinacao', s), d: V3 = [-Math.cos(inc), 0, Math.sin(inc)];      // do cabeçote para trás e para cima
  const cima: V3 = [d[2], 0, -d[0]];                                    // perpendicular a d, para cima
  const boca = soma(soma(K, esc(e, BOCA_CABECOTE.aoLongo)), esc(f, -BOCA_CABECOTE.atras));
  const corpo = soma(soma(boca, esc(d, DA_BOCA.vao)), esc(cima, -DA_BOCA.abaixo));
  const janela = soma(corpo, esc(d, -(COMPRIMENTO_LUVA + COMPRIMENTO_CORPO / 2)));
  const raioFuro = valor('injecao.borboleta_diametro', s) / 2;
  const pontaInjetor = soma(soma(corpo, esc(d, -DEPOIS_DO_DISCO)), esc(cima, raioFuro));
  const eixoInjetor = unit(esc(soma(d, cima), -1));                     // jato a 45°: para baixo e para o cabeçote
  const injetor = soma(pontaInjetor, esc(eixoInjetor, -PONTA_INJETOR));
  // Caixa do filtro (prancha 19): a boca acompanha o elemento por fora; o eixo do tubo de saída, 59 mm abaixo dela, é o do corpo de borboleta dos GLB (P97).
  const dimsCaixa: V3 = [valor('injecao.elemento_filtro_comprimento', s) - 0.015, valor('injecao.elemento_filtro_largura', s) - 0.013, 0.19];
  const noEixo = (valor('injecao.caixa_filtro_x', s) - corpo[0] + Math.sin(inc) * (dimsCaixa[2] / 2 - 0.059)) / Math.cos(inc), caixaFiltro = soma(soma(corpo, esc(d, -noEixo)), esc(cima, 0.059 - dimsCaixa[2] / 2));   // gira com a admissão (P101)
  // Tanque: o detalhado, no lugar dele na moto (P92). A bomba fica na sede, no fundo; o sensor de nível, na abertura de cima (P98).
  const exTanque: V3 = [Math.cos(INCLINA), 0, -Math.sin(INCLINA)], zTanque: V3 = [-exTanque[2], 0, exTanque[0]], sede = daInjecao(corpo, SEDE);
  const flange = soma(sede, esc(exTanque, (valor('injecao.bomba_x', s) - sede[0]) / exTanque[0]));
  const pivoBoia = daInjecao(corpo, PIVO_SENSOR);
  return {
    janela, d, cima, corpo, raioFuro, pontaInjetor, injetor, eixoInjetor, caixaFiltro, dimsCaixa,
    exTanque, zTanque, flange, raioFlange: valor('injecao.bomba_flange_diametro', s) / 2, pivoBoia, bracoBoia: BRACO / 1000,
    // ECU em pé, presa no lado esquerdo da caixa da bateria; cânister deitado, atravessado na moto, logo atrás da bateria (figuras do chicote da nota
    // de treinamento da FI, p. 31 e 33 impressas; foto do dono).
    ecu: [0.365, 0.06, 0.768],
    canister: [0.185, 0, 0.822],
    purga: soma(corpo, [-0.037, DIREITA * 0.072, -0.013]),
    manopla: soma(fr.guidao, [0, DIREITA * 0.33, 0]),
    cabecote, e, f,
  };
}

/** Ângulo do braço da boia (em volta do y da moto, convenção de girarEmYMoto) para uma fração do tanque cheio. */
export function anguloBoia(r: RefInjecao, fracao: number): number {
  // A boia acompanha a altura da gasolina no tanque desenhado; perto do vazio o braço chega ao fim do curso (uns 70°).
  const alturaBoia = Math.max(-0.94 * r.bracoBoia, (nivelDe(Math.min(1, Math.max(0, fracao)) * 12) - PIVO_NA_MOTO[1]) / 1000);
  return -Math.asin(Math.max(-1, Math.min(1, alturaBoia / r.bracoBoia)));
}

/** As peças da injeção (o contexto, cabeçote, cilindro e tanque, vem do trem de força e do freio dianteiro). */
export function geometriaInjecao(s: Subst = {}): Geometria[] {
  const r = refInjecao(s);
  const g: Geometria[] = [];
  const { d, cima, janela, corpo } = r;
  const R = r.raioFuro;

  // ---------- Caminho do ar ----------
  // Caixa do filtro (prancha 19 da UG2): a caixa de baixo, com o elemento na boca, a tampa com o duto de entrada e, na frente, o tubo de ligação.
  const C = r.caixaFiltro, [cx, cy, cz] = r.dimsCaixa, hElemento = valor('injecao.elemento_filtro_altura', s), frente = esc(d, -1), naCaixa = (x: number, h: number) => soma(soma(C, esc(frente, x)), esc(cima, h));
  const saidaCaixa = naCaixa(cx / 2, cz / 2 - 0.059), fimCorpo = soma(corpo, esc(d, COMPRIMENTO_CORPO / 2));
  g.push({
    id: 'injecao.caixa_filtro_ar', cor: '#3b6fb6', explosao: [-0.2, 0, 0.04], rotulo: soma(C, [0, 0, cz / 2 + 0.05]),
    formas: [
      { tipo: 'caixa', centro: C, ex: frente, dims: [cx, cy, cz] },
      { tipo: 'caixa', centro: naCaixa(0, cz / 2 + 0.0075 - hElemento / 2), ex: frente, dims: [cx + 0.015, cy + 0.013, hElemento] },          // elemento
      { tipo: 'tubo', raio: R + 0.01, pontos: [saidaCaixa, soma(saidaCaixa, esc(frente, 0.012)), soma(fimCorpo, esc(d, 0.008)), soma(fimCorpo, esc(d, 0.004))] },
      { tipo: 'caixa', centro: naCaixa(0, cz / 2 + 0.036), ex: frente, dims: [cx, cy - 0.01, 0.052] },          // tampa
      { tipo: 'tubo', raio: 0.019, pontos: DUTO_AR.map((p) => daInjecao(corpo, p)).reverse() },          // duto de entrada, a partir da tampa
    ],
  });
  // Corpo de borboleta: furo de R, eixo da borboleta paralelo ao y; a polia do cabo fica do lado esquerdo, longe do furo (a mola de retorno vai no meio).
  g.push({
    id: 'injecao.corpo_borboleta', cor: '#b9bec6', explosao: soma(esc(d, 0.12), [0, 0, 0.05]), rotulo: soma(corpo, esc(cima, R + 0.05)),
    formas: [
      { tipo: 'anel', centro: corpo, eixo: d, raioExt: R + 0.008, raioInt: R, espessura: COMPRIMENTO_CORPO, furos: 0 },
      { tipo: 'cilindro', centro: [corpo[0], ESQUERDA * (R + 0.033), corpo[2]], eixo: Y, raio: 0.0175, comprimento: 0.011 },   // polia
      { tipo: 'cilindro', centro: [corpo[0], ESQUERDA * (R + 0.017), corpo[2]], eixo: Y, raio: 0.011, comprimento: 0.018 },  // mola de retorno
      { tipo: 'cilindro', centro: [corpo[0], ESQUERDA * 0.01, corpo[2]], eixo: Y, raio: 0.003, comprimento: 2 * R + 0.058 },                                 // eixo
    ],
  });
  // Borboleta: disco no furo (fechada = de frente para o fluxo); a página gira em volta do eixo, paralelo ao y.
  g.push({
    id: 'injecao.borboleta', cor: '#e0b84a', explosao: soma(esc(d, 0.12), [0, ESQUERDA * 0.1, 0.05]), rotulo: soma(corpo, esc(cima, -R - 0.03)),
    formas: [{ tipo: 'cilindro', centro: corpo, eixo: d, raio: R - 0.0005, comprimento: 0.0015 }],
  });
  // TPS (potenciômetro na ponta direita do eixo), TMAP (em cima e à direita, depois da borboleta), motor de passo (em cima e à esquerda, inclinado como o injetor).
  const tps: V3 = [corpo[0], DIREITA * (R + 0.022), corpo[2] + 0.005];
  g.push({
    id: 'injecao.tps', cor: '#2b2f35', explosao: [0, DIREITA * 0.12, 0.02], rotulo: soma(tps, [0, DIREITA * 0.02, 0.04]),
    formas: [{ tipo: 'caixa', centro: tps, ex: d, dims: [0.032, 0.014, 0.03] }],
  });
  const tmap = soma(soma(soma(corpo, esc(d, -0.016)), esc(cima, R + 0.018)), [0, DIREITA * 0.026, 0]);
  g.push({
    id: 'injecao.tmap', cor: '#35393f', explosao: esc(cima, 0.12), rotulo: soma(tmap, [0, 0, 0.04]),
    formas: [{ tipo: 'caixa', centro: tmap, ex: d, dims: [0.03, 0.022, 0.018] }],
  });
  const passo: V3 = soma(soma(corpo, esc(cima, 0.044)), soma(esc(d, 0.016), [0, ESQUERDA * 0.027, 0]));
  g.push({
    id: 'injecao.motor_passo', cor: '#4a5160', explosao: [0, ESQUERDA * 0.14, 0], rotulo: soma(passo, [0, ESQUERDA * 0.03, 0.04]),
    formas: [{ tipo: 'cilindro', centro: passo, eixo: esc(r.eixoInjetor, -1), raio: 0.014, comprimento: 0.045 }],
  });
  // Luva de borracha entre o corpo de borboleta e o cabeçote (prancha 19, item 3, na carburada).
  g.push({
    id: 'injecao.coletor', cor: '#1f2226', explosao: soma(esc(d, 0.06), [0, 0, -0.04]), rotulo: soma(janela, esc(cima, -0.04)),
    formas: [
      { tipo: 'anel', centro: soma(janela, esc(d, COMPRIMENTO_LUVA / 2)), eixo: d, raioExt: R + 0.01, raioInt: R, espessura: COMPRIMENTO_LUVA, furos: 0 },
      { tipo: 'anel', centro: soma(janela, esc(d, 0.003)), eixo: d, raioExt: R + 0.02, raioInt: R + 0.005, espessura: 0.006, furos: 2 },   // flange no cabeçote
    ],
  });

  // ---------- Caminho da gasolina ----------
  // Módulo da bomba Aisan no fundo do tanque: flange com a junta, corpo da bomba (de rolos) para dentro e o regulador.
  const F = r.flange, zt = r.zTanque, xt = r.exTanque;
  const corpoBomba = soma(F, esc(zt, 0.05));
  g.push({
    id: 'injecao.bomba', cor: '#e8e4d8', explosao: esc(zt, -0.16), rotulo: soma(F, esc(zt, -0.05)),
    formas: [
      { tipo: 'cilindro', centro: F, eixo: zt, raio: r.raioFlange, comprimento: 0.008 },
      { tipo: 'cilindro', centro: corpoBomba, eixo: zt, raio: 0.0136, comprimento: 0.08 },
      { tipo: 'cilindro', centro: soma(soma(F, esc(zt, 0.03)), esc(xt, 0.018)), eixo: zt, raio: 0.008, comprimento: 0.04 },   // regulador de pressão
      { tipo: 'cilindro', centro: soma(soma(F, esc(zt, -0.012)), [0, DIREITA * 0.02, 0]), eixo: zt, raio: 0.004, comprimento: 0.016 },   // saída
      { tipo: 'caixa', centro: soma(soma(F, esc(zt, -0.012)), [0.0, ESQUERDA * 0.022, 0]), ex: xt, dims: [0.022, 0.012, 0.016] },          // conector
    ],
  });
  // Filtro de sucção (tela): bolsa chata no chão do tanque, na ponta de baixo do módulo (Training Notes, p. 52).
  const tela = soma(soma(F, esc(zt, 0.012)), esc(xt, -0.06));
  g.push({
    id: 'injecao.tela_bomba', cor: '#f4f4f4', explosao: soma(esc(zt, -0.1), esc(xt, -0.12)), rotulo: soma(tela, [-0.04, 0, 0.04]),
    formas: [{ tipo: 'caixa', centro: tela, ex: xt, dims: [0.075, 0.05, 0.012] }],
  });
  // Sensor de nível: haste, braço e boia (a página gira o braço com o nível).
  const P = r.pivoBoia;
  const pontaBraco = soma(P, [r.bracoBoia, 0, 0]);
  g.push({
    id: 'injecao.boia', cor: '#c9a640', explosao: [0.0265, 0.0025, 0.243],   // em #MOTO, sobe mais que o tanque e sai pela abertura de cima, na direção dela
    rotulo: soma(P, esc(zt, 0.09)),
    formas: [
      { tipo: 'caixa', centro: soma(P, esc(zt, 0.035)), ex: xt, dims: [0.016, 0.01, 0.085] },          // haste, pendurada na abertura de cima do tanque
      { tipo: 'cilindro', centro: soma(P, [r.bracoBoia / 2, 0, 0]), eixo: [1, 0, 0], raio: 0.002, comprimento: r.bracoBoia },
      { tipo: 'caixa', centro: pontaBraco, ex: [1, 0, 0], dims: [0.027, 0.024, 0.017] },
    ],
  });
  // Mangueira de alta pressão: saída do módulo → filtro em linha → por baixo do tanque → topo do injetor (presilha de engate rápido).
  const linha = MANGUEIRA.map((p) => daInjecao(corpo, p)), ateFiltro = MANGUEIRA_FILTRO.map((p) => daInjecao(corpo, p));
  g.push({
    id: 'injecao.mangueira_combustivel', cor: '#24272c', explosao: [0, ESQUERDA * 0.16, 0.04], rotulo: soma(linha[5], [0, ESQUERDA * 0.03, 0]),
    formas: [{ tipo: 'tubo', raio: 0.004, pontos: linha }, { tipo: 'tubo', raio: 0.004, pontos: ateFiltro }],
  });
  // Filtro em linha (P103): lugar da prancha 41 da UG2, forma da foto do DT171814 da versão anterior; tamanho suposto.
  const filtro = (s: number) => daInjecao(corpo, noFiltro(s)), bico = (a: number, b: number): Geometria['formas'][number] => ({ tipo: 'cilindro', centro: filtro((a + b) / 2), eixo: [1, 0, 0], raio: 0.0062, comprimento: (b - a) / 1000 });
  g.push({
    id: 'injecao.filtro_gasolina', cor: '#d9dce0', explosao: [0, ESQUERDA * 0.16, 0], rotulo: soma(filtro(48), [0, ESQUERDA * 0.04, 0]),
    formas: [{ tipo: 'cilindro', centro: filtro(48), eixo: [1, 0, 0], raio: FILTRO.raio / 1000, comprimento: 0.061 }, bico(0, 17.6), bico(79, 96)],
  });
  // Injetor: solenoide com filtro na entrada; preso no corpo de borboleta, depois do disco; o bico aponta para o cabeçote.
  const ei = r.eixoInjetor;
  g.push({
    id: 'injecao.injetor', cor: '#2f8f6b', explosao: esc(ei, -0.12), rotulo: soma(r.injetor, [0.03, 0, 0.05]),
    formas: [
      { tipo: 'cilindro', centro: r.injetor, eixo: ei, raio: 0.008, comprimento: 0.05 },
      { tipo: 'cilindro', centro: soma(r.injetor, esc(ei, 0.03)), eixo: ei, raio: 0.004, comprimento: 0.012 },   // bico
      { tipo: 'caixa', centro: soma(soma(r.injetor, esc(ei, 0.004)), esc(unit(sub(cima, d)), 0.014)), ex: d, dims: [0.016, 0.014, 0.014] },   // conector
    ],
  });

  // ---------- Comando ----------
  // Cabo do acelerador: manopla direita → pela frente da coluna de direção, cruzando para a esquerda, e por baixo do tanque → polia do corpo de borboleta.
  const polia = daInjecao(corpo, [0, 16, -49.5]);
  g.push({
    id: 'injecao.cabo_acelerador', cor: '#5c6370', explosao: [0.05, ESQUERDA * 0.1, 0.05], rotulo: [0.95, ESQUERDA * 0.03, 0.82],
    formas: [{ tipo: 'tubo', raio: 0.003, pontos: [polia, daInjecao(corpo, [26, 16, -49.5]), ...CAPA_CABO.map((p) => daInjecao(corpo, p)), [0.8, ESQUERDA * 0.08, 0.69], [0.84, ESQUERDA * 0.08, 0.73], [0.93, ESQUERDA * 0.08, 0.745], [1.02, ESQUERDA * 0.07, 0.775], [1.075, ESQUERDA * 0.03, 0.797], [1.085, DIREITA * 0.012, 0.803], [1.06, DIREITA * 0.055, 0.818], [1.015, DIREITA * 0.13, 0.848], soma(r.manopla, [-0.05, 0.03, -0.03]), r.manopla] }],
  });
  // ECU: caixa chata, em pé, com a mesma inclinação da caixa da bateria.
  const incEcu = valor('eletrica.bateria_inclinacao', s), exEcu: V3 = [Math.cos(incEcu), 0, -Math.sin(incEcu)];
  g.push({
    id: 'injecao.ecu', cor: '#1d3c5a', explosao: [0, 0.16, 0], rotulo: soma(r.ecu, [0, 0.03, 0.05]),
    formas: [
      { tipo: 'caixa', centro: r.ecu, ex: exEcu, dims: [0.1, 0.03, 0.08] },
      { tipo: 'caixa', centro: soma(r.ecu, esc(exEcu, 0.055)), ex: exEcu, dims: [0.012, 0.02, 0.05] },   // conector
    ],
  });

  // ---------- EVAP ----------
  // Cânister: carvão ativado; recebe o vapor do tanque pelo conector Y (com o dreno) e o devolve pela válvula de purga.
  const Ca = r.canister;
  const respiro = daInjecao(corpo, noTanque([-198, -68, -70]));   // no ombro de trás do tanque, à direita (suposto: a prancha 41 não mostra o bico)
  g.push({
    id: 'injecao.canister', cor: '#2c2f33', explosao: [-0.14, 0, 0.1], rotulo: soma(Ca, [0, 0, 0.09]),
    formas: [
      { tipo: 'cilindro', centro: Ca, eixo: [0, 1, 0], raio: 0.045, comprimento: 0.12 },
      { tipo: 'tubo', raio: 0.003, pontos: [respiro, soma(respiro, [-0.02, DIREITA * 0.014, -0.02]), [0.48, DIREITA * 0.09, 0.84], soma(Ca, [0.05, DIREITA * 0.09, 0.02]), soma(Ca, [0, DIREITA * 0.06, 0.02])] },   // tanque → Y → cânister
      { tipo: 'cilindro', centro: soma(respiro, [0, DIREITA * 0.002, 0]), eixo: [-0.35, DIREITA * 0.85, -0.35], raio: 0.006, comprimento: 0.022 },   // bico no tanque (suposto)
    ],
  });
  // Válvula de purga (unidirecional) e a mangueira até o corpo de borboleta, depois da borboleta (vácuo da admissão).
  const Pu = r.purga;
  const tomada = soma(soma(corpo, esc(d, -0.024)), esc(cima, -(R + 0.008)));      // por baixo: à direita passa o fio do sensor de temperatura
  g.push({
    id: 'injecao.valvula_purga', cor: '#5b4a8a', explosao: [0, DIREITA * 0.14, 0.04], rotulo: soma(Pu, [0, DIREITA * 0.03, -0.04]),
    formas: [
      { tipo: 'cilindro', centro: Pu, eixo: [1, 0, 0], raio: 0.009, comprimento: 0.03 },
      { tipo: 'tubo', raio: 0.003, pontos: [soma(Ca, [0, 0, 0.06]), soma(Ca, [0.03, 0.01, 0.08]), [0.36, DIREITA * 0.085, 0.82], [0.45, DIREITA * 0.117, 0.725], [0.58, DIREITA * 0.118, 0.63], [0.625, DIREITA * 0.109, 0.606], soma(Pu, [-0.02, 0, 0]), soma(Pu, [-0.015, 0, 0])] },
      { tipo: 'tubo', raio: 0.003, pontos: [soma(Pu, [0.015, 0, 0]), soma(Pu, [0.026, 0.02, -0.024]), soma(tomada, esc(cima, -0.024)), soma(tomada, esc(cima, -0.012)), tomada] },
    ],
  });
  return g;
}

/** Trechos do caminho do ar e da gasolina (a página anima por eles). */
export const CAMINHO_GASOLINA = ['injecao.mangueira_combustivel', 'injecao.filtro_gasolina'];
export { DIREITA as LADO_ACELERADOR, ESQUERDA as LADO_BOIA, COMPRIMENTO_LUVA, COMPRIMENTO_CORPO };
