import { z } from 'zod';
import {
  bookingStatusSchema,
  gymAttendanceStatusSchema,
  livenessStatusSchema,
  recognitionStatusSchema,
  solverJobStatusSchema,
  solverResultStatusSchema,
} from '@/shared/lib/status';
import { apiRequest } from './http-client';

export const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(0),
});

export const sessionTypeSchema = z.enum(['FREE_TRAINING', 'PERSONAL_TRAINING', 'GROUP_TRAINING']);

export const bookingSummarySchema = z.object({
  id: z.string(),
  memberId: z.string(),
  memberName: z.string(),
  trainerId: z.string().nullable(),
  trainerName: z.string().nullable(),
  roomId: z.string(),
  roomName: z.string(),
  branchId: z.string(),
  sessionType: sessionTypeSchema,
  startTime: z.string(),
  endTime: z.string(),
  status: bookingStatusSchema,
  isLocked: z.boolean(),
  version: z.number().int().min(1),
  holdExpiresAt: z.string().nullable().optional(),
});

export const bookingsListResponseSchema = z.object({
  items: z.array(bookingSummarySchema),
  pagination: paginationMetaSchema,
});

export const optimizationRunSummarySchema = z.object({
  id: z.string(),
  algorithm: z.enum(['GREEDY', 'CP_SAT']),
  jobStatus: solverJobStatusSchema,
  solverResultStatus: solverResultStatusSchema.nullable(),
  inputVersion: z.number().int().min(1),
  executionTimeMs: z.number().int().min(0).nullable(),
  scheduledRequests: z.number().int().min(0),
  unscheduledRequests: z.number().int().min(0),
  hardViolations: z.number().int().min(0),
  simulationMode: z.boolean(),
  createdAt: z.string(),
});

export const optimizationRunsResponseSchema = z.object({
  items: z.array(optimizationRunSummarySchema),
  pagination: paginationMetaSchema,
});

export const dashboardSummarySchema = z.object({
  branchId: z.string(),
  branchName: z.string(),
  activeMembers: z.number().int().min(0),
  currentOccupancy: z.number().int().min(0),
  maxGymOccupancy: z.number().int().min(1),
  schedulingSuccessRate: z.number().min(0).max(100),
  trainerUtilizationRate: z.number().min(0).max(100),
  pendingWaitlistCount: z.number().int().min(0),
  simulationMode: z.boolean(),
});

export const faceVerifyResponseSchema = z.object({
  recognitionStatus: recognitionStatusSchema,
  livenessStatus: livenessStatusSchema,
  similarityScore: z.number().min(0).max(1).nullable(),
  livenessScore: z.number().min(0).max(1).nullable(),
  modelVersion: z.string(),
  simulationMode: z.boolean(),
  message: z.string(),
});

export const gymCheckInResponseSchema = z.object({
  id: z.string(),
  memberId: z.string(),
  branchId: z.string(),
  status: gymAttendanceStatusSchema,
  entryAuthorized: z.boolean(),
  denialReasonCode: z.string().nullable(),
  currentOccupancy: z.number().int().min(0),
  maxOccupancy: z.number().int().min(1),
  checkedInAt: z.string().nullable(),
});

export type BookingSummary = z.infer<typeof bookingSummarySchema>;
export type BookingsListResponse = z.infer<typeof bookingsListResponseSchema>;
export type OptimizationRunSummary = z.infer<typeof optimizationRunSummarySchema>;
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;
export type FaceVerifyResponse = z.infer<typeof faceVerifyResponseSchema>;
export type GymCheckInResponse = z.infer<typeof gymCheckInResponseSchema>;

export function fetchDashboardSummary(branchId?: string): Promise<DashboardSummary> {
  return apiRequest('/dashboard/summary', {
    query: { branchId },
    schema: dashboardSummarySchema,
  });
}

export function fetchBookings(params?: {
  page?: number;
  pageSize?: number;
  status?: string;
}): Promise<BookingsListResponse> {
  return apiRequest('/bookings', {
    query: params,
    schema: bookingsListResponseSchema,
  });
}

export function confirmBooking(
  bookingId: string,
  expectedVersion: number,
  idempotencyKey: string,
): Promise<BookingSummary> {
  return apiRequest(`/bookings/${bookingId}/confirm`, {
    method: 'POST',
    body: { expectedVersion },
    expectedVersion,
    idempotencyKey,
    schema: bookingSummarySchema,
  });
}

export function cancelBooking(
  bookingId: string,
  reason: string,
  expectedVersion: number,
  idempotencyKey: string,
): Promise<BookingSummary> {
  return apiRequest(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
    body: { reason, expectedVersion },
    expectedVersion,
    idempotencyKey,
    schema: bookingSummarySchema,
  });
}

export function triggerOptimizationRun(
  algorithm: 'GREEDY' | 'CP_SAT',
  idempotencyKey: string,
): Promise<OptimizationRunSummary> {
  return apiRequest('/optimization/runs', {
    method: 'POST',
    body: { algorithm },
    idempotencyKey,
    schema: optimizationRunSummarySchema,
  });
}

export function fetchOptimizationRuns(): Promise<z.infer<typeof optimizationRunsResponseSchema>> {
  return apiRequest('/optimization/runs', {
    schema: optimizationRunsResponseSchema,
  });
}

export function verifyFace1To1(payload: {
  memberCode: string;
  captureToken: string;
}): Promise<FaceVerifyResponse> {
  return apiRequest('/biometrics/verify', {
    method: 'POST',
    body: payload,
    schema: faceVerifyResponseSchema,
  });
}

export function gymCheckIn(
  payload: { memberId: string; branchId: string; method: 'FACE_1TO1' | 'QR_FALLBACK' | 'MANUAL' },
  idempotencyKey: string,
): Promise<GymCheckInResponse> {
  return apiRequest('/attendance/gym/check-in', {
    method: 'POST',
    body: payload,
    idempotencyKey,
    schema: gymCheckInResponseSchema,
  });
}
