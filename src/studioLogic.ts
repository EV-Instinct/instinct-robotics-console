import type { HealthResponse } from "./types";
export type Signal = {
  hz: number;
  age_ms: number | null;
  publishers: string[];
  velocity?: number[];
};
export type Signals = Record<string, Signal>;
export const names: Record<string, string> = {
  "/scan": "激光雷达",
  "/scan_filtered": "雷达滤波",
  "/imu/data": "惯性测量",
  "/odom_lidar": "激光里程计",
  "/odom_fused": "融合里程计",
  "/cmd_vel_nav": "导航指令",
  "/cmd_vel_teleop": "手动指令",
  "/cmd_vel": "护栏输出",
};
export function diagnose(h?: HealthResponse, _sig?: Signals, waiting = false) {
  const r = h?.readiness,
    s = h?.sensors;
  if (!h)
    return [
      "等待小车连接",
      "请确认已连接小车热点。设备离线时，无法确认停车或任务状态。",
    ];
  if (!s?.chassis)
    return waiting
      ? [
          "小车正在待机",
          "底盘握手与传感器未启动。准备好现场条件后，可在功能中心启动基础服务。",
        ]
      : [
          "底盘会话未连接",
          "检查基础服务是否启动以及 /rt_chassis 是否上线。设备未启动时无数据属于预期情况。",
        ];
  if (!r) return ["等待车辆状态", "请等待控制台回读。"];
  if (!r.single_guard)
    return ["速度控制权异常", "安全护栏必须是 /cmd_vel 的唯一发布者。"];
  if (!s.scan)
    return ["激光雷达数据中断", "检查雷达驱动、设备连接和 /scan 数据。"];
  if (s.real_odom === false) return ["融合定位暂不可用", "检查雷达与 IMU 融合数据。"];
  if (!r.motion_commissioned)
    return ["等待断联停车验收", "现场验收完成前，运动控制保持锁定。"];
  if (h.estop_latched)
    return [
      "软件急停已锁定",
      "启动服务不会自动解除急停。请在驾驶页核查解锁条件。",
    ];
  if (h.motion_safety === "obstacle_stop")
    return ["安全护栏正在避障", "检查障碍物距离与规划路径，保持安全距离。"];
  if (r.drive_blocker) return ["当前无法驾驶", r.drive_blocker];
  if (h.system_mode === "nav2" && h.navigation_blocker)
    return ["导航暂不可用", h.navigation_blocker];
  return [
    "当前未检测到驾驶阻断",
    "请结合指令、护栏输出和融合定位数据判断车辆的实际运动。",
  ];
}

// Mirror the server preconditions for display only. The vehicle still verifies a fresh stop.
export function modeBlocker(
  _current: import('./types').SystemMode,
  _locked: boolean,
  _readiness?: import('./types').ConsoleReadiness,
  _target: import('./types').SystemMode = 'nav2',
) {
  if (!_readiness) return '等待车辆就绪状态'
  if (_current !== 'idle' || !_locked) {
    if (!_readiness.single_guard || !_readiness.motion_feedback) return '等待护栏与融合数据就绪'
  }
  return _target === 'idle' ? '' : _readiness.mapping_blocker ?? ''
}
