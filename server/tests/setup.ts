import { afterAll, afterEach, beforeEach, vi } from 'vitest';
import { resetTestDb } from '../src/db/resetTestDb.js';
import { closeHttp } from './http.js';

beforeEach(() => {
  resetTestDb();
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(closeHttp);
