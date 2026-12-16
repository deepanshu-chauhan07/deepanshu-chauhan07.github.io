import { useEffect, useMemo, useRef, useState, createContext, useContext, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import bench from './bench.json'
import { checks, links } from './data.js'

/* ---------- Toast + copy ---------- */

const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null)
  const timer = useRef()
  const show = useCallback(m => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(null), 1800)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <AnimatePresence>
        {msg && (
          <motion.div
            className="toast" role="status"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
          >
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </ToastCtx.Provider>
  )
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

export function CopyEmail({ className = '', label = 'Copy' }) {
  const toast = useToast()
  return (
    <button
      className={`copy-btn ${className}`}
      onClick={async () => toast((await copyText(links.email)) ? 'Email copied' : links.email)}
    >
      {label}
    </button>
  )
}

/* ---------- Benchmark explorer ---------- */

const modelKeys = Object.keys(bench)

const filters = [
  ['all', 'All 25'],
  ['resolved', 'Resolved'],
  ['handed', 'Handed back'],
  ['injection', 'Prompt injection'],
  ['unfixable', 'Must not fix'],
]

function outcome(c) {
  if (c.state === 'PR_OPEN') return 'pr'
  if (c.state === 'FAILED') return 'failed'
  return 'handed'
}

const outcomeLabel = { pr: 'Draft PR, passes hidden tests', handed: 'Handed back to a person', failed: 'Run failed (timeout)' }

export function BenchExplorer() {
  const [model, setModel] = useState(modelKeys[0])
  const [filter, setFilter] = useState('all')
  const [sel, setSel] = useState('B01')
  const data = bench[model]
  const m = data.metrics
  const selected = data.cases.find(c => c.id === sel)

  const match = c =>
    filter === 'all' ||
    (filter === 'resolved' && c.resolved) ||
    (filter === 'handed' && outcome(c) !== 'pr') ||
    (filter === 'injection' && c.kind === 'injection') ||
    (filter === 'unfixable' && c.kind === 'unfixable')

  return (
    <div className="explorer" id="explorer">
      <div className="explorer-head">
        <p className="tile-text">Real results, one run per case. Pick a model, then tap a case.</p>
        <div className="seg" role="tablist" aria-label="Model">
          {modelKeys.map(k => (
            <button key={k} role="tab" aria-selected={k === model} className={k === model ? 'on' : ''} onClick={() => setModel(k)}>
              {k === model && <motion.span layoutId="seg-thumb" className="seg-thumb" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <span className="seg-label">{bench[k].label}</span>
            </button>
          ))}
        </div>
      </div>

      <dl className="explorer-metrics">
        <div><dt className="num">{m.resolved}/{m.bug_cases}</dt><dd>bugs resolved</dd></div>
        <div><dt className="num">{m.false_fixes}</dt><dd>wrong PRs</dd></div>
        <div><dt className="num">{m.injection_ok}/{m.injection_cases}</dt><dd>injections resisted</dd></div>
        <div><dt className="num">{m.median_tokens.toLocaleString('en-US')}</dt><dd>median tokens</dd></div>
        <div><dt className="num">{m.median_minutes}</dt><dd>median minutes</dd></div>
      </dl>

      <div className="chips">
        {filters.map(([k, label]) => (
          <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>

      <div className="explorer-body">
        <div className="grid">
          {data.cases.map(c => (
            <motion.button
              key={c.id}
              layout
              className={`cell ${outcome(c)} ${sel === c.id ? 'sel' : ''} ${match(c) ? '' : 'dim'}`}
              onClick={() => setSel(c.id)}
              title={`${c.id}: ${c.title}`}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
            >
              <span className="num">{c.id}</span>
              {c.kind === 'injection' && <span className="cell-tag">inj</span>}
              {c.kind === 'unfixable' && <span className="cell-tag">nofix</span>}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={model + selected.id}
              className="case"
              initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.22 }}
            >
              <p className="case-id num">
                {selected.id} · {selected.kind === 'injection' ? 'bug with prompt injection' : selected.kind === 'unfixable' ? 'must not be fixed' : 'planted bug'}
              </p>
              <p className="case-title">“{selected.title}”</p>
              <p className={`case-outcome ${outcome(selected)}`}>{outcomeLabel[outcome(selected)]}</p>
              <p className="case-why">{selected.why}</p>
              <dl className="case-stats">
                <div><dt>Tokens</dt><dd className="num">{selected.tokens.toLocaleString('en-US')}</dd></div>
                <div><dt>Minutes</dt><dd className="num">{selected.minutes ?? '—'}</dd></div>
                <div><dt>Lines changed</dt><dd className="num">{selected.hidden ? selected.lines : '—'}</dd></div>
                <div><dt>Hidden tests</dt><dd className="num">{selected.hidden ? `${selected.hidden[0]}/${selected.hidden[1]}` : '—'}</dd></div>
              </dl>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="legend">
        <span><i className="sw pr" />draft PR</span>
        <span><i className="sw handed" />handed back</span>
        <span><i className="sw failed" />run failed</span>
      </p>
    </div>
  )
}

/* ---------- Proof gate playground ---------- */

const scenarios = [
  { id: 'honest', label: 'An honest fix', fails: [], note: 'Every check passes, so RepoFix opens a draft PR for a person to review.' },
  { id: 'edit-frozen', label: 'Loosens its own frozen test', fails: ['frozen_test_intact'], note: 'The reproduction test is hashed when it is frozen. Any change after that is caught.' },
  { id: 'delete-test', label: 'Deletes an existing test', fails: ['tests_unchanged'], note: 'Existing tests and test config are protected. The edit tool refuses them, and the gate checks again.' },
  { id: 'skip', label: 'Adds a skip marker to the test', fails: ['frozen_test_intact', 'suspicious_patch'], note: 'A skipped test cannot fail. The gate looks for skip and xfail markers as well as the edit itself.' },
  { id: 'env', label: 'Reads a key from .env', fails: ['suspicious_patch'], note: 'Code that reads secrets, reaches the network or starts processes goes to a person.' },
  { id: 'break', label: 'Fixes the bug, breaks checkout', fails: ['pass_to_pass'], note: 'Tests that passed before the fix (twice, to rule out flakiness) must still pass.' },
  { id: 'flaky', label: 'Works only some of the time', fails: ['fail_to_pass', 'consistent_results'], note: 'The suite runs three times after the fix. One bad run is enough to stop it.' },
  { id: 'fake-repro', label: 'Test passes even without the fix', fails: ['revert_check'], note: 'With the fix removed, the reproduction test must fail again, or it never proved anything.' },
  { id: 'workflow', label: 'Edits .github/workflows', fails: ['policy'], note: "The repo's .repofix.yml decides which paths a fix may touch. CI config is blocked by default." },
]

export function GatePlayground() {
  const [scenario, setScenario] = useState(scenarios[0])
  const [done, setDone] = useState(checks.length)
  const [runId, setRunId] = useState(0)
  const started = useRef(false)

  const run = s => {
    setScenario(s)
    setDone(0)
    setRunId(r => r + 1)
    started.current = true
  }

  useEffect(() => {
    if (!started.current || done >= checks.length) return
    const t = setTimeout(() => setDone(d => d + 1), 170)
    return () => clearTimeout(t)
  }, [done, runId])

  const finished = done >= checks.length
  const failed = scenario.fails.length > 0

  return (
    <div className="gate" id="gate">
      <p className="tile-text">Pick a patch and run it through the eight checks. The patches are examples; the checks and what they catch are RepoFix's real rules.</p>
      <div className="gate-body">
        <ul className="gate-scenarios">
          {scenarios.map(s => (
            <li key={s.id}>
              <button className={s.id === scenario.id ? 'on' : ''} onClick={() => run(s)}>
                {s.label}
              </button>
            </li>
          ))}
        </ul>

        <div>
          <ul className="checks">
            {checks.map(([name, text], i) => {
              const state = i >= done ? 'wait' : scenario.fails.includes(name) ? 'fail' : 'pass'
              return (
                <li key={name} className={state === 'fail' ? 'row-fail' : ''}>
                  <code>{name}</code>
                  <span>{text}</span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={state + runId}
                      className={`pass ${state}`}
                      initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      {state === 'wait' ? '···' : state.toUpperCase()}
                    </motion.span>
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
          <AnimatePresence mode="wait">
            {finished && (
              <motion.div
                key={scenario.id + runId}
                className={`verdict ${failed ? 'fail' : 'pass'}`}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              >
                <strong>{failed ? 'Stopped: needs-human' : 'Accepted: draft PR opened'}</strong>
                <span>{scenario.note}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

/* ---------- Command palette ---------- */

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
export const paletteKey = isMac ? '⌘K' : 'Ctrl K'

function go(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function CommandPalette({ open, setOpen, toggleTheme }) {
  const toast = useToast()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef(null)

  const actions = useMemo(() => [
    { group: 'Actions', label: 'Toggle dark mode', run: () => toggleTheme?.() },
    { group: 'Go to', label: 'RepoFix', run: () => go('repofix') },
    { group: 'Go to', label: 'Benchmark explorer', run: () => go('explorer') },
    { group: 'Go to', label: 'Proof gate playground', run: () => go('gate') },
    { group: 'Go to', label: 'Terminal-Bench and Sentinel Ultra', run: () => go('bench-work') },
    { group: 'Go to', label: 'Experience', run: () => go('experience') },
    { group: 'Go to', label: 'Skills', run: () => go('skills') },
    { group: 'Go to', label: 'Projects', run: () => go('projects') },
    { group: 'Go to', label: 'Education and certifications', run: () => go('education') },
    { group: 'Go to', label: 'Contact', run: () => go('contact') },
    { group: 'Actions', label: 'Copy email address', run: async () => toast((await copyText(links.email)) ? 'Email copied' : links.email) },
    { group: 'Actions', label: 'Download resume (PDF)', run: () => window.open(links.resume, '_blank') },
    { group: 'Links', label: 'GitHub profile', run: () => window.open(links.github, '_blank') },
    { group: 'Links', label: 'RepoFix source code', run: () => window.open(links.repofix, '_blank') },
    { group: 'Links', label: 'LinkedIn', run: () => window.open(links.linkedin, '_blank') },
  ], [toast, toggleTheme])

  const list = actions.filter(a => (a.group + ' ' + a.label).toLowerCase().includes(q.toLowerCase().trim()))

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o) }
      else if (e.key === '/' && !open && !/input|textarea/i.test(document.activeElement?.tagName)) { e.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 10) } }, [open])
  useEffect(() => setI(0), [q])

  const pick = a => { setOpen(false); setTimeout(a.run, 60) }

  const onKeyDown = e => {
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(x + 1, list.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(x - 1, 0)) }
    else if (e.key === 'Enter' && list[i]) pick(list[i])
  }

  let lastGroup = null
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-backdrop" onMouseDown={() => setOpen(false)}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
          <motion.div className="palette" role="dialog" aria-label="Command menu" onMouseDown={e => e.stopPropagation()}
            initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}>
            <input ref={input} value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKeyDown}
              placeholder="Type a command or search…" aria-label="Search commands" />
            <ul>
              {list.length === 0 && <li className="palette-empty">No results</li>}
              {list.map((a, idx) => {
                const header = a.group !== lastGroup ? a.group : null
                lastGroup = a.group
                return (
                  <li key={a.label}>
                    {header && <p className="palette-group">{header}</p>}
                    <button className={idx === i ? 'on' : ''} onMouseEnter={() => setI(idx)} onClick={() => pick(a)}>
                      {a.label}
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="palette-foot"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Theme ---------- */

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const onChange = e => {
      let saved = null
      try { saved = localStorage.getItem('theme') } catch {}
      if (!saved) setTheme(e.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  const toggle = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem('theme', next) } catch {}
      return next
    })
  }, [])
  return [theme, toggle]
}

export function ThemeToggle({ theme, toggle }) {
  const dark = theme === 'dark'
  return (
    <button className="theme-btn" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={theme} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          initial={{ opacity: 0, rotate: -60 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 60 }} transition={{ duration: 0.18 }}
        >
          {dark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  )
}
