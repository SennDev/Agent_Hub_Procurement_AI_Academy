import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acquireScrollLock,
  getActiveScrollLockCount,
  getStaggerDelay,
  OVERLAY_SPRING,
  PILL_SPRING,
  resetScrollLockCounterForTest,
  STAGGER_MAX_SEC,
} from './motionConfig';

test('getStaggerDelay caps first-viewport stagger and zeroes items after index 5', () => {
  assert.equal(getStaggerDelay(0), 0);
  assert.equal(getStaggerDelay(1), 0.028);
  assert.equal(getStaggerDelay(5), 0.14);
  assert.ok(getStaggerDelay(5) <= STAGGER_MAX_SEC);
  assert.equal(getStaggerDelay(6), 0);
  assert.equal(getStaggerDelay(138), 0);
  assert.equal(getStaggerDelay(-1), 0);
});

test('spring constants remain responsive and well-damped', () => {
  assert.equal(PILL_SPRING.type, 'spring');
  assert.equal(PILL_SPRING.stiffness, 440);
  assert.equal(PILL_SPRING.damping, 36);
  assert.equal(PILL_SPRING.mass, 0.8);

  assert.equal(OVERLAY_SPRING.type, 'spring');
  assert.equal(OVERLAY_SPRING.stiffness, 360);
  assert.equal(OVERLAY_SPRING.damping, 34);
});

test('acquireScrollLock ref-counts overlapping modals and restores original body overflow cleanly', () => {
  resetScrollLockCounterForTest();
  const fakeDoc = {
    documentElement: { clientWidth: 1000 },
    body: { style: { overflow: 'auto', paddingRight: '' } },
  } as unknown as Document;
  const fakeWin = { innerWidth: 1015 } as unknown as Window;

  const releaseFirst = acquireScrollLock(fakeDoc, fakeWin);
  assert.equal(getActiveScrollLockCount(), 1);
  assert.equal(fakeDoc.body.style.overflow, 'hidden');
  assert.equal(fakeDoc.body.style.paddingRight, '15px');

  // Opening a second overlay while first is closing keeps scroll locked
  const releaseSecond = acquireScrollLock(fakeDoc, fakeWin);
  assert.equal(getActiveScrollLockCount(), 2);
  releaseFirst();
  assert.equal(getActiveScrollLockCount(), 1);
  assert.equal(fakeDoc.body.style.overflow, 'hidden');

  // Releasing twice is idempotent
  releaseFirst();
  assert.equal(getActiveScrollLockCount(), 1);

  // Closing last overlay restores original styles cleanly
  releaseSecond();
  assert.equal(getActiveScrollLockCount(), 0);
  assert.equal(fakeDoc.body.style.overflow, 'auto');
  assert.equal(fakeDoc.body.style.paddingRight, '');
});
