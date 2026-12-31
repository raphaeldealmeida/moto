// Cor e acabamento de cada malha da roda dianteira (roda-d.glb), para a página do freio dianteiro e para as fichas.
import type { Acabamento } from '../estudio';

export const RODA: Record<string, [string, Acabamento]> = { aro_d: ['#6b727c', 'fundido'], face_usinada_d: ['#c4c8cd', 'aco'], pneu_d: ['#24272c', 'plastico'], valvula_d: ['#24272c', 'plastico'], bico_valvula_d: ['#c9a24a', 'latao'], /** a vedação dele é escura na foto. */ rolamento_d_dir: ['#2b2f36', 'plastico'], rolamento_d_esq: ['#c9ced6', 'aco'], bucha_d: ['#c9ced6', 'aco'] };
export const corRoda = (nome: string): string => RODA[nome][0];
