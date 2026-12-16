export const links = {
  email: 'deepanshuchauhan2709@gmail.com',
  github: 'https://github.com/deepanshu-chauhan07',
  linkedin: 'https://www.linkedin.com/in/deepanshu-chauhan-a1843a306',
  resume: '/Deepanshu_Chauhan_Resume.pdf?v=3',
  repofix: 'https://github.com/deepanshu-chauhan07/repofix',
}

export const facts = [
  { value: 78, label: 'benchmark tasks submitted' },
  { value: 70, label: 'accepted after review' },
  { value: 17, suffix: '/22', label: 'bugs fixed by RepoFix, 0 wrong PRs' },
  { value: 400, suffix: '+', label: 'automated tests in RepoFix' },
]

export const pipeline = [
  { step: 'Triage', text: 'Read the issue and confirm it is a bug report.' },
  { step: 'Sandbox', text: 'Clone into Docker: no network, non-root, CPU and memory limits.' },
  { step: 'Reproduce', text: 'Write a test that fails because of the bug, then freeze it.' },
  { step: 'Fix', text: 'A tool-calling agent edits source code. Tests are off limits.' },
  { step: 'Proof gate', text: 'Eight checks over three full test runs decide, from results only.' },
  { step: 'Draft PR', text: 'Opened for a person to review. RepoFix never merges.' },
]

export const checks = [
  ['fail_to_pass', 'the reproduction test passes with the fix, in all three runs'],
  ['pass_to_pass', 'every test that passed before still passes'],
  ['revert_check', 'remove the fix and the reproduction test fails again'],
  ['frozen_test_intact', 'the agent did not edit its own test after freezing it'],
  ['tests_unchanged', 'no existing test or test config was touched'],
  ['suspicious_patch', 'no code that could fake a test run, reach the network or read secrets'],
  ['policy', "changed files stay inside the repo's .repofix.yml limits"],
  ['consistent_results', 'the three final runs agree'],
]

export const bench = [
  { model: 'gpt-oss-120b', where: 'Groq', resolved: 17, wrong: 0 },
  { model: 'Qwen 2.5 Coder 7B', where: 'local', resolved: 0, wrong: 0 },
  { model: 'Llama 3.1 8B', where: 'local', resolved: 0, wrong: 0 },
]

export const projects = [
  {
    id: 'bench-work',
    kind: 'AirDawg Labs · 2026',
    title: 'Terminal-Bench 2.0, 3.0, 4.0 and 4.1 task engineering',
    sub: 'Terminal tasks that test whether an agent can debug, explore and finish multi-step work.',
    stat: { done: 43, total: 49, pct: '87.8%' },
    bullets: [
      'Wrote task instructions, environment configs, reference solutions and verifier tests in the Harbor format, run in sandboxed Docker workflows.',
      'Checked that the Oracle solution passes and the untouched NOP environment fails, so every task is solvable and nothing passes by doing nothing.',
      'Attacked my own verifiers with malformed, partial, boundary and plausible-but-wrong solutions to close shortcuts and false positives.',
    ],
    stack: 'Harbor · Python · Docker · Oracle / NOP · verifier validation',
  },
  {
    kind: 'AirDawg Labs · 2026',
    title: 'Sentinel Ultra — agent evaluation from real PRs',
    sub: 'Real GitHub pull requests in Python and Java repos, turned into graded agent tasks.',
    stat: { done: 27, total: 29, pct: '93.1%' },
    bullets: [
      'Checked PR scope and repository context, and made sure the task text, oracle solution and tests describe the same change.',
      'Rewrote instructions so they do not leak the answer, and strengthened fail-to-pass and edge-case tests to cover the whole PR.',
      'Worked through reviewer and judge feedback, tightened verifiers and ran local pre-submission checks before upload.',
    ],
    stack: 'Python · Java · Docker · Harbor · fail-to-pass testing · technical writing',
  },
  {
    kind: 'Personal project',
    title: 'SalesIQ — sales prediction and analytics',
    sub: 'Upload a CSV, get a cleaned dataset, a forecast and a dashboard.',
    links: [
      ['Live demo', 'https://salesiq-ai.onrender.com'],
      ['Source', 'https://github.com/deepanshu-chauhan07/SalesIQ-AI-Based-Sales-Prediction-and-Analytics-System-'],
    ],
    bullets: [
      'Automated data cleaning and feature engineering on uploaded sales data, with a Random Forest model for prediction.',
      'Chart.js dashboard for sales trends, top products and distributions, served by a Flask backend.',
      'Deployed on Render.',
    ],
    stack: 'Python · Flask · scikit-learn · SQLite · Chart.js',
  },
]

export const experience = {
  dates: 'Jul 2026 — Present',
  where: 'Remote',
  title: 'AI Trainer / AI Evaluation Engineer',
  org: 'AirDawg Labs',
  bullets: [
    'Evaluate AI coding agents on SWE-bench and Terminal-Bench tasks: repository-level fixes, debugging and general software engineering.',
    'Run Harbor-based benchmark workflows end to end: task execution, validation and scoring of agent runs.',
    'Analyse Oracle and NOP results to confirm expected behaviour, test outcomes and that rewards are correct.',
    'Author and refine tasks, strengthen test coverage and check reproducibility so false positives do not slip through.',
  ],
}

export const skills = [
  ['Evaluation', 'LLM evaluation, agent benchmarking, rubric-based grading, prompt engineering, quality assurance'],
  ['Testing', 'Terminal-Bench 2.0, 3.0, 4.0 and 4.1, SWE-bench, Harbor task format, Oracle / NOP validation, fail-to-pass and pass-to-pass, edge-case and regression testing, instruction–test alignment'],
  ['Languages', 'Python, SQL, JavaScript, Java, HTML, CSS'],
  ['Data & ML', 'Pandas, NumPy, EDA, data cleaning, scikit-learn, Random Forest, predictive modelling'],
  ['Tools', 'Docker, Git, GitHub, FastAPI, Flask, REST APIs, LiteLLM, React, Chart.js, Render'],
  ['Databases', 'PostgreSQL, MySQL, SQLite'],
]

export const education = [
  ['Master of Computer Applications', 'ABES Engineering College', '83%'],
  ['Bachelor of Computer Applications', 'CCS University', '74.8%'],
]

export const certs = [
  ['Python Essentials 1', 'https://drive.google.com/file/d/1e2uJLC3NLBsPMZNxf1YF4Cah2-S_NMbN/view?usp=drivesdk'],
  ['Python Essentials 2', 'https://drive.google.com/file/d/1rWuoFP8ev9FGEjEGQ5tGCvKFxPuZ7aq5/view?usp=drivesdk'],
]
