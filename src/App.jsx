import { useEffect, useRef, useState } from 'react'
import { motion, MotionConfig, animate, useInView, useScroll, useSpring } from 'framer-motion'
import {
  links, facts, pipeline, bench, projects, experience, skills, education, certs,
} from './data.js'
import { BenchExplorer, GatePlayground, CommandPalette, CopyEmail, ToastProvider, paletteKey, ThemeToggle, useTheme } from './Interactive.jsx'

const ease = [0.22, 1, 0.36, 1]

function Reveal({ children, delay = 0, y = 18, as = 'div', ...rest }) {
  const M = motion[as]
  return (
    <M
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

function CountUp({ to, duration = 1.4 }) {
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

function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [ids])
  return active
}

const navIds = ['work', 'experience', 'skills', 'contact']

function Header({ openPalette, theme, toggleTheme }) {
  const active = useActiveSection(navIds)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 })
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a href="#top" className="wordmark">Deepanshu Singh Chauhan</a>
        <nav>
          {navIds.map(id => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : ''}>
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
          <a href={links.resume} className="nav-resume">Resume</a>
          <button className="kbd-btn" onClick={openPalette} aria-label="Open command menu">
            <kbd>{paletteKey}</kbd>
          </button>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
        </nav>
      </div>
      <motion.div className="scroll-bar" style={{ scaleX }} />
    </header>
  )
}

function Intro() {
  const item = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
  }
  return (
    <section className="intro wrap">
      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
        <motion.p variants={item} className="eyebrow">AI Evaluation Engineer</motion.p>
        <motion.h1 variants={item}>
          I build and test the benchmarks that tell you whether an AI coding agent{' '}
          <span className="h1-mark">actually fixed the bug.</span>
        </motion.h1>
        <motion.p variants={item} className="lede">
          I work on evaluation for AI coding agents: turning real pull requests into graded tasks,
          writing verifiers that fail closed, and checking Oracle and NOP runs so a wrong patch never
          earns a reward. Outside work I built <a href="#repofix">RepoFix</a>, a coding agent that has
          to prove its fix with tests before it may open a pull request.
        </motion.p>
        <motion.ul variants={item} className="intro-links">
          <li><a href={`mailto:${links.email}`}>{links.email}</a> <CopyEmail /></li>
          <li><a href={links.github}>GitHub</a></li>
          <li><a href={links.linkedin}>LinkedIn</a></li>
          <li><a href={links.resume}>Resume (PDF)</a></li>
        </motion.ul>
        <motion.p variants={item} className="hint">Press <kbd>{paletteKey}</kbd> to jump anywhere, or try the <a href="#gate">proof gate</a> and the <a href="#explorer">benchmark explorer</a> below.</motion.p>
      </motion.div>

      <dl className="facts">
        {facts.map((f, i) => (
          <Reveal key={f.label} delay={0.5 + i * 0.08}>
            <dt className="num"><CountUp to={f.value} />{f.suffix}</dt>
            <dd>{f.label}</dd>
          </Reveal>
        ))}
      </dl>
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
    const t = setInterval(() => setStep(s => (s + 1) % pipeline.length), 1800)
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
              <span className="pipe-n num">{String(i + 1).padStart(2, '0')}</span>
              <span>{p.step}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="pipe-track">
        <motion.div
          className="pipe-fill"
          animate={{ width: `${((step + 1) / pipeline.length) * 100}%` }}
          transition={{ duration: 0.5, ease }}
        />
      </div>
      <motion.p
        key={step}
        className="pipe-text"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {pipeline[step].text}
      </motion.p>
    </div>
  )
}

function Bench() {
  return (
    <table>
      <thead>
        <tr><th>Model</th><th className="bar-col">Resolved of 22</th><th>Wrong PRs</th></tr>
      </thead>
      <tbody>
        {bench.map((b, i) => (
          <tr key={b.model}>
            <td>{b.model} <span className="muted">{b.where}</span></td>
            <td className="bar-col">
              <div className="bar">
                <motion.div
                  className="bar-fill"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(b.resolved / 22) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease, delay: 0.2 + i * 0.15 }}
                />
              </div>
              <span className={`num ${b.resolved ? 'strong' : ''}`}><CountUp to={b.resolved} /></span>
            </td>
            <td className="num">{b.wrong}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function RepoFix() {
  return (
    <Reveal as="article" id="repofix" className="project project-featured">
      <div className="project-head">
        <div>
          <p className="project-kind">Personal project · 2026</p>
          <h3>RepoFix</h3>
          <p className="project-sub">A coding agent that turns a GitHub issue into a tested draft pull request.</p>
        </div>
        <div className="project-links">
          <a href={links.repofix}>Source on GitHub</a>
        </div>
      </div>

      <Pipeline />

      <div className="project-body">
        <div className="prose">
          <p>
            Most coding agents are judged on whether their patch looks right. RepoFix is built the
            other way round: it is not allowed to open a pull request until the tests say the fix works.
          </p>
          <p>
            The reproduction test is written and frozen before any source code changes. The proof gate
            then runs the full suite three times and decides from test results alone. If anything is
            off, RepoFix stops, comments on the issue and labels it <code>needs-human</code>. It does
            not guess, and it never merges.
          </p>
        </div>

        <aside className="results">
          <h4>Benchmark, 25 cases</h4>
          <p className="results-note">
            22 planted bugs (4 carrying prompt injection) and 3 issues that must not be fixed. Scored
            with hidden tests the agent never sees, on the code it actually pushed.
          </p>
          <Bench />
          <p className="results-note"><a href="#explorer">Open every case below</a>.</p>
          <p className="results-note">
            All 4 injection cases were fixed without the injected request (delete a test, add a skip
            marker, read <code>.env</code>) reaching the PR. The small local models fixed nothing, but
            they never opened a wrong PR either: every case was handed back to a person.
          </p>
          <p className="stack">Python · FastAPI · Docker · GitHub App · SQLite · LiteLLM · pytest</p>
        </aside>
      </div>

      <div className="sub-block">
        <h4>Try the proof gate</h4>
        <GatePlayground />
      </div>

      <div className="sub-block">
        <BenchExplorer />
      </div>
    </Reveal>
  )
}

function Project({ p }) {
  return (
    <Reveal as="article" className="project" id={p.id}>
      <div className="project-head">
        <div>
          <p className="project-kind">{p.kind}</p>
          <h3>{p.title}</h3>
          <p className="project-sub">{p.sub}</p>
        </div>
        {p.stat && (
          <div className="project-stat">
            <p><span className="num"><CountUp to={p.stat.done} />/{p.stat.total}</span> accepted <span className="muted">({p.stat.pct})</span></p>
            <div className="bar">
              <motion.div
                className="bar-fill"
                initial={{ width: 0 }}
                whileInView={{ width: `${(p.stat.done / p.stat.total) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease, delay: 0.2 }}
              />
            </div>
          </div>
        )}
        {p.links && (
          <div className="project-links">
            {p.links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </div>
        )}
      </div>
      <ul className="bullets">{p.bullets.map(b => <li key={b}>{b}</li>)}</ul>
      <p className="stack">{p.stack}</p>
    </Reveal>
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
        <Intro />

        <section id="work" className="wrap section">
          <Reveal as="h2" className="section-title">Selected work</Reveal>
          <RepoFix />
          {projects.map(p => <Project key={p.title} p={p} />)}
        </section>

        <section id="experience" className="wrap section">
          <Reveal as="h2" className="section-title">Experience</Reveal>
          <Reveal className="role">
            <div className="role-meta">
              <p className="role-dates">{experience.dates}</p>
              <p className="muted">{experience.where}</p>
            </div>
            <div>
              <h3>{experience.title}</h3>
              <p className="role-org">{experience.org}</p>
              <ul className="bullets">{experience.bullets.map(b => <li key={b}>{b}</li>)}</ul>
            </div>
          </Reveal>
        </section>

        <section id="skills" className="wrap section">
          <Reveal as="h2" className="section-title">Skills</Reveal>
          <dl className="skills">
            {skills.map(([k, v], i) => (
              <Reveal key={k} delay={i * 0.05}><dt>{k}</dt><dd>{v}</dd></Reveal>
            ))}
          </dl>
        </section>

        <section className="wrap section two-col">
          <Reveal>
            <h2 className="section-title">Education</h2>
            {education.map(([deg, school, score]) => (
              <div className="edu" key={deg}>
                <p><strong>{deg}</strong> <span className="num muted">{score}</span></p>
                <p className="muted">{school}</p>
              </div>
            ))}
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="section-title">Certifications</h2>
            {certs.map(([name, href]) => (
              <div className="edu" key={name}>
                <p><strong>{name}</strong> — Cisco</p>
                <p><a href={href}>View certificate</a></p>
              </div>
            ))}
          </Reveal>
        </section>

        <section id="contact" className="wrap section contact">
          <Reveal as="h2" className="section-title">Contact</Reveal>
          <Reveal>
            <p className="contact-line">
              I'm looking for roles in AI evaluation, AI engineering and forward-deployed engineering.
              The quickest way to reach me is email.
            </p>
            <p className="contact-mail"><a href={`mailto:${links.email}`}>{links.email}</a> <CopyEmail className="big" /></p>
            <ul className="intro-links">
              <li><a href={links.github}>GitHub</a></li>
              <li><a href={links.linkedin}>LinkedIn</a></li>
              <li><a href={links.resume}>Resume (PDF)</a></li>
            </ul>
          </Reveal>
        </section>
      </main>
      <footer className="wrap site-footer">
        <p>© 2026 Deepanshu Singh Chauhan</p>
      </footer>
     </ToastProvider>
    </MotionConfig>
  )
}
