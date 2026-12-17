import assert from 'node:assert/strict'
import {project,stabilize} from '../src/radarFilter.ts'
const scan={ts:1,frame:'odom',session:'a',pose:{x:0,y:0,yaw:0},points:[[1,0],[2,0]],still:true}
const base=stabilize(scan)
const next={...scan,ts:1.28,points:[[1.01,0],[.4,0]]}
const held=stabilize(next,base)
assert.deepEqual(held.tracks.map(t=>t.point),[[1,0],[2,0],[.4,0]])
for(const change of [{still:false},{session:'b'},{frame:'laser'},{ts:2},{ts:.9},{pose:{x:.1,y:0,yaw:0}}]){
 const changed={...next,...change}
 assert.deepEqual(stabilize(changed,base).tracks.map(t=>t.point),project(changed,changed.pose))
}
assert.equal(stabilize({...next,ts:1.65},held).tracks.length,2)
assert.ok(Math.abs(project(scan,{x:0,y:0,yaw:Math.PI/2})[0][1]+1)<1e-6)
console.log('radar filter passed')

const offset={...scan,pose:{x:.09,y:-.028,yaw:.008}}
const stationary=stabilize(offset)
assert.equal(stabilize({...offset,ts:1.3},stationary).tracks[0].point,stationary.tracks[0].point)
