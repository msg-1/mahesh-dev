// Offline artwork pipeline: renders each GLSL scene in headless Chromium, then
// encodes the responsive WebP set into public/projects/art. The output is committed,
// so this only needs running when a scene changes.
//   npm run art                      all scenes
//   npm run art -- fintech-dashboard one scene
//   npm run art -- --draft           quarter resolution, into the scratch dir ART_OUT
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const draft = args.includes('--draft')
const only = args.filter((a) => !a.startsWith('--'))
const outDir = process.env.ART_OUT ?? join(here, '../../public/projects/art')
mkdirSync(outDir, { recursive: true })

const common = readFileSync(join(here, 'common.glsl'), 'utf8')
const names = readdirSync(join(here, 'scenes')).map((f) => f.replace('.glsl', '')).filter((n) => !only.length || only.includes(n))

// `focus` pushes the subject to the right of the wide frame, clear of the hero copy.
const scenes = {
  'ai-knowledge-assistant': { focus: [0.26, 0.1], zoom: 0.84, cardZoom: 1.0, cardFocus: [0.03, -0.01], screen: 'ai-assistant.html' },
  'fintech-dashboard': { focus: [0.5, 0.12], zoom: 0.72, cardZoom: 1.0, cardFocus: [-0.08, -0.06] },
  'ai-learning-hub': { focus: [0.62, 0.15], zoom: 0.8, cardZoom: 1.0, cardFocus: [0, 0] },
  'operations-console': { focus: [0.5, 0.13], zoom: 0.72, cardZoom: 1.0, cardFocus: [0, 0] },
  'developer-productivity-toolkit': { focus: [0.72, 0.15], zoom: 0.72, cardZoom: 0.9, cardFocus: [0.02, 0.06] },
  'professional-experience': { focus: [0.52, 0.19], zoom: 0.78, cardZoom: 1.0, cardFocus: [0.0, 0.0] },
  'home-core': { focus: [0.5, 0.04], zoom: 0.92, cardZoom: 1.0, cardFocus: [0, 0] },
}

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e))

// A scene may embed a real HTML interface as a texture on an in-world screen.
const screenCache = new Map()
async function screenTexture(file) {
  if (!file) return null
  if (!screenCache.has(file)) {
    const p = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
    await p.goto('file://' + join(here, 'screens', file))
    const png = await p.screenshot({ type: 'png' })
    await p.close()
    screenCache.set(file, 'data:image/png;base64,' + png.toString('base64'))
  }
  return screenCache.get(file)
}

async function render(frag, w, h, focus, zoom, aa, tex) {
  const dataUrl = await page.evaluate(
    async ({ frag, w, h, focus, zoom, aa, tex }) => {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false })
      if (!gl) throw new Error('WebGL2 unavailable')
      const compile = (type, src) => {
        const s = gl.createShader(type)
        gl.shaderSource(s, src)
        gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
        return s
      }
      const prog = gl.createProgram()
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, `#version 300 es
        void main(){ vec2 p = vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); gl_Position = vec4(p,0.,1.); }`))
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag.replace('#define AA 2', `#define AA ${aa}`)))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
      gl.useProgram(prog)
      gl.uniform2f(gl.getUniformLocation(prog, 'uRes'), w, h)
      gl.uniform2f(gl.getUniformLocation(prog, 'uFocus'), focus[0], focus[1])
      gl.uniform1f(gl.getUniformLocation(prog, 'uZoom'), zoom)
      if (tex) {
        const img = new Image()
        img.src = tex
        await img.decode()
        const t = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, t)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      }
      gl.viewport(0, 0, w, h)
      gl.enable(gl.SCISSOR_TEST)
      // Draw in small tiles so a heavy scene never trips the GPU process timeout.
      const tile = 256
      for (let y = 0; y < h; y += tile) {
        for (let x = 0; x < w; x += tile) {
          gl.scissor(x, y, tile, tile)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
          gl.finish()
        }
        await new Promise((r) => setTimeout(r))
      }
      return canvas.toDataURL('image/png')
    },
    { frag, w, h, focus, zoom, aa, tex },
  )
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

for (const name of names) {
  const cfg = scenes[name]
  const frag = common + '\n' + readFileSync(join(here, 'scenes', `${name}.glsl`), 'utf8')
  const started = Date.now()
  const tex = await screenTexture(cfg.screen)
  if (draft) {
    const wide = await render(frag, 960, 540, cfg.focus, cfg.zoom ?? 1, 1, tex)
    await sharp(wide).png().toFile(join(outDir, `${name}-wide.png`))
    const card = await render(frag, 480, 300, cfg.cardFocus, cfg.cardZoom, 1, tex)
    await sharp(card).png().toFile(join(outDir, `${name}-card.png`))
  } else {
    const wide = await render(frag, 2400, 1350, cfg.focus, cfg.zoom ?? 1, 2, tex)
    for (const width of [1920, 1280]) {
      await sharp(wide).resize(width).webp({ quality: width > 1280 ? 72 : 70, effort: 6, smartSubsample: true }).toFile(join(outDir, `${name}-${width}.webp`))
    }
    const card = await render(frag, 1280, 800, cfg.cardFocus, cfg.cardZoom, 2, tex)
    for (const width of [640, 400]) {
      await sharp(card).resize(width).webp({ quality: 74, effort: 6, smartSubsample: true }).toFile(join(outDir, `${name}-card-${width}.webp`))
    }
  }
  console.log(`${name}: ${((Date.now() - started) / 1000).toFixed(1)}s`)
}
const info = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2')
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'
})
console.log('renderer:', info)
await browser.close()
