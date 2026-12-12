import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

type Props = {
  matrices: THREE.Matrix4[]
  material: THREE.Material
  colors?: THREE.Color[]
  castShadow?: boolean
  receiveShadow?: boolean
  geometry?: THREE.BufferGeometry
}

export function InstancedBoxes({ matrices, material, colors, castShadow = true, receiveShadow = true, geometry }: Props) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    matrices.forEach((mat, i) => m.setMatrixAt(i, mat))
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c))
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
    m.computeBoundingBox()
  }, [matrices, colors])
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, matrices.length]} material={material} castShadow={castShadow} receiveShadow={receiveShadow}>
      {!geometry && <boxGeometry />}
    </instancedMesh>
  )
}
