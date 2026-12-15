import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetMockStore } from '@/mocks/db';
import { server } from '@/mocks/server';
import { useDevScenarioStore } from '@/shared/stores/dev-scenario-store';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockStore();
  useDevScenarioStore.getState().resetScenario();
});

afterAll(() => {
  server.close();
});
