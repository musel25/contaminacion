// Runs the student's code away from the course page.
// Each runner gets { files, play, output, report } and returns a stop function.
//   output(kind, text)  adds a line to the console. kind is 'log' or 'error'.
//   report(result)      result is true, or a hint as text.

const loadScript = (() => {
  const cache = new Map()
  return (src) => {
    if (!cache.has(src)) {
      cache.set(src, new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = src
        script.onload = resolve
        script.onerror = () => { cache.delete(src); reject(new Error(`Cannot load ${src}`)) }
        document.head.append(script)
      }))
    }
    return cache.get(src)
  }
})()

// Makes a value look like it does in the Node terminal, in a simple form.
const FORMAT = `(value) => {
  const show = (v, top) => {
    if (typeof v === 'string') return top ? v : "'" + v + "'"
    if (v instanceof Error) return v.name + ': ' + v.message
    if (typeof v === 'function') return '[Function: ' + (v.name || 'anonymous') + ']'
    if (Array.isArray(v)) return v.length ? '[ ' + v.map((x) => show(x)).join(', ') + ' ]' : '[]'
    if (v && typeof v === 'object') {
      if (v.nodeType === 1) return '<' + v.tagName.toLowerCase() + '>'
      const parts = Object.entries(v).map(([k, x]) => k + ': ' + show(x))
      return parts.length ? '{ ' + parts.join(', ') + ' }' : '{}'
    }
    return String(v)
  }
  try { return show(value, true) } catch { return String(value) }
}`

const startWorker = (code) => {
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
  const worker = new Worker(url)
  URL.revokeObjectURL(url)
  return worker
}

const TOO_LONG = 'The code ran too long, so it was stopped. Look for a loop that never ends.'

// ── JavaScript without a page ───────────────────────────────
function runJs({ files, play, output, report }) {
  const code = Object.values(files)[0]
  const worker = startWorker(`
    const format = ${FORMAT}
    const send = (type, value) => self.postMessage({ type, value })
    const log = (...args) => send('log', args.map(format).join(' '))
    const AsyncFunction = (async () => {}).constructor
    self.onmessage = async ({ data }) => {
      const console = { log, info: log, warn: log, error: log, table: log }
      try {
        await new AsyncFunction('console', '__probe', data.code + '\\n;' + data.probe)(console, (v) => send('probe', v))
      } catch (error) { send('error', error.name + ': ' + error.message) }
      send('done')
    }`)
  const logs = []
  let probe
  let failed = false
  const timer = setTimeout(() => { worker.terminate(); output('error', TOO_LONG); report(TOO_LONG) }, 2000)
  worker.onmessage = ({ data: { type, value } }) => {
    if (type === 'log') { logs.push(value); if (logs.length <= 200) output('log', value) }
    if (type === 'probe') probe = value
    if (type === 'error') { failed = true; output('error', value) }
    if (type === 'done') {
      clearTimeout(timer)
      worker.terminate()
      report(failed ? 'The program has an error. Read the red message.' : play.check({ logs, probe, src: files }))
    }
  }
  worker.postMessage({ code, probe: play.probe ? `try { __probe(${play.probe}) } catch {}` : '' })
  return () => { clearTimeout(timer); worker.terminate() }
}

// ── Pages: HTML, CSS, JavaScript, and React ─────────────────
const inScript = (code) => code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')

function pageSource({ files, play, id, script }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<style>${(files['style.css'] ?? play.css ?? '').replace(/<\/style/gi, '')}</style>
<script>(() => {
  const format = ${FORMAT}
  const logs = []
  let failed = false
  const send = (type, value) => parent.postMessage({ course: ${id}, type, value }, '*')
  const log = (...args) => { const line = args.map(format).join(' '); logs.push(line); if (logs.length <= 200) send('log', line) }
  console.log = console.info = console.warn = console.error = log
  addEventListener('error', (event) => { failed = true; send('error', event.message.replace(/^Uncaught /, '')) })
  addEventListener('unhandledrejection', (event) => { failed = true; send('error', String(event.reason)) })
  addEventListener('submit', (event) => event.preventDefault())
  addEventListener('load', () => setTimeout(async () => {
    const wait = () => new Promise((resolve) => setTimeout(resolve, 60))
    let result
    try {
      result = failed
        ? 'The code has an error. Read the red message.'
        : await (${inScript(play.check.toString())})({ doc: document, win: window, logs, src: ${inScript(JSON.stringify(files))}, wait })
    } catch (error) { result = 'The code has an error: ' + error.message }
    send('result', result)
  }, 60))
})()</script></head><body>
${files['index.html'] ?? '<div id="root"></div>'}
${script}</body></html>`
}

let pageId = 0
function runPage(options, script) {
  const { frame, output, report } = options
  const id = ++pageId
  const listen = (event) => {
    if (event.source !== frame.contentWindow || event.data?.course !== id) return
    const { type, value } = event.data
    if (type === 'result') report(value)
    else output(type, value)
  }
  addEventListener('message', listen)
  frame.srcdoc = pageSource({ ...options, id, script })
  return () => removeEventListener('message', listen)
}

const runWeb = (options) => {
  const code = options.files['script.js']
  return runPage(options, code === undefined ? '' : `<script>${inScript(code)}</script>`)
}

const REACT_CSS = `body { font-family: sans-serif; margin: 16px; background: #eef6f8; color: #12303b; }
.card { background: white; padding: 12px 16px; margin: 0 0 12px; border-radius: 8px; }
.card h2, .card p { margin: 4px 0; } h1 { margin-top: 0; } button { margin-bottom: 12px; font: inherit; }`

function runReact(options) {
  let stop = () => {}
  let stopped = false
  Promise.all([loadScript('vendor/react-runtime.js'), loadScript('vendor/sucrase.js')])
    .then(() => {
      if (stopped) return
      let compiled
      try {
        compiled = window.compileJsx(options.files['App.jsx'])
      } catch (error) {
        const message = error.message.replace(/^Error transforming [^:]*:\s*/, '').replace(/\((\d+):\d+\)/, '(line $1)')
        options.output('error', message)
        options.report('JSX has an error. Look at the line in the red message. Each tag needs an end tag.')
        return
      }
      const script = `<script>${inScript(window.REACT_RUNTIME)}</script><script>
        (() => {
          const exports = {}
          const require = (name) => {
            if (name === 'react') return React
            throw new Error('This editor only has react. It cannot import ' + name)
          }
          ;((exports, require) => { ${inScript(compiled)}
          })(exports, require)
          if (!exports.default) throw new Error('Keep the line: export default App')
          createRoot(document.getElementById('root')).render(React.createElement(exports.default))
        })()</script>`
      stop = runPage({ ...options, play: { css: REACT_CSS, ...options.play } }, script)
    })
    .catch((error) => options.output('error', error.message))
  return () => { stopped = true; stop() }
}

// ── A small imitation of Express ────────────────────────────
function runServer({ files, play, output, report, setRequest }) {
  const worker = startWorker(`
    const format = ${FORMAT}
    const routes = []
    let readsJson = false
    let listening = false
    const log = (...args) => self.postMessage({ type: 'log', value: args.map(format).join(' ') })
    const express = () => {
      const add = (method) => (path, handler) => { routes.push({ method, path, handler }) }
      return {
        get: add('GET'), post: add('POST'), put: add('PUT'), delete: add('DELETE'),
        use: (middleware) => { if (middleware === 'json') readsJson = true },
        listen: (port, callback) => { listening = true; if (callback) setTimeout(callback) },
      }
    }
    express.json = () => 'json'
    const answer = ({ method, path, body }) => new Promise((resolve) => {
      if (!listening) return resolve({ status: -1, body: 'The server is not on. Keep the line app.listen(3000).' })
      const url = new URL(path, 'http://localhost')
      let params = {}
      const route = routes.find((r) => {
        if (r.method !== method) return false
        const a = r.path.split('/'), b = url.pathname.split('/')
        params = {}
        return a.length === b.length && a.every((part, i) => {
          if (part[0] === ':') { params[part.slice(1)] = decodeURIComponent(b[i]); return true }
          return part === b[i]
        })
      })
      if (!route) return resolve({ status: 404, body: 'Cannot ' + method + ' ' + url.pathname })
      const res = {
        code: 200,
        status(code) { this.code = code; return this },
        send(value) { typeof value === 'object' ? this.json(value) : resolve({ status: this.code, body: String(value) }) },
        json(value) { resolve({ status: this.code, body: JSON.stringify(value, null, 2) }) },
      }
      const req = { method, path: url.pathname, params, query: Object.fromEntries(url.searchParams), body: readsJson ? body : undefined }
      const fail = (error) => resolve({ status: 500, body: error.name + ': ' + error.message })
      try { Promise.resolve(route.handler(req, res)).catch(fail) } catch (error) { fail(error) }
      setTimeout(() => resolve({ status: 0, body: 'The route found the request, but it did not send a response.' }), 400)
    })
    self.onmessage = async ({ data }) => {
      if (data.code !== undefined) {
        try {
          new Function('console', '__express', data.code)({ log, error: log, warn: log, info: log }, express)
          self.postMessage({ type: 'ready' })
        } catch (error) { self.postMessage({ type: 'error', value: error.name + ': ' + error.message }) }
      } else self.postMessage({ type: 'response', id: data.id, value: await answer(data) })
    }`)

  const waiting = new Map()
  let nextId = 0
  let timer
  const stop = () => { clearTimeout(timer); worker.terminate(); setRequest(null) }
  const request = (method, path, body) => new Promise((resolve) => {
    const id = ++nextId
    waiting.set(id, resolve)
    // A worker that is stuck in a loop never answers.
    setTimeout(() => { if (waiting.delete(id)) resolve({ status: 0, body: TOO_LONG }) }, 2000)
    worker.postMessage({ id, method, path, body })
  })
  timer = setTimeout(() => { stop(); output('error', TOO_LONG); report(TOO_LONG) }, 2000)

  worker.onmessage = async ({ data }) => {
    if (data.type === 'log') output('log', data.value)
    if (data.type === 'error') {
      clearTimeout(timer)
      output('error', data.value)
      report('The server did not start. Read the red message.')
    }
    if (data.type === 'response') { waiting.get(data.id)?.(data.value); waiting.delete(data.id) }
    if (data.type === 'ready') {
      clearTimeout(timer)
      setRequest(request)
      let result
      try { result = await play.check({ request, src: files }) } catch (error) { result = `The check failed: ${error.message}` }
      report(result)
    }
  }
  const code = Object.values(files)[0].replace(/^\s*import\s+express\s+from\s+['"]express['"];?/m, 'const express = __express;')
  worker.postMessage({ code })
  return stop
}

// ── SQLite ──────────────────────────────────────────────────
function runSql({ files, play, output, report, showTables }) {
  let stopped = false
  loadScript('vendor/sql.js')
    .then(() => window.initSqlJs())
    .then((SQL) => {
      if (stopped) return
      const db = new SQL.Database()
      try {
        db.run(play.setup)
        const results = db.exec(Object.values(files)[0])
        showTables(results)
        const rows = (sql) => db.exec(sql)[0]?.values ?? []
        report(play.check({ rows, results }))
      } catch (error) {
        showTables([])
        output('error', `SQL error: ${error.message}`)
        report('The database did not understand the command. Read the red message.')
      } finally { db.close() }
    })
    .catch((error) => output('error', error.message))
  return () => { stopped = true }
}

window.RUNNERS = { js: runJs, web: runWeb, react: runReact, server: runServer, sql: runSql }
