import { describe, expect, it } from 'vitest';
import {
  InvalidStateTransitionError,
  assertValidBookingTransition,
  assertValidMembershipTransition,
  canTransitionAccountStatus,
  canTransitionBookingStatus,
  canTransitionConsentStatus,
  canTransitionMembershipStatus,
  canTransitionSolverJobStatus,
} from './status';

describe('Bộ kiểm định chuyển trạng thái tường minh cho 10 miền trạng thái', () => {
  it('cho phép các bước chuyển vòng đời bookingStatus hợp lệ và từ chối nhảy cóc trái quy tắc', () => {
    expect(canTransitionBookingStatus('REQUESTED', 'PROPOSED')).toBe(true);
    expect(canTransitionBookingStatus('PROPOSED', 'CONFIRMED')).toBe(true);
    expect(canTransitionBookingStatus('CONFIRMED', 'CHECKED_IN')).toBe(true);
    expect(canTransitionBookingStatus('CHECKED_IN', 'IN_PROGRESS')).toBe(true);
    expect(canTransitionBookingStatus('IN_PROGRESS', 'COMPLETED')).toBe(true);

    // Nghiêm cấm nhảy cóc hoặc hồi sinh trạng thái kết thúc
    expect(canTransitionBookingStatus('REQUESTED', 'COMPLETED')).toBe(false);
    expect(canTransitionBookingStatus('CANCELLED', 'CONFIRMED')).toBe(false);
    expect(canTransitionBookingStatus('COMPLETED', 'CANCELLED')).toBe(false);
    expect(canTransitionBookingStatus('EXPIRED', 'CONFIRMED')).toBe(false);

    expect(() => {
      assertValidBookingTransition('COMPLETED', 'CANCELLED');
    }).toThrow(InvalidStateTransitionError);
  });

  it('kiểm soát đúng vòng đời membershipStatus (BR-M-07, BR-M-08)', () => {
    expect(canTransitionMembershipStatus('PENDING', 'ACTIVE')).toBe(true);
    expect(canTransitionMembershipStatus('ACTIVE', 'FROZEN')).toBe(true);
    expect(canTransitionMembershipStatus('FROZEN', 'ACTIVE')).toBe(true);
    expect(canTransitionMembershipStatus('TERMINATED', 'ACTIVE')).toBe(false);

    expect(() => {
      assertValidMembershipTransition('TERMINATED', 'ACTIVE');
    }).toThrow(InvalidStateTransitionError);
  });

  it('kiểm soát đúng vòng đời accountStatus, solverJobStatus và consentStatus', () => {
    expect(canTransitionAccountStatus('ACTIVE', 'SUSPENDED')).toBe(true);
    expect(canTransitionAccountStatus('CLOSED', 'ACTIVE')).toBe(false);

    expect(canTransitionSolverJobStatus('QUEUED', 'RUNNING')).toBe(true);
    expect(canTransitionSolverJobStatus('COMPLETED', 'RUNNING')).toBe(false);

    expect(canTransitionConsentStatus('NOT_GRANTED', 'GRANTED')).toBe(true);
    expect(canTransitionConsentStatus('GRANTED', 'WITHDRAWN')).toBe(true);
    expect(canTransitionConsentStatus('NOT_GRANTED', 'WITHDRAWN')).toBe(false);
  });
});
