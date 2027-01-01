// Geometria das peças da direção (coluna, mesas, rolamentos), gerada a partir dos fatos (E009).
// Mesmo referencial do freio dianteiro (ISO 8855, metros). A coluna fica sobre o eixo de direção, que passa
// pelo chão a um trail à frente do contato e corre paralelo aos tubos do garfo, a um offset atrás deles.
import { valor, type Subst } from '../parametros';
import { offset } from '../modelos/direcao';
import { comY, esc, referencias, soma, type Forma, type Geometria, type V3 } from './freio-d';

export interface RefDirecao { pontoNoSolo: V3; u: V3; offset: number; sMesaInf: number; sMesaSup: number }

/** Eixo de direção: pontoNoSolo + s·u. sMesa*: posição das mesas ao longo dos tubos, a partir do eixo da roda. */
export function refDirecao(s: Subst = {}): RefDirecao {
  const r = referencias(s);
  const d = offset({ caster: valor('dir.caster', s), raio: valor('pneu.d.raio', s), trail: valor('dir.trail', s) });
  const Lg = valor('garfo.comprimento', s);
  return { pontoNoSolo: [valor('moto.entre_eixos', s) + valor('dir.trail', s), 0, 0], u: r.u, offset: d, sMesaInf: Lg - 0.231, sMesaSup: Lg - 0.02 };   // meio de cada mesa: o lugar da casca da moto, com a altura da coluna tirada das fotos da UG2 (P126)
}

export function geometriaDirecao(s: Subst = {}): Geometria[] {
  const r = referencias(s);
  const rd = refDirecao(s);
  const dg = valor('garfo.distancia_tubos', s);
  const { eixoRoda: A, u, atras } = r;
  const noTubo = (sv: number) => soma(A, esc(u, sv));                     // linha dos tubos (passa pelo eixo da roda)
  const noEixo = (sv: number) => soma(noTubo(sv), esc(atras, rd.offset)); // eixo de direção, paralelo, offset atrás
  const mesa = (sv: number, esp: number): Forma => ({ tipo: 'caixa', centro: soma(noTubo(sv), esc(atras, rd.offset / 2)), ex: atras, dims: [rd.offset + 0.07, dg + 0.07, esp] });
  const meio = (rd.sMesaInf + rd.sMesaSup) / 2;
  return [
    {
      id: 'direcao.coluna', cor: '#b0b6bf', explosao: esc(u, -0.25), rotulo: soma(noEixo(meio), [-0.06, 0, 0]),
      formas: [{ tipo: 'cilindro', centro: noEixo(meio), eixo: u, raio: 0.013, comprimento: rd.sMesaSup - rd.sMesaInf + 0.05 }],
    },
    { id: 'direcao.mesa_superior', cor: '#3d434c', explosao: esc(u, 0.12), rotulo: soma(noTubo(rd.sMesaSup), [0, 0, 0.04]), formas: [mesa(rd.sMesaSup, 0.029)] },
    {
      id: 'direcao.mesa_inferior', cor: '#3d434c', explosao: esc(u, -0.12), rotulo: soma(noTubo(rd.sMesaInf), [0.03, 0, -0.03]),
      formas: [mesa(rd.sMesaInf, 0.043), ...[1, -1].map((k) => ({ tipo: 'caixa', centro: comY(soma(noEixo(rd.sMesaInf), esc(atras, 0.03)), k * 0.035), ex: atras, dims: [0.02, 0.012, 0.02] }) as Forma)],
    },
    {
      id: 'direcao.rolamentos', cor: '#d9a441', explosao: esc(atras, 0.12), rotulo: soma(noEixo(rd.sMesaSup - 0.03), [-0.05, 0, 0.02]),
      formas: [rd.sMesaInf + 0.025, rd.sMesaSup - 0.032].map((sv) => ({ tipo: 'toro', centro: noEixo(sv), eixo: u, raio: 0.02, secao: 0.006 }) as Forma),
    },
  ];
}
