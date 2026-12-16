import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeCarOrigin, canUseConsole, isCarHealth } from '../src/consoleAccess.ts';

test('a console address preserves HTTPS and rejects credentials and paths', () => {
  assert.equal(normalizeCarOrigin('https://robot.example:8443/'), 'https://robot.example:8443');
  assert.equal(normalizeCarOrigin('127.0.0.1:8000'), 'http://127.0.0.1:8000');
  assert.throws(() => normalizeCarOrigin('https://user:pass@robot.example/'));
  assert.throws(() => normalizeCarOrigin('https://robot.example/unrelated'));
});

test('an arbitrary OK page never becomes a discovered car', () => {
  assert.equal(isCarHealth({ status: 'ok' }), false);
  assert.equal(isCarHealth({ status: 'ok', ros_ok: true, estop_latched: true, sensors: {} }), true);
});

test('console access allows local/LAN HTTP and cross-origin when backend role permits', () => {
  const legacy = { protocol: 0, role: 'maintainer' };
  const driver = { protocol: 1, role: 'driver' };
  assert.equal(canUseConsole(legacy, 'https://car.local', 'https://car.local', 'driver'), false);
  assert.equal(canUseConsole(driver, 'http://car.local', 'http://car.local', 'driver'), true);
  assert.equal(canUseConsole(driver, 'http://127.0.0.1:8000', 'http://localhost:5173', 'driver'), true);
  assert.equal(canUseConsole(driver, 'https://car.local', 'https://car.local', 'maintainer'), false);
  assert.equal(canUseConsole(driver, 'https://car.local', 'https://car.local', 'driver'), true);
});

