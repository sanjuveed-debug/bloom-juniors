import { useEffect, useRef, useState } from 'react'
import { BUMI_3D_MODEL_URL, DEFAULT_VIEW, blendView, dragView, multiply, perspective, readGlb, turnView, viewRotation } from '../utils/bumi3d'

// Loaded only when the 3D preview opens. Draws the static Bumi model with plain
// WebGL: one textured mesh, soft fixed lighting, redrawn only when the view changes.

const VERTEX = `attribute vec3 aPosition;attribute vec3 aNormal;attribute vec2 aUv;
uniform mat4 uProjection;uniform mat4 uModelView;varying vec3 vNormal;varying vec2 vUv;
void main(){vNormal=mat3(uModelView)*aNormal;vUv=aUv;gl_Position=uProjection*uModelView*vec4(aPosition,1.0);}`
const FRAGMENT = `precision mediump float;uniform sampler2D uColour;varying vec3 vNormal;varying vec2 vUv;
void main(){vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;
float key=dot(n,normalize(vec3(0.35,0.55,0.76)))*0.5+0.5;
vec3 colour=texture2D(uColour,vUv).rgb*mix(0.7,1.08,key*key);
gl_FragColor=vec4(colour+pow(1.0-max(n.z,0.0),3.0)*0.06,1.0);}`
const FOV = 0.5
const TURN_MS = 220

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Shader failed')
  return shader
}

async function decodeImage({ bytes, mimeType }) {
  const blob = new Blob([bytes], { type: mimeType })
  if (typeof createImageBitmap === 'function') return createImageBitmap(blob)
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally { URL.revokeObjectURL(url) }
}

function createScene(gl, model, picture) {
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Shader failed')
  gl.useProgram(program)
  const location = name => gl.getAttribLocation(program, name)
  const attributes = { position: location('aPosition'), normal: location('aNormal'), uv: location('aUv') }
  const uniforms = { projection: gl.getUniformLocation(program, 'uProjection'), modelView: gl.getUniformLocation(program, 'uModelView') }

  const buffers = new Map()
  const buffer = (view, target) => {
    const key = `${target}:${view}`
    if (!buffers.has(key)) {
      const handle = gl.createBuffer()
      gl.bindBuffer(target, handle)
      gl.bufferData(target, model.bufferView(view), gl.STATIC_DRAW)
      buffers.set(key, handle)
    }
    return buffers.get(key)
  }
  if (model.primitives.some(primitive => primitive.indices.type === gl.UNSIGNED_INT) && !gl.getExtension('OES_element_index_uint')) throw new Error('Model is too detailed for this device')
  for (const primitive of model.primitives) { for (const key of ['position', 'normal', 'uv']) buffer(primitive[key].view, gl.ARRAY_BUFFER); buffer(primitive.indices.view, gl.ELEMENT_ARRAY_BUFFER) }

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
  const powerOfTwo = [picture.width, picture.height].every(side => (side & (side - 1)) === 0)
  if (powerOfTwo) gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, powerOfTwo ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)

  const distance = model.radius / Math.sin(FOV / 2) * 0.92
  const [cx, cy, cz] = model.center
  const recentre = Float32Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cx, -cy, -cz, 1])
  const camera = Float32Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -distance, 1])

  const dispose = () => {
    buffers.forEach(handle => gl.deleteBuffer(handle))
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
  const render = view => {
    const { width, height } = gl.canvas
    gl.viewport(0, 0, width, height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix4fv(uniforms.projection, false, perspective(FOV, width / height, distance - model.radius * 1.1, distance + model.radius * 1.1))
    const turned = multiply(camera, multiply(viewRotation(view), recentre))
    for (const primitive of model.primitives) {
      gl.uniformMatrix4fv(uniforms.modelView, false, multiply(turned, primitive.world))
      for (const key of ['position', 'normal', 'uv']) {
        const source = primitive[key]
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer(source.view, gl.ARRAY_BUFFER))
        gl.enableVertexAttribArray(attributes[key])
        gl.vertexAttribPointer(attributes[key], source.size, source.type, source.normalized, source.stride, source.offset)
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer(primitive.indices.view, gl.ELEMENT_ARRAY_BUFFER))
      gl.drawElements(gl.TRIANGLES, primitive.indices.count, primitive.indices.type, primitive.indices.offset)
    }
  }
  return { render, dispose }
}

export default function Bumi3DViewer({ reduced = false, modelUrl = BUMI_3D_MODEL_URL, onFail }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const view = useRef({ ...DEFAULT_VIEW })
  // Where the view is heading, so quick taps on Turn add up in even steps.
  const goal = useRef({ ...DEFAULT_VIEW })
  const frame = useRef(0)
  const drag = useRef(null)
  const [ready, setReady] = useState(false)

  const show = next => {
    view.current = next
    const node = canvas.current
    if (!node) return
    node.dataset.yaw = Math.round(next.yaw * 180 / Math.PI)
    node.dataset.pitch = Math.round(next.pitch * 180 / Math.PI)
    scene.current?.render(next)
  }
  const moveTo = target => {
    cancelAnimationFrame(frame.current)
    goal.current = target
    const from = view.current, started = performance.now()
    if (reduced) return show(blendView(from, target, 1, true))
    const step = now => {
      const progress = Math.min(1, (now - started) / TURN_MS)
      show(blendView(from, target, progress))
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    const node = canvas.current
    const abort = new AbortController()
    let cancelled = false
    const fail = reason => { if (!cancelled) { cancelled = true; onFail?.(reason) } }
    const gl = node.getContext('webgl', { alpha: true, antialias: true }) || node.getContext('experimental-webgl')
    if (!gl) { fail('webgl'); return undefined }
    const lost = event => { event.preventDefault(); fail('webgl') }
    node.addEventListener('webglcontextlost', lost)
    const fit = () => {
      const side = Math.round(node.clientWidth * Math.min(2, window.devicePixelRatio || 1))
      if (side > 0 && node.width !== side) { node.width = side; node.height = side }
      scene.current?.render(view.current)
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit)
    observer?.observe(node)
    ;(async () => {
      try {
        const response = await fetch(modelUrl, { signal: abort.signal })
        if (!response.ok) throw new Error('Model request failed')
        const model = readGlb(await response.arrayBuffer())
        const picture = await decodeImage(model.image)
        if (cancelled) return
        scene.current = createScene(gl, model, picture)
        fit()
        show(view.current)
        setReady(true)
      } catch (error) {
        if (error?.name !== 'AbortError') fail('model')
      }
    })()
    return () => {
      cancelled = true
      abort.abort()
      observer?.disconnect()
      cancelAnimationFrame(frame.current)
      node.removeEventListener('webglcontextlost', lost)
      scene.current?.dispose()
      scene.current = null
    }
  // The model is loaded once for this mounted preview.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelUrl])

  const pointerDown = event => {
    if (!ready || drag.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    cancelAnimationFrame(frame.current)
    goal.current = view.current
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const pointerMove = event => {
    const active = drag.current
    if (!active || active.id !== event.pointerId) return
    show(dragView(view.current, event.clientX - active.x, event.clientY - active.y, event.currentTarget.clientWidth))
    goal.current = view.current
    active.x = event.clientX
    active.y = event.clientY
  }
  const pointerEnd = event => { if (drag.current?.id === event.pointerId) drag.current = null }

  return <div className="bumi-3d-viewer" data-bumi-3d={ready ? 'ready' : 'loading'}>
    <div className="bumi-3d-stage">
      <canvas ref={canvas} className="bumi-3d-canvas" role="img" aria-label="3D model of Bumi. Drag to turn it around." onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} style={{ visibility: ready ? 'visible' : 'hidden' }}/>
      {!ready && <p className="bumi-3d-status" role="status">Getting 3D Bumi ready…</p>}
    </div>
    <div className="bumi-3d-controls">
      <button type="button" disabled={!ready} onClick={() => moveTo(turnView(goal.current, -1))} aria-label="Turn Bumi left"><span aria-hidden="true">↺</span> Turn</button>
      <button type="button" disabled={!ready} onClick={() => moveTo({ ...DEFAULT_VIEW })}>Reset view</button>
      <button type="button" disabled={!ready} onClick={() => moveTo(turnView(goal.current, 1))} aria-label="Turn Bumi right">Turn <span aria-hidden="true">↻</span></button>
    </div>
  </div>
}
