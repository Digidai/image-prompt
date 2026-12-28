import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { verifyLiveBuild, waitForLiveBuild } from './live-build.mjs';

async function serveBuild(t, commits) {
  let reads = 0;
  const server = createServer((_request, response) => {
    const commit = commits[Math.min(reads++, commits.length - 1)];
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify({ commit }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    return new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });
  return { origin: 'http://127.0.0.1:' + server.address().port, reads: () => reads };
}

test('waits for the exact commit before starting production verification', async t => {
  const site = await serveBuild(t, ['previous', 'previous', 'target']);
  const live = await waitForLiveBuild(site.origin, 'target', { timeoutMs: 2000, pollMs: 5 });
  assert.equal(live.commit, 'target');
  assert.equal(site.reads(), 3);
});

test('rejects a deployment that keeps returning the previous commit', async t => {
  const site = await serveBuild(t, ['previous']);
  await assert.rejects(waitForLiveBuild(site.origin, 'target', { timeoutMs: 600, pollMs: 20 }), {
    code: 'ERR_ASSERTION',
    actual: 'previous',
    expected: 'target',
  });
});


test('repeats the full verification if a late edge read returns the previous build', async t => {
  const site = await serveBuild(t, ['target', 'previous', 'previous', 'target', 'target']);
  let verifications = 0;
  const result = await verifyLiveBuild(site.origin, 'target', async build => {
    assert.equal(build.commit, 'target');
    return ++verifications;
  }, {timeoutMs: 2000, pollMs: 5});
  assert.deepEqual(result, {result: 2, build: {commit: 'target'}});
  assert.equal(site.reads(), 5);
});

test('rejects verification when the closing build identity never stabilizes', async t => {
  const site = await serveBuild(t, ['target', 'previous', 'target', 'previous', 'target', 'previous']);
  let verifications = 0;
  await assert.rejects(verifyLiveBuild(site.origin, 'target', async () => ++verifications, {
    timeoutMs: 2000, pollMs: 5,
  }), {code: 'ERR_ASSERTION', actual: 'previous', expected: 'target'});
  assert.equal(verifications, 3);
});
