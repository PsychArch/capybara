// The desktop build is a self-contained file so it can run straight from disk.
import { build } from 'vite'
import { readFile, writeFile, unlink } from 'node:fs/promises'
import { resolve } from 'node:path'

const licenses = await Promise.all(
  ['three', '@fontsource/fredoka', '@fontsource/nunito'].map((name) =>
    readFile('node_modules/' + name + '/LICENSE', 'utf8'),
  ),
)
// Keep hosted assets separate for sites with a strict Content Security Policy.
const web = process.argv.includes('--web')
const hosted = web || process.argv.includes('--hosted')
const root = resolve(web ? 'dist-web' : hosted ? 'dist-vps' : 'dist')
await build({
  base: web ? '/' : hosted ? '/capybara/' : './',
  build: { outDir: root, assetsInlineLimit: hosted ? 0 : 128000, chunkSizeWarningLimit: 950, modulePreload: false },
})
if (hosted) {
  await writeFile(resolve(root, 'licenses.txt'), licenses.join('\n'))
} else {
  let html = await readFile(resolve(root, 'index.html'), 'utf8')
  const assets = []
  for (const [pattern, before, after] of [
    [/<script type="module"[^>]+src="([^"]+)"><\/script>/, '<script type="module">', '</script>'],
    [/<link rel="stylesheet"[^>]+href="([^"]+)">/, '<style>', '</style>'],
  ]) {
    const match = html.match(pattern)
    if (!match) throw Error('Expected Vite asset in index.html')
    const file = resolve(root, match[1])
    const contents = (await readFile(file, 'utf8')).replaceAll('</script', '<\\/script')
    assets.push(file)
    html = html.replace(match[0], () => before + contents + after)
  }
  const icon = html.match(/href="(\.\/assets\/capy-[^"]+\.svg)"/)?.[1]
  if (icon) {
    const file = resolve(root, icon)
    html = html.replaceAll(icon, 'data:image/svg+xml;base64,' + (await readFile(file, 'base64')))
    assets.push(file)
  }
  html = html.replace(
    '</body>',
    () =>
      '<template id="licenses">' +
      licenses.join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template>\n</body>',
  )
  if (/\b(?:href|src)="(?!data:)/.test(html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '')))
    throw Error('Incomplete offline build')
  await writeFile(resolve(root, 'index.html'), html)
  await Promise.all(assets.map((file) => unlink(file)))
  console.log('Offline game ready in dist/index.html')
}
