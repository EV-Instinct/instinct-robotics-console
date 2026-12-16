export type NavView = 'overview' | 'mission' | 'xray' | 'hardware' | 'workflow' | 'diagnostics' | 'telemetry' | 'maps' | 'console';
export type SystemState = 'standby' | 'active' | 'degraded';
export type MapMode = 'pan' | 'goal' | 'initialpose' | 'waypoint';
export type MapTheme = 'foxglove' | 'blueprint' | 'contrast';
export type SystemMode = 'idle' | 'slam' | 'nav2' | 'auto_explore';
export type SpeedProfile = 'low' | 'standard';

export interface ExploreStatus {
  state: 'idle' | 'starting' | 'exploring' | 'saving' | 'completed' | 'stopped' | 'failed';
  active: boolean;
  elapsed_sec: number;
  max_duration_sec: number;
  auto_save?: boolean;
  goals_sent: number;
  goals_succeeded: number;
  frontier_count: number;
  blacklisted_count: number;
  known_cells?: number;
  free_cells?: number;
  saved_map: string | null;
  last_error: string | null;
}

export interface SensorStatus {
  chassis: boolean;
  odom: boolean;
  real_odom?: boolean;
  imu: boolean;
  scan: boolean;
  depth: boolean;
}

export interface MapEntry {
  name: string;
  path: string;
  source: string;
  size_bytes: number;
  mtime: number;
  can_resume?: boolean;
  resolution?: number | null;
  width?: number | null;
  height?: number | null;
  has_posegraph?: boolean;
  has_ply?: boolean;
  has_loc?: boolean;
}

export interface MapMeta {
  loaded: boolean;
  width: number;
  height: number;
  resolution: number;
  origin_x: number;
  origin_y: number;
  origin_yaw: number;
  map_hash: string | null;
}

export interface MapGrid3D {
  loaded: boolean;
  resolution?: number;
  width?: number;
  height?: number;
  walls: [number, number][];
  obstacles: [number, number][];
  pose?: Pose2D;
}

export interface Pose2D {
  x: number;
  y: number;
  yaw: number;
  valid?: boolean;
  source?: string;
  frame?: string;
  ts?: number;
}

export interface AmclStatus {
  cov_x: number;
  cov_y: number;
  cov_yaw: number;
  confidence: number;
  diverged: boolean;
  valid: boolean;
}

export interface NavStatus {
  state: 'IDLE' | 'NAVIGATING' | 'SUCCEEDED' | 'CANCELED' | 'ABORTED' | 'REJECTED';
  goal_name: string | null;
  goal_pose: { x: number; y: number; yaw: number } | null;
  distance_remaining: number | null;
  error: string | null;
}

export interface ScanData {
  frame: string;
  points: [number, number][];
}

export interface Detection3D {
  id: string;
  label: string;
  score: number;
  bbox_norm: [number, number, number, number];
  distance_m: number | null;
  base_xyz: [number, number, number] | null;
  map_xyz: [number, number, number] | null;
}

export interface ConsoleReadiness {
  chassis_feedback: boolean;
  motion_feedback?: boolean;
  body_at_rest?: boolean;
  single_guard: boolean;
  drive_blocker: string | null;
  unlock_blocker: string | null;
  mapping_blocker: string | null;
  motion_commissioned: boolean;
}

export type JogStatus = {
  fused: boolean;
  stable: boolean;
  pressing?: boolean;
  owner: boolean;
  active: boolean;
  reason: string | null;
  ready: boolean;
  release: boolean;
  remaining: number;
  challenge: string;
};

export interface TelemetryMessage {
  jog?: JogStatus;
  odom_source?: string;
  readiness?: ConsoleReadiness;
  type: 'telemetry';
  ts: number;
  estop_latched: boolean;
  teleop_active: boolean;
  speed_profile?: SpeedProfile;
  escape_mode?: boolean;
  motion_safety?: string;
  navigation_blocker?: string | null;
  sensors?: SensorStatus;
  system_mode?: SystemMode;
  active_map?: string | null;
  switching?: boolean;
  explore?: ExploreStatus;
  map_hash: string | null;
  pose: Pose2D;
  amcl: AmclStatus;
  nav: NavStatus;
  scan?: ScanData;
  plan?: [number, number][];
}

export interface Waypoint {
  id: string;
  name: string;
  x: number;
  y: number;
  yaw: number;
  note: string;
  updated_at: string;
}

export interface LayerVisibility {
  grid: boolean;
  scan: boolean;
  trail: boolean;
  fov: boolean;
  plan: boolean;
  waypoints: boolean;
}

export interface HealthResponse {
  readiness?: ConsoleReadiness;
  status: string;
  ros_ok: boolean;
  estop_latched: boolean;
  speed_profile?: SpeedProfile;
  escape_mode?: boolean;
  map_loaded: boolean;
  slam_map_ready?: boolean;
  map_hash: string | null;
  pose_valid: boolean;
  odom_fresh?: boolean;
  real_odom_fresh?: boolean;
  odom_source?: string;
  motion_safety?: string;
  navigation_blocker?: string | null;
  sensors?: SensorStatus;
  system_mode?: SystemMode;
  active_map?: string | null;
  switching?: boolean;
  explore?: ExploreStatus;
  vision_enabled?: boolean;
  vision_backend?: string;
  last_error?: string | null;
  system_state?: SystemState;
}

export interface WifiStaStatus {
  iface: string;
  state: string;
  connected: boolean;
  ssid: string | null;
  signal: number | null;
  ipv4: string | null;
  ipv4_cidr: string | null;
  gateway: string | null;
  internet_ok: boolean;
}

export interface WifiHotspotStatus {
  iface: string;
  connection: string;
  ssid: string;
  ipv4: string;
  state: string;
  readonly: boolean;
}

export interface WifiSavedConnection {
  name: string;
  uuid: string;
  device: string | null;
  active: boolean;
  protected: boolean;
}

export interface WifiStatusResponse {
  sta: WifiStaStatus;
  hotspot: WifiHotspotStatus;
  saved: WifiSavedConnection[];
  access_urls: {
    lan_host: string | null;
    lan_url: string | null;
    mdns_host: string;
    mdns_url: string;
    hotspot_host: string;
    hotspot_url: string;
  };
}

export interface WifiNetworkEntry {
  ssid: string;
  signal: number;
  security: string;
  freq: string;
  in_use: boolean;
}

export interface WifiScanResponse {
  iface: string;
  networks: WifiNetworkEntry[];
}

export interface WifiConnectResponse {
  ok: boolean;
  iface: string;
  ssid: string;
  ipv4: string;
  gateway: string | null;
  lan_host: string;
  lan_url: string;
  mdns_host: string;
  mdns_url: string;
}

export type ModuleHealthState = 'healthy' | 'degraded' | 'fault' | 'standby' | 'stopped';

export interface ModuleSubCheck {
  id: string;
  label: string;
  status: 'healthy' | 'degraded' | 'fault' | 'standby';
  value: string;
}

export interface OrchestratorModule {
  id: string;
  kind: 'systemd' | 'mode';
  mode?: string;
  label: string;
  group: 'system' | 'base' | 'mode' | 'extension';
  description: string;
  depends_on: string[];
  state: 'active' | 'inactive' | 'activating' | 'deactivating' | 'failed' | 'unknown';
  process_state?: string;
  health_state?: ModuleHealthState;
  health_label?: string;
  health_reason?: string | null;
  sub_checks?: ModuleSubCheck[];
  sub_state: string;
  pid: number | null;
  uptime_sec: number | null;
  enabled: string;
  can_start: boolean;
  can_stop: boolean;
  can_restart: boolean;
  log_source: string | null;
  active_map?: string | null;
}

export interface RuntimeLayerItem {
  id: 'L0' | 'L1' | 'L2' | 'L3' | 'L4';
  name: string;
  status: 'healthy' | 'degraded' | 'fault' | 'standby';
  summary: string;
  root_cause: boolean;
  affected_by: string | null;
  metrics: Record<string, unknown>;
}

export interface RuntimeOverall {
  status: 'healthy' | 'degraded' | 'fault' | 'standby';
  headline: string;
  root_cause_layer: string | null;
  root_cause_title: string | null;
  root_cause_detail: string | null;
  affected_features: string[];
  suggested_actions: {
    id: string;
    label: string;
    danger: boolean;
    reason: string;
  }[];
}

export interface AiConsoleBriefResponse {
  ok: boolean;
  cached: boolean;
  source?: string;
  model?: string;
  severity: 'healthy' | 'degraded' | 'fault' | 'standby';
  headline: string;
  plain_summary: string;
  root_cause: string | null;
  affected_features: string[];
  recommended_actions: {
    action_id: string;
    label: string;
    reason: string;
  }[];
}

export interface AiExplainItemResponse {
  ok: boolean;
  cached: boolean;
  model?: string;
  explanation: string;
}

export interface OrchestratorModulesResponse {
  modules: OrchestratorModule[];
  system_mode: SystemMode;
  switching: boolean;
}

export interface OrchestratorAuditEntry {
  ts: string;
  ts_local: string;
  module_id: string;
  action: string;
  command: string;
  duration_ms: number;
  returncode: number;
  ok: boolean;
  message: string;
}

export interface RuntimeProcessEntry {
  module: string;
  pid: number;
  cpu_pct: number;
  mem_pct: number;
  rss_mb: number;
  elapsed: string;
  cmdline: string;
}

export interface RuntimeSnapshotResponse {
  boot_id?: string | null;
  instance_id?: string;
  readiness?: ConsoleReadiness;
  system_state: SystemState | 'healthy' | 'fault';
  system_mode: SystemMode;
  estop_latched: boolean;
  motion_safety: string;
  overall?: RuntimeOverall;
  layers?: RuntimeLayerItem[];
  processes: RuntimeProcessEntry[];
  ros: {
    nodes: string[];
    cmd_vel_publishers: number;
    cmd_vel_unique_ok: boolean;
    rates_hz: {
      '/scan': number;
      '/odom_fused': number;
      '/depth_obstacles': number;
    };
    imu_online: boolean;
    imu_publishers: number;
    tf_links: Record<string, boolean>;
  };
  system: {
    cpu_load: number[];
    temp_c: number | null;
    mem_total_mb: number;
    mem_used_mb: number;
    mem_avail_mb: number;
    mem_used_pct: number;
    disk_total_gb: number;
    disk_used_gb: number;
    disk_used_pct: number;
  };
  log_sources: string[];
}

export interface WsLogLine {
  source: string;
  line: string;
  level: 'INFO' | 'WARN' | 'ERROR';
}

export interface ProcessMetric {
  pid: number;
  cpu_pct: number;
  mem_pct: number;
  rss_mb: number;
  cmd: string;
}

export interface XRayResponse {
  health: HealthResponse;
  services: Record<string, string>;
  devices: Record<string, string | null>;
  processes: ProcessMetric[];
  cpu_load: [number, number, number];
  mem_total_mb: number;
  mem_avail_mb: number;
  mem_used_pct: number;
  temp_c: number | null;
  logs: Record<string, string[]>;
  ros_nodes: string[];
  topic_publishers: Record<string, number>;
  tf_links: Record<string, boolean>;
  rates_hz: {
    scan: number;
    odom_fused: number;
    depth_obstacles: number;
  };
  battery_v?: number | null;
  serial?: {
    present: boolean;
    device: string | null;
    realpath: string | null;
    baudrate: number | null;
    expected_baudrate: number;
    baudrate_ok: boolean | null;
  };
  ivshmem?: {
    ivshmem_device: boolean;
    host_ip: string;
    rtt_ip: string;
    rtt_reachable: boolean | null;
  };
  microros?: {
    service: string;
    process_alive: boolean;
    udp_port: number;
    ros_domain_id: string;
    domain_ok: boolean;
  };
  overall?: SystemOverall;
  layers?: LayerHealthItem[];
  topic_stats?: Record<string, TopicStat>;
}

export interface TelemetrySample {
  ts: number;
  cpu_load1: number;
  mem_pct: number;
  temp_c: number | null;
  scan_hz: number;
  odom_hz: number;
}

export interface AiInterpretResponse {
  ok: boolean;
  text: string;
  model?: string;
  cached?: boolean;
}

export type HealthLayerId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
export type HealthStatus = 'ok' | 'degraded' | 'error' | 'unknown';

export interface LayerHealthItem {
  id: string;
  layer: HealthLayerId;
  name: string;
  status: HealthStatus;
  reason: string;
  evidence: Record<string, unknown>;
  fix_action_id?: string | null;
  updated_at?: number;
}

export interface SystemOverall {
  status: 'ok' | 'degraded' | 'error';
  summary: string;
  error_count?: number;
  degraded_count?: number;
}

export interface TopicStat {
  topic: string;
  msg_type: string;
  count: number;
  hz: number;
  latency_ms: number | null;
  last_msg_age_s: number | null;
  stale: boolean;
  stale_after_s: number;
}

export interface GraphNode {
  id: string;
  kind: 'ros_node' | 'hardware' | 'link' | 'app';
  layer: HealthLayerId;
  label: string;
  status: HealthStatus;
  reason?: string;
  metrics?: Record<string, unknown>;
  pubs: string[];
  subs: string[];
}

export interface GraphTopic {
  name: string;
  msg_type: string;
  publishers: string[];
  subscribers: string[];
  hz: number | null;
  latency_ms: number | null;
  last_msg_age_s: number | null;
  stale: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  flow: 'data' | 'control' | 'hardware';
  status: HealthStatus;
  hz: number | null;
}

export interface SystemGraphResponse {
  ts: number;
  overall: SystemOverall;
  layers: LayerHealthItem[];
  nodes: GraphNode[];
  topics: GraphTopic[];
  edges: GraphEdge[];
}

export interface ActionExecuteResponse {
  ok: boolean;
  action_id: string;
  status: 'succeeded' | 'failed' | 'confirm_required' | 'rejected';
  requires_confirm?: boolean;
  risk?: 'safe' | 'confirm' | 'danger';
  title?: string;
  message: string;
  detail?: Record<string, unknown>;
  duration_ms: number;
}

export interface WorkflowEvent {
  type: 'start' | 'step' | 'done';
  workflow_id?: string;
  step_id?: string;
  title?: string;
  status?: 'running' | 'ok' | 'degraded' | 'error';
  duration_ms?: number;
  reason?: string;
  summary?: string;
  fix_action_id?: string | null;
}

export interface SystemEvent {
  type: 'event';
  ts: number;
  level: 'info' | 'warn' | 'error';
  source: string;
  layer?: string | null;
  message: string;
  data?: Record<string, unknown>;
}

export interface LogTimelineEntry {
  id: string;
  source: string;
  layer: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  text: string;
  count: number;
}

export interface LogTimelineResponse {
  total: number;
  error_count: number;
  warn_count: number;
  timeline: LogTimelineEntry[];
}

export interface SystemHistorySample {
  ts: number;
  overall_status: string;
  summary: string;
  layers: Record<string, HealthStatus>;
  first_fault?: { id?: string; layer?: string; reason?: string } | null;
}

export interface SystemHistoryResponse {
  minutes: number;
  count: number;
  first_fault_event: { ts: number; id?: string; layer?: string; reason?: string } | null;
  timeline: SystemHistorySample[];
}

export interface SystemVersionResponse {
  compatible: boolean;
  upper_host_version: string;
  lower_rtt_version: string;
  expected_domain_id: string;
  expected_microros_args: number;
  expected_baudrate: number;
  issues: string[];
  summary: string;
}

export interface AgentToolTraceItem {
  tool: string;
  kind: 'readonly' | 'proposal';
  args: Record<string, unknown>;
  ok: boolean;
  summary: unknown;
}

export interface AgentProposedAction {
  id: string;
  action: 'restart_service' | 'release_estop' | 'run_voice_selftest' | 'restore_hotspot';
  params: Record<string, unknown>;
  title: string;
  reason: string;
  risk: 'low' | 'medium' | 'high';
}

export interface AgentChatResponse {
  ok: boolean;
  model?: string;
  reply: string;
  tool_calls: AgentToolTraceItem[];
  proposed_actions: AgentProposedAction[];
}

export interface AgentExecuteResponse {
  ok: boolean;
  action: string;
  message: string;
  result: Record<string, unknown>;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  diff: string[];
}
