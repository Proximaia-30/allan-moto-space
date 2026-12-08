export const sc = { t: 0, vel: 0, px: 0, py: 0, intro: 0, mobile: false, reduce: false }
export const WA = '5521982146119'
export const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`
export const base = import.meta.env.BASE_URL
const ease = (x) => x * x * (3 - 2 * x)
export function kf(t, pts) {
  if (t <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1]
      const [t1, v1] = pts[i]
      return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0))
    }
  }
  return pts[pts.length - 1][1]
}
export const MODELS = [
  { id: 'twister', name: 'CB300F Twister ABS', kind: 'Naked esportiva', img: 'twister.webp', blurb: 'Motor de 293,5 cc, ABS e controle de torque. Para quem quer sair do básico.' },
  { id: 'pcx', name: 'PCX', kind: 'Scooter urbana', img: 'pcx.webp', blurb: 'Conforto no trânsito do dia a dia, com o acabamento da linha Honda.' },
  { id: 'biz', name: 'Biz 125', kind: 'A primeira moto', img: 'biz.webp', blurb: 'A mais brasileira das Honda. Econômica, fácil de pilotar e de manter.' },
]
