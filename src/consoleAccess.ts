export type ConsoleRole = 'viewer' | 'driver' | 'maintainer';
export interface ConsoleInfo {
  service: 'instinct-web-bridge';
  protocol: 0 | 1;
  role: ConsoleRole | null;
  login_available: boolean;
  instance_id?: string;
  boot_id?: string | null;
  account?: string | null;
}

const roles: Record<ConsoleRole, number> = { viewer: 0, driver: 1, maintainer: 2 };
const knownConsole = new Map<string, ConsoleInfo>();
const legacyConsole: ConsoleInfo = {
  service: 'instinct-web-bridge', protocol: 0, role: null, login_available: false,
};

export function normalizeCarOrigin(raw: string): string {
  const input = raw.trim();
  const url = new URL(/^https?:\/\//i.test(input) ? input : `http://${input || '127.0.0.1:8000'}`);
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('请输入小车的 IP、主机名或 HTTPS 地址，可包含端口');
  }
  return url.origin;
}

export function isCarHealth(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const health = value as Record<string, unknown>;
  return health.status === 'ok' && typeof health.ros_ok === 'boolean' &&
    typeof health.estop_latched === 'boolean' && health.sensors !== null && typeof health.sensors === 'object';
}

export function canUseConsole(
  info: Pick<ConsoleInfo, 'protocol' | 'role'> | null,
  _carOrigin: string,
  _pageOrigin: string,
  role: ConsoleRole,
): boolean {
  return info?.protocol === 1 && Boolean(info.role && roles[info.role] >= roles[role]);
}

export function consoleRoleAllowed(address: string, role: ConsoleRole): boolean {
  try {
    const origin = normalizeCarOrigin(address);
    return canUseConsole(knownConsole.get(origin) ?? null, origin, window.location.origin, role);
  } catch {
    return false;
  }
}

export async function probeConsole(address: string, signal?: AbortSignal): Promise<ConsoleInfo> {
  const origin = normalizeCarOrigin(address);
  const res = await fetch(`${origin}/api/console/info`, { signal, cache: 'no-store', redirect: 'error' });
  if (res.ok) {
    const info: ConsoleInfo = await res.json();
    if (info.service !== 'instinct-web-bridge' || info.protocol !== 1) {
      throw new Error('当前地址未返回小车控制台标识');
    }
    knownConsole.set(origin, info);
    return info;
  }
  if (res.status === 404) {
    const health = await fetch(`${origin}/api/health`, { signal, cache: 'no-store', redirect: 'error' });
    if (health.ok && isCarHealth(await health.json())) {
      knownConsole.set(origin, legacyConsole);
      return legacyConsole;
    }
  }
  knownConsole.delete(origin);
  throw new Error('未找到可识别的车端服务，请检查热点或车端地址');
}

export async function changeConsoleSession(address: string, credentials?: {username: string; password: string}): Promise<ConsoleInfo> {
  const origin = normalizeCarOrigin(address);
  const res = await fetch(`${origin}/api/console/session`, {
    method: credentials ? 'POST' : 'DELETE',
    headers: {'Content-Type': 'application/json'},
    body: credentials ? JSON.stringify(credentials) : undefined,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null) as {detail?: string} | null;
    throw new Error(data?.detail ?? `登录请求失败 ${res.status}`);
  }
  return probeConsole(origin);
}

