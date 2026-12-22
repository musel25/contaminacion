// Draws the course. The content is in lessons.js. The code runners are in runners.js.
const { LESSONS, PARTS, RUNNERS } = window

// ── Small helpers ───────────────────────────────────────────
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(props)) {
    if (key === 'html') node.innerHTML = value
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
    else if (value === true) node.setAttribute(key, '')
    else if (value !== false && value != null) node.setAttribute(key, value)
  }
  node.append(...children.flat().filter((child) => child != null))
  return node
}

const store = {
  read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(`course:${key}`)) ?? fallback } catch { return fallback }
  },
  write(key, value) {
    try { localStorage.setItem(`course:${key}`, JSON.stringify(value)) } catch { /* The course works without saved progress. */ }
  },
}

const done = new Set(store.read('done', []))
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const CHECK = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>'

// ── Code colors ─────────────────────────────────────────────
const GRAMMAR = {
  js: [
    ['comment', /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ['string', /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/],
    ['tag', /<\/?[A-Za-z][\w.]*|\/?>(?=\s*$|[^=\s\d(])/],
    ['keyword', /\b(?:const|let|function|return|if|else|for|of|import|from|export|default|async|await|try|catch|throw|new|true|false|type|typeof)\b/],
    ['number', /\b\d+(?:\.\d+)?\b/],
  ],
  css: [
    ['comment', /\/\*[\s\S]*?\*\//],
    ['keyword', /[\w-]+(?=\s*:[^{]*;)/],
    ['number', /#[0-9a-f]{3,8}\b|\b\d+(?:\.\d+)?(?:px|%|rem|em)?/i],
    ['tag', /[.#]?[\w-]+(?=[^;{}]*\{)/],
  ],
  html: [
    ['comment', /<!--[\s\S]*?-->/],
    ['tag', /<\/?[A-Za-z][\w-]*|<!doctype|\/?>/i],
    ['string', /"[^"\n]*"/],
    ['keyword', /[\w-]+(?==")/],
  ],
  sql: [
    ['comment', /--[^\n]*/],
    ['string', /'[^'\n]*'/],
    ['keyword', /\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|ORDER|BY|DESC|CREATE|TABLE|AND|OR)\b/i],
    ['number', /\b\d+(?:\.\d+)?\b/],
  ],
}
const langOf = (file) => ({ js: 'js', jsx: 'js', ts: 'js', css: 'css', html: 'html', sql: 'sql' })[file.split('.').pop()] ?? 'text'

function highlight(code, lang) {
  const grammar = GRAMMAR[lang]
  if (!grammar) return escapeHtml(code)
  const pattern = new RegExp(grammar.map(([, re]) => `(${re.source})`).join('|'), lang === 'js' ? 'gm' : 'gim')
  let html = ''
  let last = 0
  for (const match of code.matchAll(pattern)) {
    const kind = grammar[match.slice(1).findIndex((group) => group !== undefined)][0]
    html += `${escapeHtml(code.slice(last, match.index))}<span class="t-${kind}">${escapeHtml(match[0])}</span>`
    last = match.index + match[0].length
  }
  return html + escapeHtml(code.slice(last))
}

// ── The air filter: one group of particles for each lesson ──
const particles = (() => {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return LESSONS.flatMap((lesson, index) => Array.from({ length: 70 }, () => {
    const angle = random() * Math.PI * 2
    const radius = Math.sqrt(random()) * 87
    return { index, x: 100 + Math.cos(angle) * radius, y: 100 + Math.sin(angle) * radius, r: 0.35 + random() ** 7 * 3.4, delay: random() * 500 }
  }))
})()

const filterSvg = () => `<svg class="filter" viewBox="0 0 200 200" aria-hidden="true">
  <circle class="filter-rim" cx="100" cy="100" r="98"/><circle class="filter-paper" cx="100" cy="100" r="91"/>
  ${particles.map((p) => `<circle class="particle${done.has(LESSONS[p.index].id) ? ' gone' : ''}" data-lesson="${p.index}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(2)}" style="transition-delay:${p.delay | 0}ms"/>`).join('')}
</svg>`

// ── Navigation ──────────────────────────────────────────────
const nav = document.querySelector('#lesson-nav')
const main = document.querySelector('#main')
const menu = document.querySelector('#menu')

function lessonList(className, current) {
  return PARTS.map((part, partIndex) => el('section', { class: className },
    el('h2', {}, part),
    el('ol', {}, LESSONS.map((lesson, index) => lesson.part !== partIndex ? null : el('li', {},
      el('a', { href: `#/${lesson.id}`, 'aria-current': lesson.id === current ? 'page' : null },
        el('span', { class: 'mark', html: done.has(lesson.id) ? CHECK : String(index + 1) }),
        el('span', {}, lesson.title, done.has(lesson.id) ? el('span', { class: 'sr' }, ' (done)') : null)))))))
}

function updateNav(current) {
  nav.replaceChildren(...lessonList('nav-part', current))
  document.querySelector('#progress').textContent = `${done.size} of ${LESSONS.length} lessons done`
}

function setDone(index, value) {
  const { id } = LESSONS[index]
  if (value) done.add(id)
  else done.delete(id)
  store.write('done', [...done])
  updateNav(id)
  document.querySelectorAll(`.particle[data-lesson="${index}"]`).forEach((dot) => dot.classList.toggle('gone', value))
}

menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open')
  menu.setAttribute('aria-expanded', open)
})

// ── Blocks ──────────────────────────────────────────────────
async function copy(text, button) {
  try { await navigator.clipboard.writeText(text) } catch {
    const area = el('textarea', { class: 'sr' })
    area.value = text
    document.body.append(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }
  button.textContent = 'Copied'
  setTimeout(() => { button.textContent = 'Copy' }, 1500)
}
const copyButton = (text, what) => el('button', { type: 'button', class: 'copy', 'aria-label': `Copy ${what}`, onclick: (event) => copy(text, event.currentTarget) }, 'Copy')

const codeBlock = (code, lang) => el('pre', { class: 'code', tabindex: 0 }, el('code', { html: highlight(code, lang) }))
const fileBlock = (name, body, action) => el('div', { class: 'window file' },
  el('div', { class: 'bar' }, el('span', {}, name), action ? el('span', { class: 'action' }, action) : null), body)
const terminalBlock = (command, boring) => el('div', { class: 'window terminal' },
  el('div', { class: 'bar' }, el('span', {}, 'Terminal'), boring ? copyButton(command, 'the command') : null),
  el('pre', { tabindex: 0 }, command.split('\n').map((line) => el('code', { class: 'command' }, line))))

// The student changes the same files many times. This finds what a file had before each step.
const before = new Map()
{
  const current = {}
  for (const step of LESSONS.flatMap((lesson) => lesson.blocks.flatMap((block) => block.computer ?? []))) {
    if (step.file) {
      before.set(step, current[step.file])
      current[step.file] = step.code
    } else if (step.edit) {
      const [file, marker] = step.edit
      current[file] = current[file].replace(marker, () => step.code + marker)
    }
  }
}

// Compares two files. Gives a list of [kind, line], and kind is 'same', 'add', or 'remove'.
function compareLines(oldCode, newCode) {
  const a = oldCode.split('\n')
  const b = newCode.split('\n')
  const common = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1])
    }
  }
  const lines = []
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { lines.push(['same', b[j]]); i++; j++ }
    else if (i < a.length && (j === b.length || common[i + 1][j] >= common[i][j + 1])) lines.push(['remove', a[i++]])
    else lines.push(['add', b[j++]])
  }
  return lines
}

function stepFile(step) {
  if (step.edit) return fileBlock(step.edit[0], codeBlock(step.code, langOf(step.edit[0])), 'Add these lines')
  const { file, code } = step
  const lang = langOf(file)
  if (step.boring) return fileBlock(file, codeBlock(code, lang), copyButton(code, file))
  const old = before.get(step)
  if (old === undefined) return fileBlock(file, codeBlock(code, lang), 'New file. Type it')

  const lines = compareLines(old, code)
  const real = lines.filter(([, line]) => line.trim())
  const kept = real.filter(([kind]) => kind === 'same').length
  if (kept / real.filter(([kind]) => kind !== 'remove').length < 0.35) {
    return fileBlock(file, codeBlock(code, lang), 'Delete the old code. Type this')
  }
  const tags = { same: 'span', add: 'ins', remove: 'del' }
  const body = el('pre', { class: 'code changes', tabindex: 0 }, el('code', {},
    lines.map(([kind, line]) => el(tags[kind], { html: highlight(line, lang) || ' ' }))))
  return fileBlock(file, body, lines.some(([kind]) => kind === 'remove') ? 'Type the + lines. Delete the − lines' : 'Type the + lines')
}

const tableBlock = ({ head, rows }) => el('div', { class: 'table' }, el('table', {},
  el('thead', {}, el('tr', {}, head.map((cell) => el('th', { scope: 'col' }, cell)))),
  el('tbody', {}, rows.map((row) => el('tr', {}, row.map((cell, i) => el(i ? 'td' : 'th', { html: cell, scope: i ? null : 'row' })))))))

function requestBlock() {
  const steps = [
    ['browser', 'You open the page. The browser sends a request: “Give me the air readings.”'],
    ['server', 'The server receives the request. It decides what to do. It asks the database.'],
    ['database', 'The database finds the readings and gives them to the server.'],
    ['server', 'The server puts the readings in a response and sends it.'],
    ['browser', 'The browser receives the response and draws the page. Usually, all of this takes less than one second.'],
  ]
  let step = -1
  const names = { browser: ['Browser', 'Frontend'], server: ['Server', 'Backend'], database: ['Database', 'Backend'] }
  const boxes = Object.entries(names).map(([key, [name, side]]) => el('li', { 'data-place': key }, el('b', {}, name), el('span', {}, side)))
  const text = el('p', { class: 'request-text', role: 'status' }, 'The request has not started.')
  const button = el('button', { type: 'button', class: 'primary' }, 'Send the request')
  button.addEventListener('click', () => {
    step = (step + 1) % steps.length
    const [place, message] = steps[step]
    boxes.forEach((box) => box.classList.toggle('active', box.dataset.place === place))
    text.textContent = `${step + 1} of ${steps.length}. ${message}`
    button.textContent = step === steps.length - 1 ? 'Start again' : 'Next step'
  })
  return el('div', { class: 'request' }, el('ol', {}, boxes), text, button)
}

function computerBlock(steps, lesson, blockIndex) {
  const key = `steps:${lesson.id}:${blockIndex}`
  const ticked = new Set(store.read(key, []))
  return el('ol', { class: 'steps' }, steps.map((step, index) => {
    const box = el('input', { type: 'checkbox', 'aria-label': `Step ${index + 1} done`, checked: ticked.has(index) })
    const item = el('li', { class: ticked.has(index) ? 'ticked' : null },
      box,
      el('div', { class: 'step-body' },
        el('p', { html: step.text }),
        step.cmd ? terminalBlock(step.cmd, step.boring) : null,
        step.code ? stepFile(step) : null,
        step.expect ? el('div', { class: 'expect' }, el('span', {}, 'You must see:'), el('samp', {}, step.expect)) : null))
    box.addEventListener('change', () => {
      if (box.checked) ticked.add(index)
      else ticked.delete(index)
      item.classList.toggle('ticked', box.checked)
      store.write(key, [...ticked])
    })
    return item
  }))
}

const troubleBlock = (rows) => el('div', { class: 'trouble' }, el('h3', {}, 'If something goes wrong'),
  rows.map(([problem, fix]) => el('details', {}, el('summary', { html: problem }), el('p', { html: fix }))))

function quizBlock({ q, options, answer, why }) {
  const feedback = el('p', { class: 'feedback', role: 'status' })
  const buttons = options.map((option, index) => el('button', { type: 'button', html: option, onclick: () => {
    const right = index === answer
    buttons.forEach((button, i) => { button.className = i === index ? (right ? 'right' : 'wrong') : '' })
    feedback.className = `feedback ${right ? 'good' : 'hint'}`
    feedback.innerHTML = right ? `<b>Correct.</b> ${why}` : '<b>Not this one.</b> Read the question again and try another answer.'
  } }))
  return el('section', { class: 'quiz' }, el('h2', {}, 'Quick question'), el('p', { html: q }), el('div', { class: 'options' }, buttons), feedback)
}

// ── Editor ──────────────────────────────────────────────────
let stopCurrent = () => {}

function editor(name, value, onChange, onRun) {
  const colors = el('code')
  const area = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': `Code editor: ${name}` })
  const paint = () => {
    colors.innerHTML = `${highlight(area.value, langOf(name))}\n`
    area.rows = Math.max(6, area.value.split('\n').length + 1)
  }
  area.value = value
  let leaving = false
  area.addEventListener('input', () => { paint(); onChange(area.value) })
  area.addEventListener('blur', () => { leaving = false })
  area.addEventListener('keydown', (event) => {
    const insert = (text) => { event.preventDefault(); document.execCommand('insertText', false, text) }
    if (event.key === 'Escape') { leaving = true; return }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); onRun() }
    else if (event.key === 'Tab' && !event.shiftKey && !leaving) insert('  ')
    else if (event.key === 'Enter' && !event.shiftKey) {
      const line = area.value.slice(0, area.selectionStart).split('\n').pop()
      insert(`\n${line.match(/^\s*/)[0]}${/[{([]\s*$/.test(line) ? '  ' : ''}`)
    }
    if (!['Shift', 'Tab'].includes(event.key)) leaving = false
  })
  paint()
  const node = el('div', { class: 'editor' }, el('div', { class: 'editor-inner' }, el('pre', { 'aria-hidden': 'true' }, colors), area))
  return { node, set(text) { area.value = text; paint() } }
}

function requestForm(play) {
  const method = el('select', { 'aria-label': 'Method' }, ['GET', 'POST'].map((name) => el('option', {}, name)))
  method.value = play.request.method
  const path = el('input', { 'aria-label': 'Address', value: play.request.path, spellcheck: 'false' })
  const body = el('textarea', { 'aria-label': 'JSON data', rows: 2, spellcheck: 'false' })
  body.value = play.request.body ?? '{ }'
  const send = el('button', { type: 'submit', disabled: true }, 'Send request')
  const result = el('pre', { class: 'response', role: 'status', tabindex: 0 }, 'Press Run to start the server. Then send a request.')
  const syncBody = () => { body.hidden = method.value !== 'POST' }
  method.addEventListener('change', syncBody)
  syncBody()
  let request = null
  const node = el('form', { class: 'request-form', onsubmit: async (event) => {
    event.preventDefault()
    if (!request) return
    let data
    if (method.value === 'POST') {
      try { data = JSON.parse(body.value) } catch { result.textContent = 'The data is not correct JSON. Use double quotes around names and text.'; return }
    }
    const response = await request(method.value, path.value || '/', data)
    result.textContent = `${response.status > 0 ? `Status ${response.status}` : 'No response'}\n${response.body}`
  } }, el('div', { class: 'request-line' }, method, path, send), body, result)
  return { node, setRequest(next) {
    request = next
    send.disabled = !next
    if (next) result.textContent = 'The server is on. Send a request.'
  } }
}

function playBlock(play, lesson) {
  const key = `code:${lesson.id}`
  const saved = store.read(key, null)
  const files = { ...play.files, ...saved }
  const names = Object.keys(play.files)
  const isPage = play.kind === 'web' || play.kind === 'react'
  const live = play.kind === 'web' && !names.includes('script.js')
  let stop = () => {}
  let timer

  const status = el('p', { class: 'feedback', role: 'status' })
  const consoleLines = el('div', { class: 'console', role: 'log', 'aria-label': 'Console' })
  const frame = isPage ? el('iframe', { sandbox: 'allow-scripts', title: 'Your page' }) : null
  const server = play.kind === 'server' ? requestForm(play) : null
  const tables = play.kind === 'sql' ? el('div', { class: 'sql-result' }) : null

  const output = (kind, text) => {
    consoleLines.hidden = false
    consoleLines.append(el('div', { class: kind }, text))
  }
  const run = (quiet = false) => {
    clearTimeout(timer)
    stop()
    consoleLines.replaceChildren()
    consoleLines.hidden = isPage || play.kind === 'server' || play.kind === 'sql'
    status.className = 'feedback'
    status.textContent = ''
    let current = true
    const stopRunner = RUNNERS[play.kind]({
      files: { ...files }, play, frame,
      output: (kind, text) => { if (current) output(kind, text) },
      setRequest: (request) => { if (current || !request) server.setRequest(request) },
      showTables: (results) => {
        tables.replaceChildren(...(results.length ? results.map((result) => tableBlock({
          head: result.columns, rows: result.values.map((row) => row.map((cell) => escapeHtml(String(cell)))),
        })) : [el('p', {}, 'No rows to show.')]))
      },
      report: (result) => {
        if (!current) return
        if (result === true) {
          status.className = 'feedback good'
          status.replaceChildren(el('b', {}, 'Correct.'), ' You completed the exercise.')
        } else if (!quiet) {
          status.className = 'feedback hint'
          status.replaceChildren(el('b', {}, 'Not yet.'), ` ${typeof result === 'string' ? result : 'Read the task again.'}`)
        }
      },
    })
    stop = () => { current = false; stopRunner() }
    stopCurrent = () => { clearTimeout(timer); stop() }
  }

  const change = (name, text) => {
    files[name] = text
    store.write(key, files)
    if (live) { clearTimeout(timer); timer = setTimeout(() => run(true), 350) }
  }
  const editors = Object.fromEntries(names.map((name) => [name, editor(name, files[name], (text) => change(name, text), () => run())]))
  const setAll = (next) => {
    for (const name of names) { files[name] = next[name] ?? files[name]; editors[name].set(files[name]) }
    store.write(key, files)
    run(true)
  }

  const holder = el('div')
  const tabs = names.map((name) => el('button', { type: 'button', class: 'tab', onclick: () => show(name) }, name))
  const show = (name) => {
    holder.replaceChildren(editors[name].node)
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', names[i] === name))
  }
  show(play.open ?? names[0])

  const solution = { ...play.files, ...play.solution }
  const answer = el('details', { class: 'solution' }, el('summary', {}, 'Show one correct answer'),
    Object.keys(play.solution).map((name) => fileBlock(name, codeBlock(solution[name], langOf(name)))),
    el('button', { type: 'button', onclick: () => setAll(solution) }, 'Put this in the editor'))

  const block = el('section', { class: 'play', 'aria-label': 'Exercise' },
    el('div', { class: 'task' }, el('h2', {}, 'Your turn'), el('p', { html: play.task })),
    el('div', { class: 'bench' },
      el('div', { class: 'window file' },
        el('div', { class: 'bar' }, el('div', { class: 'tabs' }, tabs),
          el('button', { type: 'button', class: 'copy', onclick: () => setAll(play.files) }, 'Reset')),
        holder,
        el('div', { class: 'run' },
          el('button', { type: 'button', class: 'primary', onclick: () => run() }, 'Run'),
          el('span', {}, el('kbd', {}, 'Ctrl'), ' + ', el('kbd', {}, 'Enter'), ' also runs the code. To leave the editor with the keyboard, press ', el('kbd', {}, 'Esc'), ' and then ', el('kbd', {}, 'Tab'), '.'))),
      el('div', { class: 'window result' },
        el('div', { class: 'bar' }, el('span', {}, { js: 'Output', server: 'Test your server', sql: 'Result' }[play.kind] ?? 'Your page')),
        frame, server?.node, tables, consoleLines)),
    status,
    play.note ? el('p', { class: 'note' }, play.note) : null,
    answer)

  // Saved code does not run by itself. A saved endless loop would stop the page.
  const start = () => {
    if (!saved || live) run(true)
    else { consoleLines.hidden = false; output('log', 'Your code is saved. Press Run.') }
  }
  return { block, start }
}

// ── Pages ───────────────────────────────────────────────────
function drawHome() {
  document.title = 'Build a website about pollution'
  const next = LESSONS.find((lesson) => !done.has(lesson.id))
  const label = done.size === 0 ? 'Start lesson 1' : next ? `Continue: ${next.title}` : 'Read the last lesson again'
  main.replaceChildren(el('div', { class: 'home' },
    el('div', { class: 'home-top' },
      el('div', {},
        el('h1', {}, 'Build a website about pollution'),
        el('p', { class: 'lead' }, 'Start with one line of code. End with a full website: a page, a server, and a database. You write all of it.'),
        el('a', { class: 'primary', href: `#/${(next ?? LESSONS.at(-1)).id}` }, label)),
      el('figure', {}, el('div', { html: filterSvg() }),
        el('figcaption', {}, done.size === LESSONS.length ? 'The filter is clean. You finished the course.' : 'This is an air filter. Each lesson that you finish removes some of the dirt.'))),
    el('div', { class: 'home-parts' }, lessonList('home-part'))))
}

function drawLesson(index) {
  const lesson = LESSONS[index]
  document.title = `${lesson.title} · Build a website about pollution`
  const plays = []
  const blocks = lesson.blocks.map((block, blockIndex) => {
    if (block.p) return el('p', { html: block.p })
    if (block.h) return el('h2', {}, block.h)
    if (block.code) return codeBlock(block.code, block.lang)
    if (block.table) return tableBlock(block.table)
    if (block.request) return requestBlock()
    if (block.computer) return computerBlock(block.computer, lesson, blockIndex)
    if (block.trouble) return troubleBlock(block.trouble)
    if (block.quiz) return quizBlock(block.quiz)
    const play = playBlock(block.play, lesson)
    plays.push(play)
    return play.block
  })
  const following = LESSONS[index + 1]
  const finish = el('button', { type: 'button', class: 'primary' })
  const undo = el('button', { type: 'button', class: 'link' }, 'Mark as not done')
  const message = el('p', { role: 'status' })
  const go = () => { location.hash = following ? `#/${following.id}` : '#/' }
  const sync = () => {
    const isDone = done.has(lesson.id)
    finish.textContent = isDone ? (following ? `Next: ${following.title}` : 'See the clean filter') : 'I finished this lesson'
    undo.hidden = !isDone
    message.textContent = isDone ? 'Lesson done. The filter is cleaner.' : ''
  }
  finish.addEventListener('click', () => { if (done.has(lesson.id)) go(); else { setDone(index, true); sync() } })
  undo.addEventListener('click', () => { setDone(index, false); sync(); finish.focus() })
  sync()

  main.replaceChildren(el('article', { class: 'lesson' },
    el('header', {}, el('h1', {}, `${index + 1}. ${lesson.title}`), el('p', { class: 'lead' }, lesson.goal)),
    ...blocks,
    el('details', { class: 'teach' }, el('summary', {}, 'For the teacher'), el('p', {}, lesson.teach)),
    el('footer', {}, message, finish, undo)))
  plays.forEach((play) => play.start())
}

let first = true
function route() {
  const id = location.hash.replace(/^#\/?/, '')
  stopCurrent()
  stopCurrent = () => {}
  const index = LESSONS.findIndex((lesson) => lesson.id === id)
  if (index < 0) drawHome()
  else drawLesson(index)
  document.body.classList.toggle('at-home', index < 0)
  updateNav(id)
  const side = nav.parentElement
  const link = nav.querySelector('[aria-current]')
  if (link) side.scrollTop = link.offsetTop - side.clientHeight / 2
  nav.classList.remove('open')
  menu.setAttribute('aria-expanded', false)
  scrollTo(0, 0)
  if (!first) main.focus({ preventScroll: true })
  first = false
}

document.querySelector('.skip').addEventListener('click', (event) => { event.preventDefault(); main.focus() })
document.querySelector('#side-filter').innerHTML = filterSvg()
addEventListener('hashchange', route)
route()
