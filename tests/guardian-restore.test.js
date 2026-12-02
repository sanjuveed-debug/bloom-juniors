import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from '@babel/parser'
import vm from 'node:vm'
const source=readFileSync(new URL('../src/hooks/useGuardian.js',import.meta.url),'utf8')
const hook=parse(source,{sourceType:'module'}).program.body.find(n=>n.declaration?.id?.name==='useGuardian').declaration
const effect=hook.body.body.find(n=>n.type==='ExpressionStatement'&&n.expression.callee?.name==='useEffect').expression.arguments[0]
function harness(){
 let resolveSession;const calls={writes:0,sessions:0,initializing:true},timers=new Map()
 const context={isSupabaseConfigured:true,setTimeout:(fn,ms)=>{timers.set(ms,fn);return ms},clearTimeout:id=>timers.delete(id),
  setInitializing:v=>calls.initializing=v,setAuthError:v=>calls.error=v,setSession:()=>calls.sessions++,setGuardian:()=>calls.writes++,saveGuardian:()=>calls.writes++,loadGuardian:()=>null,
  loadCloudGuardian:async()=>({guardianName:'Synthetic'}),localStorage:{setItem:()=>calls.writes++},
  supabase:{auth:{getSession:()=>new Promise(resolve=>resolveSession=resolve),onAuthStateChange:()=>({data:{subscription:{unsubscribe:()=>calls.unsubscribed=true}}})}}}
 const cleanup=vm.runInNewContext(`(${source.slice(effect.start,effect.end)})`,context)()
 return {calls,timers,cleanup,resolve:value=>resolveSession(value)}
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
