// Lote 19 da F8 (P12, grupo C): elétrica periférica e pedaleiras/cavaletes do quadro, em L1.
// Nenhuma destas peças tem cota publicada: tamanhos de peça comum de moto e posições ancoradas nas referências do modelo
// (guidão, farol, bateria, cabeçote, virabrequim); tudo é suposição e a ficha diz isso. Nada entra em conta.
import { valor, type Subst } from '../parametros';
import { comY, esc, referencias, soma, unit, type Forma, type Geometria, type V3 } from './freio-d';
import { naBateria, refEletrica } from './eletrica';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
const X: V3 = [1, 0, 0];
const SUP = 'suposição de tamanho típico';

export const COTAS_LOTE19: Record<string, string> = {
  'p53.1': `pisca dianteiro esquerdo: caixa 60 × 38 × 32 mm (${SUP}) ao lado do farol (suposição de posição); lado esquerdo = y positivo`,
  'p53.2': `pisca dianteiro direito: caixa 60 × 38 × 32 mm (${SUP}) ao lado do farol`,
  'p53.3': `pisca traseiro direito: caixa 60 × 30 × 30 mm (${SUP}); posição sob a ponta do banco, x ≈ −0,19 m do eixo traseiro, z ≈ 0,75 m (suposição)`,
  'p53.4': `pisca traseiro esquerdo: mesmo desenho do direito, espelhado (suposição de posição e tamanho)`,
  'p54.1': `lanterna traseira: caixa 25 × 170 × 45 mm (${SUP}) na ponta do banco (suposição de posição)`,
  'p39.19': `comando do lado esquerdo (interruptores do guidão): caixa 40 × 90 × 35 mm (${SUP}), na extremidade esquerda do semiguidão do modelo, antes do punho`,
  'p39.20': `comando do lado direito: caixa 40 × 90 × 35 mm (${SUP}), na extremidade direita do semiguidão do modelo; é onde vão a partida e a luz de emergência`,
  'p39.13': `interruptor da embreagem: caixa 22 × 16 × 14 mm (${SUP}), na base da manete esquerda (suposição de posição)`,
  'p39.18': `chave de ignição: cilindro Ø 30 × 28 mm (${SUP}), sobre a mesa do garfo (suposição de posição; na moto de verdade fica perto do painel)`,
  'p24.3': `CDI: caixa 80 × 52 × 25 mm (${SUP}), acima da bateria (a bateria vem dos fatos eletrica.bateria_x e _z; o lugar do CDI é suposição, e a UG2 injetada tem ECU em vez de CDI)`,
  'p24.7': `bobina de ignição esquerda, da vela central: cilindro Ø 40 × 70 mm (${SUP}) logo atrás da coluna de direção, entre as longarinas do quadro e sob o tanque (manual de serviço da FI ABS, p. 46 e 144; o ponto exato é suposição, ±30 mm)`,
  'p24.8': `bobina de ignição direita, de saída dupla, das duas velas laterais: cilindro Ø 40 × 70 mm (${SUP}), ao lado da esquerda (mesmas fontes; o ponto exato é suposição, ±30 mm)`,
  'p31.10': `interruptor do cavalete lateral: caixa 25 × 20 × 15 mm (${SUP}), no pivô do cavalete lateral (suposição de posição)`,
  'p29.2': `pedaleira do piloto, direita: pino Ø 18 mm × 70 mm e suporte de 40 × 20 × 60 mm (${SUP}); posição x = 0,5845 m, z = 0,36 m, y = ±0,20 m (suposição, sem foto calibrada)`,
  'p29.14': `pedaleira do piloto, esquerda: espelho da direita (suposição de tamanho e posição)`,
  'p29.10': `pedaleira do garupa, direita: pino Ø 18 mm × 60 mm e suporte (${SUP}); posição x = 0,20 m, z = 0,42 m, y = ±0,20 m (suposição)`,
  'p29.17': `pedaleira do garupa, esquerda: espelho da direita (suposição de tamanho e posição)`,
  'p31.1': `cavalete central: tubo Ø 22 mm em U, largura 240 mm, pivô a 0,20 m do solo e pés a 0,02 m, aberto (suposição de forma e posição; nenhuma fonte dá as cotas)`,
  'p31.9': `cavalete lateral: tubo Ø 20 mm do pivô (x = 0,72 m, z = 0,24 m) ao pé, à esquerda, com sapata de 60 × 30 × 12 mm (suposição de forma e posição)`,
};

export function geometriaLote19(s: Subst = {}): Geometria[] {
  const fr = referencias(s), el = refEletrica(s), tr = refTrem(s);
  const K = tr.virabrequim, e = tr.cilindro, f = el.f;
  const dg = valor('garfo.distancia_tubos', s);
  const g: Geometria[] = [];
  const cx = (c: V3, dims: V3, ex: V3 = X): Forma => ({ tipo: 'caixa', centro: c, ex, dims });
  const L = 1, R = -1;                              // lado esquerdo = y positivo
  const lado = (sy: number): V3 => [0, sy * 0.12, 0];

  // Piscas e lanterna.
  for (const [id, sy] of [['p53.1', L], ['p53.2', R]] as [string, number][]) {
    const c: V3 = [el.farol[0] - 0.015, sy * 0.145, el.farol[2] - 0.045];
    g.push({ id, cor: '#e8a33d', explosao: lado(sy), rotulo: c, formas: [cx(c, [0.038, 0.06, 0.032])] });
  }
  for (const [id, sy] of [['p53.3', R], ['p53.4', L]] as [string, number][]) {
    const c: V3 = [-0.19, sy * 0.13, 0.75];
    g.push({ id, cor: '#e8a33d', explosao: lado(sy), rotulo: c, formas: [cx(c, [0.03, 0.06, 0.03])] });
  }
  const cLant: V3 = [-0.22, 0, 0.78];
  g.push({ id: 'p54.1', cor: '#c4352b', explosao: [-0.12, 0, 0], rotulo: cLant, formas: [cx(cLant, [0.025, 0.17, 0.045])] });

  // Guidão (mesma fórmula da geometria da direção): extremidade de cada semiguidão.
  const H = fr.guidao;
  const ponta = (sy: number, de: number): V3 => {
    const c = comY(soma(H, [-0.03, 0, -0.01]), sy * (dg / 2 + 0.13));
    return soma(c, esc(unit([-0.12, sy, -0.06]), de));
  };
  for (const [id, sy] of [['p39.19', L], ['p39.20', R]] as [string, number][]) {
    const c = ponta(sy, 0.085);
    g.push({ id, cor: '#2f343b', explosao: [0, sy * 0.1, 0.06], rotulo: c, formas: [cx(c, [0.04, 0.09, 0.035])] });
  }
  const cEmb = soma(ponta(L, 0.11), [0.03, 0, -0.02]);
  g.push({ id: 'p39.13', cor: '#8c6bb1', explosao: [0.06, 0.04, 0], rotulo: cEmb, formas: [cx(cEmb, [0.016, 0.022, 0.014])] });
  const cChave = soma(fr.topoGarfo, [0.0, 0, 0.012]);
  g.push({ id: 'p39.18', cor: '#b9c0c9', explosao: [0, 0, 0.1], rotulo: cChave, formas: [{ tipo: 'cilindro', centro: cChave, eixo: [0, 0, 1], raio: 0.015, comprimento: 0.028 }] });

  // CDI sobre a bateria e bobinas atrás da coluna de direção.
  const cCdi: V3 = naBateria(el, 0, 0, el.dimsBateria[2] / 2 + 0.036);
  g.push({ id: 'p24.3', cor: '#6b7480', explosao: [0, 0, 0.12], rotulo: cCdi, formas: [{ tipo: 'caixa', centro: cCdi, ex: el.frenteBat, dims: [0.08, 0.052, 0.025] }] });
  for (const [id, sy] of [['p24.7', L], ['p24.8', R]] as [string, number][]) {
    const c: V3 = [0.975, sy * 0.042, 0.79];
    g.push({ id, cor: '#3b6fb6', explosao: [0, sy * 0.1, 0.02], rotulo: c, formas: [{ tipo: 'cilindro', centro: c, eixo: fr.u, raio: 0.02, comprimento: 0.07 }] });
  }
  const cLat: V3 = [0.72, 0.11, 0.24];
  const cSw: V3 = soma(cLat, [-0.012, 0, 0.02]);   // atrás da tela do óleo, que recuou com o motor (P121)
  g.push({ id: 'p31.10', cor: '#8c6bb1', explosao: [0, 0.1, 0], rotulo: cSw, formas: [cx(cSw, [0.025, 0.02, 0.015])] });

  // Pedaleiras: suporte e pino, nos dois lados do piloto e da garupa.
  const pedal = (id: string, x: number, z: number, sy: number, comp: number): Geometria => {
    const c: V3 = [x, sy * 0.2, z];
    return { id, cor: '#9aa3ad', explosao: [0, sy * 0.15, -0.05], rotulo: c,
      formas: [cx(soma(c, [0, -sy * 0.03, 0.015]), [0.04, 0.06, 0.02]), { tipo: 'cilindro', centro: soma(c, [0, sy * (comp / 2 - 0.02), 0]), eixo: Y, raio: 0.009, comprimento: comp }] };
  };
  g.push(pedal('p29.2', 0.5845, 0.36, R, 0.07), pedal('p29.14', 0.5845, 0.36, L, 0.07));
  g.push(pedal('p29.10', 0.20, 0.42, R, 0.06), pedal('p29.17', 0.20, 0.42, L, 0.06));

  // Cavaletes.
  const tubo = (pontos: V3[], raio: number): Forma => ({ tipo: 'tubo', pontos, raio });
  g.push({ id: 'p31.1', cor: '#555c66', explosao: [0, 0, -0.08], rotulo: [0.46, 0, 0.1],
    formas: [tubo([[0.55, 0.12, 0.2], [0.43, 0.12, 0.02], [0.43, -0.12, 0.02], [0.55, -0.12, 0.2]], 0.011)] });
  g.push({ id: 'p31.9', cor: '#555c66', explosao: [0, 0.12, -0.04], rotulo: soma(cLat, [0.03, 0.04, -0.1]),
    formas: [tubo([cLat, [0.78, 0.19, 0.04]], 0.01), cx([0.78, 0.19, 0.03], [0.06, 0.03, 0.012])] });
  return g;
}
