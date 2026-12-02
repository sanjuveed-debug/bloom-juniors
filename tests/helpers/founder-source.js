export function founderRows(rows, total = rows.length) {
  return Response.json(rows, { headers: { 'Content-Range': rows.length ? `0-${rows.length - 1}/${total}` : `*/${total}` } })
}

export function founderUsers(users, total = users.length) {
  return Response.json({ users }, { headers: { 'x-total-count': String(total) } })
}
