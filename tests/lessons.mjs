// Opens every lesson in Chrome from the disk, as the student does.
// For each exercise: the starter code must not pass, and the solution must pass.
import { chromium } from 'playwright-core'

const url = new URL('../course/index.html', import.meta.url).href
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const problems = []
page.on('pageerror', (error) => problems.push(`page error: ${error.message}`))

await page.goto(url)
const lessons = await page.evaluate(() => LESSONS.map((lesson) => ({ id: lesson.id, play: lesson.blocks.some((block) => block.play) })))

for (const { id, play } of lessons) {
  await page.goto(`${url}#/${id}`)
  await page.waitForSelector('.lesson h1')
  if (play) {
    const status = page.locator('.play > .feedback')
    await page.getByRole('button', { name: 'Run', exact: true }).click()
    await status.filter({ hasText: 'Not yet.' }).waitFor({ timeout: 6000 }).catch(() => problems.push(`${id}: the starter code gives no hint`))
    await page.locator('.solution > summary').click()
    await page.getByRole('button', { name: 'Put this in the editor' }).click()
    await status.filter({ hasText: 'Correct.' }).waitFor({ timeout: 6000 })
      .catch(async () => problems.push(`${id}: the solution fails: ${await page.locator('.play').innerText()}`))
  }
  // The + lines and the unmarked lines together must be the full new file.
  const wrong = await page.evaluate((id) => {
    const steps = LESSONS.find((l) => l.id === id).blocks.flatMap((b) => b.computer ?? [])
    const items = [...document.querySelectorAll('.steps > li')]
    return steps.flatMap((step, i) => {
      const bad = []
      const code = items[i].querySelector('.file code')
      const shown = code?.parentElement.classList.contains('changes')
        ? [...code.children].filter((line) => line.tagName !== 'DEL').map((line) => line.textContent.trimEnd()).join('\n')
        : code?.textContent
      if (step.code && shown !== step.code) bad.push(`step ${i + 1} shows wrong code`)
      if (Boolean(items[i].querySelector('.copy')) !== Boolean(step.boring)) bad.push(`step ${i + 1} copy button`)
      return bad
    })
  }, id)
  problems.push(...wrong.map((text) => `${id}: ${text}`))
  const answer = await page.evaluate((id) => LESSONS.find((l) => l.id === id).blocks.find((b) => b.quiz).quiz.answer, id)
  await page.locator('.options button').nth(answer).click()
  if (!(await page.locator('.quiz .feedback').innerText()).startsWith('Correct.')) problems.push(`${id}: quiz`)
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 900 })
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`${id}: page is too wide at ${width}px`)
  }
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.getByRole('button', { name: 'I finished this lesson' }).click()
}

// An endless loop must stop and must not block the page.
await page.goto(`${url}#/hello-node`)
await page.locator('.editor textarea').fill('while (true) {}')
await page.getByRole('button', { name: 'Run', exact: true }).click()
await page.locator('.play > .feedback', { hasText: 'ran too long' }).waitFor({ timeout: 6000 }).catch(() => problems.push('endless loop does not stop'))

await page.reload()
if (await page.locator('.editor textarea').inputValue() !== 'while (true) {}') problems.push('code is not saved after a reload')
if (!(await page.locator('#progress').innerText()).startsWith(`${lessons.length} of`)) problems.push('progress is not saved after a reload')

await browser.close()
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log(`OK: ${lessons.length} lessons, ${lessons.filter((l) => l.play).length} exercises`)
