import { z } from 'zod';

/**
 * 10 miền trạng thái tách biệt tuyệt đối theo docs/03-business-rules.md và contracts/openapi.yaml.
 * Tuyệt đối không gộp chung hoặc cập nhật trạng thái trực tiếp ngoài hàm chuyển trạng thái hợp lệ.
 */

export const ACCOUNT_STATUSES = ['ACTIVE', 'SUSPENDED', 'CLOSED'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];
export const accountStatusSchema = z.enum(ACCOUNT_STATUSES);

export const MEMBERSHIP_STATUSES = [
  'PENDING',
  'ACTIVE',
  'EXPIRED',
  'FROZEN',
  'SUSPENDED',
  'TERMINATED',
] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];
export const membershipStatusSchema = z.enum(MEMBERSHIP_STATUSES);

export const BOOKING_STATUSES = [
  'REQUESTED',
  'PROPOSED',
  'WAITLISTED',
  'CONFIRMED',
  'CHECKED_IN',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'EXPIRED',
  'NO_SHOW',
  'RESCHEDULE_PENDING',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export const bookingStatusSchema = z.enum(BOOKING_STATUSES);

export const SOLVER_JOB_STATUSES = [
  'QUEUED',
  'RUNNING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
] as const;
export type SolverJobStatus = (typeof SOLVER_JOB_STATUSES)[number];
export const solverJobStatusSchema = z.enum(SOLVER_JOB_STATUSES);

export const SOLVER_RESULT_STATUSES = [
  'OPTIMAL',
  'FEASIBLE',
  'INFEASIBLE',
  'UNKNOWN',
  'MODEL_INVALID',
] as const;
export type SolverResultStatus = (typeof SOLVER_RESULT_STATUSES)[number];
export const solverResultStatusSchema = z.enum(SOLVER_RESULT_STATUSES);

export const GYM_ATTENDANCE_STATUSES = [
  'CHECKED_IN',
  'CHECKED_OUT',
  'OPEN_MISSING_CHECKOUT',
  'DENIED',
] as const;
export type GymAttendanceStatus = (typeof GYM_ATTENDANCE_STATUSES)[number];
export const gymAttendanceStatusSchema = z.enum(GYM_ATTENDANCE_STATUSES);

export const SESSION_ATTENDANCE_STATUSES = [
  'PRESENT',
  'LATE',
  'ABSENT',
  'EXCUSED',
  'PENDING_VERIFICATION',
] as const;
export type SessionAttendanceStatus = (typeof SESSION_ATTENDANCE_STATUSES)[number];
export const sessionAttendanceStatusSchema = z.enum(SESSION_ATTENDANCE_STATUSES);

export const RECOGNITION_STATUSES = [
  'VERIFIED',
  'AMBIGUOUS',
  'MISMATCH',
  'NO_FACE',
  'MULTIPLE_FACES',
  'POOR_QUALITY',
  'SERVICE_UNAVAILABLE',
] as const;
export type RecognitionStatus = (typeof RECOGNITION_STATUSES)[number];
export const recognitionStatusSchema = z.enum(RECOGNITION_STATUSES);

export const LIVENESS_STATUSES = ['PASS', 'FAIL', 'INDETERMINATE', 'NOT_RUN'] as const;
export type LivenessStatus = (typeof LIVENESS_STATUSES)[number];
export const livenessStatusSchema = z.enum(LIVENESS_STATUSES);

export const CONSENT_STATUSES = ['NOT_GRANTED', 'GRANTED', 'WITHDRAWN'] as const;
export type ConsentStatus = (typeof CONSENT_STATUSES)[number];
export const consentStatusSchema = z.enum(CONSENT_STATUSES);

export type StatusDomainMap = {
  accountStatus: AccountStatus;
  membershipStatus: MembershipStatus;
  bookingStatus: BookingStatus;
  solverJobStatus: SolverJobStatus;
  solverResultStatus: SolverResultStatus;
  gymAttendanceStatus: GymAttendanceStatus;
  sessionAttendanceStatus: SessionAttendanceStatus;
  recognitionStatus: RecognitionStatus;
  livenessStatus: LivenessStatus;
  consentStatus: ConsentStatus;
};

export type StatusDomain = keyof StatusDomainMap;

// ==================== BẢNG CHUYỂN TRẠNG THÁI TƯỜNG MINH ====================

const ACCOUNT_TRANSITIONS: Record<AccountStatus, readonly AccountStatus[]> = {
  ACTIVE: ['SUSPENDED', 'CLOSED'],
  SUSPENDED: ['ACTIVE', 'CLOSED'],
  CLOSED: [],
};

const MEMBERSHIP_TRANSITIONS: Record<MembershipStatus, readonly MembershipStatus[]> = {
  PENDING: ['ACTIVE', 'TERMINATED'],
  ACTIVE: ['EXPIRED', 'FROZEN', 'SUSPENDED', 'TERMINATED'],
  FROZEN: ['ACTIVE', 'EXPIRED', 'TERMINATED'],
  EXPIRED: ['ACTIVE', 'TERMINATED'],
  SUSPENDED: ['ACTIVE', 'TERMINATED'],
  TERMINATED: [],
};

const BOOKING_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  REQUESTED: ['PROPOSED', 'WAITLISTED', 'CANCELLED'],
  WAITLISTED: ['PROPOSED', 'CANCELLED'],
  PROPOSED: ['CONFIRMED', 'EXPIRED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'NO_SHOW', 'RESCHEDULE_PENDING'],
  RESCHEDULE_PENDING: ['CONFIRMED', 'CANCELLED'],
  CHECKED_IN: ['IN_PROGRESS', 'NO_SHOW'],
  IN_PROGRESS: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
  EXPIRED: [],
  NO_SHOW: [],
};

const SOLVER_JOB_TRANSITIONS: Record<SolverJobStatus, readonly SolverJobStatus[]> = {
  QUEUED: ['RUNNING', 'CANCELLED', 'FAILED'],
  RUNNING: ['COMPLETED', 'FAILED', 'CANCELLED'],
  COMPLETED: [],
  FAILED: [],
  CANCELLED: [],
};

const CONSENT_TRANSITIONS: Record<ConsentStatus, readonly ConsentStatus[]> = {
  NOT_GRANTED: ['GRANTED'],
  GRANTED: ['WITHDRAWN'],
  WITHDRAWN: ['GRANTED'],
};

const GYM_ATTENDANCE_TRANSITIONS: Record<GymAttendanceStatus, readonly GymAttendanceStatus[]> = {
  CHECKED_IN: ['CHECKED_OUT', 'OPEN_MISSING_CHECKOUT'],
  OPEN_MISSING_CHECKOUT: ['CHECKED_OUT'],
  CHECKED_OUT: [],
  DENIED: [],
};

const SESSION_ATTENDANCE_TRANSITIONS: Record<
  SessionAttendanceStatus,
  readonly SessionAttendanceStatus[]
> = {
  PENDING_VERIFICATION: ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'],
  PRESENT: ['EXCUSED'],
  LATE: ['PRESENT', 'EXCUSED'],
  ABSENT: ['EXCUSED', 'PRESENT'],
  EXCUSED: [],
};

export function canTransitionAccountStatus(from: AccountStatus, to: AccountStatus): boolean {
  return ACCOUNT_TRANSITIONS[from].includes(to);
}

export function canTransitionMembershipStatus(
  from: MembershipStatus,
  to: MembershipStatus,
): boolean {
  return MEMBERSHIP_TRANSITIONS[from].includes(to);
}

export function canTransitionBookingStatus(from: BookingStatus, to: BookingStatus): boolean {
  return BOOKING_TRANSITIONS[from].includes(to);
}

export function canTransitionSolverJobStatus(from: SolverJobStatus, to: SolverJobStatus): boolean {
  return SOLVER_JOB_TRANSITIONS[from].includes(to);
}

export function canTransitionConsentStatus(from: ConsentStatus, to: ConsentStatus): boolean {
  return CONSENT_TRANSITIONS[from].includes(to);
}

export function canTransitionGymAttendanceStatus(
  from: GymAttendanceStatus,
  to: GymAttendanceStatus,
): boolean {
  return GYM_ATTENDANCE_TRANSITIONS[from].includes(to);
}

export function canTransitionSessionAttendanceStatus(
  from: SessionAttendanceStatus,
  to: SessionAttendanceStatus,
): boolean {
  return SESSION_ATTENDANCE_TRANSITIONS[from].includes(to);
}

export class InvalidStateTransitionError extends Error {
  readonly domain: string;
  readonly from: string;
  readonly to: string;

  constructor(domain: string, from: string, to: string) {
    super(`Chuyển trạng thái không hợp lệ ở miền ${domain}: ${from} -> ${to}`);
    this.name = 'InvalidStateTransitionError';
    this.domain = domain;
    this.from = from;
    this.to = to;
  }
}

export function assertValidBookingTransition(from: BookingStatus, to: BookingStatus): void {
  if (!canTransitionBookingStatus(from, to)) {
    throw new InvalidStateTransitionError('bookingStatus', from, to);
  }
}

export function assertValidMembershipTransition(
  from: MembershipStatus,
  to: MembershipStatus,
): void {
  if (!canTransitionMembershipStatus(from, to)) {
    throw new InvalidStateTransitionError('membershipStatus', from, to);
  }
}
