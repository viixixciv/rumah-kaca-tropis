// Data + render invariants for Rumah Kaca Tropis. Run: node tests/game.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
const { SCENES, drawScene } = require('../game/src/scene.js');

assert.equal(SCENES.length, 3, 'three scenes');
assert.deepEqual(SCENES.map(s => s.diffs.length), [8, 10, 12], '8+10+12 differences');
let total = 0;
for (const sc of SCENES) {
  const ids = new Set(sc.diffs.map(d => d.id));
  assert.equal(ids.size, sc.diffs.length, `${sc.id}: unique diff ids`);
  for (const d of sc.diffs) {
    total++;
    assert.ok(d.x >= 30 && d.x <= 570 && d.y >= 40 && d.y <= 600, `${sc.id}/${d.id} in panel`);
    assert.ok(d.r >= 36 && d.r <= 48, `${sc.id}/${d.id} click radius`);
    assert.ok(d.label.length > 8, `${sc.id}/${d.id} labelled`);
  }
  const left = drawScene(sc, 'left', 't');
  const right = drawScene(sc, 'right', 't');
  assert.notEqual(left, right, `${sc.id}: panels differ`);
  assert.equal(left, drawScene(sc, 'left', 't'), `${sc.id}: deterministic render`);
  assert.ok(left.length > 6000, `${sc.id}: rich scene (${left.length} chars)`);
  // No two differences so close that one click could mean both.
  for (let i = 0; i < sc.diffs.length; i++)
    for (let j = i + 1; j < sc.diffs.length; j++) {
      const a = sc.diffs[i], b = sc.diffs[j];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 62, `${sc.id}: ${a.id}/${b.id} separated`);
    }
}
assert.equal(total, 30, '30 differences in all');
console.log('PASS 3 scenes, 8+10+12=30 differences, deterministic panels, separated targets');
