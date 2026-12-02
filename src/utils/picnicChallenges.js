const FRIENDS = ['Pip', 'Wren', 'Momo', 'Bo']
// Stable keys persist the exact challenge; new releases never reshuffle a save.
export const PICNIC_CHALLENGES = Object.fromEntries([1,2,3].flatMap(tier => [2,3,4].flatMap(friends => [1,2,3].filter(each => friends * each <= (tier === 1 ? 6 : tier === 2 ? 8 : 10)).flatMap(each => ['share','repair', ...(tier > 1 ? ['leftover'] : [])].map(mode => {
  const key=`${tier}-${friends}-${each}-${mode}`
  return [key,{tier,friends,each,mode}]
})))))
export function makePicnicPack(visit, tier, previous = []) {
  const bank=Object.keys(PICNIC_CHALLENGES).filter(key=>PICNIC_CHALLENGES[key].tier===tier)
  const recent=new Set(previous.map(key=>key.split('-').slice(1).join('-')))
  const chosen=[]
  for(const mode of ['share','repair',tier>1?'leftover':'repair']) {
    const options=bank.filter(key=>PICNIC_CHALLENGES[key].mode===mode && !chosen.includes(key) && !recent.has(key.split('-').slice(1).join('-')))
    const pool=options.length ? options : bank.filter(key=>!chosen.includes(key))
    chosen.push(pool[(visit * 5 + chosen.length * 3) % pool.length])
  }
  return chosen
}
export function validPicnicPack(pack) {
  return pack === null || pack === undefined || Array.isArray(pack) && pack.length===3 && new Set(pack).size===3 && pack.every(key=>PICNIC_CHALLENGES[key])
}
export function picnicRounds(state) {
  if (!Array.isArray(state.pack) || !validPicnicPack(state.pack) || !Number.isInteger(state.visit) || state.visit < 1) return null
  const fruit=state.fruit==='pear'?'pears':'apples'
  return state.pack.map((key,index)=>{
    const c=PICNIC_CHALLENGES[key]
    const offset=(state.visit+index)%FRIENDS.length
    const labels=Array.from({length:c.friends},(_,i)=>FRIENDS[(offset+i)%FRIENDS.length])
    const targets=labels.map(()=>c.each)
    const total=c.friends*c.each+(c.mode==='leftover'?1:0)
    const initial=c.mode==='repair' ? targets.map((n,i)=>n+(i===0?1:i===1?-1:0)) : targets.map(()=>0)
    return {key,mode:c.mode,labels,targets,total,initial,
      title:c.mode==='repair'?'Bumi mixed up the baskets!':c.mode==='leftover'?'Save one for later':'A different picnic',
      instruction:c.mode==='repair'?`Bumi packed ${total} ${fruit} for ${c.friends} friends. Fix the baskets so each friend has the same amount.`:c.mode==='leftover'?`Keep one of these ${total} ${fruit} for later. Share the rest fairly between ${c.friends} friends.`:`Share all ${total} ${fruit} fairly between ${c.friends} friends.`}
  })
}
