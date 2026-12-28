// P75 · O tecido do banco: trama procedural na espuma, tiras lisas no mesmo nível, cinza escuro.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { materialDe } from '../src/ui/moto-cores';

const glb = readFileSync(new URL('../public/pecas/terceiros/ns200-ug2.glb', import.meta.url));
const j = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());

describe('tecido do banco (P75)', () => {
  it('a trama entra no programa do Three.js desta versão', () => {
    const sh = { vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader, uniforms: {} };
    materialDe('banco').onBeforeCompile(sh as never, null as never);
    expect(sh.fragmentShader).toContain('pontoTrama(vTecP.xz)'); expect(sh.vertexShader).toContain('vTecP =');
  });
  it('a tira é lisa e tem a cor da espuma', () => {
    const a = materialDe('banco'), b = materialDe('banco_liso');
    expect(b.color.getHex()).toBe(a.color.getHex()); expect(b.customProgramCacheKey()).not.toBe(a.customProgramCacheKey());
  });
  it('o banco é cinza escuro, não preto', () => { const c = materialDe('banco').color.getHex(); expect(c & 0xff).toBeGreaterThan(0x30); expect(c & 0xff).toBeLessThan(0x60); });
  it('a casca traz os dois acabamentos', () => { const n = j.materials.map((m: { name: string }) => m.name); expect(n).toContain('banco'); expect(n).toContain('banco_liso'); });
});
