import type {
  BookingSummary,
  DashboardSummary,
  OptimizationRunSummary,
} from '@/shared/api/endpoints';
import { assertValidBookingTransition } from '@/shared/lib/status';

interface IdempotencyRecord {
  readonly payloadHash: string;
  readonly status: number;
  readonly body: unknown;
}

export interface MockDbState {
  scheduleVersion: number;
  dashboard: DashboardSummary;
  bookings: BookingSummary[];
  optimizationRuns: OptimizationRunSummary[];
  idempotencyCache: Map<string, IdempotencyRecord>;
  auditLogCount: number;
}

function createInitialSeed(): MockDbState {
  return {
    scheduleVersion: 12,
    dashboard: {
      branchId: 'brn_001',
      branchName: 'Chi nhánh Quận 1 — Smart Gym Central',
      activeMembers: 412,
      currentOccupancy: 42,
      maxGymOccupancy: 80,
      schedulingSuccessRate: 96,
      trainerUtilizationRate: 84.5,
      pendingWaitlistCount: 6,
      simulationMode: true,
    },
    bookings: [
      {
        id: 'bkg_001',
        memberId: 'mem_001',
        memberName: 'Nguyễn Minh An',
        trainerId: 'pt_001',
        trainerName: 'Trần Minh Khôi',
        roomId: 'room_pt_01',
        roomName: 'Khu PT Sức mạnh (PT-01)',
        branchId: 'brn_001',
        sessionType: 'PERSONAL_TRAINING',
        startTime: '2026-12-14T11:00:00.000Z',
        endTime: '2026-12-14T12:00:00.000Z',
        status: 'PROPOSED',
        isLocked: false,
        version: 1,
        holdExpiresAt: '2026-12-14T10:45:00.000Z',
      },
      {
        id: 'bkg_002',
        memberId: 'mem_001',
        memberName: 'Nguyễn Minh An',
        trainerId: 'pt_001',
        trainerName: 'Trần Minh Khôi',
        roomId: 'room_pt_01',
        roomName: 'Khu PT Sức mạnh (PT-01)',
        branchId: 'brn_001',
        sessionType: 'PERSONAL_TRAINING',
        startTime: '2026-12-15T11:00:00.000Z',
        endTime: '2026-12-15T12:00:00.000Z',
        status: 'CONFIRMED',
        isLocked: true,
        version: 2,
        holdExpiresAt: null,
      },
      {
        id: 'bkg_003',
        memberId: 'mem_002',
        memberName: 'Trần Thùy Linh',
        trainerId: 'pt_002',
        trainerName: 'Phạm Ngọc Mai',
        roomId: 'room_st_01',
        roomName: 'Studio Lớp nhóm A (ST-01)',
        branchId: 'brn_001',
        sessionType: 'GROUP_TRAINING',
        startTime: '2026-12-15T12:00:00.000Z',
        endTime: '2026-12-15T13:00:00.000Z',
        status: 'WAITLISTED',
        isLocked: false,
        version: 1,
        holdExpiresAt: null,
      },
      {
        id: 'bkg_004',
        memberId: 'mem_003',
        memberName: 'Lê Quốc Huy',
        trainerId: null,
        trainerName: null,
        roomId: 'room_fw_01',
        roomName: 'Khu Tự tập Free Weight (FW-01)',
        branchId: 'brn_001',
        sessionType: 'FREE_TRAINING',
        startTime: '2026-12-13T10:00:00.000Z',
        endTime: '2026-12-13T11:30:00.000Z',
        status: 'COMPLETED',
        isLocked: true,
        version: 3,
        holdExpiresAt: null,
      },
    ],
    optimizationRuns: [
      {
        id: 'opt_run_001',
        algorithm: 'CP_SAT',
        jobStatus: 'COMPLETED',
        solverResultStatus: 'FEASIBLE',
        inputVersion: 12,
        executionTimeMs: 2340,
        scheduledRequests: 144,
        unscheduledRequests: 6,
        hardViolations: 0,
        simulationMode: true,
        createdAt: '2026-12-13T08:00:00.000Z',
      },
    ],
    idempotencyCache: new Map<string, IdempotencyRecord>(),
    auditLogCount: 14,
  };
}

let db: MockDbState = createInitialSeed();

export function getMockDb(): MockDbState {
  return db;
}

export function resetMockStore(): void {
  db = createInitialSeed();
}

export function transitionMockBooking(
  bookingId: string,
  targetStatus: BookingSummary['status'],
  expectedVersion?: number,
):
  | { ok: true; booking: BookingSummary }
  | { ok: false; status: number; code: string; message: string } {
  const index = db.bookings.findIndex((b) => b.id === bookingId);
  if (index === -1) {
    return {
      ok: false,
      status: 404,
      code: 'BOOKING_NOT_FOUND',
      message: 'Không tìm thấy lịch đặt.',
    };
  }

  const current = db.bookings[index];
  if (!current) {
    return {
      ok: false,
      status: 404,
      code: 'BOOKING_NOT_FOUND',
      message: 'Không tìm thấy lịch đặt.',
    };
  }

  if (expectedVersion !== undefined && current.version !== expectedVersion) {
    return {
      ok: false,
      status: 409,
      code: 'VERSION_CONFLICT',
      message: 'Dữ liệu lịch đặt đã thay đổi bởi thao tác khác. Vui lòng tải lại.',
    };
  }

  try {
    assertValidBookingTransition(current.status, targetStatus);
  } catch {
    return {
      ok: false,
      status: 422,
      code: 'INVALID_BOOKING_TRANSITION',
      message: `Không thể chuyển lịch đặt từ ${current.status} sang ${targetStatus}.`,
    };
  }

  const updated: BookingSummary = {
    ...current,
    status: targetStatus,
    version: current.version + 1,
    holdExpiresAt: targetStatus === 'CONFIRMED' ? null : current.holdExpiresAt,
  };
  db.bookings[index] = updated;
  db.auditLogCount += 1;
  return { ok: true, booking: updated };
}
