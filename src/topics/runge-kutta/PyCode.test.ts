import { describe, expect, it } from 'vitest';
import { CODE } from './PyCode';

const IDS = ['problem', 'euler-implizit', 'crank-nicolson', 'gauss2', 'euler-explizit', 'heun', 'rk4', 'ordnung'];

describe('PP4 Python code sections', () => {
  it('has a line range for every chapter, starting at a definition', () => {
    for (const id of IDS) {
      const r = CODE.ranges[id];
      expect(r, id).toBeDefined();
      expect(r![0]).toBeLessThanOrEqual(r![1]);
      expect(CODE.lines[r![0] - 1]).toMatch(/^def /);
    }
  });
  it('drops the marker lines from the displayed code', () => {
    expect(CODE.lines.some((l) => /#\s*(>>>|<<<)/.test(l))).toBe(false);
  });
});
