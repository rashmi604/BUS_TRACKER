import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateBearing,
  calculateDistance,
  calculatePathDistance,
  escapeCsvCell,
  estimateEtaMinutes,
  findNearestStop,
  interpolateAlongPath,
} from '../src/utils.js';
import {
  formatCoordinates,
  formatDelay,
  formatDistance,
  formatDuration,
  formatEta,
  formatRelativeTime,
  formatSpeed,
  getOccupancyLevel,
} from '../src/utils/formatters.js';
import { validate, validators } from '../src/utils/validation.js';

describe('geo utilities', () => {
  it('calculates zero distance for identical points', () => {
    assert.equal(calculateDistance(28.67, 77.45, 28.67, 77.45), 0);
  });

  it('calculates approximate distance between Delhi stops', () => {
    const km = calculateDistance(28.6762, 77.4525, 28.6285, 77.4391);
    assert.ok(km > 5 && km < 6, `Expected ~5.4km, got ${km}`);
  });

  it('calculates total polyline distance', () => {
    const path = [
      [28.67, 77.45],
      [28.68, 77.45],
      [28.68, 77.46],
    ];
    assert.ok(calculatePathDistance(path) > 2);
    assert.equal(calculatePathDistance([[28.67, 77.45]]), 0);
  });

  it('computes compass bearing accurately', () => {
    const east = calculateBearing(0, 0, 0, 1);
    const north = calculateBearing(0, 0, 1, 0);
    assert.ok(Math.abs(east - 90) < 0.5);
    assert.ok(north < 0.5 || north > 359.5);
  });

  it('interpolates along a polyline and clamps bounds', () => {
    const path = [
      [0, 0],
      [0, 10],
    ];
    assert.deepEqual(interpolateAlongPath(path, -1).pos, [0, 0]);
    assert.deepEqual(interpolateAlongPath(path, 2).pos, [0, 10]);
    const mid = interpolateAlongPath(path, 0.5);
    assert.ok(Math.abs(mid.pos[1] - 5) < 0.01);
  });

  it('finds the nearest stop to a coordinate', () => {
    const stops = [
      { name: 'Far', pos: [28.5, 77.2] },
      { name: 'Near', pos: [28.675, 77.451] },
    ];
    const result = findNearestStop([28.676, 77.452], stops);
    assert.equal(result.stop.name, 'Near');
    assert.ok(result.distanceKm < 1);
  });

  it('estimates ETA with safe fallback speed', () => {
    assert.equal(estimateEtaMinutes(10, 30), 20);
    assert.equal(estimateEtaMinutes(10, 0), 30);
    assert.equal(estimateEtaMinutes(0, 30), 0);
  });

  it('escapes CSV cells and prevents formula injection', () => {
    assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');
    assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  });
});

describe('validators', () => {
  it('validates emails and rejects non-strings', () => {
    assert.equal(validators.isEmail('rider@buskr.in'), true);
    assert.equal(validators.isEmail('not-an-email'), false);
    assert.equal(validators.isEmail(null), false);
  });

  it('accepts hyphenated and plain bus numbers', () => {
    assert.equal(validators.isBusNumber('BUS-101'), true);
    assert.equal(validators.isBusNumber('DL42'), true);
    assert.equal(validators.isBusNumber('12345'), false);
  });

  it('validates coordinates, speed, and occupancy', () => {
    assert.equal(validators.isValidLocation(28.67, 77.45), true);
    assert.equal(validators.isValidLocation(95, 77.45), false);
    assert.equal(validators.isValidLocation(NaN, 77.45), false);
    assert.equal(validators.isValidSpeed(40), true);
    assert.equal(validators.isValidSpeed(-5), false);
    assert.equal(validate(85, 'isValidOccupancy'), true);
    assert.equal(validate(120, 'isValidOccupancy'), false);
  });
});

describe('formatters', () => {
  it('formats ETA, speed, distance, delay, and duration', () => {
    assert.equal(formatEta(0), 'Arriving');
    assert.equal(formatEta(12), '12 min');
    assert.equal(formatEta(75), '1h 15m');
    assert.equal(formatSpeed(31.4), '31 km/h');
    assert.equal(formatDistance(0.45), '450 m');
    assert.equal(formatDistance(3.456), '3.5 km');
    assert.equal(formatDelay(0), '—');
    assert.equal(formatDelay(6), '+6 min');
    assert.equal(formatDuration(125), '02:05');
    assert.equal(formatDuration(3665), '01:01:05');
  });

  it('formats coordinates, relative times, and occupancy levels', () => {
    assert.equal(formatCoordinates(28.67621, 77.45251, 3), '28.676, 77.453');
    const now = Date.parse('2026-12-29T10:00:00Z');
    assert.equal(formatRelativeTime('2026-12-29T09:59:58Z', now), 'just now');
    assert.equal(formatRelativeTime('2026-12-29T09:59:20Z', now), '40s ago');
    assert.equal(formatRelativeTime('2026-12-29T09:55:00Z', now), '5m ago');
    assert.equal(getOccupancyLevel(30), 'low');
    assert.equal(getOccupancyLevel(65), 'moderate');
    assert.equal(getOccupancyLevel(90), 'high');
  });
});
