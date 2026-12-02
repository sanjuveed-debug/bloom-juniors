export function buildGameResult(game, score, maximum) {
  const maxPoints = Number.isFinite(Number(maximum)) ? Math.max(1, Number(maximum)) : 1
  const points = Number.isFinite(Number(score)) ? Math.max(0, Math.min(maxPoints, Number(score))) : 0
  const ratio = points / maxPoints
  return { game, points, maxPoints, stars: ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1, xp: Math.round(ratio * 30) }
}

// One collision per frame; old-question answers cannot score after a transition.
export function advanceQuestFrame(items, lane, questionIndex, canHit = true) {
  let hit = null
  const next = []
  for (const item of items) {
    if (item.questionIndex !== questionIndex) continue
    const moved = { ...item, y: item.y + item.speed }
    if (!hit && canHit && moved.y > 74 && moved.y < 90 && moved.lane === lane) hit = moved
    else if (moved.y < 106) next.push(moved)
  }
  return { items: hit?.correct ? [] : next, hit }
}
