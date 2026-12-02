// Pure helpers for the 3D Bumi preview: GLB reading, view angles and matrices.
// No DOM or WebGL here, so node tests can cover it.

export const BUMI_3D_MODEL_URL = '/bumi/3d/bumi-v1.glb'
export const DEFAULT_VIEW = Object.freeze({ yaw: 0, pitch: 0 })
export const MAX_PITCH = 0.55
export const TURN_STEP = Math.PI / 6

const GLB_MAGIC = 0x46546c67
const JSON_CHUNK = 0x4e4f534a
const BIN_CHUNK = 0x004e4942
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }

export function clampPitch(pitch) {
  return Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch))
}

// Keeps yaw within one turn so reset always takes the short way round.
export function wrapYaw(yaw) {
  const turn = Math.PI * 2
  return yaw - turn * Math.round(yaw / turn)
}

export function dragView(view, dx, dy, size) {
  const scale = Math.PI / Math.max(1, size)
  return { yaw: wrapYaw(view.yaw + dx * scale * 1.15), pitch: clampPitch(view.pitch + dy * scale * 0.6) }
}

export function turnView(view, direction) {
  return { yaw: wrapYaw(view.yaw + direction * TURN_STEP), pitch: view.pitch }
}

// Eased step between two views; reduced motion jumps straight to the target.
export function blendView(from, to, progress, reduced = false) {
  if (reduced || progress >= 1) return { yaw: to.yaw, pitch: to.pitch }
  const eased = 1 - (1 - Math.max(0, progress)) ** 3
  const yawGap = wrapYaw(to.yaw - from.yaw)
  return { yaw: wrapYaw(from.yaw + yawGap * eased), pitch: from.pitch + (to.pitch - from.pitch) * eased }
}

export function multiply(a, b) {
  const out = new Float32Array(16)
  for (let column = 0; column < 4; column++) for (let row = 0; row < 4; row++) {
    let sum = 0
    for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[column * 4 + k]
    out[column * 4 + row] = sum
  }
  return out
}

export function nodeMatrix(node = {}) {
  if (node.matrix) return Float32Array.from(node.matrix)
  const [x, y, z, w] = node.rotation || [0, 0, 0, 1]
  const [sx, sy, sz] = node.scale || [1, 1, 1]
  const [tx, ty, tz] = node.translation || [0, 0, 0]
  return Float32Array.from([
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ])
}

export function viewRotation({ yaw, pitch }) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
  // Pitch about the screen's X axis applied after yaw about the model's up axis.
  return Float32Array.from([cy, sp * sy, -cp * sy, 0, 0, cp, sp, 0, sy, -sp * cy, cp * cy, 0, 0, 0, 0, 1])
}

export function perspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2)
  return Float32Array.from([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0])
}

function transformPoint(m, [x, y, z]) {
  return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]
}

function attribute(json, index) {
  const accessor = json.accessors[index]
  const view = json.bufferViews[accessor.bufferView]
  const size = COMPONENTS[accessor.type]
  if (!size || !BYTES[accessor.componentType]) throw new Error('Unsupported model attribute')
  return {
    view: accessor.bufferView,
    offset: accessor.byteOffset || 0,
    stride: view.byteStride || 0,
    size,
    type: accessor.componentType,
    normalized: Boolean(accessor.normalized),
    count: accessor.count,
  }
}

// Reads a binary glTF into draw-ready descriptions. Supports what the Bumi model
// uses: indexed triangles with position, normal and one UV set, one colour texture.
export function readGlb(buffer) {
  const data = new DataView(buffer)
  if (data.byteLength < 20 || data.getUint32(0, true) !== GLB_MAGIC || data.getUint32(4, true) !== 2) throw new Error('Not a GLB file')
  let json = null, bin = null, cursor = 12
  while (cursor + 8 <= data.byteLength) {
    const length = data.getUint32(cursor, true), type = data.getUint32(cursor + 4, true)
    const bytes = new Uint8Array(buffer, cursor + 8, length)
    if (type === JSON_CHUNK) json = JSON.parse(new TextDecoder().decode(bytes))
    else if (type === BIN_CHUNK) bin = bytes
    cursor += 8 + length
  }
  if (!json || !bin) throw new Error('GLB is missing its data')
  const required = json.extensionsRequired || []
  if (required.some(name => name !== 'KHR_mesh_quantization' && name !== 'EXT_texture_webp')) throw new Error('Unsupported model compression')

  const bufferView = index => {
    const view = json.bufferViews[index]
    return bin.subarray(view.byteOffset || 0, (view.byteOffset || 0) + view.byteLength)
  }
  const primitives = []
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  let image = null
  const visit = (index, parent) => {
    const node = json.nodes[index]
    const world = parent ? multiply(parent, nodeMatrix(node)) : nodeMatrix(node)
    for (const primitive of node.mesh == null ? [] : json.meshes[node.mesh].primitives) {
      const { POSITION, NORMAL, TEXCOORD_0 } = primitive.attributes
      if ((primitive.mode ?? 4) !== 4 || POSITION == null || NORMAL == null || TEXCOORD_0 == null || primitive.indices == null) throw new Error('Unsupported model geometry')
      const bounds = json.accessors[POSITION]
      for (const x of [bounds.min[0], bounds.max[0]]) for (const y of [bounds.min[1], bounds.max[1]]) for (const z of [bounds.min[2], bounds.max[2]]) {
        const scale = bounds.normalized ? 1 / (bounds.componentType === 5122 ? 32767 : bounds.componentType === 5123 ? 65535 : bounds.componentType === 5120 ? 127 : 255) : 1
        const point = transformPoint(world, [x * scale, y * scale, z * scale])
        for (let axis = 0; axis < 3; axis++) { min[axis] = Math.min(min[axis], point[axis]); max[axis] = Math.max(max[axis], point[axis]) }
      }
      primitives.push({ world, position: attribute(json, POSITION), normal: attribute(json, NORMAL), uv: attribute(json, TEXCOORD_0), indices: attribute(json, primitive.indices) })
      if (!image) {
        const texture = json.materials?.[primitive.material]?.pbrMetallicRoughness?.baseColorTexture
        const entry = texture ? json.textures[texture.index] : null
        const source = entry ? json.images[entry.extensions?.EXT_texture_webp?.source ?? entry.source] : null
        if (source?.bufferView != null) image = { bytes: bufferView(source.bufferView), mimeType: source.mimeType }
      }
    }
    for (const child of node.children || []) visit(child, world)
  }
  for (const root of json.scenes?.[json.scene ?? 0]?.nodes || []) visit(root, null)
  if (!primitives.length || !image) throw new Error('GLB has no textured mesh')

  const center = min.map((value, axis) => (value + max[axis]) / 2)
  const radius = Math.hypot(...max.map((value, axis) => value - center[axis]))
  const triangles = primitives.reduce((sum, primitive) => sum + primitive.indices.count / 3, 0)
  return { primitives, image, bufferView, center, radius, triangles, vertices: primitives.reduce((sum, primitive) => sum + primitive.position.count, 0) }
}
