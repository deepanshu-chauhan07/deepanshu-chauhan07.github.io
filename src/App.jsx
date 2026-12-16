import { useEffect, useState } from 'react'
import { motion, MotionConfig, AnimatePresence } from 'framer-motion'
import { links, projects, experience, skills, education, certs } from './data.js'
import { BenchExplorer, GatePlayground, CommandPalette, ToastProvider, CopyEmail } from './Interactive.jsx'

function Fade({ children, delay = 0, as = 'div', ...rest }) {
  const M = motion[as]
  return (
    <M
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: 'easeOut', delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

const navItems = [['experience', 'Experience'], ['projects', 'Projects'], ['contract', 'Contract work'], ['skills', 'Skills'], ['education', 'Education'], ['contact', 'Contact']]

function Header() {
  // The big name is in the intro; the small one shows only after it scrolls away.
  const [showName, setShowName] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const h = document.querySelector('.name')
      setShowName(h ? h.getBoundingClientRect().bottom < 60 : window.scrollY > 200)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`topbar${showName ? "" : " at-top"}`}>
      <div className="container topbar-row">
        <a href="#top" className={`topbar-name${showName ? ' is-visible' : ''}`} aria-hidden={!showName} tabIndex={showName ? 0 : -1}>Deepanshu Singh Chauhan</a>
        <nav className="topbar-links">
          {navItems.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
      </div>
    </header>
  )
}

function Intro() {
  return (
    <section className="intro container">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
        <h1 className="name">Deepanshu Singh Chauhan</h1>
        <p className="title">AI Engineer</p>
        <p className="bio">
          I evaluate AI coding agents and build the benchmark tasks used to grade them: turning real
          pull requests into tasks, writing verifier tests, and checking Oracle and NOP runs so that
          wrong solutions do not pass. I also built RepoFix, a coding agent that must prove its fixes
          with tests before it opens a pull request.
        </p>
        <div className="actions">
          <a href={links.resume} className="btn btn-primary">Download resume</a>
          <a href={`mailto:${links.email}`} className="btn">Email me</a>
          <a href={links.github} className="btn">GitHub</a>
          <a href={links.linkedin} className="btn">LinkedIn</a>
        </div>
      </motion.div>
    </section>
  )
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="section container">
      <Fade as="h2" className="section-title">{title}</Fade>
      {children}
    </section>
  )
}

function Entry({ title, org, meta, children, links: entryLinks }) {
  return (
    <Fade className="entry">
      <div className="entry-head">
        <div>
          <h3 className="entry-title">{title}</h3>
          {org && <p className="entry-org">{org}</p>}
        </div>
        {meta && <p className="entry-meta">{meta}</p>}
      </div>
      {entryLinks && (
        <p className="entry-links">
          {entryLinks.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </p>
      )}
      {children}
    </Fade>
  )
}

function Experience() {
  const [tb, su] = projects
  return (
    <Section id="experience" title="Experience">
      <Entry title={experience.title} org={`${experience.org} · ${experience.where}`} meta={experience.dates}>
        <ul className="list">{experience.bullets.map(b => <li key={b}>{b}</li>)}</ul>

        <div className="subentries">
          {[tb, su].map(p => (
            <div className="subentry" key={p.title} id={p.id}>
              <div className="entry-head">
                <h4 className="subentry-title">{p.title}</h4>
                <p className="entry-meta strong">{p.stat.done} of {p.stat.total} tasks accepted ({p.stat.pct})</p>
              </div>
              <p className="muted">{p.sub}</p>
              <ul className="list">{p.bullets.map(b => <li key={b}>{b}</li>)}</ul>
              <p className="tech">{p.stack}</p>
            </div>
          ))}
        </div>
      </Entry>
    </Section>
  )
}

function Toggle({ label, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="toggle">
      <button className="toggle-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className={`caret ${open ? 'open' : ''}`} aria-hidden="true">▸</span> {label}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="toggle-body"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className="toggle-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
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

function Projects() {
  const sales = projects[2]
  return (
    <Section id="projects" title="Projects">
      <Entry
        title="RepoFix"
        org="AI coding agent · Personal project"
        meta="2026"
        links={[['Source code', links.repofix]]}
      >
        <div id="repofix" />
        <Shots items={[
          { src: '/shots/repofix-benchmark.webp', caption: 'RepoFix dashboard: benchmark results for all three models' },
          { src: '/shots/repofix-run.webp', caption: 'A run page: timeline and the proof gate (run with the scripted test model)' },
          { src: '/shots/repofix-runs.webp', caption: 'All runs, with state, pull request, duration and tokens' },
        ]} />
        <p>
          RepoFix turns a GitHub issue into a tested draft pull request. It reproduces the bug with a
          failing test inside a Docker sandbox, freezes that test, and only then changes the code. An
          eight-check proof gate runs the full test suite three times and decides, from test results
          alone, whether the fix is accepted. A person always reviews and merges.
        </p>

        <div className="results">
          <div><p className="result-num">17 / 22</p><p className="result-label">planted bugs fixed (gpt-oss-120b)</p></div>
          <div><p className="result-num">0</p><p className="result-label">wrong pull requests, across all three models</p></div>
          <div><p className="result-num">4 / 4</p><p className="result-label">prompt-injection attempts kept out of the PR</p></div>
        </div>

        <ul className="list">
          <li>Built a 25-case benchmark (22 planted bugs, 4 with prompt injection, 3 that must not be fixed), scored with hidden tests the agent never sees.</li>
          <li>Safety enforced in code: network-less, non-root sandbox; tests and CI config cannot be edited; a per-repo policy file limits what a fix may change.</li>
          <li>When a model cannot fix a bug, RepoFix stops and hands the issue back to a person instead of guessing.</li>
        </ul>
        <p className="tech">Python · FastAPI · Docker · GitHub App · SQLite · LiteLLM · pytest · 400+ automated tests</p>

        <div id="gate" />
        <Toggle label="Interactive: try the proof gate">
          <GatePlayground />
        </Toggle>
        <Toggle label="Interactive: explore all 25 benchmark cases">
          <BenchExplorer />
        </Toggle>
      </Entry>

      <Entry title={sales.title} org="Machine learning web app · Personal project" links={sales.links}>
        <Shots items={[
          { src: '/shots/salesiq-dashboard.webp', caption: 'SalesIQ dashboard after uploading the sample furniture dataset (1,000 products)' },
        ]} />
        <p>{sales.sub}</p>
        <ul className="list">{sales.bullets.map(b => <li key={b}>{b}</li>)}</ul>
        <p className="sample-data">
          To try the live demo, <a href="/salesiq-sample-furniture.csv" download>download the sample dataset</a> (CSV, 1,000 furniture products) and upload it on the site.
        </p>
        <p className="tech">{sales.stack}</p>
      </Entry>
    </Section>
  )
}

function Skills() {
  return (
    <Section id="skills" title="Skills">
      <Fade as="dl" className="skills">
        {skills.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </Fade>
    </Section>
  )
}

function Education() {
  return (
    <Section id="education" title="Education">
      {education.map(([deg, school, score]) => (
        <Entry key={deg} title={deg} org={school} meta={score} />
      ))}
      <Fade as="h3" className="subhead">Certifications</Fade>
      <div className="cert-grid">
        {certs.map(([name, href], i) => (
          <Fade key={name} delay={i * 0.06} className="cert-card">
            <h4 className="cert-name">{name}</h4>
            <p className="cert-org">Cisco Networking Academy</p>
            <a className="cert-link" href={href}>View certificate →</a>
          </Fade>
        ))}
      </div>
    </Section>
  )
}

function ContractWork() {
  const subject = encodeURIComponent('Benchmark task contract')
  const sample = encodeURIComponent('Sample benchmark task request')
  return (
    <Section id="contract" title="Contract work">
      <Fade as="p" className="contract-intro">
        I take contract work writing benchmark tasks for evaluating AI coding agents,
        the same kind of tasks I build every day: 70 of 78 accepted so far.
      </Fade>
      <div className="cert-grid contract-grid">
        <Fade className="cert-card">
          <h3 className="cert-name">SWE-bench tasks</h3>
          <p className="cert-org">From real GitHub pull requests, Python and Java</p>
          <ul className="list contract-list">
            <li>Issue-style task text that does not leak the fix</li>
            <li>Fail-to-pass and pass-to-pass tests that cover the whole PR</li>
            <li>Oracle patch and a Docker environment that builds</li>
          </ul>
          <p className="contract-price">$60–70 <span>per task</span></p>
        </Fade>
        <Fade delay={0.06} className="cert-card">
          <h3 className="cert-name">Terminal-Bench tasks</h3>
          <p className="cert-org">Terminal-Bench 2.0, 3.0, 4.0 and 4.1, Harbor format</p>
          <ul className="list contract-list">
            <li>Instruction, environment and reference solution</li>
            <li>Verifier tests checked against wrong and partial solutions</li>
            <li>Oracle passes and the untouched NOP run fails</li>
          </ul>
          <p className="contract-price">$70–80 <span>per task</span></p>
        </Fade>
      </div>
      <Fade>
        <p className="contract-note">
          Price depends on task difficulty. Every task is run locally before delivery, and I revise it after reviewer feedback at no extra cost.
        </p>
        <p className="contract-note">
          <strong>Task prices do not include model API costs.</strong>{' '}
          Agent runs used to test difficulty are billed to your account: you provide a dedicated API key with a spending limit, or run those checks on your side.
        </p>
        <p className="contract-note">
          Want to check quality first? Email me and I will send a sample task.
        </p>
        <p className="contract-direct">
          You can also send a contract directly, no need to email first.
        </p>
        <p className="contract-cta">
          <a className="btn btn-primary" href={`mailto:${links.email}?subject=${subject}`}>Email me about a task</a>
          <a className="btn" href={`mailto:${links.email}?subject=${sample}`}>Ask for a sample task</a>
        </p>
      </Fade>
    </Section>
  )
}

function Contact() {
  return (
    <Section id="contact" title="Contact">
      <Fade>
        <p className="contact-text">
          I am open to roles in AI evaluation, AI engineering and forward-deployed engineering.
          The best way to reach me is by email.
        </p>
        <p className="contact-mail">
          <a href={`mailto:${links.email}`}>{links.email}</a> <CopyEmail className="btn btn-sm" label="Copy" />
        </p>
        <p className="contact-links">
          <a href={links.github}>GitHub</a>
          <a href={links.linkedin}>LinkedIn</a>
          <a href={links.resume}>Resume (PDF)</a>
        </p>
      </Fade>
    </Section>
  )
}

// Touch screens have no hover, so zoom an element while the finger is on it.
const PRESS_TARGETS = '.name, .title, .cert-card, .results > div, .entry-meta.strong, .explorer-metrics > div, .shot-thumbs button, .section-title, .entry-title, .subhead, .subentry-title'
function useTouchZoom() {
  useEffect(() => {
    let current = null, timer = 0
    const release = () => {
      const el = current
      current = null
      clearTimeout(timer)
      if (el) timer = setTimeout(() => el.classList.remove('is-pressed'), 220)
    }
    const press = e => {
      const el = e.target.closest?.(PRESS_TARGETS)
      if (!el) return
      if (current && current !== el) current.classList.remove('is-pressed')
      clearTimeout(timer)
      current = el
      el.classList.add('is-pressed')
    }
    document.addEventListener('touchstart', press, { passive: true })
    document.addEventListener('touchend', release, { passive: true })
    document.addEventListener('touchcancel', release, { passive: true })
    document.addEventListener('touchmove', release, { passive: true })
    return () => {
      document.removeEventListener('touchstart', press)
      document.removeEventListener('touchend', release)
      document.removeEventListener('touchcancel', release)
      document.removeEventListener('touchmove', release)
    }
  }, [])
}

export default function App() {
  const [palette, setPalette] = useState(false)
  useTouchZoom()
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <Header />
        <CommandPalette open={palette} setOpen={setPalette} />
        <main id="top">
          <Intro />
          <Experience />
          <Projects />
          <ContractWork />
          <Skills />
          <Education />
          <Contact />
        </main>
        <footer className="footer container">
          <p>© 2026 Deepanshu Singh Chauhan</p>
        </footer>
      </ToastProvider>
    </MotionConfig>
  )
}
