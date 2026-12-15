import { create } from 'zustand';
import { DEFAULT_MOCK_SCENARIO, type MockScenarioId } from '@/mocks/scenarios';

interface DevScenarioState {
  activeScenario: MockScenarioId;
  networkDelayMs: number;
  setScenario: (scenario: MockScenarioId) => void;
  setNetworkDelayMs: (delayMs: number) => void;
  resetScenario: () => void;
}

export const useDevScenarioStore = create<DevScenarioState>((set) => ({
  activeScenario: DEFAULT_MOCK_SCENARIO,
  networkDelayMs: 120,
  setScenario: (activeScenario) => {
    set({ activeScenario });
  },
  setNetworkDelayMs: (networkDelayMs) => {
    set({ networkDelayMs });
  },
  resetScenario: () => {
    set({ activeScenario: DEFAULT_MOCK_SCENARIO, networkDelayMs: 120 });
  },
}));
