import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'

const root = new URL('../dist-web/', import.meta.url)
const files = ['index.html', 'licenses.txt', ...(await readdir(new URL('assets/', root))).map(name => 'assets/' + name)]
const html = await readFile(new URL('index.html', root), 'utf8')
const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1])
for (const ext of ['.js', '.css', '.svg']) assert(refs.some(path => path.endsWith(ext)), 'Missing ' + ext)
for (const path of refs) {
  assert(path.startsWith('/assets/') && files.includes(path.slice(1)), 'Invalid asset path ' + path)
}
for (const path of refs.filter(path => path.endsWith('.css'))) {
  const css = await readFile(new URL(path.slice(1), root), 'utf8')
  for (const [, url] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    assert(url.startsWith('/assets/') && files.includes(url.slice(1)), 'Invalid CSS asset ' + url)
  }
}

async function verify(path) {
  const expected = await readFile(new URL(path, root))
  assert(expected.length, 'Empty file ' + path)
  if (!process.argv.includes('--live')) return
  const url = 'https://capy.psycharch.com/' + (path === 'index.html' ? '' : path)
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  assert(response.ok, url + ' returned ' + response.status)
  assert(expected.equals(Buffer.from(await response.arrayBuffer())), 'Content mismatch at ' + url)
}

// Allow time for DNS, TLS and the new Worker version to propagate.
const retries = process.argv.includes('--live') ? 12 : 0
for (let attempt = 0; ; attempt++) {
  try {
    await verify('index.html')
    await Promise.all(files.slice(1).map(verify))
    console.log('Verified ' + files.length + ' files')
    break
  } catch (error) {
    if (attempt >= retries) throw error
    console.warn(error.message)
    await delay(10000)
  }
}
