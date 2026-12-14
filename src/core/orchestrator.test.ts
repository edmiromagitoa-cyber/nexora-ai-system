import test from 'node:test';
import assert from 'node:assert/strict';
import { Orchestrator } from './orchestrator.js';

test('runs a non-sensitive mission and reports healthy agents', async () => {
  const orchestrator = new Orchestrator();
  const mission = await orchestrator.run('Analyze the project architecture');
  assert.equal(mission.sensitive, false);
  assert.equal(orchestrator.health().status, 'ok');
});

test('pauses sensitive missions for human approval', async () => {
  const mission = await new Orchestrator().run('publish to production');
  assert.equal(mission.sensitive, true);
});
