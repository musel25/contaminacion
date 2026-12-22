// Builds the libraries that the in-page editors use.
// The output is committed, so the course works offline without an install.
import { build } from 'esbuild'
import { copyFile, writeFile } from 'node:fs/promises'

const bundle = async (contents) => {
  const result = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  return result.outputFiles[0].text
}

const react = await bundle(`
  import * as React from 'react'
  import { createRoot } from 'react-dom/client'
  window.React = React
  window.createRoot = createRoot
`)
// The page puts this source inside a sandboxed frame, so it is stored as text.
await writeFile('course/vendor/react-runtime.js', `window.REACT_RUNTIME = ${JSON.stringify(react)}\n`)

await writeFile(
  'course/vendor/sucrase.js',
  await bundle(`import { transform } from 'sucrase'; window.compileJsx = (code) =>
    transform(code, { transforms: ['jsx', 'imports'], production: true }).code`),
)
await copyFile('node_modules/sql.js/dist/sql-wasm-inline.js', 'course/vendor/sql.js')
