// Geometria L1 do arrefecimento (P10.2), gerada a partir dos fatos: radiador com a tampa de pressão, ventoinha atrás do
// núcleo, termostato e a tampa dele no alto do cabeçote, sensor de temperatura, bomba d'água no lado direito (eixo do
// balanceador), tubo em T, mangueiras (quente, fria e derivação) e o reservatório de expansão com a mangueira de alívio.
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Arranjo: fluxograma do líquido e vista explodida do manual de serviço (cap. 4, p. 4-2 e 4-4), pranchas 3, 13 e 15 do
// catálogo de peças. As cotas que os manuais não dão (tamanho e posição do radiador, ventoinha) são suposições com faixa.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { comY, esc, soma, sub, unit, type Forma, type Geometria, type V3 } from './freio-d';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];

// Constantes de arranjo (sem fonte; só posicionam o desenho e não entram em conta nenhuma).
/** Do virabrequim ao eixo da bomba (m: à frente, para a direita, acima), pelos cinco parafusos da tampa dela em quatro fotos do giro da UG2 (P112, ref/blender/medir_bomba_mestre.py); ±3 mm de lado e ±6 na largura. */
export const DA_BOMBA = { frente: 0.0674, direita: 0.053, acima: -0.007 };
/** Quanto a boca da tampa fica mais para fora que o plano da bomba (m), pelo tubo nas mesmas fotos. */
const BOCA_BOMBA = 0.036;
const LADO_BOMBA = -1;      // a bomba fica do lado direito (y < 0), junto da tampa da embreagem (manual 4-9, fotos)
const N_PAS = 5;            // pás da ventoinha desenhadas (o manual não conta as pás)
const PASSO_PA = 0.5;       // rad: inclinação das pás

export interface RefArref {
  lado: number;
  /** Centro do núcleo do radiador, normal para a frente (n), direção "para cima" no plano do núcleo (w). */
  radiador: V3; n: V3; w: V3; largura: number; altura: number; espessura: number;
  ventoinha: V3; raioVentoinha: number;
  /** Cabeçote: centro, eixo do cilindro (e) e a direção para a frente, perpendicular ao cilindro (f). */
  cabecote: V3; e: V3; f: V3;
  termostato: V3; saidaTermostato: V3; derivacao: V3; sensor: V3;
  entradaRadiador: V3; saidaRadiador: V3; gargalo: V3;
  bomba: V3; entradaBomba: V3; juncaoT: V3;
  reservatorio: V3; dimsReservatorio: V3;
  raioMangueira: number; cursoTermostato: number;
}

export function refArref(s: Subst = {}): RefArref {
  const tr = refTrem(s);
  const lado = LADO_BOMBA;
  const a = valor('arrefecimento.radiador_inclinacao', s);
  // Negativa: o topo do núcleo pende para a frente, e a face olha para a frente e para baixo (nota de treinamento da FI USD, p. 45; P99).
  const n: V3 = [Math.cos(a), 0, Math.sin(a)];              // normal do núcleo, para a frente
  const wTopo: V3 = [-Math.sin(a), 0, Math.cos(a)];         // no plano do núcleo, para cima (e para a frente)
  const radiador: V3 = [valor('arrefecimento.radiador_x', s), 0, valor('arrefecimento.radiador_z', s)];
  const largura = valor('arrefecimento.radiador_largura', s);
  const altura = valor('arrefecimento.radiador_altura', s);
  const espessura = valor('arrefecimento.radiador_espessura', s);
  const raioVentoinha = valor('arrefecimento.ventoinha_diametro', s) / 2;
  const K = tr.virabrequim, e = tr.cilindro;
  const f: V3 = [e[2], 0, -e[0]];                           // perpendicular ao cilindro, para a frente
  // Mesmo centro do cabeçote que o trem de força desenha (caixa de 0,15 × 0,2 × 0,09 m).
  const cabecote = soma(K, esc(e, tr.manivela + tr.biela + 0.08));
  const topo = soma(cabecote, esc(e, 0.045));
  // Embutido no alto do cabeçote, do lado da frente e à direita da saída do escape (P106): manual de serviço da carburada, p. 4-15 e 7-4, e pranchas 2 e 20 da UG2. A distância do meio é suposição.
  const yTermostato = lado * 0.044;
  const termostato = comY(soma(soma(topo, esc(f, 0.035)), esc(e, -0.012)), yTermostato);
  const saidaTermostato = comY(soma(soma(topo, esc(e, 0.02)), esc(f, 0.075)), yTermostato);
  const yTanque = largura / 2 + 0.015;
  const meiaAltura = altura / 2 - 0.03;
  const bomba: V3 = comY(soma(K, [DA_BOMBA.frente, 0, DA_BOMBA.acima]), lado * DA_BOMBA.direita);
  const entradaBomba = soma(bomba, [0.049, lado * BOCA_BOMBA, 0]);
  const dimsReservatorio: V3 = [0.09, 0.035, 0.12];
  return {
    lado, radiador, n, w: wTopo, largura, altura, espessura,
    ventoinha: soma(radiador, esc(n, -(espessura / 2 + 0.028))), raioVentoinha,
    cabecote, e, f, termostato, saidaTermostato,
    derivacao: comY(soma(soma(cabecote, esc(f, 0.075)), esc(e, 0.01)), lado * 0.044),
    // Face de trás do cabeçote, ao lado direito da boca da admissão e um pouco abaixo dela (P102). A face está a 66 mm do meio, como no cabeçote detalhado.
    sensor: comY(soma(soma(cabecote, esc(f, -0.0663)), esc(e, BOCA_ADMISSAO - DA_BOCA.abaixo)), lado * DA_BOCA.direita),
    entradaRadiador: comY(soma(soma(radiador, esc(wTopo, meiaAltura)), esc(n, -(espessura / 2 + 0.02))), -lado * yTanque),
    saidaRadiador: comY(soma(soma(radiador, esc(wTopo, -meiaAltura)), esc(n, -(espessura / 2 + 0.02))), lado * yTanque),
    gargalo: comY(soma(radiador, esc(wTopo, altura / 2 + 0.02)), lado * yTanque),
    bomba, entradaBomba, juncaoT: soma(entradaBomba, [0.036, 0, 0.02]),
    reservatorio: comY(soma(radiador, [-0.08, 0, 0.0]), lado * (largura / 2 + 0.05)), dimsReservatorio,
    raioMangueira: valor('arrefecimento.mangueira_diametro', s) / 2,
    cursoTermostato: valor('arrefecimento.termostato_curso', s),
  };
}

/** Sensor de temperatura: distância ao eixo da boca da admissão, na face de trás do cabeçote (m). Lado pela prancha 2 da UG2 (item 7); as duas medidas são supostas (± 10 mm).
 *  As mesmas estão em ref/blender/inj_ug2.py (SENSOR), para a página da injeção. */
export const DA_BOCA = { abaixo: 0.021, direita: 0.032 };
/** Altura do eixo da boca da admissão no cabeçote detalhado (ref/blender/valv_ug2.py), a partir do meio dele, ao longo do cilindro (m). */
const BOCA_ADMISSAO = -0.019;
/** Fio do sensor, do conector dele à central: ramo do chicote (pecas/eletrica.ts). Sobe pelo lado direito, junto ao quadro (manual de serviço, p. 17-12); o resto é suposto. */
export const fioDoSensor = (r: RefArref): V3[] => [soma(r.sensor, esc(r.f, -0.033)), soma(r.sensor, [-0.041, -0.032, 0.022]), soma(r.sensor, [-0.041, -0.049, 0.052]), [0.672, -0.086, 0.64], [0.652, -0.0875, 0.68], [0.62, -0.0865, 0.72], [0.54, -0.091, 0.745], [0.487, -0.074, 0.762], [0.467, 0, 0.767], [0.446, 0.05, 0.768], [0.427, 0.06, 0.768]];

/** As peças do arrefecimento (o contexto, cilindro e carcaça, vem do trem de força; a roda dianteira, do freio). */
export function geometriaArref(s: Subst = {}): Geometria[] {
  const r = refArref(s);
  const { radiador: Rc, n, w, lado, e, f } = r;
  const Yl: V3 = [0, lado, 0];
  const rm = r.raioMangueira;
  const g: Geometria[] = [];
  const yTanque = r.largura / 2 + 0.015;

  // Radiador: núcleo de aletas, dois tanques laterais e os bicos (entrada em cima à esquerda, saída embaixo à direita).
  g.push({
    id: 'arref.radiador', cor: '#9aa3ad', explosao: [0.18, 0, 0.02], rotulo: soma(Rc, esc(n, 0.06)),
    formas: [
      { tipo: 'caixa', centro: Rc, ex: n, dims: [r.espessura, r.largura, r.altura] },
      { tipo: 'caixa', centro: comY(Rc, yTanque), ex: n, dims: [r.espessura + 0.012, 0.03, r.altura + 0.02] },
      { tipo: 'caixa', centro: comY(Rc, -yTanque), ex: n, dims: [r.espessura + 0.012, 0.03, r.altura + 0.02] },
      { tipo: 'cilindro', centro: soma(r.entradaRadiador, esc(n, 0.008)), eixo: n, raio: rm, comprimento: 0.03 },
      { tipo: 'cilindro', centro: soma(r.saidaRadiador, esc(n, 0.008)), eixo: n, raio: rm, comprimento: 0.03 },
      { tipo: 'cilindro', centro: soma(r.gargalo, esc(w, -0.012)), eixo: w, raio: 0.014, comprimento: 0.02 },   // gargalo de enchimento
    ],
  });
  // Tampa de pressão (alivia a 137 kPa para o reservatório).
  g.push({
    id: 'arref.tampa', cor: '#c9a227', explosao: [0.18, 0, 0.14], rotulo: soma(r.gargalo, [0.02, 0, 0.05]),
    formas: [
      { tipo: 'cilindro', centro: r.gargalo, eixo: w, raio: 0.02, comprimento: 0.012 },
      { tipo: 'caixa', centro: soma(r.gargalo, esc(w, 0.009)), ex: n, dims: [0.03, 0.006, 0.008] },
    ],
  });
  // Ventoinha atrás do núcleo: pás inclinadas (discos achatados), cubo do motor e, por último, a moldura (não gira).
  const C = r.ventoinha;
  const pas: Forma[] = Array.from({ length: N_PAS }, (_, i) => {
    const ang = (i * 2 * Math.PI) / N_PAS;
    const radial = unit(soma(esc(w, Math.cos(ang)), esc(Y, Math.sin(ang))));
    const tang = unit(soma(esc(w, -Math.sin(ang)), esc(Y, Math.cos(ang))));
    const rPa = (r.raioVentoinha - 0.025) / 2;
    return {
      tipo: 'cilindro', centro: soma(C, esc(radial, 0.025 + rPa)), eixo: unit(soma(esc(n, Math.cos(PASSO_PA)), esc(tang, Math.sin(PASSO_PA)))),
      raio: rPa, comprimento: 0.003,
    } as Forma;
  });
  g.push({
    id: 'arref.ventoinha', cor: '#2a2d33', explosao: [0.05, 0, 0.2], rotulo: soma(C, [-0.05, 0, r.raioVentoinha + 0.08]),
    formas: [
      ...pas,
      { tipo: 'cilindro', centro: soma(C, esc(n, -0.012)), eixo: n, raio: 0.028, comprimento: 0.035 },
      { tipo: 'anel', centro: C, eixo: n, raioExt: r.raioVentoinha + 0.012, raioInt: r.raioVentoinha + 0.004, espessura: 0.03 },
    ],
  });

  // Termostato embutido no alto do cabeçote: corpo, mola e, por último, a válvula (a página a levanta com a temperatura).
  const T = r.termostato;
  g.push({
    id: 'arref.termostato', cor: '#b87333', explosao: esc(e, 0.2), rotulo: soma(T, soma(esc(e, 0.05), esc(f, -0.05))),
    formas: [
      { tipo: 'cilindro', centro: T, eixo: e, raio: 0.017, comprimento: 0.03 },
      { tipo: 'toro', centro: soma(T, esc(e, 0.016)), eixo: e, raio: 0.019, secao: 0.002 },
      { tipo: 'cilindro', centro: soma(T, esc(e, 0.017)), eixo: e, raio: 0.012, comprimento: 0.003 },
    ],
  });
  // Tampa do termostato com o bico de saída virado para a frente (para o radiador).
  const topoTampa = soma(T, esc(e, 0.03));
  const bico = unit(sub(r.saidaTermostato, topoTampa));
  g.push({
    id: 'arref.tampa_termostato', cor: '#7d8590', explosao: esc(e, 0.3), rotulo: soma(topoTampa, esc(e, 0.06)),
    formas: [
      { tipo: 'cilindro', centro: topoTampa, eixo: e, raio: 0.022, comprimento: 0.022 },
      { tipo: 'caixa', centro: soma(topoTampa, esc(e, -0.01)), ex: f, dims: [0.06, 0.03, 0.006] },              // flange com os 2 parafusos
      { tipo: 'cilindro', centro: soma(topoTampa, esc(bico, 0.03)), eixo: bico, raio: rm, comprimento: 0.045 },
    ],
  });
  // Sensor de temperatura do líquido, rosqueado na face de trás do cabeçote, à direita da boca da admissão: prancha 2 da UG2, item 7, e manual de
  // serviço p. 4-18, 5-22 e 17-12 (PDF p. 112, 134 e 396). Sextavado de 18 mm (a chave de caixa da p. 4-18); o resto pela foto do JG351400, suposto.
  const atras = (d: number): V3 => soma(r.sensor, esc(f, -d));
  g.push({
    id: 'arref.sensor_temperatura', cor: '#3c8f5a', explosao: soma(esc(f, -0.06), [0, lado * 0.1, 0]), rotulo: soma(atras(0.03), [-0.01, lado * 0.03, -0.03]),
    formas: [
      { tipo: 'cilindro', centro: atras(0.003), eixo: f, raio: 0.0098, comprimento: 0.006 },
      { tipo: 'cilindro', centro: atras(0.0195), eixo: f, raio: 0.0085, comprimento: 0.027 },
    ],
  });

  // Mangueira quente: do bico do termostato até a entrada do radiador (em cima, à esquerda).
  const fimBico = soma(topoTampa, esc(bico, 0.052));
  g.push({
    id: 'arref.mangueira_termostato_radiador', cor: '#1d1f22', explosao: [0.08, 0, 0.12], rotulo: soma(esc(soma(fimBico, r.entradaRadiador), 0.5), [-0.02, 0, 0.11]),
    formas: [{
      tipo: 'tubo', raio: rm, pontos: [
        fimBico, soma(fimBico, esc(bico, 0.03)), comY(soma(esc(soma(fimBico, r.entradaRadiador), 0.5), [0.05, 0, 0.012]), r.entradaRadiador[1] * 0.5),
        soma(r.entradaRadiador, esc(n, -0.04)), soma(r.entradaRadiador, esc(n, -0.007)),
      ],
    }],
  });
  // Mangueira fria: da saída do radiador (embaixo, à direita) até o tubo em T.
  g.push({
    id: 'arref.mangueira_radiador_t', cor: '#1d1f22', explosao: [0.1, lado * 0.06, -0.06], rotulo: soma(esc(soma(r.saidaRadiador, r.juncaoT), 0.5), [0.04, lado * 0.03, 0]),
    formas: [{
      tipo: 'tubo', raio: rm, pontos: [
        soma(r.saidaRadiador, esc(n, -0.007)), soma(r.saidaRadiador, esc(n, -0.03)),
        soma(r.juncaoT, [0.01, 0, 0.05]), soma(r.juncaoT, [0, 0, 0.025]),
      ],
    }],
  });
  // Tubo em T (metálico): da junção até a entrada da bomba; o ramo de cima recebe a derivação.
  g.push({
    id: 'arref.tubo_t', cor: '#b9c0c8', explosao: [0.06, lado * 0.12, -0.08], rotulo: soma(r.juncaoT, [0.05, lado * 0.03, -0.02]),
    formas: [
      { tipo: 'tubo', raio: rm * 0.85, pontos: [soma(r.juncaoT, [0, 0, 0.025]), r.juncaoT, soma(r.juncaoT, [-0.012, 0, -0.014]), soma(r.entradaBomba, [0.008, 0, 0]), r.entradaBomba] },
      { tipo: 'cilindro', centro: soma(r.juncaoT, [0.012, 0, 0]), eixo: [1, 0, 0], raio: rm * 0.6, comprimento: 0.03 },   // ramo da derivação
    ],
  });
  // Derivação (by-pass): do cabeçote, antes da válvula, até o T. Com o termostato fechado, o líquido só circula por aqui.
  g.push({
    id: 'arref.mangueira_derivacao', cor: '#2b2b2b', explosao: [0.02, lado * 0.1, 0.03], rotulo: soma(r.derivacao, [0.03, lado * 0.04, -0.06]),
    formas: [{
      tipo: 'tubo', raio: rm * 0.6, pontos: [
        r.derivacao, soma(r.derivacao, esc(f, 0.03)), comY(soma(esc(soma(r.derivacao, r.juncaoT), 0.5), [0.03, 0, 0]), lado * 0.06),
        soma(r.juncaoT, [0.05, lado * -0.01, 0.01]), soma(r.juncaoT, [0.027, 0, 0]),
      ],
    }],
  });
  // Bomba d'água: tampa com a voluta e o bico de entrada; o rotor fica dentro, no eixo do balanceador (prancha 13).
  const B = r.bomba;
  g.push({
    id: 'arref.bomba', cor: '#4f7fb8', explosao: esc(Yl, 0.2), rotulo: soma(B, [0, lado * 0.04, -0.06]),
    formas: [
      { tipo: 'cilindro', centro: B, eixo: Y, raio: 0.04, comprimento: 0.025 },
      { tipo: 'anel', centro: comY(B, B[1] - lado * 0.008), eixo: Y, raioExt: 0.03, raioInt: 0.006, espessura: 0.004, furos: 6 },   // rotor
      { tipo: 'cilindro', centro: soma(B, [0, lado * 0.028, 0]), eixo: Y, raio: 0.0156, comprimento: 0.048 },   // o cotovelo, que sai para a direita
      { tipo: 'cilindro', centro: soma(B, [0.022, lado * BOCA_BOMBA, 0]), eixo: [1, 0, 0], raio: rm * 0.95, comprimento: 0.044 },
    ],
  });

  // Reservatório de expansão, à direita do radiador, com a mangueira de alívio que vem do gargalo.
  const Rs = r.reservatorio;
  const [dx, dy, dz] = r.dimsReservatorio;
  g.push({
    id: 'arref.reservatorio', cor: '#d8e6d0', explosao: esc(Yl, 0.16), rotulo: soma(Rs, [0, lado * 0.03, -dz / 2 - 0.05]),
    formas: [
      { tipo: 'caixa', centro: Rs, ex: [1, 0, 0], dims: [dx, dy, dz] },
      { tipo: 'cilindro', centro: soma(Rs, [-dx / 4, 0, dz / 2 + 0.01]), eixo: [0, 0, 1], raio: 0.013, comprimento: 0.02 },   // tampa do reservatório
    ],
  });
  const topoRes = soma(Rs, [dx / 4, 0, dz / 2]);
  g.push({
    id: 'arref.mangueira_reservatorio', cor: '#e5e5e0', explosao: [0.06, lado * 0.12, 0.08], rotulo: soma(esc(soma(r.gargalo, topoRes), 0.5), [0, 0, 0.06]),
    formas: [{ tipo: 'tubo', raio: 0.003, pontos: [soma(r.gargalo, esc(n, -0.015)), soma(r.gargalo, [-0.03, 0, 0.02]), soma(topoRes, [0.01, 0, 0.03]), topoRes] }],
  });
  return g;
}

/** Ids das peças por onde o líquido passa (circuito pelo radiador e derivação). */
export const CIRCUITO_RADIADOR = ['arref.mangueira_termostato_radiador', 'arref.mangueira_radiador_t', 'arref.tubo_t'];
export const CIRCUITO_DERIVACAO = ['arref.mangueira_derivacao', 'arref.tubo_t'];
/** Quantas formas da ventoinha giram (as pás e o cubo; a moldura, a última, fica parada). */
export const FORMAS_GIRANDO_VENTOINHA = N_PAS + 1;
