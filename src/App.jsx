import React, { useEffect, useRef, useState, lazy, Suspense } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { sc, MODELS, waLink, base, kf } from './store.js'
const Scene = lazy(() => import('./Scene.jsx'))
gsap.registerPlugin(ScrollTrigger)

const IG = 'https://www.instagram.com/allan.motospace/'

function Callout({ cls, title, text }) {
  return (
    <div className={`callout ${cls}`}>
      <i />
      <b>{title}</b>
      <span>{text}</span>
    </div>
  )
}

export default function App() {
  const heroRef = useRef(null)
  const [mi, setMi] = useState(0)
  const [lgpd, setLgpd] = useState(() => { try { return !localStorage.getItem('lgpd-ok') } catch { return true } })

  useEffect(() => {
    sc.mobile = window.matchMedia('(max-width: 820px)').matches
    sc.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const onResize = () => { sc.mobile = window.matchMedia('(max-width: 820px)').matches }
    window.addEventListener('resize', onResize)
    const lenis = new Lenis({ lerp: sc.reduce ? 1 : 0.09, smoothWheel: true })
    const H = () => (heroRef.current ? heroRef.current.offsetHeight : window.innerHeight)
    const update = () => {
      sc.t = window.scrollY / H()
      const m = Math.round(kf(sc.t, [[4, 0], [4.3, 0], [5, 1], [5.3, 1], [6, 2], [6.35, 2]]))
      setMi((p) => (p === m ? p : m))
      const k = kf(sc.t, [[2.05, 0], [2.4, 1], [2.85, 1], [3.1, 0]])
      document.documentElement.style.setProperty('--co', k.toFixed(3))
    }
    lenis.on('scroll', (e) => { sc.vel = e.velocity; ScrollTrigger.update(); update() })
    let raf
    const loop = (time) => { lenis.raf(time); sc.vel *= 0.92; raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    update()
    const pm = (e) => { sc.px = (e.clientX / window.innerWidth - 0.5) * 2; sc.py = (e.clientY / window.innerHeight - 0.5) * 2 }
    window.addEventListener('pointermove', pm)
    // intro
    const o = { v: 0 }
    gsap.to(o, { v: 1, duration: sc.reduce ? 0.01 : 1.6, ease: 'power3.out', delay: 0.15, onUpdate: () => { sc.intro = o.v } })
    gsap.from('.hero .rv', { yPercent: 110, opacity: 0, duration: 1.0, ease: 'power4.out', stagger: 0.09, delay: 0.25 })
    gsap.from('.nav', { y: -40, opacity: 0, duration: 0.8, delay: 0.1 })
    gsap.utils.toArray('.fx').forEach((el) => {
      gsap.from(el, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
    })
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.removeEventListener('pointermove', pm); window.removeEventListener('resize', onResize); ScrollTrigger.getAll().forEach((s) => s.kill()) }
  }, [])

  const go = (id) => (e) => { e.preventDefault(); const el = document.getElementById(id); if (el) window.scrollTo({ top: el.offsetTop, behavior: 'smooth' }) }
  const cur = MODELS[mi]
  const co = useRef(null)

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Suspense fallback={null}><Scene /></Suspense>
      </div>

      <header className="nav">
        <a className="brand" href="#top" onClick={go('top')}>
          <img src={base + 'logo.png'} alt="Allan Moto Space" width="64" height="36" />
        </a>
        <nav>
          <a href="#modelos" onClick={go('modelos')}>Modelos</a>
          <a href="#como" onClick={go('como')}>Como funciona</a>
          <a href="#unidades" onClick={go('unidades')}>Unidades</a>
        </nav>
        <a className="btn btn-sm" href={waLink('Olá! Vim pelo site e quero simular minha moto 0km Honda.')} target="_blank" rel="noopener">WhatsApp</a>
      </header>

      <main id="top">
        <section className="sec hero" ref={heroRef}>
          <div className="wrap">
            <p className="tag rv-wrap"><span className="rv">Motos Honda zero quilômetro · Padre Miguel e Bangu</span></p>
            <h1>
              <span className="rv-wrap"><span className="rv">Sua moto nova</span></span>
              <span className="rv-wrap"><span className="rv red">começa aqui.</span></span>
            </h1>
            <p className="lead rv-wrap"><span className="rv">Financiamento e consórcio Honda, com simulação online e atendimento presencial.</span></p>
            <div className="cta rv-wrap">
              <span className="rv">
                <a className="btn" href={waLink('Olá! Quero simular minha moto 0km Honda.')} target="_blank" rel="noopener">Simular minha moto</a>
                <a className="btn ghost" href="#modelos" onClick={go('modelos')}>Ver modelos</a>
              </span>
            </div>
          </div>
          <div className="scrollhint"><i /><span>role</span></div>
        </section>

        <section className="sec s1">
          <div className="wrap right">
            <p className="tag">Consórcio ou financiamento</p>
            <h2 className="fx">Do sonho<br />à chave.</h2>
            <p className="lead fx">Não sabe por onde começar? A gente explica as opções, faz a simulação e acompanha você até a retirada da moto.</p>
            <ul className="facts fx">
              <li><b>Online e presencial</b><span>Orçamento pelo WhatsApp ou na loja.</span></li>
              <li><b>Toda a linha Honda</b><span>Motos 0km, de fábrica.</span></li>
              <li><b>Consórcio Honda</b><span>E financiamento, você escolhe.</span></li>
            </ul>
          </div>
        </section>

        <section className="s2">
          <div className="sticky">
            <div className="wrap center">
              <p className="tag">Em destaque</p>
              <h2 className="big">CB300F <span className="red">Twister ABS</span></h2>
            </div>
            <div className="callouts">
              <Callout cls="l c1" title="293,5 cc" text="Monocilíndrico, 24,5 cv (gasolina)" />
              <Callout cls="r c2" title="Painel digital" text="Optical Bonding, leitura sem reflexo" />
              <Callout cls="r c3" title="Garfo invertido" text="Suspensão dianteira upside-down" />
              <Callout cls="l c4" title="ABS" text="Frenagem com mais controle" />
              <Callout cls="r c5" title="HSTC" text="Controle de torque na roda traseira" />
            </div>
            <ul className="specs-m">
              <li><b>293,5 cc</b> 24,5 cv (gasolina)</li><li><b>Garfo invertido</b> upside-down</li><li><b>ABS</b> frenagem com controle</li><li><b>HSTC</b> controle de torque</li><li><b>Painel digital</b> Optical Bonding</li>
            </ul>
            <p className="src">Especificações conforme o fabricante (honda.com.br).</p>
          </div>
        </section>

        <section className="models" id="modelos">
          <div className="sticky">
            <div className="wrap left">
              <p className="tag"><span>0{mi + 1}</span> / 03</p>
              <h2 key={cur.id} className="mname">{cur.name}</h2>
              <p className="kind">{cur.kind}</p>
              <p className="lead">{cur.blurb}</p>
              <a className="btn" href={waLink(`Olá! Quero consultar a disponibilidade da ${cur.name} 0km.`)} target="_blank" rel="noopener">Consultar disponibilidade</a>
              <div className="dots">{MODELS.map((m, i) => <i key={m.id} className={i === mi ? 'on' : ''} />)}</div>
            </div>
          </div>
        </section>

        <section className="sec how light" id="como">
          <div className="wrap">
            <p className="tag fx">Como funciona</p>
            <h2 className="fx">Quatro passos<br />até a sua moto.</h2>
            <ol className="steps">
              <li className="fx"><em>01</em><b>Fale com a gente</b><span>Pelo WhatsApp ou pelo Instagram, conte qual moto você quer.</span></li>
              <li className="fx"><em>02</em><b>Simulação</b><span>Consórcio Honda ou financiamento, com as opções explicadas.</span></li>
              <li className="fx"><em>03</em><b>Documentação</b><span>A gente orienta o que precisa e acompanha o processo.</span></li>
              <li className="fx"><em>04</em><b>Retirada da 0km</b><span>Sua moto nova, entregue com a comemoração que ela merece.</span></li>
            </ol>
          </div>
        </section>

        <section className="sec units light" id="unidades">
          <div className="wrap">
            <p className="tag fx">Onde estamos</p>
            <h2 className="fx">Duas lojas,<br />um atendimento.</h2>
            <div className="cards">
              <article className="fx"><b>Ponto Chic</b><span>Padre Miguel, Rio de Janeiro</span></article>
              <article className="fx"><b>Bangu Shopping</b><span>Bangu, Rio de Janeiro</span></article>
              <article className="fx"><b>Online</b><span>Instagram @allan.motospace e WhatsApp</span></article>
            </div>
            <div className="bigcta fx">
              <h3>Simule a sua 0km.</h3>
              <div>
                <a className="btn" href={waLink('Olá! Quero simular minha moto 0km Honda.')} target="_blank" rel="noopener">Chamar no WhatsApp</a>
                <a className="btn ghost dk" href={IG} target="_blank" rel="noopener">Ver o Instagram</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <img src={base + 'logo.png'} alt="" width="56" height="31" />
          <p>Demo feita pela Próxima IA</p>
          <small>Imagens dos produtos: Honda, ilustrativas. Condições sob consulta.</small>
        </div>
      </footer>

      {lgpd && (
        <div className="lgpd" role="dialog" aria-label="Aviso de privacidade">
          <p>Este site usa apenas cookies essenciais e não coleta dados pessoais por conta própria. Ao chamar no WhatsApp, valem as regras do aplicativo. Saiba mais na Lei Geral de Proteção de Dados (LGPD).</p>
          <button onClick={() => { try { localStorage.setItem('lgpd-ok', '1') } catch {} setLgpd(false) }}>Entendi</button>
        </div>
      )}
    </>
  )
}
