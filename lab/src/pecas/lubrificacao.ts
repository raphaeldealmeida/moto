// Geometria L1 da lubrificação (P10.3), gerada a partir dos fatos: tela do óleo no fundo da carcaça (entra pela esquerda,
// com a tampa sextavada), bomba trocoidal atrás da embreagem (rotores interno e externo, válvula de alívio embutida e a
// engrenagem tocada pela engrenagem da carcaça da embreagem), filtro de papel embaixo, à direita, com a tampa, as galerias
// (sucção, recalque até o filtro, virabrequim pela tampa da embreagem, subida ao cabeçote e o lado do câmbio), o bico que
// esguicha óleo no pistão e o interruptor de pressão no cabeçote.
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Arranjo: vista explodida e fluxograma do óleo do manual de serviço (cap. 7, p. 7-2, 7-4 e 7-5) e pranchas 3, 11, 12 e 14
// do catálogo de peças. As galerias são furos da carcaça (não são peças de comprar): o desenho só mostra o caminho.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { comY, esc, soma, type Geometria, type V3 } from './freio-d';
import { ANG_BOMBA, CAMINHOS, TELA } from './oleo-viva';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];

// Constantes de arranjo (sem fonte; só posicionam o desenho e não entram em conta nenhuma).
const DIREITA = -1;             // bomba, filtro, tampa da embreagem: lado direito (y < 0), manual 7-4
const ESQUERDA = 1;             // tela: entra pela carcaça esquerda, por baixo (manual 7-2 e 7-5)
const DENTES_ENGRENAGEM = 34;   // dentes desenhados (a prancha 14 não conta)
const LOBOS_ROTOR = 4;          // rotor interno trocoidal: 4 lobos (desenho; o manual só mostra a foto)
const Y_FILTRO = 0.102;         // boca do filtro, do lado direito: anda com a bomba (P135)
const Y_CARCACA = 0.11;         // meia largura da carcaça que o trem de força desenha (0,22 m)
// Rotores, em frações do raio do rotor externo (desenho): o interno tem a ponta dos lobos a 0,55 R (raio primitivo de
// 0,367 R com 4 dentes: ponta = 1,5 × primitivo), o externo é deslocado de 0,06 R e tem o furo a 0,62 R, de modo que o
// interno, encostado de um lado, nunca o atravessa (0,06 + 0,55 < 0,62).
const RAIO_INTERNO = 0.55 / 1.5;
const EXCENTRICIDADE = 0.06;
const FOLGA_EXTERNO = 0.62;

export interface RefOleo {
  /** Centros (no plano da peça) e o lado (sinal de y) de cada grupo. */
  bomba: V3; engrenagem: V3; raioEngrenagem: number; raioRotor: number;
  filtro: V3; raioFiltro: number; comprimentoFiltro: number; tampaFiltro: V3;
  tela: V3; raioTela: number; comprimentoTela: number; tampaTela: V3; sextavado: number;
  interruptor: V3; eixoInterruptor: V3; bico: V3;
  virabrequim: V3; embreagem: V3; cabecote: V3; e: V3; f: V3;
}

export function refOleo(s: Subst = {}): RefOleo {
  const tr = refTrem(s);
  const K = tr.virabrequim, I = tr.eixoEntrada, e = tr.cilindro;
  const f: V3 = [e[2], 0, -e[0]];                         // perpendicular ao cilindro, para a frente
  // Engrenagem da carcaça da embreagem (primária movida) e a engrenagem da bomba engrenada nela.
  const zpm = valor('trans.z_primaria_motora', s), zpv = valor('trans.z_primaria_movida', s);
  const rpv = (tr.distPrimaria * zpv) / (zpm + zpv);
  const raioEngrenagem = valor('oleo.bomba_engrenagem_diametro', s) / 2;
  const d = rpv + raioEngrenagem;
  const engrenagem: V3 = [I[0] + d * Math.cos(ANG_BOMBA), tr.yPrimaria, I[2] + d * Math.sin(ANG_BOMBA)];
  const bomba = comY(engrenagem, tr.yPrimaria - DIREITA * 0.022);      // corpo por dentro da engrenagem
  const raioFiltro = valor('oleo.filtro_diametro', s) / 2;
  const comprimentoFiltro = valor('oleo.filtro_comprimento', s);
  // Filtro: embaixo, à frente do virabrequim e sob a bomba d'água; o elemento entra de fora para dentro.
  const filtroXZ: V3 = [engrenagem[0] + 0.09, 0, engrenagem[2]];   // 90 mm à frente da bomba, como nas malhas (ref/blender/oleo_ug2.py)
  const filtro = comY(filtroXZ, DIREITA * (Y_FILTRO - comprimentoFiltro / 2));
  const tampaFiltro = comY(filtroXZ, DIREITA * (Y_FILTRO + 0.006));
  const raioTela = valor('oleo.tela_diametro', s) / 2;
  const comprimentoTela = valor('oleo.tela_comprimento', s);
  // Tela: no fundo do motor, à frente e abaixo do tambor seletor do câmbio. Foto de lado do motor no manual de serviço da FI ABS (p. 89; versão anterior,
  // painel de antes do TFT): a boca da tela fica a uns 90 mm do tambor, e a prancha 11 da UG2 a mostra entrando por baixo de tudo. O ponto é suposição, ±25 mm (P106).
  const telaXZ: V3 = [engrenagem[0] + TELA[0] / 1000, 0, engrenagem[2] + TELA[1] / 1000];
  const tela = comY(telaXZ, ESQUERDA * (Y_CARCACA - comprimentoTela / 2));
  const tampaTela = comY(telaXZ, ESQUERDA * (Y_CARCACA + 0.008));
  // Cabeçote: o mesmo centro que o trem de força e o arrefecimento desenham. O interruptor fica atrás, no alto
  // (para medir a pressão no lugar dele o manual manda tirar o tanque e a caixa do filtro de ar, p. 7-13).
  const cabecote = soma(K, esc(e, tr.manivela + tr.biela + 0.08));
  const eixoInterruptor = esc(f, -1);
  const interruptor = comY(soma(soma(cabecote, esc(f, -0.075 - 0.012)), esc(e, 0.015)), -DIREITA * 0.0635);      // para a esquerda, livre do suporte do cabo do acelerador (P116)
  const bico = comY(soma(soma(K, esc(e, tr.manivela + 0.035)), esc(f, -0.04)), ESQUERDA * 0.03);
  return {
    bomba, engrenagem, raioEngrenagem, raioRotor: valor('oleo.bomba_rotor_diametro', s) / 2,
    filtro, raioFiltro, comprimentoFiltro, tampaFiltro,
    tela, raioTela, comprimentoTela, tampaTela, sextavado: valor('oleo.tampa_tela_sextavado', s),
    interruptor, eixoInterruptor, bico, virabrequim: K, embreagem: I, cabecote, e, f,
  };
}

/** As peças da lubrificação (o contexto, carcaça, cilindro, virabrequim e embreagem, vem do trem de força). */
export function geometriaOleo(s: Subst = {}): Geometria[] {
  const r = refOleo(s);
  const { e, f } = r;
  const Yd: V3 = [0, DIREITA, 0], Ye: V3 = [0, ESQUERDA, 0];
  const g: Geometria[] = [];

  // Tela (filtro de malha): cilindro vazado de malha, com o anel O na boca; a tampa sextavada (18 mm) fecha por fora.
  g.push({
    id: 'oleo.tela', cor: '#8c6d3f', explosao: esc(Ye, 0.22), rotulo: soma(r.tela, [0, 0, -0.06]),
    formas: [
      { tipo: 'anel', centro: r.tela, eixo: Y, raioExt: r.raioTela, raioInt: r.raioTela - 0.002, espessura: r.comprimentoTela, furos: 0 },
      { tipo: 'toro', centro: comY(r.tela, r.tela[1] + ESQUERDA * (r.comprimentoTela / 2 - 0.004)), eixo: Y, raio: r.raioTela + 0.001, secao: 0.002 },
    ],
  });
  g.push({
    id: 'oleo.tampa_tela', cor: '#7d8590', explosao: esc(Ye, 0.32), rotulo: soma(r.tampaTela, [0, ESQUERDA * 0.02, -0.04]),
    formas: [
      { tipo: 'engrenagem', centro: comY(r.tampaTela, r.tampaTela[1] + ESQUERDA * 0.004), eixo: Y, raio: r.sextavado / 2, dentes: 6, largura: 0.01 },
      { tipo: 'cilindro', centro: r.tampaTela, eixo: Y, raio: r.raioTela + 0.004, comprimento: 0.005 },
    ],
  });

  // Bomba trocoidal: corpo, rotor externo (anel) e interno (lobos); a válvula de alívio, embutida, é peça à parte no desenho.
  const B = r.bomba;
  const rot = centrosRotores(r);
  g.push({
    id: 'oleo.bomba', cor: '#4f7fb8', explosao: esc(Yd, 0.2), rotulo: soma(B, [-0.03, DIREITA * 0.03, -0.05]),
    formas: [
      { tipo: 'cilindro', centro: B, eixo: Y, raio: r.raioRotor + 0.008, comprimento: 0.02 },
      // Rotor externo: um lobo a mais que o interno, com o centro deslocado (excêntrico) do eixo da bomba; os furos só
      // deixam ver o giro. O vão entre os dois rotores é a câmara que leva o óleo da sucção ao recalque.
      { tipo: 'anel', centro: rot.externo, eixo: Y, raioExt: r.raioRotor, raioInt: r.raioRotor * FOLGA_EXTERNO, espessura: 0.008, furos: LOBOS_ROTOR + 1 },
      // Rotor interno: no eixo da bomba (o mesmo da engrenagem), 4 lobos.
      { tipo: 'engrenagem', centro: rot.interno, eixo: Y, raio: r.raioRotor * RAIO_INTERNO, dentes: LOBOS_ROTOR, largura: 0.008 },
      { tipo: 'caixa', centro: soma(B, [0.03, 0, 0.012]), ex: [1, 0, 0], dims: [0.035, 0.016, 0.022] },   // braço com a válvula
    ],
  });
  g.push({
    id: 'oleo.valvula_alivio', cor: '#c9a227', explosao: soma(esc(Yd, 0.12), [0.06, 0, 0]), rotulo: soma(B, [0.06, 0, 0.04]),
    formas: [
      { tipo: 'cilindro', centro: soma(B, [0.032, 0, 0.012]), eixo: [1, 0, 0], raio: 0.005, comprimento: 0.014 },          // pistão (a página o move)
      { tipo: 'toro', centro: soma(B, [0.042, 0, 0.012]), eixo: [1, 0, 0], raio: 0.004, secao: 0.0012 },                // mola
    ],
  });
  g.push({
    id: 'oleo.engrenagem_bomba', cor: '#b8a23a', explosao: esc(Yd, 0.3), rotulo: soma(r.engrenagem, [0, DIREITA * 0.02, -r.raioEngrenagem - 0.03]),
    formas: [
      { tipo: 'engrenagem', centro: r.engrenagem, eixo: Y, raio: r.raioEngrenagem, dentes: DENTES_ENGRENAGEM, largura: 0.008, furo: 0.005 },
      { tipo: 'cilindro', centro: comY(r.engrenagem, (r.engrenagem[1] + B[1]) / 2), eixo: Y, raio: 0.005, comprimento: Math.abs(r.engrenagem[1] - B[1]) },
    ],
  });

  // Filtro de papel (cartucho) e a tampa com o anel O e os 2 parafusos.
  g.push({
    id: 'oleo.filtro', cor: '#e2d6a8', explosao: esc(Yd, 0.2), rotulo: soma(r.filtro, [0, 0, -0.05]),
    formas: [
      { tipo: 'anel', centro: r.filtro, eixo: Y, raioExt: r.raioFiltro, raioInt: r.raioFiltro * 0.45, espessura: r.comprimentoFiltro, furos: 0 },
      { tipo: 'cilindro', centro: comY(r.filtro, r.filtro[1] + DIREITA * (r.comprimentoFiltro / 2 - 0.001)), eixo: Y, raio: r.raioFiltro, comprimento: 0.002 },   // tampa do cartucho, dentro dos 69 mm
    ],
  });
  g.push({
    id: 'oleo.tampa_filtro', cor: '#9aa3ad', explosao: esc(Yd, 0.32), rotulo: soma(r.tampaFiltro, [0.03, DIREITA * 0.02, -0.04]),
    formas: [
      { tipo: 'cilindro', centro: r.tampaFiltro, eixo: Y, raio: r.raioFiltro + 0.008, comprimento: 0.012 },
      { tipo: 'caixa', centro: r.tampaFiltro, ex: [1, 0, 0], dims: [2 * r.raioFiltro + 0.04, 0.008, 0.016] },            // orelhas dos 2 parafusos
      { tipo: 'toro', centro: comY(r.tampaFiltro, r.tampaFiltro[1] - DIREITA * 0.006), eixo: Y, raio: r.raioFiltro + 0.003, secao: 0.0015 },
    ],
  });

  // Galerias (furos da carcaça, do cilindro e do cabeçote): só o caminho do óleo.
  // Caminho suposto, entre as pontas certas, livre do tambor, dos garfos, do virabrequim e das engrenagens (P106). Os dois primeiros são os das malhas da página do óleo.
  const rg = 0.004;
  const daMalha = ([x, y, z]: readonly number[]): V3 => [r.engrenagem[0] + x / 1000, r.engrenagem[1] + DIREITA * (z - 27.5) / 1000, r.engrenagem[2] + y / 1000];
  const fimTela = comY(r.tela, ESQUERDA * (Y_CARCACA - r.comprimentoTela));
  g.push({
    id: 'oleo.galeria_succao', cor: '#6b4a1e', explosao: [0, 0, -0.08], rotulo: soma(esc(soma(fimTela, B), 0.5), [0, 0, -0.05]),
    formas: [{ tipo: 'tubo', raio: 0.0032, pontos: [fimTela, ...CAMINHOS.puxa.p.slice(1, -1).map(daMalha), B] }],
  });
  const dentroFiltro = comY(r.filtro, DIREITA * (Y_FILTRO - r.comprimentoFiltro));
  g.push({
    id: 'oleo.galeria_recalque', cor: '#a0522d', explosao: [0, 0, -0.12], rotulo: soma(esc(soma(B, dentroFiltro), 0.5), [0, 0, 0.05]),
    formas: [{ tipo: 'tubo', raio: 0.0025, pontos: [...CAMINHOS.empurra.p.slice(0, -1).map(daMalha), daMalha([67.4, 0, -9.5])] }],
  });
  // Pelo centro do filtro até a tampa da embreagem, que leva o óleo à ponta do virabrequim (manual 7-4, e → f): o canal corre dentro da parede da tampa, por fora da embreagem.
  const yTampa = DIREITA * 0.1241;
  const pontaVira = comY(r.virabrequim, DIREITA * 0.088);
  g.push({
    id: 'oleo.galeria_virabrequim', cor: '#a0522d', explosao: soma(esc(Yd, 0.1), [0, 0, 0.04]), rotulo: soma(pontaVira, [0.04, DIREITA * 0.03, 0.03]),
    formas: [{ tipo: 'tubo', raio: rg, pontos: [comY(r.filtro, DIREITA * (Y_FILTRO - 0.004)), comY(soma(r.filtro, [0.002, 0, 0.004]), DIREITA * 0.1174), comY(soma(r.filtro, [-0.012, 0, 0.03]), yTampa), comY(soma(r.virabrequim, [-0.003, 0, -0.02]), yTampa), comY(r.virabrequim, DIREITA * 0.1184), pontaVira] }],
  });
  // Da boca do filtro, sobe entre o virabrequim e o câmbio e pelo cilindro (ao lado da camisa) até o cabeçote: comando de válvulas e o interruptor (7-4, g).
  const base = comY(soma(soma(r.virabrequim, esc(e, 0.05)), esc(f, -0.06)), DIREITA * 0.045);
  // O filtro fica à frente do virabrequim: o canal volta por baixo dele antes de subir (P135).
  const atras = (x: number, y: number, z: number) => comY(soma(r.filtro, [-0.0686 + x, 0, z]), y);
  const noCilindro = (alto: number, y: number): V3 => comY(soma(soma(r.virabrequim, esc(e, alto)), esc(f, -0.06)), y);
  const alto = comY(soma(r.cabecote, esc(f, -0.06)), ESQUERDA * 0.03);
  g.push({
    id: 'oleo.galeria_cabecote', cor: '#a0522d', explosao: soma(esc(e, 0.12), esc(f, -0.08)), rotulo: soma(esc(soma(base, alto), 0.5), soma(esc(f, -0.05), [0, DIREITA * 0.03, 0])),
    formas: [{ tipo: 'tubo', raio: rg, pontos: [comY(r.filtro, DIREITA * 0.0315), comY(soma(r.filtro, [-0.002, 0, 0.012]), DIREITA * 0.026), comY(soma(r.filtro, [-0.02, 0, 0.0195]), DIREITA * 0.028), atras(0.012, DIREITA * 0.036, 0.022), atras(-0.002, DIREITA * 0.034, 0.034), atras(-0.0145, DIREITA * 0.045, 0.062), atras(-0.023, DIREITA * 0.045, 0.102), base, noCilindro(0.075, DIREITA * 0.03), noCilindro(0.112, DIREITA * 0.026), noCilindro(0.135, ESQUERDA * 0.001), noCilindro(0.16, ESQUERDA * 0.022), alto, comY(soma(r.interruptor, esc(r.eixoInterruptor, -0.02)), r.interruptor[1]), soma(r.interruptor, esc(r.eixoInterruptor, -0.006))] }],
  });
  // Lado esquerdo: da boca do filtro, passa à frente do tambor seletor e sobe entre ele e o virabrequim até os eixos do câmbio e o bico do pistão (7-5, h → i → j).
  const yCambio = ESQUERDA * 0.067;
  const travessia = atras(0.002, ESQUERDA * 0.058, 0.037);
  g.push({
    id: 'oleo.galeria_cambio', cor: '#a0522d', explosao: esc(Ye, 0.14), rotulo: soma(comY(r.embreagem, yCambio), [0, 0, -0.05]),
    formas: [{ tipo: 'tubo', raio: rg, pontos: [comY(r.filtro, DIREITA * 0.033), comY(soma(r.filtro, [-0.006, 0, 0.012]), DIREITA * 0.018), atras(0.03, DIREITA * 0.002, 0.016), atras(0.006, ESQUERDA * 0.03, 0.022), travessia, comY(soma(r.embreagem, [0.03, 0, -0.03]), yCambio), comY(r.embreagem, yCambio)] }],
  });
  // Bico (jet) que esguicha óleo por baixo do pistão, alimentado pela galeria do câmbio.
  g.push({
    id: 'oleo.bico_pistao', cor: '#3c8f5a', explosao: soma(esc(e, -0.05), esc(Ye, 0.12)), rotulo: soma(r.bico, soma(esc(f, -0.05), [0, 0, 0.02])),
    formas: [
      { tipo: 'cilindro', centro: r.bico, eixo: e, raio: 0.0035, comprimento: 0.014 },
      { tipo: 'tubo', raio: 0.0025, pontos: [travessia, comY(soma(travessia, [-0.012, 0, 0.06]), ESQUERDA * 0.059), comY(soma(r.bico, esc(e, -0.03)), ESQUERDA * 0.056), soma(r.bico, esc(e, -0.007))] },
    ],
  });

  // Interruptor de pressão, rosqueado no cabeçote (prancha 3, item 14), com o terminal do fio para fora.
  const S = r.interruptor, n = r.eixoInterruptor;
  g.push({
    id: 'oleo.interruptor', cor: '#d6402e', explosao: esc(n, 0.12), rotulo: soma(S, soma(esc(n, 0.05), [0, 0, 0.04])),
    formas: [
      { tipo: 'cilindro', centro: S, eixo: n, raio: 0.005, comprimento: 0.012 },                                       // rosca PT 1/8
      { tipo: 'engrenagem', centro: soma(S, esc(n, 0.01)), eixo: n, raio: 0.0095, dentes: 6, largura: 0.008 },          // sextavado
      { tipo: 'cilindro', centro: soma(S, esc(n, 0.02)), eixo: n, raio: 0.0075, comprimento: 0.012 },                 // corpo do contato
      { tipo: 'cilindro', centro: soma(S, esc(n, 0.029)), eixo: n, raio: 0.002, comprimento: 0.006 },                 // terminal
    ],
  });
  return g;
}

/** Centros dos rotores: o interno no eixo da bomba (e da engrenagem); o externo deslocado para baixo (excêntrico). */
export function centrosRotores(r: RefOleo): { interno: V3; externo: V3; excentricidade: number } {
  const interno = comY(r.bomba, r.bomba[1] + DIREITA * 0.011);
  const excentricidade = EXCENTRICIDADE * r.raioRotor;
  return { interno, externo: soma(interno, [0, 0, -excentricidade]), excentricidade };
}

/** Galerias em ordem do caminho do óleo (a página anima o óleo por elas). */
export const CAMINHO_OLEO = ['oleo.galeria_succao', 'oleo.galeria_recalque', 'oleo.galeria_virabrequim', 'oleo.galeria_cabecote', 'oleo.galeria_cambio'];
/** Índices das formas da bomba que giram: [rotor externo, rotor interno]. */
export const FORMAS_ROTORES = [1, 2];
/** Lobos do rotor interno; o externo tem um a mais e gira a LOBOS/(LOBOS + 1) da velocidade do interno, no mesmo sentido. */
export { LOBOS_ROTOR };
export { DIREITA as LADO_BOMBA, ESQUERDA as LADO_TELA };
