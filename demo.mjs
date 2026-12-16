// Offline snapshots only. No socket, credentials or robot commands.
import {diagnose} from "./src/studioLogic.ts";

const sensors = {chassis:true, scan:true, real_odom:true};
const locked = {sensors, readiness:{single_guard:true, motion_commissioned:false}, estop_latched:true};
const snapshots = [
  undefined,
  {...locked, sensors:{...sensors, chassis:false}},
  {...locked, sensors:{...sensors, scan:false}},
  locked,
  {...locked, readiness:{...locked.readiness, motion_commissioned:true}},
];
for (const [index, frame] of snapshots.entries()) {
  const [state, hint] = diagnose(frame);
  console.log(index + 1, state, "·", hint);
}
