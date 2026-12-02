import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { BUMI_3D_MODEL_URL, DEFAULT_VIEW, MAX_PITCH, TURN_STEP, blendView, dragView, readGlb, turnView, viewRotation, wrapYaw } from '../src/utils/bumi3d.js'

const modelPath = join('public', BUMI_3D_MODEL_URL)
const sources = dir => readdirSync(dir).flatMap(name => {
  const path = join(dir, name)
  return statSync(path).isDirectory() ? sources(path) : /\.(js|jsx)$/.test(name) ? [path] : []
})

test('the shipped Bumi model is a small static mesh the preview can read', () => {
  const file = readFileSync(modelPath)
  assert.ok(file.byteLength <= 600_000, 'model should stay under 600 KB for mobile')
  const model = readGlb(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
  assert.equal(model.primitives.length, 1)
  assert.equal(model.triangles, 25000)
  assert.ok(model.vertices <= 65535, '16-bit indices work on every WebGL device')
  assert.equal(model.primitives[0].indices.type, 5123)
  assert.equal(model.image.mimeType, 'image/webp')
  assert.ok(model.radius > 1.1 && model.radius < 1.5)
  assert.ok(model.center.every(value => Math.abs(value) < 0.05))
})

test('unreadable model data is rejected so the 2D Bumi can take over', () => {
  assert.throws(() => readGlb(new ArrayBuffer(8)), /Not a GLB/)
  assert.throws(() => readGlb(new TextEncoder().encode('<!doctype html><html></html>').buffer), /Not a GLB/)
})

test('dragging turns Bumi and keeps the tilt gentle', () => {
  const turned = dragView(DEFAULT_VIEW, 120, 0, 300)
  assert.ok(turned.yaw > 1 && turned.pitch === 0)
  assert.equal(dragView(DEFAULT_VIEW, 0, 5000, 300).pitch, MAX_PITCH)
  assert.equal(dragView(DEFAULT_VIEW, 0, -5000, 300).pitch, -MAX_PITCH)
  assert.ok(Math.abs(wrapYaw(Math.PI * 2 + 0.25) - 0.25) < 1e-9)
  assert.ok(Math.abs(dragView(DEFAULT_VIEW, 10000, 0, 300).yaw) <= Math.PI)
})

test('turn buttons step evenly and reset takes the short way round', () => {
  assert.equal(turnView(DEFAULT_VIEW, 1).yaw, TURN_STEP)
  assert.equal(turnView(DEFAULT_VIEW, -1).yaw, -TURN_STEP)
  const from = { yaw: 3, pitch: 0.2 }, to = { yaw: -3, pitch: 0 }
  const halfway = blendView(from, to, 0.5)
  assert.ok(Math.abs(halfway.yaw) > 3, 'crosses the back of the model instead of spinning through the front')
  assert.deepEqual(blendView(from, to, 1), to)
  assert.deepEqual(blendView(from, DEFAULT_VIEW, 0), from)
})

test('reduced motion jumps to the target view without an animated turn', () => {
  assert.deepEqual(blendView({ yaw: 2, pitch: 0.4 }, DEFAULT_VIEW, 0, true), { yaw: 0, pitch: 0 })
})

test('a quarter turn right brings the front of the model to the right', () => {
  const m = viewRotation({ yaw: Math.PI / 2, pitch: 0 })
  const front = [m[8], m[9], m[10]]
  assert.ok(Math.abs(front[0] - 1) < 1e-6 && Math.abs(front[1]) < 1e-6 && Math.abs(front[2]) < 1e-6)
})

test('3D code is reached only through the preview button, and the Workshop is untouched', () => {
  const files = sources('src').map(path => [path.replaceAll('\\', '/'), readFileSync(path, 'utf8')])
  const staticImport = /from\s+['"][^'"]*(Bumi3DViewer|utils\/bumi3d)[^'"]*['"]/
  const importers = files.filter(([, text]) => staticImport.test(text)).map(([path]) => path)
  assert.deepEqual(importers, ['src/components/Bumi3DViewer.jsx'])
  const preview = readFileSync('src/components/Bumi3DPreview.jsx', 'utf8')
  assert.match(preview, /import\('\.\/Bumi3DViewer\.jsx'\)/)
  assert.match(preview, /BumiCharacter/)
  const workshop = readFileSync('src/components/AvatarWorkshop.jsx', 'utf8')
  assert.match(workshop, /yaagvi-3d-wave\.png/)
  assert.doesNotMatch(workshop, /Bumi3D|bumi-3d/)
})
