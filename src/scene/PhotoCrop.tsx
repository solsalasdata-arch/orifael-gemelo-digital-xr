import { useTexture } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { photoSrc, type PhotoKey } from '../media'

type Crop = [number, number, number, number]
const CROPS = {
  sign: ['ext_8', [243, 229, 943, 580]],
  posters: ['ext_8', [586, 1017, 903, 1300]],
  chalk: ['ext_8', [897, 929, 1143, 1443]],
  crates: ['ext_8', [0, 536, 229, 1600]],
  atencion: ['sal_4', [729, 954, 1011, 1200]],
  filmando: ['sal_4', [1185, 835, 1290, 1040]],
  lucky: ['sal_4', [957, 193, 1357, 471]],
  personal: ['sal_4', [1021, 1030, 1207, 1200]],
  freezer: ['sal_5', [0, 971, 450, 1543]],
  fridge: ['sal_5', [455, 590, 620, 1157]],
} satisfies Record<string, [PhotoKey, Crop]>

function useCrop(name: keyof typeof CROPS) {
  const [photo, [x0, y0, x1, y1]] = CROPS[name]
  const base = useTexture(photoSrc(photo))
  return useMemo(() => {
    const img = base.image as { width: number; height: number }
    const t = base.clone()
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.repeat.set((x1 - x0) / img.width, (y1 - y0) / img.height)
    t.offset.set(x0 / img.width, 1 - y1 / img.height)
    t.needsUpdate = true
    return { tex: t, aspect: (x1 - x0) / (y1 - y0) }
  }, [base, x0, y0, x1, y1])
}

export function PhotoCrop({ name, height, width, position, rotationY = 0, glow = 0.3 }: { name: keyof typeof CROPS; height?: number; width?: number; position: [number, number, number]; rotationY?: number; glow?: number }) {
  const { tex, aspect } = useCrop(name)
  useEffect(() => () => tex.dispose(), [tex])
  const h = height ?? (width ?? 1) / aspect
  const w = width ?? h * aspect
  return (
    <mesh position={position} rotation-y={rotationY}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={glow} roughness={0.7} toneMapped={false} />
    </mesh>
  )
}
