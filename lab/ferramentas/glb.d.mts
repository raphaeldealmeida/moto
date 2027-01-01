/** Ver glb.mjs. Os bytes são `Buffer` do Node; o projeto não instala os tipos dele. */
export function comprimir<B extends Uint8Array>(glb: B): B;
export function abrir<B extends Uint8Array>(glb: B): B;
export function comparar(antes: Uint8Array, depois: Uint8Array): { tri: number; iguais: boolean; mesmosNomes: boolean; mm: number; graus: number };
