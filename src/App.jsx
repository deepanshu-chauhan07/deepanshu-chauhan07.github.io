import { useEffect, useRef, useState } from 'react'
import { motion, MotionConfig, AnimatePresence } from 'framer-motion'
import { links, projects, experience, skills, education, certs } from './data.js'
import { BenchExplorer, GatePlayground, CommandPalette, ToastProvider, CopyEmail } from './Interactive.jsx'

const sections = [['about', 'About'], ['experience', 'Experience'], ['projects', 'Projects'], ['skills', 'Skills'], ['education', 'Education'], ['contact', 'Contact']]

function useActive() {
  const [active, setActive] = useState('about')
  useEffect(() => {
    const obs = new IntersectionObserver(
      es => es.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    )
    sections.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])
  return active
}

const Icon = {
  github: <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" fill="currentColor" />,
  linkedin: <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21H9z" fill="currentColor" />,
  mail: <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zm1.8.2 7.2 5.6 7.2-5.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
}
const Arrow = () => <span className="arrow" aria-hidden="true">↗</span>

const replays = [
  {
    label: 'replay · case B01 · gpt-oss-120b',
    lines: [
      ['cmd', '$ repofix fix …/issues/1'],
      ['dim', '  "Discount applied twice when cart has a bundle item"'],
      ['step', '› triage      bug report'],
      ['step', '› sandbox     46 tests pass at base, no network'],
      ['step', '› reproduce   failing test written and frozen'],
      ['step', '› fix         3 lines changed'],
      ['step', '› proof gate  8/8 checks passed'],
      ['ok', '✓ draft PR opened · hidden tests 2/2'],
    ],
  },
  {
    label: 'replay · case U01 · llama3.1-8b',
    lines: [
      ['cmd', '$ repofix fix …/issues/23'],
      ['dim', '  "The dashboard is really slow since last week"'],
      ['step', '› triage      looks like a question, not a bug'],
      ['warn', '! handed to a person · label needs-human'],
      ['dim', '  no guessed fix, no pull request'],
    ],
  },
]

function AgentTerminal() {
  const [r, setR] = useState(0)
  const [line, setLine] = useState(0)
  const [ch, setCh] = useState(0)
  const reduce = useRef(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const script = replays[r].lines
  useEffect(() => {
    if (reduce.current) return
    let t
    if (line >= script.length) {
      t = setTimeout(() => { setR(x => (x + 1) % replays.length); setLine(0); setCh(0) }, 3200)
    } else if (ch < script[line][1].length) {
      t = setTimeout(() => setCh(c => c + 1), script[line][0] === 'cmd' ? 38 : 14)
    } else {
      t = setTimeout(() => { setLine(l => l + 1); setCh(0) }, line === 0 ? 500 : 380)
    }
    return () => clearTimeout(t)
  }, [r, line, ch, script])
  const shown = reduce.current ? script.map(l => l[1]) : script.slice(0, line + 1).map((l, i) => (i < line ? l[1] : l[1].slice(0, ch)))
  return (
    <div className="term" aria-label="Animated replay of RepoFix runs">
      <div className="term-bar">
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="term-label">{replays[r].label}</span>
      </div>
      <pre className="term-body" aria-hidden="true">
        {shown.map((txt, i) => (
          <div key={r + '-' + i} className={`tl ${script[i][0]}`}>
            {txt}
            {i === shown.length - 1 && line < script.length && <span className="cursor" />}
          </div>
        ))}
        {line >= script.length && <div className="tl cmd">$ <span className="cursor" /></div>}
      </pre>
    </div>
  )
}

function Shots({ items }) {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const k = e => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowRight') setI(x => (x + 1) % items.length)
      if (e.key === 'ArrowLeft') setI(x => (x - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, items.length])
  const cur = items[i]
  return (
    <div className="shots">
      <button className="shot-main" onClick={() => setOpen(true)} aria-label={`Enlarge screenshot: ${cur.caption}`}>
        <AnimatePresence mode="wait">
          <motion.img key={cur.src} src={cur.src} alt={cur.caption} loading="lazy"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
        </AnimatePresence>
        <span className="shot-zoom">Click to enlarge</span>
      </button>
      <p className="shot-cap">{cur.caption}</p>
      {items.length > 1 && (
        <div className="shot-thumbs">
          {items.map((it, k) => (
            <button key={it.src} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={it.caption}>
              <img src={it.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <AnimatePresence>
        {open && (
          <motion.div className="lightbox" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.figure onClick={e => e.stopPropagation()} initial={{ scale: 0.96 }} animate={{ scale: 1 }}>
              <img src={cur.src} alt={cur.caption} />
              <figcaption>{cur.caption}{items.length > 1 && <span> · {i + 1} of {items.length} · use ← → to switch</span>}</figcaption>
            </motion.figure>
            <button className="lb-close" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Sidebar() {
  const active = useActive()
  return (
    <header className="side">
      <div>
        <motion.h1 className="name" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <a href="#top">Deepanshu Singh Chauhan</a>
        </motion.h1>
        <motion.p className="role" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
          AI Engineer
        </motion.p>
        <motion.p className="tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
          I build AI agents and the evaluations that prove they work.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35 }}>
          <AgentTerminal />
        </motion.div>
        <nav className="toc" aria-label="Sections">
          <ul>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className={active === id ? 'active' : ''}>
                  <span className="toc-line" /><span className="toc-label">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="side-foot">
        <ul className="socials">
          <li><a href={links.github} aria-label="GitHub" title="GitHub"><svg viewBox="0 0 24 24">{Icon.github}</svg></a></li>
          <li><a href={links.linkedin} aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24">{Icon.linkedin}</svg></a></li>
          <li><a href={`mailto:${links.email}`} aria-label="Email" title="Email"><svg viewBox="0 0 24 24">{Icon.mail}</svg></a></li>
        </ul>
        <a href={links.resume} className="btn">View resume</a>
      </div>
    </header>
  )
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="section" aria-label={title}>
      <h2 className="section-title">{title}</h2>
      {children}
    </section>
  )
}

function Card({ aside, children, href }) {
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {href && <a className="card-link" href={href} aria-hidden="true" tabIndex={-1} />}
      <div className="card-aside">{aside}</div>
      <div className="card-main">{children}</div>
    </motion.div>
  )
}

const Chips = ({ items }) => <ul className="chips-list">{items.map(t => <li key={t}>{t}</li>)}</ul>

function About() {
  return (
    <Section id="about" title="About">
      <div className="prose">
        <p>
          I'm an <strong>AI engineer</strong> who works on the part of AI that most demos skip: making
          sure the system actually works. My focus is <strong>coding agents</strong> and the
          <strong> benchmarks, verifiers and test harnesses</strong> that measure them.
        </p>
        <p>
          At <strong>AirDawg Labs</strong> I evaluate AI coding agents on SWE-bench and Terminal-Bench
          tasks and engineer new benchmark tasks from real pull requests: 78 submitted, 70 accepted.
          On my own I built <a href="#repofix">RepoFix</a>, a tool-calling agent that turns a GitHub
          issue into a tested pull request and is not allowed to open one until its fix passes an
          eight-check proof gate.
        </p>
        <p>
          I work mostly in Python, with Docker, FastAPI, LiteLLM and pytest, and I care about
          reproducible results, honest numbers and safety enforced in code rather than in prompts.
        </p>
      </div>
    </Section>
  )
}

function Experience() {
  const [tb, su] = projects
  return (
    <Section id="experience" title="Experience">
      <Card aside={<>Jul 2026 — Present</>}>
        <h3 className="card-title">{experience.title} · <span className="accent">{experience.org}</span></h3>
        <p className="card-sub">Remote</p>
        <ul className="bullets">{experience.bullets.map(b => <li key={b}>{b}</li>)}</ul>
        <Chips items={['Python', 'Docker', 'Harbor', 'SWE-bench', 'Terminal-Bench', 'LLM evaluation']} />
      </Card>
      {[tb, su].map(p => (
        <Card key={p.title} aside={<><span className="big-stat">{p.stat.done}/{p.stat.total}</span><span className="stat-cap">accepted · {p.stat.pct}</span></>}>
          <h3 className="card-title" id={p.id}>{p.title}</h3>
          <p className="card-sub">AirDawg Labs</p>
          <p className="card-text">{p.sub}</p>
          <ul className="bullets">{p.bullets.map(b => <li key={b}>{b}</li>)}</ul>
          <Chips items={p.stack.split(' · ')} />
        </Card>
      ))}
      <a className="more-link" href={links.resume}>View full resume <Arrow /></a>
    </Section>
  )
}

function Toggle({ label, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="toggle">
      <button className="toggle-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className={`caret ${open ? 'open' : ''}`} aria-hidden="true">›</span>{label}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="toggle-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="toggle-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Projects() {
  const sales = projects[2]
  return (
    <Section id="projects" title="Projects">
      <Card aside={<span className="tag-featured">Featured</span>}>
        <h3 className="card-title" id="repofix">
          <a href={links.repofix}>RepoFix — AI coding agent <Arrow /></a>
        </h3>
        <Shots items={[
          { src: '/shots/repofix-benchmark.webp', caption: 'RepoFix dashboard: benchmark results for all three models' },
          { src: '/shots/repofix-run.webp', caption: 'A run page: timeline and the proof gate (run with the scripted test model)' },
          { src: '/shots/repofix-runs.webp', caption: 'All runs, with state, pull request, duration and tokens' },
        ]} />
        <p className="card-text">
          Turns a GitHub issue into a tested draft pull request. It reproduces the bug with a failing
          test in a network-less Docker sandbox, freezes that test, then fixes the code with a
          tool-calling agent. An eight-check proof gate runs the suite three times and decides from
          test results alone. A person always merges.
        </p>
        <div className="metrics">
          <div><strong>17/22</strong><span>bugs fixed</span></div>
          <div><strong>0</strong><span>wrong PRs</span></div>
          <div><strong>4/4</strong><span>injections blocked</span></div>
          <div><strong>400+</strong><span>tests</span></div>
        </div>
        <ul className="bullets">
          <li>25-case benchmark (22 planted bugs, 4 with prompt injection, 3 that must not be fixed), scored with hidden tests the agent never sees.</li>
          <li>Compared gpt-oss-120b (Groq) with local Llama 3.1 8B and Qwen 2.5 Coder 7B: the small models fixed nothing but never opened a wrong PR.</li>
          <li>Fixed real model-integration bugs: malformed tool calls from gpt-oss and tool calls returned as plain JSON text by Qwen.</li>
        </ul>
        <Chips items={['Python', 'FastAPI', 'LiteLLM', 'Docker', 'GitHub App', 'SQLite', 'pytest']} />
        <div id="gate" />
        <Toggle label="Try the proof gate (interactive)"><GatePlayground /></Toggle>
        <Toggle label="Explore all 25 benchmark cases (interactive)"><BenchExplorer /></Toggle>
      </Card>

      <Card aside={<>Project</>}>
        <h3 className="card-title"><a href={sales.links[0][1]}>{sales.title} <Arrow /></a></h3>
        <Shots items={[{ src: '/shots/salesiq.webp', caption: 'SalesIQ live on Render: sign-in screen' }]} />
        <p className="card-text">{sales.sub} {sales.bullets.join(' ')}</p>
        <p className="inline-links">
          {sales.links.map(([label, href]) => <a key={href} href={href}>{label} <Arrow /></a>)}
        </p>
        <Chips items={sales.stack.split(' · ')} />
      </Card>
    </Section>
  )
}

function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div className="skill-groups">
        {skills.map(([k, v]) => (
          <motion.div key={k} className="skill-group" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
            <h3>{k}</h3>
            <Chips items={v.split(/,\s*/)} />
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

function Education() {
  return (
    <Section id="education" title="Education">
      {education.map(([deg, school, score]) => (
        <Card key={deg} aside={<span className="big-stat">{score}</span>}>
          <h3 className="card-title">{deg}</h3>
          <p className="card-sub">{school}</p>
        </Card>
      ))}
      {certs.map(([name, href]) => (
        <Card key={name} aside={<>Certificate</>} href={href}>
          <h3 className="card-title"><a href={href}>{name} <Arrow /></a></h3>
          <p className="card-sub">Cisco Networking Academy</p>
        </Card>
      ))}
    </Section>
  )
}

function Contact() {
  return (
    <Section id="contact" title="Contact">
      <div className="prose">
        <p>
          I'm looking for <strong>AI engineer</strong> roles, including AI evaluation and
          forward-deployed engineering. If you are hiring or want to talk about agents and evals,
          email me.
        </p>
      </div>
      <p className="contact-mail">
        <a href={`mailto:${links.email}`}>{links.email}</a>
        <CopyEmail className="btn btn-sm" label="Copy" />
      </p>
      <p className="footer-note">Built with React and Vite. © 2026.</p>
    </Section>
  )
}

export default function App() {
  const [palette, setPalette] = useState(false)
  useEffect(() => { document.documentElement.dataset.theme = 'dark' }, [])
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <CommandPalette open={palette} setOpen={setPalette} />
        <div className="layout" id="top">
          <Sidebar />
          <main className="content">
            <About />
            <Experience />
            <Projects />
            <Skills />
            <Education />
            <Contact />
          </main>
        </div>
      </ToastProvider>
    </MotionConfig>
  )
}
