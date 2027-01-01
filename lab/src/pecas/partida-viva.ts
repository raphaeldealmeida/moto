// P54: a partida que trabalha. Quem é cada peça dos GLB (ref/blender/partida_ug2.py), com que giro ela anda e a conta das
// engrenagens. Puro (sem Three.js). Referencial (mm): o do alternador; origem no eixo do virabrequim, X para trás, Y para cima,
// Z para fora (lado esquerdo da moto). Ângulos em graus; positivo = anti-horário visto do lado esquerdo (o sentido do motor,
// pelo teste da p. 9-18 do manual de serviço: a engrenagem gira livre num sentido e prende no outro).
// Os dentes são supostos, e por isso a redução também: nada aqui é dado de fábrica.
import { valor } from '../parametros';

export type P3 = [number, number, number];
export type ArquivoPartida = 'motor' | 'trem' | 'rotor';

/** Dentes: pinhão do motor, roda e pinhão do limitador, as duas da intermediária e a da embreagem. */
export const DENTES = { motor: 10, limRoda: 45, limPinhao: 13, interGrande: 20, interPinhao: 14, embreagem: 60 };
const D = DENTES;
/** Voltas do motor de partida para uma volta do virabrequim, enquanto a embreagem prende. */
export const REDUCAO = (D.embreagem / D.interPinhao) * (D.interGrande / D.limPinhao) * (D.limRoda / D.motor);
const polar = (de: [number, number], r: number, g: number): [number, number] => [de[0] + r * Math.cos((g * Math.PI) / 180), de[1] + r * Math.sin((g * Math.PI) / 180)];
/** Quanto o cilindro está mais em pé do que quando as direções abaixo foram escritas (20,05°): o trem da partida gira junto, em volta do virabrequim (P116). Graus, para trás. */
const RECUA = 20.05 - (valor('motor.inclinacao_cilindro') * 180) / Math.PI, [D_INTER, D_LIM, D_MOTOR] = [65 - RECUA, 40 - RECUA, 110 - RECUA];
/** Um ponto escrito com o cilindro a 20,05° levado ao lugar de agora. */
export const noTrem = (x: number, y: number): [number, number] => polar([0, 0], Math.hypot(x, y), (Math.atan2(y, x) * 180) / Math.PI - RECUA);
/** Eixos (mm): virabrequim, intermediária, limitador e motor de partida (distâncias e direções supostas). */
export const EIXOS = (() => { const crank: [number, number] = [0, 0], inter = polar(crank, 74, D_INTER), lim = polar(inter, 41.25, D_LIM), motor = polar(lim, 27.5, D_MOTOR); return { crank, inter, lim, motor }; })();

/** Ângulo da engrenagem B (dentes zb) para engrenar na A (ângulo `a`, dentes za), com B na direção `dir` de A. */
const engrena = (a: number, za: number, dir: number, zb: number) => { const u = (((dir - a) / (360 / za)) % 1 + 1) % 1; return dir + 180 - (0.5 - u) * (360 / zb); };
const FI_INTER = engrena(0, D.embreagem, D_INTER, D.interPinhao), FI_LIM = engrena(FI_INTER, D.interGrande, D_LIM, D.limPinhao), FI_MOTOR = engrena(FI_LIM, D.limRoda, D_MOTOR, D.motor);

// ---------- Os momentos da partida ----------
/** Giro que o motor de partida impõe ao virabrequim (suposto). */
export const RPM_PARTIDA = 350;
/** Disparo logo depois de pegar (suposto). */
export const RPM_PEGOU = 2200;
export const rpmLenta = () => (valor('motor.rot_marcha_lenta') * 30) / Math.PI;
export interface Momento { virabrequim: number; engrenagem: number; presa: boolean; nome: string }
/** m: 0 parado; 1 botão apertado; 2 o motor pegou (botão ainda apertado); 3 botão solto. Entre eles, transição. */
export function momento(m: number): Momento {
  const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));
  const virabrequim = m <= 1 ? RPM_PARTIDA * Math.max(0, Math.min(1, m * 2)) : m <= 2 ? lerp(RPM_PARTIDA, RPM_PEGOU, m - 1) : lerp(RPM_PEGOU, rpmLenta(), m - 2);
  const engrenagem = m <= 1 ? virabrequim : m <= 2 ? RPM_PARTIDA : lerp(RPM_PARTIDA, 0, m - 2);
  const nome = m <= 0.02 ? 'parado' : m <= 1.02 ? 'botão apertado' : m <= 2.02 ? 'o motor da moto pegou; botão apertado' : m < 2.98 ? 'o botão foi solto' : 'motor da moto em marcha lenta';
  return { virabrequim, engrenagem, presa: engrenagem > 0 && virabrequim <= engrenagem + 1e-6, nome };
}

// ---------- Ângulos ----------
export interface Giros { eng: number; rotor: number; escorrega: number; inclina: number }
export const PRESA = 14, SOLTA = 50;       // inclinação das travas, em graus, a partir do raio
export function angulos(g: Giros) {
  const inter = FI_INTER - g.eng * (D.embreagem / D.interPinhao), cubo = FI_LIM + g.eng * (D.embreagem / D.interPinhao) * (D.interGrande / D.limPinhao);
  const roda = cubo + g.escorrega;         // o limitador escorrega: a roda (presa ao motor de partida) anda diferente do cubo
  return { eng: g.eng, rotor: g.rotor, inter, cubo, roda, pinhao: FI_MOTOR - (roda - FI_LIM) * (D.limRoda / D.motor) };
}

// ---------- Peças ----------
export type Anda = 'fixa' | 'pinhao' | 'roda' | 'cubo' | 'inter' | 'eng' | 'agulhas' | 'rotor' | 'trava';
export interface Parte { arquivo: ArquivoPartida; anda: Anda; eixo: keyof typeof EIXOS; cor: string; ex: number; n?: number; risco?: -1 }
const p = (arquivo: ArquivoPartida, anda: Anda, eixo: keyof typeof EIXOS, cor: string, ex: number, extra: Partial<Parte> = {}): Parte => ({ arquivo, anda, eixo, cor, ex, ...extra });
const ACO = '#b9c0ca', ALUM = '#c9ccd1', PRETO = '#3d424b', LATAO = '#c79a3c';
/** `ex`: quanto a peça anda ao longo do eixo na vista explodida (mm). */
export const PARTES: Record<string, Parte> = {
  motor_corpo: p('motor', 'fixa', 'motor', PRETO, -35), motor_tampa_frente: p('motor', 'fixa', 'motor', ALUM, -35, { risco: -1 }), motor_anel: p('motor', 'fixa', 'motor', '#23262b', -35),
  motor_tampa_tras: p('motor', 'fixa', 'motor', ALUM, -35), motor_borne: p('motor', 'fixa', 'motor', LATAO, -35), pinhao_motor: p('motor', 'pinhao', 'motor', ACO, -35),
  lim_cubo: p('trem', 'cubo', 'lim', '#8d95a3', 45), lim_mola: p('trem', 'roda', 'lim', '#b4532f', 68), lim_roda: p('trem', 'roda', 'lim', ACO, 90, { risco: -1 }),
  lim_tampa: p('trem', 'cubo', 'lim', '#6f7787', 112), marca_cubo: p('trem', 'cubo', 'lim', '#e01e5a', 112), marca_roda: p('trem', 'roda', 'lim', '#e01e5a', 90),
  intermediaria: p('trem', 'inter', 'inter', ACO, 45),
  engrenagem_embreagem: p('trem', 'eng', 'crank', ALUM, 45), agulhas: p('trem', 'agulhas', 'crank', '#8a5fb0', 14),
  trava: p('trem', 'trava', 'crank', '#d8dde4', 92, { n: 14 }), gaiola: p('trem', 'rotor', 'crank', '#3f8f5f', 92, { risco: -1 }),
  corpo_embreagem: p('trem', 'rotor', 'crank', '#7f93b8', 132), arruela_dentada: p('trem', 'rotor', 'crank', '#d3b14a', 156, { n: 4 }), parafuso_embreagem: p('trem', 'rotor', 'crank', '#4a5262', 172, { n: 4 }),
  rotor: p('rotor', 'rotor', 'crank', '#a6adb8', 198), imas: p('rotor', 'rotor', 'crank', '#6b7280', 230, { risco: -1 }),
  arruela_rotor: p('rotor', 'rotor', 'crank', '#8f97a5', 252), parafuso_rotor: p('rotor', 'rotor', 'crank', '#8f97a5', 270, { risco: -1 }),
  virabrequim: p('rotor', 'rotor', 'crank', '#7d8694', 0, { risco: -1 }),
  carcaca: p('rotor', 'fixa', 'crank', '#9aa3b2', 0), eixo_intermediaria: p('rotor', 'fixa', 'inter', '#7d8694', 0), eixo_limitador: p('rotor', 'fixa', 'lim', '#7d8694', 0),
};

/** Onde fica a cópia `i` da peça: o vértice v vai para `o + Rz(a)·(fora + pivo + Rz(tau)·(v − pivo))`. */
export interface Pose { a: number; o: P3; fora: [number, number]; pivo: [number, number]; tau: number }
export function pose(nome: string, i: number, g: Giros, explosao = 0): Pose {
  const q = PARTES[nome], w = angulos(g), e = EIXOS[q.eixo];
  const base: Pose = { a: 0, o: [e[0], e[1], q.ex * explosao], fora: [0, 0], pivo: [0, 0], tau: 0 };
  if (q.anda === 'fixa') return base;
  if (q.anda === 'agulhas') return { ...base, a: (w.eng + w.rotor) / 2 };
  if (q.anda === 'trava') return { ...base, a: w.rotor + (360 / q.n!) * i, pivo: [26, 0], tau: g.inclina };
  if (nome === 'parafuso_embreagem' || nome === 'arruela_dentada') return { ...base, a: w.rotor + 45 + 90 * i, fora: [35.6, 0] };
  return { ...base, a: w[q.anda] };
}

export const COTAS = [
  { o: 'Motor de partida: diâmetro e comprimento', valor: '46 mm; 109 mm com o eixo', origem: 'suposto' },
  { o: 'Dentes (motor; limitador; intermediária; embreagem)', valor: `${D.motor}; ${D.limRoda} e ${D.limPinhao}; ${D.interGrande} e ${D.interPinhao}; ${D.embreagem}`, origem: 'suposto (a da embreagem, estimada entre 55 e 60 nas imagens do catálogo; as outras, por alto em foto)' },
  { o: 'Distâncias entre os eixos, módulos e espessuras', valor: '—', origem: 'suposto (arranjo pelas fotos das p. 16-23 do manual e 86 da nota de treinamento: na intermediária, o pinhão pequeno na frente da roda)' },
  { o: 'Rotor do magneto: diâmetro', valor: '120 mm', origem: 'suposto' },
  { o: 'Embreagem: 14 travas, diâmetros e inclinação', valor: '42 e 62 mm nas pistas', origem: 'suposto (forma pela imagem do conjunto e foto da p. 9-18)' },
  { o: 'Parafusos da embreagem no rotor', valor: '4', origem: 'catálogo (prancha 23)' },
  { o: 'Sentido em que a engrenagem prende', valor: 'gira livre num só', origem: 'manual de serviço, p. 9-18' },
  { o: 'Interior do limitador (anel de atrito)', valor: '—', origem: 'suposto: as fontes dão só o nome e a forma de fora' },
  { o: 'Giro na partida e ao pegar', valor: `${RPM_PARTIDA} e ${RPM_PEGOU} voltas/min`, origem: 'suposto' },
  { o: 'Marcha lenta', valor: '1.500 voltas/min', origem: 'manual', fonte: 'manual do usuário da UG2 (2025), p. 11: 1500 ± 100' },
] as const;
