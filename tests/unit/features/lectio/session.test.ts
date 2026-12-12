import { describe, expect, it } from 'vitest';
import {
  createSession,
  LECTIO_STEPS,
  splitDuration,
  type Session
} from '$features/lectio/domain/session';

const STEPS = LECTIO_STEPS;

function running(minutes: number): Session {
  const session = createSession({ minutes, steps: STEPS });
  session.start();
  return session;
}

describe('splitDuration', () => {
  it('splits the four steps evenly for 5, 10 and 20 minutes', () => {
    expect(splitDuration(5 * 60, 4)).toEqual([75, 75, 75, 75]);
    expect(splitDuration(10 * 60, 4)).toEqual([150, 150, 150, 150]);
    expect(splitDuration(20 * 60, 4)).toEqual([300, 300, 300, 300]);
  });

  it('gives the remainder to the last step', () => {
    expect(splitDuration(301, 4)).toEqual([75, 75, 75, 76]);
    expect(splitDuration(302, 4)).toEqual([75, 75, 75, 77]);
  });

  it('keeps the shares adding up to the total', () => {
    for (const total of [0, 1, 59, 300, 601, 1200, 3599]) {
      const shares = splitDuration(total, 4);
      expect(shares.reduce((sum, share) => sum + share, 0)).toBe(total);
    }
  });

  it('returns no shares for an impossible split', () => {
    expect(splitDuration(300, 0)).toEqual([]);
    expect(splitDuration(Number.NaN, 4)).toEqual([]);
  });
});

describe('createSession', () => {
  it('assigns one duration per step, in order', () => {
    const session = createSession({ minutes: 10, steps: STEPS });

    expect(session.stepDurations).toEqual([150, 150, 150, 150]);
    expect(session.snapshot()).toMatchObject({
      stepIndex: 0,
      elapsed: 0,
      remaining: 150,
      totalElapsed: 0,
      totalDuration: 600,
      running: false,
      started: false,
      completed: false
    });
  });

  it('does not move before start', () => {
    const session = createSession({ minutes: 5, steps: STEPS });
    session.tick(30);

    expect(session.elapsed).toBe(0);
    expect(session.running).toBe(false);
  });

  it('tick advances the elapsed time', () => {
    const session = running(5);
    session.tick(30);

    expect(session.elapsed).toBe(30);
    expect(session.stepIndex).toBe(0);
    expect(session.snapshot().remaining).toBe(45);
    expect(session.snapshot().totalElapsed).toBe(30);
  });

  it('moves to the next step when the tick passes the step end, carrying the rest', () => {
    const session = running(5);
    session.tick(80);

    expect(session.stepIndex).toBe(1);
    expect(session.elapsed).toBe(5);
    expect(session.snapshot().totalElapsed).toBe(80);
  });

  it('pause freezes the clock', () => {
    const session = running(5);
    session.tick(25);
    session.pause();
    session.tick(40);

    expect(session.running).toBe(false);
    expect(session.elapsed).toBe(25);
    expect(session.stepIndex).toBe(0);
  });

  it('resume continues from the same elapsed value', () => {
    const session = running(5);
    session.tick(25);
    session.pause();
    session.resume();

    expect(session.elapsed).toBe(25);
    expect(session.running).toBe(true);

    session.tick(10);
    expect(session.elapsed).toBe(35);
  });

  it('completes after the last step', () => {
    const session = running(5);
    session.tick(5 * 60);

    const finished = session.snapshot();
    expect(finished.completed).toBe(true);
    expect(finished.running).toBe(false);
    expect(finished.stepIndex).toBe(STEPS.length - 1);
    expect(finished.totalElapsed).toBe(finished.totalDuration);
    expect(finished.remaining).toBe(0);
  });

  it('stops dead once completed', () => {
    const session = running(5);
    session.tick(5 * 60);
    session.tick(120);

    expect(session.stepIndex).toBe(STEPS.length - 1);
    expect(session.elapsed).toBe(75);
    expect(session.completed).toBe(true);
  });

  it('next() is idempotent at the end', () => {
    const session = running(5);
    for (let step = 0; step < STEPS.length - 1; step += 1) {
      session.next();
    }

    expect(session.stepIndex).toBe(STEPS.length - 1);
    expect(session.completed).toBe(false);

    session.next();
    const finished = session.snapshot();
    expect(finished.completed).toBe(true);

    session.next();
    session.next();

    expect(session.stepIndex).toBe(finished.stepIndex);
    expect(session.snapshot()).toMatchObject({
      completed: true,
      running: false,
      stepIndex: finished.stepIndex,
      totalElapsed: finished.totalElapsed
    });
  });

  it('next() rewinds the step elapsed time to zero', () => {
    const session = running(5);
    session.tick(40);
    session.next();

    expect(session.stepIndex).toBe(1);
    expect(session.elapsed).toBe(0);
    expect(session.running).toBe(true);
  });

  it('treats leaving and returning as an ordinary state', () => {
    const first = running(5);
    first.tick(20);
    first.pause();

    const again = createSession({ minutes: 5, steps: STEPS });
    expect(() => {
      again.pause();
      again.resume();
      again.next();
      again.tick(1);
    }).not.toThrow();
    expect(again.snapshot().started).toBe(true);
  });

  it('ignores malformed ticks', () => {
    const session = running(5);
    session.tick(0);
    session.tick(-10);
    session.tick(Number.NaN);
    session.tick(Number.POSITIVE_INFINITY);

    expect(session.elapsed).toBe(0);
  });
});
