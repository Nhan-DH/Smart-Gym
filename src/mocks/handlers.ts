import { delay, http, HttpResponse } from 'msw';
import { useDevScenarioStore } from '@/shared/stores/dev-scenario-store';
import { getMockDb, resetMockStore, transitionMockBooking } from './db';
import type { MockScenarioId } from './scenarios';

const API_BASE = '/api/v1';

function canonicalError(
  status: number,
  code: string,
  message: string,
  details?: Record<string, unknown> | null,
  fieldErrors?: Array<{ field: string; message: string; code?: string }>,
) {
  return HttpResponse.json(
    {
      code,
      message,
      details: details ?? null,
      fieldErrors: fieldErrors ?? [],
      traceId: `msw-${Date.now().toString(36)}`,
    },
    { status },
  );
}

async function applyNetworkBehavior(): Promise<{
  scenario: MockScenarioId;
  earlyResponse: Response | null;
}> {
  const { activeScenario, networkDelayMs } = useDevScenarioStore.getState();

  const effectiveDelay = activeScenario === 'SLOW_NETWORK' ? 3000 : networkDelayMs;
  if (effectiveDelay > 0 && import.meta.env.MODE !== 'test') {
    await delay(effectiveDelay);
  }

  if (activeScenario === 'NETWORK_FAILURE') {
    return {
      scenario: activeScenario,
      earlyResponse: canonicalError(
        500,
        'INTERNAL_SERVER_ERROR',
        'Lỗi máy chủ mô phỏng (NETWORK_FAILURE). Vui lòng thử lại.',
      ),
    };
  }
  if (activeScenario === 'UNAUTHORIZED') {
    return {
      scenario: activeScenario,
      earlyResponse: canonicalError(
        401,
        'TOKEN_EXPIRED',
        'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
      ),
    };
  }
  if (activeScenario === 'FORBIDDEN') {
    return {
      scenario: activeScenario,
      earlyResponse: canonicalError(
        403,
        'FORBIDDEN_ROLE',
        'Bạn không có quyền thực hiện thao tác này (TC-30).',
      ),
    };
  }

  return { scenario: activeScenario, earlyResponse: null };
}

function handleIdempotency(
  request: Request,
  rawPayload: string,
): { cachedResponse: Response | null; key: string | null } {
  const key = request.headers.get('Idempotency-Key');
  if (!key) {
    return { cachedResponse: null, key: null };
  }
  const db = getMockDb();
  const existing = db.idempotencyCache.get(key);
  if (!existing) {
    return { cachedResponse: null, key };
  }
  if (existing.payloadHash !== rawPayload) {
    return {
      cachedResponse: canonicalError(
        409,
        'IDEMPOTENCY_KEY_PAYLOAD_MISMATCH',
        'Idempotency-Key đã được sử dụng với dữ liệu yêu cầu khác.',
        { idempotencyKey: key },
      ),
      key,
    };
  }
  return {
    cachedResponse: HttpResponse.json(existing.body as Record<string, unknown>, {
      status: existing.status,
    }),
    key,
  };
}

export const handlers = [
  http.post(`${API_BASE}/__test__/reset`, () => {
    resetMockStore();
    useDevScenarioStore.getState().resetScenario();
    return HttpResponse.json({ reset: true }, { status: 200 });
  }),

  http.get(`${API_BASE}/dashboard/summary`, async () => {
    const { scenario, earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const db = getMockDb();
    if (scenario === 'GYM_CAPACITY_EXCEEDED') {
      return HttpResponse.json({
        ...db.dashboard,
        currentOccupancy: db.dashboard.maxGymOccupancy,
      });
    }
    return HttpResponse.json(db.dashboard);
  }),

  http.get(`${API_BASE}/bookings`, async ({ request }) => {
    const { scenario, earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '20');
    const statusFilter = url.searchParams.get('status');

    if (scenario === 'EMPTY_STATE') {
      return HttpResponse.json({
        items: [],
        pagination: { page, pageSize, total: 0, totalPages: 0 },
      });
    }

    const db = getMockDb();
    const filtered = statusFilter
      ? db.bookings.filter((b) => b.status === statusFilter)
      : db.bookings;

    return HttpResponse.json({
      items: filtered,
      pagination: {
        page,
        pageSize,
        total: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      },
    });
  }),

  http.post(`${API_BASE}/bookings/:bookingId/confirm`, async ({ params, request }) => {
    const { scenario, earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const rawBody = await request.text();
    const { cachedResponse, key } = handleIdempotency(request, rawBody);
    if (cachedResponse) return cachedResponse;

    if (scenario === 'HOLD_EXPIRED') {
      return canonicalError(
        409,
        'BOOKING_HOLD_EXPIRED',
        'Thời gian giữ chỗ tạm thời đã hết hạn (TC-39). Vui lòng kiểm tra lại lịch trống.',
      );
    }
    if (scenario === 'INSUFFICIENT_CREDITS') {
      return canonicalError(
        422,
        'INSUFFICIENT_PT_CREDITS',
        'Số dư lượt PT khả dụng không đủ để xác nhận buổi tập (TC-03).',
        { availableCredits: 0, requiredCredits: 1 },
      );
    }
    if (scenario === 'EXPIRED_MEMBERSHIP') {
      return canonicalError(
        422,
        'MEMBERSHIP_EXPIRED_FOR_SESSION_DATE',
        'Gói tập không còn hiệu lực bao phủ toàn bộ thời gian buổi tập (TC-04).',
      );
    }
    if (scenario === 'SCHEDULE_CONFLICT') {
      return canonicalError(
        409,
        'BOOKING_SLOT_CONFLICT',
        'Khung giờ đã có lịch chồng lấn với HLV hoặc hội viên (HC-02, TC-01).',
        { constraint: 'HC-02' },
      );
    }

    let expectedVersion: number | undefined;
    try {
      const parsed = JSON.parse(rawBody) as { expectedVersion?: number };
      expectedVersion = parsed.expectedVersion;
    } catch {
      expectedVersion = undefined;
    }

    const bookingId = String(params['bookingId'] ?? '');
    const result = transitionMockBooking(bookingId, 'CONFIRMED', expectedVersion);
    if (!result.ok) {
      return canonicalError(result.status, result.code, result.message);
    }

    if (key) {
      getMockDb().idempotencyCache.set(key, {
        payloadHash: rawBody,
        status: 200,
        body: result.booking,
      });
    }

    return HttpResponse.json(result.booking, { status: 200 });
  }),

  http.post(`${API_BASE}/bookings/:bookingId/cancel`, async ({ params, request }) => {
    const { earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const rawBody = await request.text();
    const { cachedResponse, key } = handleIdempotency(request, rawBody);
    if (cachedResponse) return cachedResponse;

    let expectedVersion: number | undefined;
    try {
      const parsed = JSON.parse(rawBody) as { expectedVersion?: number };
      expectedVersion = parsed.expectedVersion;
    } catch {
      expectedVersion = undefined;
    }

    const bookingId = String(params['bookingId'] ?? '');
    const result = transitionMockBooking(bookingId, 'CANCELLED', expectedVersion);
    if (!result.ok) {
      return canonicalError(result.status, result.code, result.message);
    }

    if (key) {
      getMockDb().idempotencyCache.set(key, {
        payloadHash: rawBody,
        status: 200,
        body: result.booking,
      });
    }

    return HttpResponse.json(result.booking, { status: 200 });
  }),

  http.get(`${API_BASE}/optimization/runs`, async () => {
    const { scenario, earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const db = getMockDb();
    if (scenario === 'EMPTY_STATE') {
      return HttpResponse.json({
        items: [],
        pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
      });
    }

    const runs = db.optimizationRuns.map((run) => {
      if (scenario === 'SOLVER_TIMEOUT_UNKNOWN') {
        return {
          ...run,
          jobStatus: 'COMPLETED' as const,
          solverResultStatus: 'UNKNOWN' as const,
          executionTimeMs: 45000,
        };
      }
      if (scenario === 'INFEASIBLE_OPTIMIZATION') {
        return {
          ...run,
          jobStatus: 'COMPLETED' as const,
          solverResultStatus: 'INFEASIBLE' as const,
          scheduledRequests: 0,
          unscheduledRequests: 150,
        };
      }
      if (scenario === 'PARTIAL_OPTIMIZATION') {
        return {
          ...run,
          jobStatus: 'COMPLETED' as const,
          solverResultStatus: 'FEASIBLE' as const,
          scheduledRequests: 2,
          unscheduledRequests: 1,
        };
      }
      return run;
    });

    return HttpResponse.json({
      items: runs,
      pagination: { page: 1, pageSize: 20, total: runs.length, totalPages: 1 },
    });
  }),

  http.post(`${API_BASE}/optimization/runs`, async ({ request }) => {
    const { earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const rawBody = await request.text();
    const { cachedResponse, key } = handleIdempotency(request, rawBody);
    if (cachedResponse) return cachedResponse;

    let algorithm: 'GREEDY' | 'CP_SAT' = 'CP_SAT';
    try {
      const parsed = JSON.parse(rawBody) as { algorithm?: 'GREEDY' | 'CP_SAT' };
      if (parsed.algorithm === 'GREEDY') algorithm = 'GREEDY';
    } catch {
      algorithm = 'CP_SAT';
    }

    const db = getMockDb();
    const created = {
      id: `opt_run_${String(db.optimizationRuns.length + 1).padStart(3, '0')}`,
      algorithm,
      jobStatus: 'QUEUED' as const,
      solverResultStatus: null,
      inputVersion: db.scheduleVersion,
      executionTimeMs: null,
      scheduledRequests: 0,
      unscheduledRequests: 0,
      hardViolations: 0,
      simulationMode: true,
      createdAt: new Date().toISOString(),
    };
    db.optimizationRuns.unshift(created);

    if (key) {
      db.idempotencyCache.set(key, { payloadHash: rawBody, status: 202, body: created });
    }

    return HttpResponse.json(created, { status: 202 });
  }),

  http.post(`${API_BASE}/biometrics/verify`, async () => {
    const { scenario, earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    if (scenario === 'CONSENT_WITHDRAWN') {
      return canonicalError(
        422,
        'BIOMETRIC_CONSENT_REQUIRED',
        'Hội viên đã rút đồng ý sinh trắc học (TC-29). Vui lòng dùng mã QR hoặc xác minh thủ công.',
        { consentStatus: 'WITHDRAWN' },
      );
    }
    if (scenario === 'CAMERA_UNAVAILABLE') {
      return canonicalError(
        503,
        'BIOMETRIC_SERVICE_UNAVAILABLE',
        'Dịch vụ nhận diện khuôn mặt tạm thời không khả dụng (TC-24). Vui lòng chuyển sang mã QR.',
      );
    }
    if (scenario === 'LIVENESS_FAILURE') {
      return HttpResponse.json({
        recognitionStatus: 'MISMATCH',
        livenessStatus: 'FAIL',
        similarityScore: 0.41,
        livenessScore: 0.18,
        modelVersion: 'arcface-r100-onnx-v1-sim',
        simulationMode: true,
        message: 'Cảnh báo giả mạo (Liveness thất bại — TC-20). Từ chối xác thực.',
      });
    }
    if (scenario === 'FACE_MISMATCH') {
      return HttpResponse.json({
        recognitionStatus: 'MISMATCH',
        livenessStatus: 'PASS',
        similarityScore: 0.34,
        livenessScore: 0.94,
        modelVersion: 'arcface-r100-onnx-v1-sim',
        simulationMode: true,
        message: 'Khuôn mặt không khớp hồ sơ 1:1 (TC-19). Vui lòng thử lại hoặc dùng QR.',
      });
    }

    return HttpResponse.json({
      recognitionStatus: 'VERIFIED',
      livenessStatus: 'PASS',
      similarityScore: 0.86,
      livenessScore: 0.96,
      modelVersion: 'arcface-r100-onnx-v1-sim',
      simulationMode: true,
      message: 'Xác thực danh tính 1:1 mô phỏng thành công (chưa cấp quyền vào cửa).',
    });
  }),

  http.post(`${API_BASE}/attendance/gym/check-in`, async ({ request }) => {
    const { scenario, earlyResponse } = await applyNetworkBehavior();
    if (earlyResponse) return earlyResponse;

    const rawBody = await request.text();
    const { cachedResponse, key } = handleIdempotency(request, rawBody);
    if (cachedResponse) return cachedResponse;

    const db = getMockDb();

    if (scenario === 'DUPLICATE_CHECK_IN') {
      return canonicalError(
        409,
        'DUPLICATE_GYM_CHECK_IN',
        'Hội viên vừa check-in trong khung chống quét trùng (TC-22).',
      );
    }
    if (scenario === 'EXPIRED_MEMBERSHIP') {
      return HttpResponse.json({
        id: 'att_denied_001',
        memberId: 'mem_002',
        branchId: db.dashboard.branchId,
        status: 'DENIED',
        entryAuthorized: false,
        denialReasonCode: 'MEMBERSHIP_EXPIRED',
        currentOccupancy: db.dashboard.currentOccupancy,
        maxOccupancy: db.dashboard.maxGymOccupancy,
        checkedInAt: null,
      });
    }
    if (scenario === 'GYM_CAPACITY_EXCEEDED') {
      return HttpResponse.json({
        id: 'att_denied_002',
        memberId: 'mem_001',
        branchId: db.dashboard.branchId,
        status: 'DENIED',
        entryAuthorized: false,
        denialReasonCode: 'GYM_CAPACITY_FULL',
        currentOccupancy: db.dashboard.maxGymOccupancy,
        maxOccupancy: db.dashboard.maxGymOccupancy,
        checkedInAt: null,
      });
    }

    db.dashboard.currentOccupancy = Math.min(
      db.dashboard.maxGymOccupancy,
      db.dashboard.currentOccupancy + 1,
    );
    const body = {
      id: `att_gym_${Date.now().toString(36)}`,
      memberId: 'mem_001',
      branchId: db.dashboard.branchId,
      status: 'CHECKED_IN' as const,
      entryAuthorized: true,
      denialReasonCode: null,
      currentOccupancy: db.dashboard.currentOccupancy,
      maxOccupancy: db.dashboard.maxGymOccupancy,
      checkedInAt: new Date().toISOString(),
    };

    if (key) {
      db.idempotencyCache.set(key, { payloadHash: rawBody, status: 201, body });
    }

    return HttpResponse.json(body, { status: 201 });
  }),
];
