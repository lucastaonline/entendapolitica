import { InstancedMesh, Matrix4, type Material } from 'three'
import type { Ponto } from './linha'
import { Forma, PELE, poeSombra, ROUPAS } from './pecas3d'

/** Muita gente de uma vez: peões pequenos, repetidos pela placa de vídeo. Vem em `grupos` partes, para poderem se mexer em ondas. */
export function multidao(lugares: readonly Ponto[], tam: number, grupos = 3, roupas: readonly string[] = ROUPAS) {
  const m4 = new Matrix4()
  return Array.from({ length: Math.min(grupos, lugares.length) }, (_, g) => {
    const meus = lugares.filter((_, i) => i % grupos === g)
    const molde = new Forma().cil(0, 0, 0, 3.6 * tam, 9.4 * tam, roupas[g % roupas.length], 1.9 * tam, 8).bola(0, 0, 11.6 * tam, 2.9 * tam, PELE[(g * 2 + 1) % PELE.length], 1, 8).peca()
    const m = new InstancedMesh(molde.geometry, molde.material as Material, meus.length)
    meus.forEach(([x, y, z], i) => m.setMatrixAt(i, m4.makeTranslation(x, z, y)))
    m.computeBoundingSphere()
    return poeSombra(m)
  })
}
