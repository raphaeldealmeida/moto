// P75 · A luz da moto sozinha: um estúdio de fotografia, como o das fotos da Bajaj e das peças soltas.
// Um painel grande e difuso no teto, dois painéis de lado mais fracos e o chão claro que devolve luz por baixo. Vira mapa de ambiente uma vez só, ao abrir.
import * as THREE from 'three';

export function estudioDeFoto(): THREE.Scene {
  const c = new THREE.Scene(); c.background = new THREE.Color(0.26, 0.265, 0.275);
  const painel = (l: number, a: number, forca: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(forca), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); c.add(m);
  };
  painel(8, 6, 3.0, [0, 5, 0]);            // teto
  painel(7, 3, 1.5, [7, 2.2, 0]); painel(7, 3, 1.5, [-7, 2.2, 0]);     // lados
  painel(5, 3, 1.1, [0, 2.2, -7]); painel(5, 3, 1.1, [0, 2.2, 7]);     // frente e trás
  painel(14, 14, 0.45, [0, -4, 0]);         // chão
  return c;
}
