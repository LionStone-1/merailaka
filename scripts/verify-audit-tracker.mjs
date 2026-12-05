// Exercise the built app against a disposable HTTP upstream, never production.
import assert from 'node:assert/strict'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

let fail = true
const upstream = http.createServer((_req,res) => {
  res.writeHead(fail ? 503 : 200, {'content-type':'application/json'})
  res.end(JSON.stringify(fail ? {message:'synthetic upstream outage'} : []))
})
upstream.listen(54321,'127.0.0.1')
await once(upstream,'listening')
let output = ''
const app = spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3100'],{
  cwd:new URL('../apps/web/',import.meta.url),
  env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',NEXT_PUBLIC_SUPABASE_ANON_KEY:'synthetic-local-only'},
  stdio:['ignore','pipe','pipe'],
})
app.stdout.on('data',d=>output+=d);app.stderr.on('data',d=>output+=d)
async function ready() {
  for(let i=0;i<100;i++){
    if(app.exitCode!==null) throw Error('Built app exited before startup')
    if(output.includes('Ready in'))return
    await new Promise(r=>setTimeout(r,100))
  }
  throw Error('Built app did not start')
}
try {
  await ready()
  const outage = await fetch('http://127.0.0.1:3100/india/projects?state=29&sort=stale')
  const outageHtml = await outage.text()
  assert.equal(outage.status,200) // streamed pages can report failures inside HTTP 200
  assert.match(outageHtml,/Tracker unavailable/)
  const retryLinks = [...outageHtml.matchAll(/href="(\?[^"<>]+)"/g)]
    .map(([,href])=>new URL(href.replaceAll('&amp;','&'),'http://127.0.0.1:3100/india/projects'))
  assert.ok(retryLinks.some(link=>link.searchParams.get('sort')==='stale' && link.searchParams.get('state')==='29'), 'Retry must preserve state and sort regardless of query parameter order')
  assert.doesNotMatch(outageHtml,/No projects loaded yet/)
  fail=false
  const empty = await fetch('http://127.0.0.1:3100/india/projects?state=29&sort=cost')
  const emptyHtml = await empty.text()
  assert.equal(empty.status,200)
  assert.match(emptyHtml,/No projects loaded yet|No projects in the latest report for this selection/)
  assert.doesNotMatch(emptyHtml,/Tracker unavailable/)
  console.log('PASS: built tracker distinguishes HTTP-200 streamed outage from a legitimate empty response and preserves retry filters')
} finally {
  app.kill('SIGTERM')
  await once(app,'exit')
  await new Promise(resolve=>upstream.close(resolve))
}
