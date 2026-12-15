export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  members: {
    all: () => ['members'] as const,
    list: (filters: Record<string, unknown>) => ['members', 'list', filters] as const,
    detail: (memberId: string) => ['members', 'detail', memberId] as const,
    preferences: (memberId: string) => ['members', 'preferences', memberId] as const,
    availabilities: (memberId: string) => ['members', 'availabilities', memberId] as const,
  },
  trainers: {
    all: () => ['trainers'] as const,
    list: (filters: Record<string, unknown>) => ['trainers', 'list', filters] as const,
    detail: (trainerId: string) => ['trainers', 'detail', trainerId] as const,
    shifts: (trainerId: string) => ['trainers', 'shifts', trainerId] as const,
    leaves: (trainerId: string) => ['trainers', 'leaves', trainerId] as const,
    workload: (trainerId: string, weekStart?: string) =>
      ['trainers', 'workload', trainerId, weekStart ?? 'current'] as const,
  },
  memberships: {
    plans: () => ['membership-plans'] as const,
    subscriptions: (filters: Record<string, unknown>) => ['subscriptions', filters] as const,
  },
  resources: {
    rooms: (branchId?: string) => ['rooms', branchId ?? 'all'] as const,
    equipment: (branchId?: string) => ['equipment', branchId ?? 'all'] as const,
    unavailability: (filters: Record<string, unknown>) =>
      ['resources', 'unavailability', filters] as const,
  },
  scheduling: {
    requests: (filters: Record<string, unknown>) => ['scheduling', 'requests', filters] as const,
    runs: (filters: Record<string, unknown>) => ['optimization', 'runs', filters] as const,
    runDetail: (runId: string) => ['optimization', 'run', runId] as const,
    proposals: (runId: string) => ['optimization', 'proposals', runId] as const,
  },
  bookings: {
    all: () => ['bookings'] as const,
    list: (filters: Record<string, unknown>) => ['bookings', 'list', filters] as const,
    detail: (bookingId: string) => ['bookings', 'detail', bookingId] as const,
  },
  waitlist: {
    list: (filters: Record<string, unknown>) => ['waitlist', filters] as const,
  },
  biometrics: {
    consent: (memberId?: string) => ['biometrics', 'consent', memberId ?? 'self'] as const,
    enrollments: (memberId?: string) => ['biometrics', 'enrollments', memberId ?? 'self'] as const,
  },
  attendance: {
    gym: (filters: Record<string, unknown>) => ['attendance', 'gym', filters] as const,
    sessions: (filters: Record<string, unknown>) => ['attendance', 'sessions', filters] as const,
    disputes: (filters: Record<string, unknown>) => ['attendance', 'disputes', filters] as const,
  },
  system: {
    notifications: (filters: Record<string, unknown>) => ['notifications', filters] as const,
    dashboard: (branchId?: string, weekStart?: string) =>
      ['dashboard', 'summary', branchId ?? 'default', weekStart ?? 'current'] as const,
    auditLogs: (filters: Record<string, unknown>) => ['audit-logs', filters] as const,
    settings: () => ['settings', 'scheduling'] as const,
  },
} as const;
