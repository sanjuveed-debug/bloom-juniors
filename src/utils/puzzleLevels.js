import { mulberry32 } from './seededRandom.js'

// Puzzle Quest has 12 written levels. After them a child used to get level 12
// forever; now each later level is a new maze, made from its number (so the
// same level is the same maze after a reload) and always checked solvable.
// Walls slowly increase, and the shortest route is never under 8 moves.

const NAMES = ['Secret Garden', 'Crystal Cave', 'Pirate Cove', 'Rocket Run', 'Treasure Trail', 'Moon Maze', 'Desert Dunes', 'Coral Reef']
const STEPS = [[0, -1], [0, 1], [-1, 0], [1, 0]]

// Shortest number of moves from start to goal, or -1 when walls block every route.
export function shortestRoute({ grid, start, goal, walls }) {
  const blocked = new Set(walls.map(([x, y]) => `${x},${y}`))
  const seen = new Map([[`${start[0]},${start[1]}`, 0]])
  const queue = [start]
  while (queue.length) {
    const [x, y] = queue.shift()
    const d = seen.get(`${x},${y}`)
    if (x === goal[0] && y === goal[1]) return d
    for (const [dx, dy] of STEPS) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`
      if (nx < 0 || ny < 0 || nx >= grid || ny >= grid || blocked.has(key) || seen.has(key)) continue
      seen.set(key, d + 1)
      queue.push([nx, ny])
    }
  }
  return -1
}

export function bonusLevel(index) {
  const n = Math.max(0, Math.floor(index) - 12)
  const rng = mulberry32((index * 2654435761 + 7) >>> 0)
  const grid = 6
  const corners = [[0, 0], [5, 0], [0, 5], [5, 5]]
  const startCorner = Math.floor(rng() * 4)
  const start = corners[startCorner], goal = corners[3 - startCorner]
  const wallCount = 6 + Math.min(4, Math.floor(n / 3))
  for (let attempt = 0; attempt < 500; attempt++) {
    const walls = []
    while (walls.length < wallCount) {
      const cell = [Math.floor(rng() * grid), Math.floor(rng() * grid)]
      const same = ([x, y]) => x === cell[0] && y === cell[1]
      if (same(start) || same(goal) || walls.some(same)) continue
      walls.push(cell)
    }
    const level = { id: index + 1, grid, start, goal, walls, name: `${NAMES[n % NAMES.length]} ${Math.floor(n / NAMES.length) + 1}` }
    if (shortestRoute(level) >= 8) return level
  }
  // Fallback that is always solvable along the edges.
  return { id: index + 1, grid, start, goal, walls: [[2, 2], [3, 3], [2, 3], [3, 2]], name: `${NAMES[n % NAMES.length]} ${Math.floor(n / NAMES.length) + 1}` }
}
