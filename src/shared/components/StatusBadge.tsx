import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  Lock,
  PlayCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Snowflake,
  UserCheck,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { getStatusLabel } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import type { StatusDomain, StatusDomainMap } from '@/shared/lib/status';

type SemanticTone = 'success' | 'info' | 'warning' | 'danger' | 'locked';

interface StatusVisual {
  readonly tone: SemanticTone;
  readonly Icon: LucideIcon;
}

const TONE_CLASSES: Record<SemanticTone, string> = {
  success: 'bg-status-success-bg text-status-success-fg border-status-success-border',
  info: 'bg-status-info-bg text-status-info-fg border-status-info-border',
  warning: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
  danger: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
  locked: 'bg-status-locked-bg text-status-locked-fg border-status-locked-border',
};

const VISUAL_MAP: {
  [D in StatusDomain]: Record<StatusDomainMap[D], StatusVisual>;
} = {
  accountStatus: {
    ACTIVE: { tone: 'success', Icon: CheckCircle2 },
    SUSPENDED: { tone: 'danger', Icon: Ban },
    CLOSED: { tone: 'locked', Icon: Lock },
  },
  membershipStatus: {
    PENDING: { tone: 'warning', Icon: Clock },
    ACTIVE: { tone: 'success', Icon: CheckCircle2 },
    EXPIRED: { tone: 'danger', Icon: XCircle },
    FROZEN: { tone: 'warning', Icon: Snowflake },
    SUSPENDED: { tone: 'danger', Icon: Ban },
    TERMINATED: { tone: 'danger', Icon: XCircle },
  },
  bookingStatus: {
    REQUESTED: { tone: 'info', Icon: Clock },
    PROPOSED: { tone: 'info', Icon: HelpCircle },
    WAITLISTED: { tone: 'warning', Icon: Clock },
    CONFIRMED: { tone: 'success', Icon: CheckCircle2 },
    CHECKED_IN: { tone: 'info', Icon: UserCheck },
    IN_PROGRESS: { tone: 'info', Icon: PlayCircle },
    COMPLETED: { tone: 'success', Icon: CheckCircle2 },
    CANCELLED: { tone: 'danger', Icon: XCircle },
    EXPIRED: { tone: 'danger', Icon: AlertCircle },
    NO_SHOW: { tone: 'danger', Icon: Ban },
    RESCHEDULE_PENDING: { tone: 'warning', Icon: RefreshCw },
  },
  solverJobStatus: {
    QUEUED: { tone: 'info', Icon: Clock },
    RUNNING: { tone: 'info', Icon: Loader2 },
    COMPLETED: { tone: 'success', Icon: CheckCircle2 },
    FAILED: { tone: 'danger', Icon: XCircle },
    CANCELLED: { tone: 'locked', Icon: Ban },
  },
  solverResultStatus: {
    OPTIMAL: { tone: 'success', Icon: CheckCircle2 },
    FEASIBLE: { tone: 'info', Icon: CheckCircle2 },
    INFEASIBLE: { tone: 'danger', Icon: XCircle },
    UNKNOWN: { tone: 'warning', Icon: AlertTriangle },
    MODEL_INVALID: { tone: 'danger', Icon: AlertCircle },
  },
  gymAttendanceStatus: {
    CHECKED_IN: { tone: 'info', Icon: UserCheck },
    CHECKED_OUT: { tone: 'success', Icon: CheckCircle2 },
    OPEN_MISSING_CHECKOUT: { tone: 'warning', Icon: AlertTriangle },
    DENIED: { tone: 'danger', Icon: Ban },
  },
  sessionAttendanceStatus: {
    PRESENT: { tone: 'success', Icon: CheckCircle2 },
    LATE: { tone: 'warning', Icon: Clock },
    ABSENT: { tone: 'danger', Icon: XCircle },
    EXCUSED: { tone: 'locked', Icon: ShieldCheck },
    PENDING_VERIFICATION: { tone: 'warning', Icon: HelpCircle },
  },
  recognitionStatus: {
    VERIFIED: { tone: 'success', Icon: ShieldCheck },
    AMBIGUOUS: { tone: 'warning', Icon: AlertTriangle },
    MISMATCH: { tone: 'danger', Icon: ShieldAlert },
    NO_FACE: { tone: 'warning', Icon: AlertCircle },
    MULTIPLE_FACES: { tone: 'warning', Icon: AlertTriangle },
    POOR_QUALITY: { tone: 'warning', Icon: AlertCircle },
    SERVICE_UNAVAILABLE: { tone: 'danger', Icon: XCircle },
  },
  livenessStatus: {
    PASS: { tone: 'success', Icon: ShieldCheck },
    FAIL: { tone: 'danger', Icon: ShieldAlert },
    INDETERMINATE: { tone: 'warning', Icon: HelpCircle },
    NOT_RUN: { tone: 'locked', Icon: ShieldOff },
  },
  consentStatus: {
    NOT_GRANTED: { tone: 'warning', Icon: ShieldOff },
    GRANTED: { tone: 'success', Icon: ShieldCheck },
    WITHDRAWN: { tone: 'danger', Icon: Ban },
  },
};

export interface StatusBadgeProps<D extends StatusDomain> {
  readonly domain: D;
  readonly value: StatusDomainMap[D];
  readonly className?: string;
}

/**
 * Huy hiệu trạng thái đạt chuẩn WCAG 1.4.1: luôn kết hợp màu ngữ nghĩa + biểu tượng Lucide (1.75px) + nhãn tiếng Việt.
 */
export function StatusBadge<D extends StatusDomain>({
  domain,
  value,
  className,
}: StatusBadgeProps<D>) {
  const visual = VISUAL_MAP[domain][value];
  const Icon = visual.Icon;
  const label = getStatusLabel(domain, value);

  return (
    <span
      data-status-domain={domain}
      data-status-value={value}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-[1.45]',
        TONE_CLASSES[visual.tone],
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
