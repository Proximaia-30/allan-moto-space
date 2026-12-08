import React, { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { sc, kf, MODELS, base } from './store.js'

function radialTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c); return t
}
function fadeTex() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256)
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#303030'); gr.addColorStop(1, '#000000')
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256)
  return new THREE.CanvasTexture(c)
}
const mix = (a, b, k) => a + (b - a) * k
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

function Bike({ i, tex, shadowTex, fade }) {
  const group = useRef(); const body = useRef(); const refl = useRef(); const sh = useRef()
  const { viewport } = useThree()
  const aspect = tex.image.width / tex.image.height
  useFrame((state, dt) => {
    const vw = viewport.width, vh = viewport.height, t = sc.t, M = sc.mobile
    const bwMax = M ? vw * 0.98 : Math.min(vw * 0.56, vh * 1.45)
    const kfs = (d, m) => (M ? m : d)
    // base movement of the hero bike through the page
    const bx = kf(t, kfs([[0, 0.16], [0.9, 0.16], [1, -0.2], [1.55, -0.2], [2, 0], [3, 0], [4, 0.14]], [[0, 0], [4, 0]])) * vw
    const by = kf(t, kfs([[0, -0.02], [1, 0], [2, -0.07], [3, -0.07], [4, -0.02]], [[0, 0.26], [1, 0.22], [2, 0.14], [3, 0.14], [4, 0.26]])) * vh
    const bs = kf(t, kfs([[0, 1], [1, 0.86], [2, 1.0], [3, 1.0], [4, 0.92]], [[0, 1], [1, 0.9], [2, 1.0], [3, 1.0], [4, 0.95]]))
    const bry = kf(t, [[0, -0.42], [1, 0.45], [2, 0], [3, 0], [4, -0.05]])
    // model carousel index
    const mm = kf(t, [[4, 0], [4.3, 0], [5, 1], [5.3, 1], [6, 2], [6.35, 2]])
    const spacing = (M ? 1.15 : 1.0) * vw
    const rel = i - mm
    let x = bx + rel * spacing
    let y = by
    const exit = clamp((t - 6.7) / 0.4, 0, 1)
    y -= exit * vh * 1.1
    const heroFade = i === 0 ? 1 : clamp((t - 3.0) / 0.5, 0, 1)
    const intro = sc.intro
    const introX = (1 - intro) * vw * 0.6 * (i === 0 ? 1 : 0)
    const op = heroFade * (1 - clamp(Math.abs(rel) - 1.2, 0, 1)) * (0.15 + 0.85 * intro) * (1 - exit)
    const ry = bry + rel * -0.45 + sc.px * 0.12 + Math.sin(state.clock.elapsedTime * 0.5) * 0.015
    const scale = (bwMax * bs) * (i === 0 ? 1 : i === 1 ? 0.82 : 0.78) * (sc.mobile && i > 0 ? (i === 1 ? 1.05 : 0.85) : 1) * mix(1, 0.8, clamp(Math.abs(rel), 0, 1))
    const g = group.current
    g.position.set(x + introX, y + Math.sin(state.clock.elapsedTime * 1.2 + i) * 0.015, -Math.abs(rel) * 0.8)
    g.rotation.y = mix(g.rotation.y, ry, 1 - Math.pow(0.001, dt))
    g.rotation.x = sc.py * -0.03
    g.scale.setScalar(scale)
    g.visible = op > 0.01
    body.current.material.opacity = op
    refl.current.material.opacity = op * 0.32
    sh.current.material.opacity = op
  })
  const h = 1 / aspect
  return (
    <group ref={group}>
      <mesh ref={sh} position={[0, -h * 0.5 - 0.005, -0.01]} scale={[1.02, 0.12, 1]} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={refl} position={[0, -h * 1.0 - 0.01, 0]} scale={[1, -1, 1]} renderOrder={2}>
        <planeGeometry args={[1, h]} />
        <meshBasicMaterial map={tex} alphaMap={fade} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={body} renderOrder={3}>
        <planeGeometry args={[1, h]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

const mixc = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], clamp(k, 0, 1))))
function stageColors(t) {
  const dark = [11, 11, 13], red = [200, 16, 46], light = [239, 236, 230]
  let c = dark
  if (t < 1) c = mixc(dark, red, (t - 0.45) / 0.5)
  else if (t < 2) c = mixc(red, dark, (t - 1.45) / 0.5)
  else if (t < 7) c = dark
  else c = mixc(dark, light, (t - 7.1) / 0.5)
  return c
}

function Disc() {
  const m = useRef(); const { viewport } = useThree()
  useFrame((s) => {
    const vw = viewport.width, vh = viewport.height, t = sc.t, M = sc.mobile
    const bx = kf(t, M ? [[0, 0], [4, 0]] : [[0, 0.16], [0.9, 0.16], [1, -0.2], [1.55, -0.2], [2, 0], [3, 0], [4, 0.14]]) * vw
    const by = kf(t, M ? [[0, 0.26], [4, 0.26]] : [[0, 0], [4, 0]]) * vh
    const r = (M ? vw * 0.5 : vh * 0.42) * (1 + 0.15 * Math.sin(t * 1.3)) * (1 + clamp(t - 4, 0, 3) * 0.05)
    m.current.position.set(bx * 0.6, by + vh * 0.03, -1.5)
    m.current.scale.setScalar(r)
    const exit = clamp((t - 6.7) / 0.4, 0, 1)
    const col = t < 0.9 ? [200, 16, 46] : t < 1.5 ? mixc([200, 16, 46], [11, 11, 13], (t - 0.9) / 0.4) : [22, 22, 26]
    m.current.material.color.setRGB(col[0] / 255, col[1] / 255, col[2] / 255, THREE.SRGBColorSpace)
    m.current.material.opacity = (0.95) * (1 - exit)
    m.current.visible = m.current.material.opacity > 0.01
  })
  return (
    <mesh ref={m}>
      <circleGeometry args={[1, 96]} />
      <meshBasicMaterial transparent toneMapped={false} />
    </mesh>
  )
}

function Streaks() {
  const { viewport } = useThree()
  const refs = useRef([])
  const data = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ y: (Math.random() - 0.5), w: 0.4 + Math.random() * 1.6, sp: 0.4 + Math.random() * 1.2, x: Math.random() })), [])
  useFrame((s, dt) => {
    const vw = viewport.width, vh = viewport.height, t = sc.t
    const light = t > 7.3
    const speed = (sc.reduce ? 0 : 0.35 + Math.min(Math.abs(sc.vel) * 0.08, 3))
    data.forEach((d, i) => {
      d.x -= dt * d.sp * speed * 0.35
      if (d.x < -0.6) { d.x = 1.6; d.y = Math.random() - 0.5 }
      const m = refs.current[i]; if (!m) return
      m.position.set((d.x - 0.5) * vw * 1.2, d.y * vh * 0.95, -2)
      m.scale.set(d.w * (1 + speed * 0.4), 0.012, 1)
      m.material.color.set(light ? '#111111' : '#ffffff')
      m.material.opacity = (light ? 0.08 : 0.1) + Math.min(speed * 0.03, 0.12)
    })
  })
  return data.map((d, i) => (
    <mesh key={i} ref={(r) => (refs.current[i] = r)}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial transparent toneMapped={false} />
    </mesh>
  ))
}

function Rig() {
  useFrame((s) => {
    const [r, g, b] = stageColors(sc.t)
    document.documentElement.style.setProperty('--bg', `rgb(${r},${g},${b})`)
    document.documentElement.dataset.tone = sc.t > 7.3 ? 'light' : 'dark'
  })
  return null
}

function Stage() {
  const textures = useTexture(MODELS.map((m) => base + m.img))
  const arr = Array.isArray(textures) ? textures : [textures]
  arr.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true })
  const shadowTex = useMemo(radialTex, [])
  const fade = useMemo(fadeTex, [])
  return (
    <>
      <Rig />
      <Disc />
      <Streaks />
      {arr.map((t, i) => <Bike key={i} i={i} tex={t} shadowTex={shadowTex} fade={fade} />)}
    </>
  )
}

export default function Scene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6], fov: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0) }}
    >
      <React.Suspense fallback={null}>
        <Stage />
      </React.Suspense>
    </Canvas>
  )
}
