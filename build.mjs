// Membuat kartu SVG profil bergaya terminal RouterOS (versi gelap & terang) ke folder assets/.
// Jalankan: node build.mjs   — ikon diambil dari CDN jsDelivr.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'

const SI = 'https://cdn.jsdelivr.net/npm/simple-icons@16.39.0/icons' // logo teknologi
const LU = 'https://cdn.jsdelivr.net/npm/lucide-static@1.86.0/icons' // ikon garis umum

const THEMES = {
  dark: { bar: '#161b22', body: '#0d1117', line: '#30363d', text: '#e6edf3', mute: '#7d8590', accent: '#f08a3c', ok: '#3fbf6a' },
  light: { bar: '#f6f8fa', body: '#ffffff', line: '#d0d7de', text: '#1f2328', mute: '#656d76', accent: '#c2580a', ok: '#1a7f37' },
}
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace`
const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`
const W = 840

// [ikon, nama, warna (null = warna teks), kelompok, nama paket, status?]
// Urutan = urutan tampil: yang paling dikuasai di atas, yang masih dipelajari paling bawah.
const STACK = [
  ['si:laravel', 'Laravel', '#FF2D20', 'backend', 'laravel'],
  ['si:mysql', 'MySQL', '#4479A1', 'backend', 'mysql'],
  ['si:react', 'React', '#61DAFB', 'frontend', 'react'],
  ['si:typescript', 'TypeScript', '#3178C6', 'frontend', 'typescript'],
  ['si:tailwindcss', 'Tailwind CSS', '#06B6D4', 'frontend', 'tailwindcss'],
  ['si:claude', 'Claude', '#D97757', 'ai-tools', 'claude'],
  ['si:python', 'Python', '#3776AB', 'backend', 'python', 'learning'], // status selain 'enabled' tampil oranye
  ['si:mikrotik', 'MikroTik', null, 'network', 'routeros'],
  ['lu:monitor-cog', 'Winbox', null, 'network', 'winbox'],
  ['lu:ethernet-port', 'LAN cabling', null, 'network', 'lan'],
  ['lu:cable', 'Fiber optic', null, 'network', 'fiber-optic'],
  ['lu:wrench', 'PC assembly & repair', null, 'hardware', 'pc-assembly'],
  ['lu:cpu', 'PC parts consulting', null, 'hardware', 'pc-parts'],
]

// ---------- ikon ----------
const cache = {}
async function icon(ref) {
  if (cache[ref]) return cache[ref]
  const [src, name] = ref.split(':')
  const url = `${src === 'si' ? SI : LU}/${name}.svg`
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  const svg = await r.text()
  return (cache[ref] =
    src === 'si'
      ? { brand: true, body: svg.match(/ d="([^"]+)"/)[1] }
      : { brand: false, body: svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim() })
}
const draw = (ic, x, y, size, color) =>
  ic.brand
    ? `<g transform="translate(${x} ${y}) scale(${size / 24})"><path d="${ic.body}" fill="${color}"/></g>`
    : `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic.body}</g>`

// ---------- teks ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const mono = (t, x, y, s, { size = 14, fill = t.text, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`
const svg = (h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title)}">\n${body}\n</svg>\n`

// Jendela terminal: badan, bilah judul, tiga tombol.
const win = (t, h, body) => `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="10" fill="${t.body}" stroke="${t.line}"/>
<path d="M.5,34 V10.5 A10,10 0 0 1 10.5,.5 H${W - 10.5} A10,10 0 0 1 ${W - 0.5},10.5 V34 Z" fill="${t.bar}"/>
<line x1=".5" y1="34" x2="${W - 0.5}" y2="34" stroke="${t.line}"/>
<circle cx="20" cy="17" r="6" fill="#ff5f56"/><circle cx="40" cy="17" r="6" fill="#ffbd2e"/><circle cx="60" cy="17" r="6" fill="#27c93f"/>
${mono(t, W / 2, 22, 'admin@nazareugine — ssh', { size: 12, fill: t.mute, anchor: 'middle' })}
${body}`

const prompt = (t) => `<tspan fill="${t.ok}">[</tspan><tspan fill="${t.accent}">admin</tspan><tspan fill="${t.ok}">@nazareugine] &gt;</tspan>`
const cmd = (t, y, c) => mono(t, 24, y, `${prompt(t)} ${esc(c)}`)
const kv = (t, y, k, v, fill = t.text) =>
  `${mono(t, 180, y, esc(k) + ':', { fill: t.mute, anchor: 'end' })}${mono(t, 190, y, esc(v), { fill })}`
const caret = (t) =>
  `<tspan fill="${t.text}">▍<animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/></tspan>`

// ---------- kartu ----------
async function hero(t) {
  const h = 306
  const body = `<text x="812" y="236" font-family="${SANS}" font-size="150" font-weight="800" fill="none" stroke="${t.line}" stroke-width="2" text-anchor="end">NM.</text>
${cmd(t, 66, '/system identity print')}
${kv(t, 88, 'name', 'Nazarudin Muhamad', t.accent)}
${cmd(t, 118, '/system resource print')}
${kv(t, 140, 'role', 'Web Developer & Network Engineer')}
${kv(t, 162, 'location', 'Kalimantan Selatan, Indonesia')}
${kv(t, 184, 'uptime', 'since 2019')}
${kv(t, 206, 'focus', 'web · network · hardware')}
${kv(t, 228, 'main-stack', 'Laravel + React + MikroTik')}
${kv(t, 250, 'time-zone', 'Asia/Makassar (UTC+8)')}
${mono(t, 24, 280, `${prompt(t)} ${caret(t)}`)}`
  return svg(h, 'Terminal: Nazarudin Muhamad — Web Developer & Network Engineer, Kalimantan Selatan, since 2019', win(t, h, body))
}

async function techStack(t) {
  const web = STACK.filter((s) => ['frontend', 'backend', 'ai-tools'].includes(s[3])) // kolom kiri
  const h = 122 + (web.length - 1) * 22 + 24
  const table = async (x, items, start) => {
    const head = [['#', 0], ['PACKAGE', 36], ['GROUP', 196], ['STATUS', 300]]
      .map(([s, dx]) => mono(t, x + dx, 96, s, { size: 12, fill: t.mute })).join('')
    const rows = await Promise.all(items.map(async ([ref, , color, group, pkg, status = 'enabled'], i) => {
      const sc = status === 'enabled' ? t.ok : t.accent
      const y = 122 + i * 22
      return `${mono(t, x, y, start + i, { size: 13, fill: t.mute })}
${draw(await icon(ref), x + 36, y - 12, 14, color ?? t.text)}
${mono(t, x + 58, y, esc(pkg), { size: 13 })}
${mono(t, x + 196, y, group, { size: 13, fill: t.mute })}
<circle cx="${x + 304}" cy="${y - 4.5}" r="3.5" fill="${sc}"/>${mono(t, x + 314, y, status, { size: 13, fill: sc })}`
    }))
    return head + rows.join('\n')
  }
  const body = `${cmd(t, 66, '/system package print')}
${await table(24, web, 0)}
<line x1="420" y1="84" x2="420" y2="${h - 20}" stroke="${t.line}" stroke-dasharray="2 4"/>
${await table(440, STACK.filter((s) => !web.includes(s)), web.length)}`
  return svg(h, 'Tech stack: ' + STACK.map((s) => s[1]).join(', '), win(t, h, body))
}

async function contact(t) {
  const h = 136
  const body = `${cmd(t, 66, '/tool e-mail send to="nazareugine@gmail.com"')}
${cmd(t, 88, '/tool fetch url="https://instagram.com/nidurazan"')}
${mono(t, 24, 114, '# click this card to send me an email · links below', { size: 13, fill: t.mute })}`
  return svg(h, 'Email: nazareugine@gmail.com · Instagram: @nidurazan', win(t, h, body))
}

// ---------- keluaran: assets/ hanya berisi hasil skrip ini ----------
await mkdir('assets', { recursive: true })
for (const f of await readdir('assets')) await rm(`assets/${f}`)
for (const [mode, t] of Object.entries(THEMES)) {
  for (const [name, make] of [['hero', hero], ['tech-stack', techStack], ['contact', contact]]) {
    await writeFile(`assets/${name}-${mode}.svg`, await make(t))
    console.log(`assets/${name}-${mode}.svg`)
  }
}
