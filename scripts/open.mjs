// Opens the course in the default browser. No server is necessary.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const page = fileURLToPath(new URL('../course/index.html', import.meta.url))
const opener = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform] ?? ['xdg-open']
spawn(opener[0], [...opener.slice(1), page], { detached: true, stdio: 'ignore' }).unref()
console.log(`Course: ${page}`)
