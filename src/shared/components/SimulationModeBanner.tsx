import * as Dialog from '@radix-ui/react-dialog';
import { useQueryClient } from '@tanstack/react-query';
import { FlaskConical, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { MOCK_SCENARIO_OPTIONS, type MockScenarioId } from '@/mocks/scenarios';
import { viDictionary } from '@/shared/i18n';
import { useDevScenarioStore } from '@/shared/stores/dev-scenario-store';
import { Button } from '@/shared/ui/button';

export function SimulationModeBanner() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { activeScenario, networkDelayMs, setScenario, setNetworkDelayMs, resetScenario } =
    useDevScenarioStore();

  // Loại bỏ hoàn toàn khỏi DOM khi VITE_ENABLE_MSW !== 'true'
  if (import.meta.env.VITE_ENABLE_MSW !== 'true') {
    return null;
  }

  async function handleResetAll(): Promise<void> {
    resetScenario();
    await fetch('/api/v1/__test__/reset', { method: 'POST' }).catch(() => undefined);
    await queryClient.invalidateQueries();
  }

  function handleScenarioChange(next: MockScenarioId): void {
    setScenario(next);
    void queryClient.invalidateQueries();
  }

  return (
    <div
      role="region"
      aria-label="Thanh thông báo chế độ mô phỏng"
      className="border-b border-border-default bg-nav px-4 py-2 text-white"
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <FlaskConical
            className="h-4 w-4 shrink-0 text-accent-signal"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="font-medium text-white">{viDictionary.app.simulationBadge}</span>
          <span className="hidden font-mono text-slate-300 sm:inline">
            · Kịch bản: {activeScenario}
          </span>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-nav-hover px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-signal"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {viDictionary.app.openScenarioDrawer}
            </button>
          </Dialog.Trigger>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-nav/60" />
            <Dialog.Content className="fixed top-0 right-0 z-50 flex h-full w-[min(94vw,440px)] flex-col border-l border-border-default bg-surface p-5 shadow-lg focus:outline-none">
              <div className="flex items-start justify-between gap-3 border-b border-border-default pb-4">
                <div>
                  <Dialog.Title className="text-base font-semibold text-ink">
                    Bộ chọn kịch bản MSW (Chỉ dành cho Dev/QA)
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-xs text-slate-body">
                    {viDictionary.app.simulationDisclaimer}
                  </Dialog.Description>
                </div>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label={viDictionary.app.close}
                    className="rounded-lg p-1 text-slate-body hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-hover"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>

              <div className="mt-4 flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
                <div>
                  <label
                    htmlFor="dev-scenario-select"
                    className="block text-[13px] font-medium text-ink"
                  >
                    Kịch bản tất định ({MOCK_SCENARIO_OPTIONS.length} kịch bản)
                  </label>
                  <select
                    id="dev-scenario-select"
                    value={activeScenario}
                    onChange={(e) => {
                      handleScenarioChange(e.target.value as MockScenarioId);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-hover"
                  >
                    {MOCK_SCENARIO_OPTIONS.map((item) => (
                      <option key={item.id} value={item.id}>
                        [{item.category}] {item.label} ({item.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="dev-delay-select"
                    className="block text-[13px] font-medium text-ink"
                  >
                    Độ trễ mạng giả lập
                  </label>
                  <select
                    id="dev-delay-select"
                    value={String(networkDelayMs)}
                    onChange={(e) => {
                      setNetworkDelayMs(Number(e.target.value));
                    }}
                    className="mt-1.5 w-full rounded-lg border border-border-strong bg-surface px-3 py-2 font-mono text-sm tabular-nums text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-hover"
                  >
                    <option value="0">0 ms (Tức thì)</option>
                    <option value="120">120 ms (Mặc định)</option>
                    <option value="500">500 ms (Mạng trung bình)</option>
                    <option value="2500">2500 ms (Mạng chậm)</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-default pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void handleResetAll();
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {viDictionary.app.resetMockDb}
                </Button>
                <Dialog.Close asChild>
                  <Button type="button" variant="primary" size="sm">
                    {viDictionary.app.close}
                  </Button>
                </Dialog.Close>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
}
