export const MOCK_SCENARIO_IDS = [
  'NORMAL_OPERATION',
  'EMPTY_STATE',
  'SLOW_NETWORK',
  'NETWORK_FAILURE',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'EXPIRED_MEMBERSHIP',
  'INSUFFICIENT_CREDITS',
  'TRAINER_UNAVAILABLE',
  'SCHEDULE_CONFLICT',
  'FULL_CLASS',
  'HOLD_EXPIRED',
  'DUPLICATE_REQUEST',
  'PARTIAL_OPTIMIZATION',
  'INFEASIBLE_OPTIMIZATION',
  'SOLVER_TIMEOUT_UNKNOWN',
  'STALE_OPTIMIZATION_VERSION',
  'FACE_MISMATCH',
  'LIVENESS_FAILURE',
  'CAMERA_UNAVAILABLE',
  'DUPLICATE_CHECK_IN',
  'GYM_CAPACITY_EXCEEDED',
  'CONSENT_WITHDRAWN',
] as const;

export type MockScenarioId = (typeof MOCK_SCENARIO_IDS)[number];

export const DEFAULT_MOCK_SCENARIO: MockScenarioId = 'NORMAL_OPERATION';

export interface MockScenarioOption {
  readonly id: MockScenarioId;
  readonly label: string;
  readonly category: 'Chung' | 'Nghiệp vụ' | 'Tối ưu lịch' | 'Sinh trắc & Điểm danh';
}

export const MOCK_SCENARIO_OPTIONS: readonly MockScenarioOption[] = [
  { id: 'NORMAL_OPERATION', label: 'Vận hành bình thường', category: 'Chung' },
  { id: 'EMPTY_STATE', label: 'Danh sách rỗng (EmptyState)', category: 'Chung' },
  { id: 'SLOW_NETWORK', label: 'Mạng chậm (3000ms)', category: 'Chung' },
  { id: 'NETWORK_FAILURE', label: 'Lỗi mạng / 500 Internal Error', category: 'Chung' },
  { id: 'UNAUTHORIZED', label: 'Hết phiên đăng nhập (401)', category: 'Chung' },
  { id: 'FORBIDDEN', label: 'Vượt quyền truy cập (403 — TC-30)', category: 'Chung' },
  { id: 'EXPIRED_MEMBERSHIP', label: 'Gói tập hết hạn (TC-04, TC-21)', category: 'Nghiệp vụ' },
  { id: 'INSUFFICIENT_CREDITS', label: 'Hết lượt PT khả dụng (TC-03)', category: 'Nghiệp vụ' },
  { id: 'TRAINER_UNAVAILABLE', label: 'HLV nghỉ phép / ngoài ca (TC-05)', category: 'Nghiệp vụ' },
  { id: 'SCHEDULE_CONFLICT', label: 'Trùng khung giờ 409 (TC-01, TC-02)', category: 'Nghiệp vụ' },
  { id: 'FULL_CLASS', label: 'Lớp nhóm đã đầy 20/20 (TC-13, TC-14)', category: 'Nghiệp vụ' },
  { id: 'HOLD_EXPIRED', label: 'Hết hạn giữ chỗ 409 (TC-39)', category: 'Nghiệp vụ' },
  {
    id: 'DUPLICATE_REQUEST',
    label: 'Yêu cầu trùng Idempotency-Key (TC-15)',
    category: 'Nghiệp vụ',
  },
  {
    id: 'PARTIAL_OPTIMIZATION',
    label: 'Xếp lịch một phần 2/3 buổi (TC-08)',
    category: 'Tối ưu lịch',
  },
  {
    id: 'INFEASIBLE_OPTIMIZATION',
    label: 'Mô hình vô nghiệm (INFEASIBLE)',
    category: 'Tối ưu lịch',
  },
  {
    id: 'SOLVER_TIMEOUT_UNKNOWN',
    label: 'Solver hết giờ (UNKNOWN — TC-09)',
    category: 'Tối ưu lịch',
  },
  {
    id: 'STALE_OPTIMIZATION_VERSION',
    label: 'Snapshot lịch cũ 409 (TC-17)',
    category: 'Tối ưu lịch',
  },
  { id: 'FACE_MISMATCH', label: 'Không khớp khuôn mặt (TC-19)', category: 'Sinh trắc & Điểm danh' },
  {
    id: 'LIVENESS_FAILURE',
    label: 'Lỗi chống giả mạo Liveness (TC-20)',
    category: 'Sinh trắc & Điểm danh',
  },
  {
    id: 'CAMERA_UNAVAILABLE',
    label: 'Camera / dịch vụ nhận diện lỗi (TC-24)',
    category: 'Sinh trắc & Điểm danh',
  },
  {
    id: 'DUPLICATE_CHECK_IN',
    label: 'Quét check-in lặp 409 (TC-22)',
    category: 'Sinh trắc & Điểm danh',
  },
  {
    id: 'GYM_CAPACITY_EXCEEDED',
    label: 'Phòng gym đạt tối đa sức chứa 80/80 (TC-40)',
    category: 'Sinh trắc & Điểm danh',
  },
  {
    id: 'CONSENT_WITHDRAWN',
    label: 'Hội viên đã rút đồng ý sinh trắc học (TC-29)',
    category: 'Sinh trắc & Điểm danh',
  },
];
