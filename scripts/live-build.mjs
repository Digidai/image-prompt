import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

export async function readLiveBuild(origin, timeoutMs = 5000) {
  const response = await fetch(new URL('/build-info.json', origin), {
    cache: 'no-cache',
    signal: AbortSignal.timeout(timeoutMs),
  });
  assert.equal(response.status, 200, 'Reading live build identity');
  const build = await response.json();
  assert.equal(typeof build.commit, 'string', 'Live build is missing its commit');
  return build;
}

export async function waitForLiveBuild(origin, expectedCommit, { timeoutMs = 45_000, pollMs = 1000 } = {}) {
  const deadline = performance.now() + timeoutMs;
  let build = await readLiveBuild(origin, Math.min(5000, timeoutMs));
  while (build.commit !== expectedCommit) {
    const remaining = deadline - performance.now();
    if (remaining <= 0) break;
    await delay(Math.min(pollMs, remaining));
    const requestBudget = Math.floor(deadline - performance.now());
    if (requestBudget <= 0) break;
    build = await readLiveBuild(origin, Math.min(5000, requestBudget));
  }
  assert.equal(build.commit, expectedCommit, 'Live deployment did not reach the intended Git commit within the rollout window');
  return build;
}
