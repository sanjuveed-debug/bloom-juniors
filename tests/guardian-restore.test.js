import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from '@babel/parser'
import vm from 'node:vm'
import { guardianOwnsSession } from '../src/utils/guardian.js'
const source=readFileSync(new URL('../src/hooks/useGuardian.js',import.meta.url),'utf8')
const hook=parse(source,{sourceType:'module'}).program.body.find(n=>n.declaration?.id?.name==='useGuardian').declaration
const effect=hook.body.body.find(n=>n.type==='ExpressionStatement'&&n.expression.callee?.name==='useEffect').expression.arguments[0]
function harness({cached=null,cloud={guardianName:'Synthetic'},cloudFails=false}={}){
 let resolveSession,auth;const calls={writes:0,sessions:0,initializing:true},timers=new Map()
 const context={isSupabaseConfigured:true,cloudIdentityRef:{current:null},guardianOwnsSession,setTimeout:(fn,ms)=>{timers.set(ms,fn);return ms},clearTimeout:id=>timers.delete(id),
  setInitializing:v=>calls.initializing=v,setAuthError:v=>calls.error=v,setSession:v=>{calls.sessions++;calls.lastSession=v},setGuardian:v=>{calls.writes++;calls.lastGuardian=v},saveGuardian:v=>{calls.writes++;calls.savedGuardian=v},loadGuardian:()=>cached,
  loadCloudGuardian:async()=>{if(cloudFails)throw Error('network');return cloud},localStorage:{setItem:()=>calls.writes++},
  supabase:{auth:{getSession:()=>new Promise(resolve=>resolveSession=resolve),onAuthStateChange:fn=>{auth=fn;return {data:{subscription:{unsubscribe:()=>calls.unsubscribed=true}}}}}}}
 const cleanup=vm.runInNewContext(`(${source.slice(effect.start,effect.end)})`,context)()
 return {calls,timers,cleanup,resolve:value=>resolveSession(value),auth:(...args)=>auth(...args)}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
test('stalled auth restore releases loading and preserves saved local data',async()=>{
 const h=harness();h.timers.get(8000)();assert.equal(h.calls.initializing,false)
 assert.match(h.calls.error,/took too long/);assert.equal(h.calls.sessions,0);assert.equal(h.calls.writes,0)
 h.resolve({data:{session:{expires_at:999}}});await tick()
 assert.equal(h.calls.writes,0);assert.equal(h.calls.sessions,0);h.cleanup()
})
test('normal signed-in restore still loads the parent and restores session',async()=>{
 const h=harness();h.resolve({data:{session:{expires_at:999}}});await tick()
 assert.equal(h.calls.initializing,false);assert.equal(h.calls.sessions,1);assert.equal(h.calls.writes,3)
 assert.equal(h.timers.has(8000),false);h.cleanup()
})
test('unmount clears watchdog and ignores a late auth response',async()=>{
 const h=harness();h.cleanup();assert.equal(h.timers.size,0)
 h.resolve({data:{session:{expires_at:999}}});await tick();assert.equal(h.calls.writes,0)
})

test('cloud failure cannot restore another account with the previous parent cache',async()=>{
 const h=harness({cached:{ownerId:'old',email:'old@example.test'},cloudFails:true})
 h.resolve({data:{session:{user:{id:'new',email:'new@example.test'},expires_at:999}}});await tick()
 assert.equal(h.calls.lastSession,null);assert.equal(h.calls.lastGuardian,null)
 assert.equal(h.calls.savedGuardian,undefined);assert.match(h.calls.error,/for this account/);h.cleanup()
})

test('the same verified owner can still use cached parent details when cloud is unavailable',async()=>{
 const h=harness({cached:{ownerId:'owner',email:'old-email@example.test'},cloudFails:true})
 h.resolve({data:{session:{user:{id:'owner',email:'new-email@example.test'},expires_at:999}}});await tick()
 assert.equal(h.calls.lastSession.expiresAt,999000);assert.equal(h.calls.savedGuardian,undefined);h.cleanup()
})

test('a different-account auth event cannot unlock the old parent cache',()=>{
 const h=harness({cached:{ownerId:'old',email:'old@example.test'}})
 h.auth('SIGNED_IN',{user:{id:'new',email:'new@example.test'},expires_at:999})
 assert.equal(h.calls.lastSession,null);assert.equal(h.calls.lastGuardian,null);h.cleanup()
})

test('an older parent-details request cannot undo a later account switch',async()=>{
 let resolveParent
 const cloud=new Promise(resolve=>{resolveParent=resolve})
 const h=harness({cached:{ownerId:'old',email:'old@example.test'},cloud})
 h.resolve({data:{session:{user:{id:'old',email:'old@example.test'},expires_at:999}}});await tick()
 h.auth('SIGNED_IN',{user:{id:'new',email:'new@example.test'},expires_at:999})
 resolveParent({guardianName:'Old cached parent',email:'old@example.test'});await tick()
 assert.equal(h.calls.lastSession,null);assert.equal(h.calls.lastGuardian,null)
 assert.equal(h.calls.savedGuardian,undefined);h.cleanup()
})

test('a new sign-in supersedes even an unresolved initial session lookup',async()=>{
 const h=harness({cached:{ownerId:'old',email:'old@example.test'}})
 h.auth('SIGNED_IN',{user:{id:'new',email:'new@example.test'},expires_at:999})
 h.resolve({data:{session:{user:{id:'old',email:'old@example.test'},expires_at:999}}});await tick()
 assert.equal(h.calls.lastSession,null);assert.equal(h.calls.lastGuardian,null)
 assert.equal(h.calls.savedGuardian,undefined);h.cleanup()
})

test('legacy parent email can bind to its matching authenticated owner without a cloud write',async()=>{
 const h=harness({cached:{email:'same@example.test'},cloudFails:true})
 h.resolve({data:{session:{user:{id:'owner',email:'same@example.test'},expires_at:999}}});await tick()
 assert.equal(h.calls.savedGuardian.ownerId,'owner')
 assert.equal(h.calls.lastSession.expiresAt,999000);h.cleanup()
})

test('old parent failures and watchdog cannot notify a newly signed-in account',async()=>{
 let rejectParent
 const cloud=new Promise((_,reject)=>{rejectParent=reject})
 const h=harness({cached:{ownerId:'old',email:'old@example.test'},cloud})
 h.resolve({data:{session:{user:{id:'old',email:'old@example.test'},expires_at:999}}});await tick()
 h.auth('SIGNED_IN',{user:{id:'new',email:'new@example.test'},expires_at:999})
 assert.equal(h.timers.has(8000),false)
 rejectParent(Error('old request failed'));await tick()
 assert.equal(h.calls.error,undefined);h.cleanup()
})
