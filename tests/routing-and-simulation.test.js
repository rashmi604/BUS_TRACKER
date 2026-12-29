import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { INITIAL_BUSES, INITIAL_ROUTES, INITIAL_STOPS } from '../src/data/transitData.js';
import { computeFleetSummary, createLocationLogEntry, stepFleet } from '../src/services/simulationService.js';
import { APIError, ValidationError, handleError, normalizeError } from '../src/utils/errorHandler.js';
import { Logger, LogLevel } from '../src/utils/logger.js';
import { findAlternateRoute, findBestRoutes } from '../src/utils/routing.js';

describe('routing engine', () => {
  it('ranks direct route matches ahead of non-matching routes', () => {
    const ranked = findBestRoutes(
      'ABES Engineering College',
      'Maripat Railway Station',
      INITIAL_ROUTES,
      INITIAL_STOPS,
      INITIAL_BUSES
    );
    assert.ok(ranked.length >= 2);
    assert.equal(ranked[0].routeId, 'R2');
    assert.equal(ranked[0].directMatch, true);
  });

  it('suggests an alternate on-time route excluding the current route', () => {
    const alt = findAlternateRoute('R3', INITIAL_ROUTES, INITIAL_BUSES);
    assert.ok(alt);
    assert.notEqual(alt.route.id, 'R3');
    assert.equal(alt.isOnTime, true);
  });
});

describe('simulation service', () => {
  it('advances buses deterministically and keeps bounds valid', () => {
    const next = stepFleet(INITIAL_BUSES, INITIAL_ROUTES, INITIAL_STOPS, {
      stepDelta: 0.1,
      rng: () => 0.5,
      now: '2026-12-29T10:00:00.000Z',
    });

    assert.equal(next.length, INITIAL_BUSES.length);
    for (const bus of next) {
      assert.ok(bus.progress >= 0 && bus.progress <= 1);
      assert.ok(bus.speed >= 14 && bus.speed <= 42);
      assert.ok(bus.occupancy >= 0 && bus.occupancy <= 100);
      assert.equal(bus.lastUpdate, '2026-12-29T10:00:00.000Z');
      assert.ok(bus.nearestStop);
    }
  });

  it('computes accurate fleet summary statistics', () => {
    const summary = computeFleetSummary(INITIAL_BUSES, INITIAL_ROUTES);
    assert.equal(summary.totalBuses, INITIAL_BUSES.length);
    assert.equal(summary.routeCount, Object.keys(INITIAL_ROUTES).length);
    assert.equal(summary.onTimeCount + summary.delayedCount, INITIAL_BUSES.length);
  });

  it('builds structured location log entries', () => {
    const entry = createLocationLogEntry(INITIAL_BUSES[0], 'ABES Engineering College', 'device-gps');
    assert.equal(entry.busId, INITIAL_BUSES[0].id);
    assert.equal(entry.nearestStop, 'ABES Engineering College');
    assert.equal(entry.source, 'device-gps');
  });
});

describe('error handling and logger', () => {
  it('normalizes APIError and ValidationError metadata cleanly', () => {
    const apiErr = normalizeError(new APIError('Not found', 404), 'fetchBuses');
    assert.equal(apiErr.code, 'API_ERROR');
    assert.equal(apiErr.statusCode, 404);
    assert.equal(apiErr.context, 'fetchBuses');

    const valErr = normalizeError(new ValidationError('Invalid bus ID', 'busId'), 'driverForm');
    assert.equal(valErr.field, 'busId');

    const handled = handleError(new Error('Boom'), 'test', { silent: true });
    assert.equal(handled.message, 'Boom');
  });

  it('filters log entries below the configured threshold', () => {
    const captured = [];
    const logger = new Logger('test', {
      level: LogLevel.WARN,
      sink: (entry) => captured.push(entry),
    });

    assert.equal(logger.debug('ignore me'), null);
    assert.equal(logger.info('ignore me too'), null);
    assert.ok(logger.warn('keep me'));
    assert.equal(captured.length, 1);
    assert.equal(captured[0].level, LogLevel.WARN);
  });
});
