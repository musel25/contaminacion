// Follows all "on the real computer" steps in a temporary folder:
// writes the files, runs the commands, starts the servers, and uses the website in Chrome.
// Ports 3000 and 5173 must be free. An internet connection is necessary for npm.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import vm from 'node:vm'
import { chromium } from 'playwright-core'

const context = { window: {} }
vm.runInNewContext(readFileSync(new URL('../course/lessons.js', import.meta.url), 'utf8'), context)

const root = mkdtempSync(join(tmpdir(), 'follow-course-'))
const site = join(root, 'pollution-site')
let cwd = root
const servers = {}

const until = async (what, test) => {
  for (let i = 0; i < 100; i++) {
    if (await test().catch(() => false)) return
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`Timeout: ${what}`)
}
const stop = async (name) => {
  const child = servers[name]
  if (!child) return
  delete servers[name]
  const closed = new Promise((resolve) => child.once('exit', resolve))
  process.kill(-child.pid, 'SIGTERM')
  await closed
}
const start = async (name, command, expect) => {
  const child = spawn(command, { cwd, shell: true, detached: true, env: { ...process.env, NO_COLOR: '1' } })
  servers[name] = child
  let output = ''
  child.stdout.on('data', (data) => { output += data })
  child.stderr.on('data', (data) => { output += data })
  await until(`${command} prints ${expect}\n${output}`, async () => output.replace(/\s+/g, ' ').includes(expect))
}
const terminal = (command) => {
  const result = spawnSync('bash', ['-ec', `${command.replaceAll('~/pollution-site', site)}\necho "@@$PWD"`], { cwd, encoding: 'utf8' })
  const [output, folder] = result.stdout.split('@@')
  if (folder) cwd = folder.trim()
  return { ok: result.status === 0, output: output + result.stderr }
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
const text = () => page.locator('body').innerText()
const FRONT = 'http://localhost:5173'
const BACK = 'http://localhost:3000'

// What the student must see after each lesson.
const afterLesson = {
  async 'hello-website'() { await page.goto(`file://${site}/index.html`); assert.match(await text(), /Hello, world!/) },
  async css() { await page.reload(); assert.equal(await page.locator('.card').evaluate((e) => getComputedStyle(e).backgroundColor), 'rgb(255, 255, 255)') },
  async 'hello-js-page'() { await page.reload(); assert.match(await text(), /Hello from JavaScript!/) },
  async events() { await page.reload(); await page.click('#check'); assert.equal(await page.innerText('#result'), 'High') },
  async 'hello-react'() { await page.goto(FRONT); await page.getByText('Hello, clean air!').waitFor() },
  async props() { await page.goto(FRONT); await page.locator('.card').nth(2).waitFor(); assert.equal(await page.locator('.card').count(), 3) },
  async state() { await page.goto(FRONT); await page.getByText('Show only high').click(); await until('filter', async () => await page.locator('.card').count() === 2) },
  async 'hello-server'() { assert.equal(await (await fetch(BACK)).text(), 'Hello, world!') },
  async api() {
    await until('API', async () => (await (await fetch(`${BACK}/api/readings`)).json()).length === 3)
    await until('proxy', async () => (await fetch(`${FRONT}/api/readings`)).ok)
    await page.goto(FRONT); await page.getByText('River School').waitFor()
  },
  async post() {
    await until('POST route', async () => (await fetch(`${BACK}/api/readings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status === 400)
    await add('Bus Station', 31)
    assert.equal(await page.locator('h2').count(), 4)
  },
  async database() {
    await until('empty table', async () => (await (await fetch(`${BACK}/api/readings`)).json()).length === 0)
    await add('Bus Station', 31)
    await stop('server')
    await start('server', 'node --watch server.js', 'Server: http://localhost:3000')
    await page.goto(FRONT); await page.getByText('Bus Station').waitFor()
  },
  async next() {
    const files = spawnSync('git', ['ls-files'], { cwd: site, encoding: 'utf8' }).stdout
    assert.match(files, /server\/server\.js/)
    assert.doesNotMatch(files, /node_modules|\.db/)
  },
}
async function add(place, pm25) {
  await page.goto(FRONT)
  await page.getByLabel('Place').fill(place)
  await page.getByLabel('PM2.5').fill(String(pm25))
  await page.getByRole('button', { name: 'Add' }).click()
  await page.getByRole('heading', { name: place }).waitFor()
}

let failed = false
try {
  for (const lesson of context.window.LESSONS) {
    for (const step of lesson.blocks.flatMap((block) => block.computer ?? [])) {
      if (step.file) writeFileSync(join(site, step.file), step.code)
      if (step.edit) {
        const [file, marker] = step.edit
        const path = join(site, file)
        const old = readFileSync(path, 'utf8')
        assert.ok(old.includes(marker), `${lesson.id}: marker is not in ${file}`)
        writeFileSync(path, old.replace(marker, step.code + marker))
      }
      if (!step.cmd || /^(code|xdg-open) /.test(step.cmd)) continue
      if (step.serve) { await start(step.serve, step.cmd, step.expect); continue }
      if (step.cmd.startsWith('node --watch')) continue // The database check does the restart.

      const typeCheck = step.cmd.includes('tsc')
      const typed = join(site, 'server/hello.ts')
      if (typeCheck) writeFileSync(typed, readFileSync(typed, 'utf8').replace('pm25: 28', "pm25: 'a lot'"))
      const { ok, output } = terminal(step.cmd)
      assert.equal(ok, !typeCheck, `${lesson.id}: ${step.cmd}\n${output}`)
      if (step.expect && !/-v$/.test(step.cmd)) assert.ok(output.includes(step.expect), `${lesson.id}: ${step.cmd}\n${output}`)
      if (typeCheck) {
        writeFileSync(typed, readFileSync(typed, 'utf8').replace("pm25: 'a lot'", 'pm25: 28'))
        const good = terminal('npx tsc --noEmit hello.ts')
        assert.ok(good.ok, good.output)
      }
    }
    await afterLesson[lesson.id]?.()
    console.log(`ok  ${lesson.id}`)
  }
} catch (error) {
  failed = true
  console.error(error)
} finally {
  await stop('client')
  await stop('server')
  await browser.close()
  rmSync(root, { recursive: true, force: true })
}
if (failed) process.exit(1)
console.log('OK: the course steps produce a working website')
