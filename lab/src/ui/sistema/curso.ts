// Um controle que vai e volta (0 a 1) sozinho, até a pessoa o segurar: para os sistemas movidos por um curso, e não por um relógio.
// A página diz para onde ele vai em cada passo; aqui ele anda, espera nas pontas, volta e desliza na troca de passo.

export interface DoCurso {
  /** onde está, de 0 a 1; de onde saiu na troca; para onde vai. */ m: number; saiu: number; vai: number;
  /** segundos do passo, e parado numa ponta do curso. */ relogio: number; parada: number; /** a pessoa o segura: ele fica, e o resto segue. */ segura: boolean;
}
export const doCurso = (): DoCurso => ({ m: 0, saiu: 0, vai: 0, relogio: 0, parada: 0, segura: false });

export interface OpcoesDoCurso {
  /** fora do roteiro, quem manda é a pessoa. */ livre: boolean; pronta: boolean; /** onde o passo começa. */ de: number;
  /** entre onde ele anda, e se fica indo e voltando ou para na segunda. */ pontas: [number, number]; cicla: boolean;
  /** segundos para o curso inteiro (pode mudar com o lugar), e a espera em cada ponta. */ dura: number | ((m: number) => number); pausa: number;
}
export const mandar = (e: DoCurso, m: number) => { e.vai = m; e.parada = 0; };
/** Anda `dt`. Devolve se o tempo do sistema corre (tocando, a pessoa segurando ou a caminho de um marco). */
export function andarCurso(e: DoCurso & { tocando: boolean; ate: number | null }, { dt, indo, k }: { dt: number; indo: boolean; k: number }, o: OpcoesDoCurso): boolean {
  const anda = e.tocando || e.segura || e.ate !== null; if (e.tocando) e.segura = false;
  if (indo) { e.m = e.saiu + ((o.livre ? e.vai : o.de) - e.saiu) * k; return anda; }
  if (!o.pronta) return anda;
  if (anda) e.relogio += dt;
  if (e.ate !== null) e.vai = e.ate;
  else if (e.tocando && Math.abs(e.m - e.vai) < 1e-6) {                  // chegou: espera um pouco e, se é de ida e volta, volta
    e.parada += dt; if (o.cicla ? e.parada > o.pausa : e.relogio < dt * 2 || e.vai === o.de) mandar(e, e.vai === o.pontas[1] ? o.pontas[0] : o.pontas[1]);
  }
  if (e.tocando || e.ate !== null) {
    const d = e.vai - e.m, dura = typeof o.dura === 'number' ? o.dura : o.dura(e.m); e.m += Math.sign(d) * Math.min(Math.abs(d), dt / dura);
    if (e.ate !== null && Math.abs(d) < 1e-6) { e.ate = null; e.segura = true; }
  }
  return anda;
}
