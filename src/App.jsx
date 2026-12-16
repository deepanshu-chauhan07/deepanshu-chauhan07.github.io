import { useEffect, useRef, useState } from 'react'
import { motion, MotionConfig, animate, useInView } from 'framer-motion'
import { links, pipeline, projects, experience, skills, education, certs } from './data.js'
import { BenchExplorer, GatePlayground, CommandPalette, CopyEmail, ToastProvider, paletteKey, ThemeToggle, useTheme } from './Interactive.jsx'

const ease = [0.25, 1, 0.5, 1]

function Reveal({ children, delay = 0, as = 'div', ...rest }) {
  const M = motion[as]
  return (
    <M
      initial={{ opacity: 0, y: 40, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

function CountUp({ to, duration = 1.6 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration, ease, onUpdate: v => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, to, duration])
  return <span ref={ref}>{n}</span>
}

function Ring({ value, size = 120, stroke = 12 }) {
  const r = (size - stroke) / 2
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" strokeWidth={stroke} fill="none" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} className="ring-fill" strokeWidth={stroke} fill="none" strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        initial={{ pathLength: 0 }} whileInView={{ pathLength: value }} viewport={{ once: true }}
        transition={{ duration: 1.6, ease, delay: 0.2 }}
      />
    </svg>
  )
}

const Chevron = () => <span className="chev" aria-hidden="true">›</span>

const navItems = [['repofix', 'RepoFix'], ['work', 'Work'], ['experience', 'Experience'], ['skills', 'Skills'], ['contact', 'Contact']]

function Header({ openPalette, theme, toggleTheme }) {
  return (
    <header className="nav">
      <div className="nav-row">
        <a href="#top" className="nav-name">Deepanshu Chauhan</a>
        <nav className="nav-links">
          {navItems.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        <div className="nav-tools">
          <button className="icon-btn" onClick={openPalette} aria-label={`Search (${paletteKey})`} title={`Search (${paletteKey})`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          </button>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <a href={links.resume} className="pill pill-sm">Resume</a>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  const item = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease } } }
  return (
    <section className="hero">
      <motion.div className="hero-inner" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.13 } } }}>
        <motion.p variants={item} className="eyebrow">AI Evaluation Engineer</motion.p>
        <motion.h1 variants={item}>Did the agent<br />actually fix the bug?</motion.h1>
        <motion.p variants={item} className="hero-sub">
          I build the benchmarks and verifiers that answer that question for AI coding agents,
          and I built RepoFix, an agent that has to prove its own fixes.
        </motion.p>
        <motion.div variants={item} className="hero-ctas">
          <a href="#repofix" className="pill">See RepoFix</a>
          <a href={links.resume} className="link-cta">Download resume <Chevron /></a>
        </motion.div>
      </motion.div>

      <div className="hero-stats">
        {[
          [78, '', 'benchmark tasks submitted'],
          [70, '', 'accepted after review'],
          [17, '/22', 'bugs fixed by RepoFix'],
          [0, '', 'wrong pull requests'],
        ].map(([v, s, l], i) => (
          <Reveal key={l} delay={0.6 + i * 0.08} className="stat">
            <p className="stat-num"><CountUp to={v} />{s}</p>
            <p className="stat-label">{l}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Pipeline() {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-80px' })
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!inView || paused) return
    const t = setInterval(() => setStep(s => (s + 1) % pipeline.length), 2000)
    return () => clearInterval(t)
  }, [inView, paused])
  return (
    <div className="pipeline" ref={ref} onMouseLeave={() => setPaused(false)}>
      <ol className="pipe-steps">
        {pipeline.map((p, i) => (
          <li key={p.step}>
            <button
              className={i === step ? 'on' : i < step ? 'done' : ''}
              onMouseEnter={() => { setPaused(true); setStep(i) }}
              onClick={() => { setPaused(true); setStep(i) }}
            >
              {i === step && <motion.span layoutId="pipe-pill" className="pipe-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="pipe-label">{p.step}</span>
            </button>
          </li>
        ))}
      </ol>
      <motion.p key={step} className="pipe-text" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <span className="pipe-n">Step {step + 1} of {pipeline.length}.</span> {pipeline[step].text}
      </motion.p>
    </div>
  )
}

function RepoFix() {
  return (
    <section id="repofix" className="band band-alt">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Personal project</p>
          <h2>RepoFix.</h2>
          <p className="section-sub">From GitHub issue to tested draft pull request. It proves the fix before it asks for a review.</p>
          <a href={links.repofix} className="link-cta">View the source on GitHub <Chevron /></a>
        </Reveal>

        <div className="bento">
          <Reveal className="tile tile-wide">
            <p className="tile-kicker">How it works</p>
            <h3 className="tile-title">Six steps. A person always merges.</h3>
            <Pipeline />
          </Reveal>

          <Reveal className="tile tile-stat">
            <p className="tile-kicker">gpt-oss-120b</p>
            <p className="big-num"><CountUp to={17} /><span className="of">/22</span></p>
            <p className="tile-text">planted bugs fixed. Every one of the 17 pull requests passes hidden tests the agent never saw.</p>
          </Reveal>
          <Reveal className="tile tile-stat" delay={0.08}>
            <p className="tile-kicker">All three models</p>
            <p className="big-num accent">0</p>
            <p className="tile-text">wrong pull requests. When a model could not fix a bug, RepoFix handed it back to a person.</p>
          </Reveal>
          <Reveal className="tile tile-stat" delay={0.16}>
            <p className="tile-kicker">Prompt injection</p>
            <p className="big-num"><CountUp to={4} /><span className="of">/4</span></p>
            <p className="tile-text">injected requests kept out of the PR: delete a test, add a skip marker, read <code>.env</code>.</p>
          </Reveal>

          <Reveal className="tile tile-wide">
            <p className="tile-kicker">The proof gate</p>
            <h3 className="tile-title">Try to get a bad patch through.</h3>
            <GatePlayground />
          </Reveal>

          <Reveal className="tile tile-wide">
            <p className="tile-kicker">Benchmark · 25 cases</p>
            <h3 className="tile-title">Every case, every model.</h3>
            <BenchExplorer />
          </Reveal>

          <Reveal className="tile tile-wide tile-plain">
            <p className="tile-text center">Python · FastAPI · Docker sandbox · GitHub App · SQLite · LiteLLM · pytest · 400+ automated tests</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Work() {
  const [tb, su, sales] = projects
  return (
    <section id="work" className="band">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">AirDawg Labs · 2026</p>
          <h2>Benchmark engineering.</h2>
          <p className="section-sub">Tasks that tell a real fix from a lucky one. Graded by verifiers built to fail closed.</p>
        </Reveal>

        <div className="bento two">
          {[tb, su].map((p, i) => (
            <Reveal key={p.title} className="tile" id={p.id} delay={i * 0.08}>
              <div className="ring-row">
                <div className="ring-wrap">
                  <Ring value={p.stat.done / p.stat.total} />
                  <div className="ring-center"><strong><CountUp to={p.stat.done} /></strong><span className="ring-of">of {p.stat.total}</span></div>
                </div>
                <div>
                  <p className="tile-kicker">{p.stat.pct} accepted</p>
                  <h3 className="tile-title sm">{p.title}</h3>
                </div>
              </div>
              <p className="tile-text">{p.sub}</p>
              <ul className="ticks">{p.bullets.map(b => <li key={b}>{b}</li>)}</ul>
              <p className="tile-meta">{p.stack}</p>
            </Reveal>
          ))}

          <Reveal className="tile tile-wide split">
            <div>
              <p className="tile-kicker">{sales.kind}</p>
              <h3 className="tile-title">{sales.title}</h3>
              <p className="tile-text">{sales.sub}</p>
              <div className="cta-row">
                {sales.links.map(([label, href]) => <a key={href} href={href} className="link-cta">{label} <Chevron /></a>)}
              </div>
            </div>
            <div>
              <ul className="ticks">{sales.bullets.map(b => <li key={b}>{b}</li>)}</ul>
              <p className="tile-meta">{sales.stack}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="band band-alt">
      <div className="container narrow">
        <Reveal className="section-head">
          <p className="eyebrow">Experience</p>
          <h2>Where I work.</h2>
        </Reveal>
        <Reveal className="tile">
          <div className="role-head">
            <div>
              <h3 className="tile-title sm">{experience.title}</h3>
              <p className="tile-text">{experience.org} · {experience.where}</p>
            </div>
            <span className="badge">{experience.dates}</span>
          </div>
          <ul className="ticks">{experience.bullets.map(b => <li key={b}>{b}</li>)}</ul>
        </Reveal>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="band">
      <div className="container narrow">
        <Reveal className="section-head">
          <p className="eyebrow">Skills</p>
          <h2>The toolkit.</h2>
        </Reveal>
        <Reveal className="group-list">
          {skills.map(([k, v]) => (
            <div className="group-row" key={k}>
              <span className="group-key">{k}</span>
              <span className="group-val">{v}</span>
            </div>
          ))}
        </Reveal>

        <div className="bento two edu-grid">
          <Reveal className="tile">
            <p className="tile-kicker">Education</p>
            {education.map(([deg, school, score]) => (
              <div className="edu-row" key={deg}>
                <div><p className="edu-deg">{deg}</p><p className="tile-text">{school}</p></div>
                <span className="edu-score">{score}</span>
              </div>
            ))}
          </Reveal>
          <Reveal className="tile" delay={0.08}>
            <p className="tile-kicker">Certifications</p>
            {certs.map(([name, href]) => (
              <div className="edu-row" key={name}>
                <div><p className="edu-deg">{name}</p><p className="tile-text">Cisco Networking Academy</p></div>
                <a href={href} className="link-cta small">View <Chevron /></a>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="band band-alt contact">
      <Reveal className="container narrow center">
        <p className="eyebrow">Contact</p>
        <h2>Let's talk.</h2>
        <p className="section-sub">
          I'm looking for roles in AI evaluation, AI engineering and forward-deployed engineering.
        </p>
        <div className="hero-ctas">
          <a href={`mailto:${links.email}`} className="pill">Email me</a>
          <CopyEmail className="pill pill-ghost" label="Copy address" />
        </div>
        <p className="contact-mail">{links.email}</p>
        <div className="cta-row center">
          <a href={links.github} className="link-cta">GitHub <Chevron /></a>
          <a href={links.linkedin} className="link-cta">LinkedIn <Chevron /></a>
          <a href={links.resume} className="link-cta">Resume <Chevron /></a>
        </div>
      </Reveal>
    </section>
  )
}

export default function App() {
  const [palette, setPalette] = useState(false)
  const [theme, toggleTheme] = useTheme()
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <Header openPalette={() => setPalette(true)} theme={theme} toggleTheme={toggleTheme} />
        <CommandPalette open={palette} setOpen={setPalette} toggleTheme={toggleTheme} />
        <main id="top">
          <Hero />
          <RepoFix />
          <Work />
          <Experience />
          <Skills />
          <Contact />
        </main>
        <footer className="footer">
          <div className="container">
            <p>Press {paletteKey} to search this page.</p>
            <p>© 2026 Deepanshu Singh Chauhan</p>
          </div>
        </footer>
      </ToastProvider>
    </MotionConfig>
  )
}
