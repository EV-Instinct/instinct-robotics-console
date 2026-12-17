import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = name => readFileSync(new URL('../docs/robot/'+name,import.meta.url),'utf8')
const rows = name => read(name+'.csv').trim().split(/\r?\n/).slice(1).map(line=>line.split(','))
const data = JSON.parse(read('index.html').match(/const data=(.*), \$=id/)[1])

test('recordings: chronological masks and per-clip threshold counts',()=>{
  const clips = {}
  for (const [clip,...fields] of rows('frames')) {
    const row=fields.map(Number)
    const list=clips[clip]??=[]
    assert.ok(row.length===5 && row.every(Number.isFinite))
    if(list.length) assert.ok(list.at(-1)[0]<row[0])
    list.push(row)
  }
  assert.deepEqual(clips,data.radar)
  for(const [clip,n,bad] of [['original',373,278],['softFinal',926,0],['desktop',417,0]]){
    assert.equal(clips[clip].length,n)
    assert.equal(clips[clip].filter(([,mask,center])=>mask<500||mask>8000||center<15).length,bad)
  }
  assert.equal(clips.original.filter(r=>r[1]>8000).length,278)
})
test('paired command samples, not wheel measurements',()=>{
  const p=rows('pulse').map(r=>r.map(Number))
  assert.deepEqual(data.pulse,p)
  assert.equal(p.length,15)
  assert.equal(Math.max(...p.map(r=>r[1])),.08)
  assert.equal(Math.max(...p.map(r=>r[2])),.022)
  assert.ok(p.slice(2).every(r=>!r[1]&&!r[2]))
})
test('case ids, evidence levels and snapshot counts',()=>{
  assert.equal(new Set(data.cases.map(r=>r[0])).size,56)
  assert.deepEqual(['实测','离线','源码','复核中'].map(k=>data.cases.filter(r=>r[3]===k).length),[22,17,16,1])
  assert.equal(rows('changes').length,100)
  assert.equal(data.diff.filter(r=>r[5].includes('RF2O')).length,6)
})
