import { describe, expect, it } from 'vitest';
import {
  confirmBooking,
  fetchBookings,
  fetchOptimizationRuns,
  gymCheckIn,
  triggerOptimizationRun,
  verifyFace1To1,
} from './endpoints';
import { ApiError } from './error';
import { useDevScenarioStore } from '@/shared/stores/dev-scenario-store';

describe('OpenAPI HTTP Client + MSW Stateful Store & 23 Kịch bản Tất định', () => {
  it('trả về danh sách lịch đặt hợp lệ và xác nhận giữ chỗ theo đúng Idempotency-Key (TC-15, TC-32)', async () => {
    const list = await fetchBookings();
    expect(list.items.length).toBeGreaterThan(0);

    const first = await confirmBooking('bkg_001', 1, 'idem-confirm-001');
    expect(first.status).toBe('CONFIRMED');
    expect(first.version).toBe(2);

    // Gửi lặp cùng Idempotency-Key + cùng payload trả về đúng kết quả đã lưu (không lỗi 409)
    const replay = await confirmBooking('bkg_001', 1, 'idem-confirm-001');
    expect(replay.status).toBe('CONFIRMED');
    expect(replay.version).toBe(2);

    // Gửi lại cùng Idempotency-Key nhưng payload khác phải bị từ chối 409
    await expect(confirmBooking('bkg_001', 99, 'idem-confirm-001')).rejects.toMatchObject({
      status: 409,
      code: 'IDEMPOTENCY_KEY_PAYLOAD_MISMATCH',
    });
  });

  it('reset kho dữ liệu MSW tất định giữa các test (bkg_001 quay lại trạng thái PROPOSED)', async () => {
    const list = await fetchBookings();
    const bkg1 = list.items.find((b) => b.id === 'bkg_001');
    expect(bkg1?.status).toBe('PROPOSED');
    expect(bkg1?.version).toBe(1);
  });

  it('trả về 202 Accepted khi khởi chạy phiên tối ưu bất đồng bộ và phân biệt UNKNOWN với INFEASIBLE (TC-09)', async () => {
    const queued = await triggerOptimizationRun('CP_SAT', 'idem-opt-001');
    expect(queued.jobStatus).toBe('QUEUED');
    expect(queued.solverResultStatus).toBeNull();
    expect(queued.simulationMode).toBe(true);

    useDevScenarioStore.getState().setScenario('SOLVER_TIMEOUT_UNKNOWN');
    const timeoutRuns = await fetchOptimizationRuns();
    expect(timeoutRuns.items[0]?.solverResultStatus).toBe('UNKNOWN');

    useDevScenarioStore.getState().setScenario('INFEASIBLE_OPTIMIZATION');
    const infeasibleRuns = await fetchOptimizationRuns();
    expect(infeasibleRuns.items[0]?.solverResultStatus).toBe('INFEASIBLE');
  });

  it('chuẩn hóa lỗi chuẩn cho kịch bản rút đồng ý sinh trắc học (TC-29) và phòng gym đầy (TC-40)', async () => {
    useDevScenarioStore.getState().setScenario('CONSENT_WITHDRAWN');
    try {
      await verifyFace1To1({ memberCode: 'SG-M-0001', captureToken: 'sim-frame-01' });
      expect.fail('Phải ném ApiError 422');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      const apiErr = err as ApiError;
      expect(apiErr.status).toBe(422);
      expect(apiErr.code).toBe('BIOMETRIC_CONSENT_REQUIRED');
      expect(apiErr.traceId).toBeTruthy();
    }

    useDevScenarioStore.getState().setScenario('LIVENESS_FAILURE');
    const spoof = await verifyFace1To1({ memberCode: 'SG-M-0001', captureToken: 'sim-frame-02' });
    expect(spoof.livenessStatus).toBe('FAIL');

    useDevScenarioStore.getState().setScenario('GYM_CAPACITY_EXCEEDED');
    const checkIn = await gymCheckIn(
      { memberId: 'mem_001', branchId: 'brn_001', method: 'QR_FALLBACK' },
      'idem-checkin-cap',
    );
    expect(checkIn.entryAuthorized).toBe(false);
    expect(checkIn.denialReasonCode).toBe('GYM_CAPACITY_FULL');
  });
});
