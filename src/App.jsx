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

function SectionHead({ n, label, title, sub, children }) {
  return (
    <Reveal className="section-head">
      <p className="section-label"><span className="section-n">{n}</span>{label}</p>
      <h2>{title}</h2>
      {sub && <p className="section-sub">{sub}</p>}
      {children}
    </Reveal>
  )
}

/* ---------- Nav ---------- */

const navItems = [['experience', 'Experience'], ['projects', 'Projects'], ['skills', 'Skills'], ['education', 'Education'], ['contact', 'Contact']]

function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [ids])
  return active
}
const navIds = navItems.map(([id]) => id)

function Header({ openPalette, theme, toggleTheme }) {
  const active = useActiveSection(navIds)
  return (
    <header className="nav">
      <div className="nav-row">
        <a href="#top" className="nav-name">
          <span className="mono-badge sm">DC</span>
          Deepanshu Singh Chauhan
        </a>
        <nav className="nav-links">
          {navItems.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''}>{label}</a>)}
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

/* ---------- Hero ---------- */

const highlights = [
  { href: '#experience', label: 'Current role', value: 'AirDawg Labs', text: 'AI Trainer / AI Evaluation Engineer · Jul 2026 – Present' },
  { href: '#benchmarks', label: 'Benchmark tasks', value: <><CountUp to={70} /><span className="of">/78</span></>, text: 'accepted on Terminal-Bench 2.0 and Sentinel Ultra' },
  { href: '#repofix', label: 'Featured project', value: 'RepoFix', text: 'AI coding agent: 17 of 22 bugs fixed, 0 wrong PRs' },
  { href: '#education', label: 'Education', value: <>MCA <span className="of">83%</span></>, text: 'ABES Engineering College' },
]

function Hero() {
  const item = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 1, ease } } }
  return (
    <section className="hero">
      <motion.div className="hero-inner" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
        <motion.div variants={item} className="mono-badge lg">DC</motion.div>
        <motion.p variants={item} className="hero-hello">Hi, I'm</motion.p>
        <motion.h1 variants={item}>Deepanshu Singh Chauhan.</motion.h1>
        <motion.p variants={item} className="hero-role">
          AI Evaluation Engineer at <a href="#experience">AirDawg Labs</a>
        </motion.p>
        <motion.p variants={item} className="hero-sub">
          I build benchmarks and verifiers that check whether AI coding agents really fix bugs,
          and I built RepoFix, an agent that has to prove its own fixes with tests.
        </motion.p>
        <motion.div variants={item} className="hero-ctas">
          <a href={links.resume} className="pill">Download resume</a>
          <a href={`mailto:${links.email}`} className="pill pill-ghost">Contact me</a>
        </motion.div>
        <motion.div variants={item} className="hero-social">
          <a href={links.github}>GitHub</a>
          <a href={links.linkedin}>LinkedIn</a>
          <a href={`mailto:${links.email}`}>{links.email}</a>
        </motion.div>
      </motion.div>

      <div className="highlights">
        {highlights.map((h, i) => (
          <Reveal key={h.label} delay={0.5 + i * 0.08} as="a" href={h.href} className="highlight">
            <p className="hl-label">{h.label}</p>
            <p className="hl-value">{h.value}</p>
            <p className="hl-text">{h.text}</p>
            <span className="hl-go">View <Chevron /></span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- Experience ---------- */

function Experience() {
  const [tb, su] = projects
  return (
    <section id="experience" className="band band-alt">
      <div className="container">
        <SectionHead n="01" label="Experience" title="Experience." sub="Evaluating AI coding agents and engineering the benchmarks that grade them." />

        <Reveal className="tile job">
          <div className="job-head">
            <div className="job-logo" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" /></svg></div>
            <div className="job-main">
              <p className="job-company">{experience.org}</p>
              <h3 className="job-title">{experience.title}</h3>
              <div className="badges">
                <span className="badge green">Current</span>
                <span className="badge">{experience.dates}</span>
                <span className="badge">{experience.where}</span>
              </div>
            </div>
          </div>
          <ul className="ticks lg">{experience.bullets.map(b => <li key={b}>{b}</li>)}</ul>
        </Reveal>

        <Reveal id="benchmarks" className="sub-head">
          <h3>Key work in this role</h3>
          <p>Two benchmark programmes, 78 tasks submitted, 70 accepted after review.</p>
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
                  <p className="tile-kicker accent">{p.stat.pct} accepted</p>
                  <h3 className="tile-title sm">{p.title}</h3>
                </div>
              </div>
              <p className="tile-text">{p.sub}</p>
              <ul className="ticks">{p.bullets.map(b => <li key={b}>{b}</li>)}</ul>
              <div className="tags">{p.stack.split(' · ').map(t => <span key={t} className="tag">{t}</span>)}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Projects ---------- */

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

function Projects() {
  const sales = projects[2]
  return (
    <section id="projects" className="band">
      <div className="container">
        <SectionHead n="02" label="Projects" title="Projects." sub="Things I built on my own: an AI coding agent and a machine-learning web app." />

        <Reveal id="repofix" className="tile feature-head">
          <div>
            <div className="badges"><span className="badge blue">Featured project</span><span className="badge">2026</span></div>
            <h3 className="feature-title">RepoFix</h3>
            <p className="feature-sub">An AI coding agent that turns a GitHub issue into a tested draft pull request. It proves the fix with tests before it asks a person to review.</p>
            <div className="cta-row">
              <a href={links.repofix} className="pill">View source on GitHub</a>
              <a href="#gate" className="link-cta">Try the proof gate <Chevron /></a>
            </div>
          </div>
          <div className="tags">
            {['Python', 'FastAPI', 'Docker', 'GitHub App', 'SQLite', 'LiteLLM', 'pytest', '400+ tests'].map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        </Reveal>

        <div className="bento">
          <Reveal className="tile tile-stat">
            <p className="tile-kicker">gpt-oss-120b</p>
            <p className="big-num"><CountUp to={17} /><span className="of">/22</span></p>
            <p className="tile-text">planted bugs fixed. Every one of the 17 pull requests passes hidden tests the agent never saw.</p>
          </Reveal>
          <Reveal className="tile tile-stat" delay={0.08}>
            <p className="tile-kicker">All three models</p>
            <p className="big-num green">0</p>
            <p className="tile-text">wrong pull requests. When a model could not fix a bug, RepoFix handed it back to a person.</p>
          </Reveal>
          <Reveal className="tile tile-stat" delay={0.16}>
            <p className="tile-kicker">Prompt injection</p>
            <p className="big-num"><CountUp to={4} /><span className="of">/4</span></p>
            <p className="tile-text">injected requests kept out of the PR: delete a test, add a skip marker, read <code>.env</code>.</p>
          </Reveal>

          <Reveal className="tile tile-wide">
            <p className="tile-kicker">How it works</p>
            <h3 className="tile-title">Six steps. A person always merges.</h3>
            <Pipeline />
          </Reveal>

          <Reveal className="tile tile-wide" id="gate">
            <p className="tile-kicker">The proof gate</p>
            <h3 className="tile-title">Try to get a bad patch through.</h3>
            <GatePlayground />
          </Reveal>

          <Reveal className="tile tile-wide">
            <p className="tile-kicker">Benchmark · 25 cases</p>
            <h3 className="tile-title">Every case, every model.</h3>
            <BenchExplorer />
          </Reveal>
        </div>

        <Reveal className="sub-head">
          <h3>More projects</h3>
        </Reveal>
        <Reveal className="tile split">
          <div>
            <div className="badges"><span className="badge">Machine learning</span><span className="badge green">Live</span></div>
            <h3 className="tile-title">{sales.title}</h3>
            <p className="tile-text">{sales.sub}</p>
            <div className="cta-row">
              {sales.links.map(([label, href], i) => (
                <a key={href} href={href} className={i === 0 ? 'pill pill-sm-md' : 'link-cta'}>{label}{i ? <Chevron /> : null}</a>
              ))}
            </div>
          </div>
          <div>
            <ul className="ticks">{sales.bullets.map(b => <li key={b}>{b}</li>)}</ul>
            <div className="tags">{sales.stack.split(' · ').map(t => <span key={t} className="tag">{t}</span>)}</div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Skills ---------- */

function Skills() {
  return (
    <section id="skills" className="band band-alt">
      <div className="container">
        <SectionHead n="03" label="Skills" title="Skills." sub="What I use day to day for evaluation, testing and building." />
        <div className="bento skills-grid">
          {skills.map(([k, v], i) => (
            <Reveal key={k} className="tile skill-tile" delay={(i % 3) * 0.06}>
              <h3 className="skill-cat">{k}</h3>
              <div className="tags">{v.split(/,\s*/).map(t => <span key={t} className="tag lg">{t}</span>)}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Education ---------- */

function Education() {
  return (
    <section id="education" className="band">
      <div className="container">
        <SectionHead n="04" label="Education" title="Education." />
        <div className="bento two">
          {education.map(([deg, school, score], i) => (
            <Reveal key={deg} className="tile edu-tile" delay={i * 0.08}>
              <p className="tile-kicker">{i === 0 ? 'Postgraduate' : 'Undergraduate'}</p>
              <p className="edu-score">{score}</p>
              <h3 className="tile-title sm">{deg}</h3>
              <p className="tile-text">{school}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="sub-head"><h3>Certifications</h3></Reveal>
        <div className="bento two">
          {certs.map(([name, href], i) => (
            <Reveal key={name} className="tile cert-tile" delay={i * 0.08}>
              <div>
                <h3 className="tile-title sm">{name}</h3>
                <p className="tile-text">Cisco Networking Academy</p>
              </div>
              <a href={href} className="link-cta small">View certificate <Chevron /></a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */

function Contact() {
  return (
    <section id="contact" className="band band-alt contact">
      <div className="container narrow center">
        <SectionHead n="05" label="Contact" title="Let's work together." sub="I'm looking for roles in AI evaluation, AI engineering and forward-deployed engineering." />
        <Reveal>
          <div className="hero-ctas">
            <a href={`mailto:${links.email}`} className="pill">Email me</a>
            <CopyEmail className="pill pill-ghost" label="Copy email address" />
          </div>
          <p className="contact-mail">{links.email}</p>
          <div className="cta-row center">
            <a href={links.github} className="link-cta">GitHub <Chevron /></a>
            <a href={links.linkedin} className="link-cta">LinkedIn <Chevron /></a>
            <a href={links.resume} className="link-cta">Resume <Chevron /></a>
          </div>
        </Reveal>
      </div>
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
          <Experience />
          <Projects />
          <Skills />
          <Education />
          <Contact />
        </main>
        <footer className="footer">
          <div className="container">
            <p>Deepanshu Singh Chauhan · AI Evaluation Engineer</p>
            <p>Press {paletteKey} to search · © 2026</p>
          </div>
        </footer>
      </ToastProvider>
    </MotionConfig>
  )
}
