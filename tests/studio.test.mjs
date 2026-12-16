import test from "node:test";
import assert from "node:assert/strict";
import {diagnose,modeBlocker} from "../src/studioLogic.ts";
const h={sensors:{chassis:true,scan:true,real_odom:true},readiness:{chassis_feedback:false,single_guard:true,motion_commissioned:false},estop_latched:true};
test("unknown, standby and lost link are distinct",()=>{
 const idle={...h,sensors:{chassis:false}};
 assert.equal(diagnose()[0],"等待小车连接");
 assert.equal(diagnose(idle,{},true)[0],"小车正在待机");
 assert.equal(diagnose(idle)[0],"底盘会话未连接");
});
test("feedback alone does not unlock",()=>{
 let readiness={...h.readiness,chassis_feedback:true};
 assert.equal(diagnose({...h,readiness})[0],"等待断联停车验收");
 readiness.motion_commissioned=true;
 assert.equal(diagnose({...h,readiness})[0],"软件急停已锁定");
 readiness.single_guard=false;
 assert.equal(diagnose({...h,readiness})[0],"速度控制权异常");
});

test('active navigation cannot switch without a verified stop',()=>{
  for (const target of ['idle','slam','nav2']) assert.match(modeBlocker('nav2',true,h.readiness,target), /融合数据/);
  assert.match(modeBlocker('idle',false,h.readiness), /融合数据/);
  assert.ok(modeBlocker('idle',true,undefined));
});
test('locked idle permits static mapping only when its sensors are ready',()=>{
  assert.equal(modeBlocker('idle',true,{...h.readiness,mapping_blocker:'等待雷达'}),'等待雷达');
  assert.equal(modeBlocker('idle',true,{...h.readiness,mapping_blocker:null}),'');
  assert.equal(modeBlocker('nav2',true,{...h.readiness,motion_feedback:true},'idle'),'');
});

test('optional raw odometry never overrides real faults',()=>{
 for(const raw of [undefined,{publishers:[],age_ms:null},{publishers:['rt_chassis'],age_ms:9999}]){
   const sig={'/odom':raw}
   assert.equal(diagnose(h,sig)[0],'等待断联停车验收')
   assert.equal(diagnose({...h,sensors:{...h.sensors,scan:false}},sig)[0],'激光雷达数据中断')
   assert.equal(diagnose({...h,sensors:{...h.sensors,real_odom:false}},sig)[0],'融合定位暂不可用')
 }
})
