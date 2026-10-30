import { describe, expect, it } from 'vitest';
import { pmfStarFrame, pmfStarGeometry, pmfStarPairReady, pmfStarPointOpacity, pmfStarTrail } from './pmf-stars';

describe('scroll-driven night stars', () => {
  it('uses the full sweep during the visible night chapter', () => {
    expect(pmfStarFrame(.18)).toBe(0);
    expect(pmfStarFrame(.54)).toBeCloseTo(34.5);
    expect(pmfStarFrame(.9)).toBe(69);
    expect(pmfStarFrame(0)).toBe(0);
    expect(pmfStarFrame(1)).toBe(69);
  });
  it('keeps moving until the office completely covers the sky', () => {
    expect(pmfStarFrame(.89)).toBeGreaterThan(pmfStarFrame(.88));
    expect(pmfStarFrame(.90)).toBeGreaterThan(pmfStarFrame(.89));
  });
  it('starts as points, enters time-lapse trails, then returns to points', () => {
    expect(pmfStarTrail(.3)).toBe(0);
    expect(pmfStarTrail(.58)).toBe(1);
    expect(pmfStarTrail(.8)).toBe(0);
  });
  it('returns exactly the same star position after forward and reverse scrolling', () => {
    const original = pmfStarFrame(.55);
    pmfStarFrame(.78);
    expect(pmfStarFrame(.55)).toBe(original);
  });
  it('holds the previous frame until both sides of a sheet boundary are decoded', () => {
    expect(pmfStarPairReady(9.5, sheet => sheet === 0)).toBe(false);
    expect(pmfStarPairReady(9.5, sheet => sheet === 0 || sheet === 1)).toBe(true);
    expect(pmfStarPairReady(69, sheet => sheet === 6)).toBe(true);
  });
  it('extends graceful lines and contracts them fully into the same moving star', () => {
    const start = pmfStarGeometry(600, 120, .3);
    const middle = pmfStarGeometry(600, 120, .58);
    const end = pmfStarGeometry(600, 120, .8);
    expect(start.tailAngle - start.angle).toBe(0);
    expect(middle.angle - middle.tailAngle).toBeCloseTo(.24);
    expect(end.tailAngle - end.angle).toBe(0);
    expect(end.angle).toBeGreaterThan(middle.angle);
    expect(end.radius).toBe(middle.radius);
  });
  it('extends from the starting position in the direction the star moves, never backwards', () => {
    const entry = pmfStarGeometry(600, 120, .38);
    const growing = pmfStarGeometry(600, 120, .48);
    expect(growing.angle).toBeGreaterThan(entry.angle);
    expect(growing.tailAngle).toBeCloseTo(entry.angle);
    for (const p of [.4, .45, .5, .58, .7, .78]) {
      const star = pmfStarGeometry(600, 120, p);
      expect(star.tailAngle).toBeGreaterThanOrEqual(entry.angle - 1e-10);
      expect(star.tailAngle).toBeLessThanOrEqual(star.angle);
    }
  });
  it('removes bright star heads during long trails and restores points at the end', () => {
    expect(pmfStarPointOpacity(.3)).toBe(1);
    expect(pmfStarPointOpacity(.58)).toBe(0);
    expect(pmfStarPointOpacity(.8)).toBe(1);
  });
  it('rotates clockwise in canvas coordinates around Polaris', () => {
    const before = pmfStarGeometry(600, 173, .18);
    const after = pmfStarGeometry(600, 173, .54);
    expect(after.angle - before.angle).toBeCloseTo(.45);
    expect(Math.sin(after.angle)).toBeGreaterThan(Math.sin(before.angle));
  });
  it('has no position or trail jumps at former sprite-frame boundaries', () => {
    for (let frame = 1; frame < 69; frame++) {
      const p = .18 + frame / 69 * .72;
      const before = pmfStarGeometry(600, 120, p - .000001);
      const after = pmfStarGeometry(600, 120, p + .000001);
      expect(Math.abs(after.angle - before.angle)).toBeLessThan(.00001);
      expect(Math.abs(after.tailAngle - before.tailAngle)).toBeLessThan(.00002);
    }
  });
});