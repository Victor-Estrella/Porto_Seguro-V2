import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { AREAS, type Area } from '../api'

type Props = { area: Area | null; onEscolher: (area: Area) => void }

const LARANJA = new THREE.Color('#ff8a1f')

/** A parte do carro vem do começo do nome da peça (ex.: "freios_disco_de"). */
function areaDe(obj: THREE.Object3D | null): Area | null {
  for (let o = obj; o; o = o.parent) {
    const prefixo = o.name.split('_')[0]
    if (prefixo in AREAS) return prefixo as Area
  }
  return null
}

/** Reflexos na pintura sem baixar nenhum HDR. */
function Ambiente() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const textura = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = textura
    scene.environmentIntensity = 0.55
    return () => { textura.dispose(); pmrem.dispose(); scene.environment = null }
  }, [gl, scene])
  return null
}

/** Brilho azul no chão, desenhado num canvas. */
function Chao() {
  const textura = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(27,77,255,0.55)')
    grad.addColorStop(0.45, 'rgba(1,161,252,0.18)')
    grad.addColorStop(1, 'rgba(1,161,252,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh position-z={0.001}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial map={textura} transparent depthWrite={false} />
      </mesh>
      <mesh receiveShadow position-z={0.002}>
        <circleGeometry args={[3.6, 64]} />
        <shadowMaterial opacity={0.45} />
      </mesh>
    </group>
  )
}

function Modelo({ area, onEscolher, parado }: Props & { parado: boolean }) {
  const gltf = useLoader(GLTFLoader, '/models/carro.glb')
  const grupo = useRef<THREE.Group>(null)
  const [sobre, setSobre] = useState<Area | null>(null)
  const arraste = useRef<{ x: number; rot: number } | null>(null)
  const giro = useRef(0.55)
  const tempo = useRef(0)

  // cada peça ganha o próprio material, para acender só a parte certa
  const pecas = useMemo(() => {
    const lista: { mesh: THREE.Mesh; area: Area | null; base: THREE.Color; baseI: number }[] = []
    gltf.scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return
      const mesh = o as THREE.Mesh
      mesh.castShadow = true
      const m = (mesh.material as THREE.MeshStandardMaterial).clone()
      mesh.material = m
      if (m.name === 'Vidro') { m.envMapIntensity = 0.25; m.roughness = 0.35 } // evita a mancha branca no vidro
      // faróis já brilham: guarda o brilho original para voltar a ele
      lista.push({ mesh, area: areaDe(mesh), base: m.emissive.clone(), baseI: m.emissiveIntensity })
    })
    return lista
  }, [gltf])

  useEffect(() => {
    document.body.style.cursor = sobre ? 'pointer' : ''
    return () => { document.body.style.cursor = '' }
  }, [sobre])

  useFrame((_, dt) => {
    tempo.current += dt
    if (!arraste.current && !parado && !sobre) giro.current += dt * 0.25
    if (grupo.current) grupo.current.rotation.y = THREE.MathUtils.damp(grupo.current.rotation.y, giro.current, 8, dt)
    const pulso = 0.55 + Math.sin(tempo.current * 4) * 0.25
    const k = 1 - Math.exp(-10 * dt)
    for (const { mesh, area: a, base, baseI } of pecas) {
      const m = mesh.material as THREE.MeshStandardMaterial
      const alvo = a && a === area ? pulso : a && a === sobre ? 0.45 : 0
      m.emissive.lerp(alvo > 0 ? LARANJA : base, k)
      m.emissiveIntensity = THREE.MathUtils.lerp(m.emissiveIntensity, alvo > 0 ? alvo : baseI, k)
    }
  })

  const mover = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation() // só a peça mais próxima conta, não as que estão atrás dela
    if (arraste.current) giro.current = arraste.current.rot + (e.clientX - arraste.current.x) * 0.012
    setSobre(areaDe(e.object))
  }

  return (
    <group
      ref={grupo}
      onPointerDown={(e) => { arraste.current = { x: e.clientX, rot: giro.current }; (e.target as Element).setPointerCapture?.(e.pointerId) }}
      onPointerUp={() => { arraste.current = null }}
      onPointerMove={mover}
      onPointerOut={() => setSobre(null)}
      onClick={(e) => {
        e.stopPropagation()
        const a = areaDe(e.object)
        if (a && e.delta < 6) onEscolher(a)
      }}
    >
      <primitive object={gltf.scene} />
    </group>
  )
}

export default function Carro3D(props: Props) {
  const caixa = useRef<HTMLDivElement>(null)
  const [visivel, setVisivel] = useState(true)
  const parado = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting))
    if (caixa.current) obs.observe(caixa.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={caixa} className="size-full touch-pan-y [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_72%)]">
      <Canvas
        shadows
        frameloop={visivel ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [6.3, 2.8, 5.9], fov: 30 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.45, 0)}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <Ambiente />
        <hemisphereLight args={['#cfe0ff', '#06143f', 0.9]} />
        <directionalLight
          position={[4, 7, 3]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-radius={6}
        />
        <directionalLight position={[-5, 3, -4]} intensity={0.9} color="#01a1fc" />
        <Modelo {...props} parado={parado} />
        <Chao />
      </Canvas>
    </div>
  )
}
