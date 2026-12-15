import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, CalendarClock, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import {
  confirmBooking,
  fetchBookings,
  fetchDashboardSummary,
  type BookingSummary,
} from '@/shared/api/endpoints';
import { queryKeys } from '@/shared/api/query-keys';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/shared/components/DataTable';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { SimulationModeBanner } from '@/shared/components/SimulationModeBanner';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { viDictionary } from '@/shared/i18n';
import { formatDateVN, formatTimeRangeVN } from '@/shared/lib/interval';
import { Button } from '@/shared/ui/button';

export function FoundationPreviewPage() {
  const queryClient = useQueryClient();
  const [confirmTarget, setConfirmTarget] = useState<BookingSummary | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const dashboardQuery = useQuery({
    queryKey: queryKeys.system.dashboard(),
    queryFn: () => fetchDashboardSummary(),
  });

  const bookingsQuery = useQuery({
    queryKey: queryKeys.bookings.list({ page: 1, pageSize: 10 }),
    queryFn: () => fetchBookings({ page: 1, pageSize: 10 }),
  });

  const confirmMutation = useMutation({
    mutationFn: (booking: BookingSummary) =>
      confirmBooking(booking.id, booking.version, `confirm-${booking.id}-v${booking.version}`),
    onSuccess: async () => {
      setActionError(null);
      setConfirmTarget(null);
      await queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all() });
      await queryClient.invalidateQueries({ queryKey: queryKeys.system.dashboard() });
    },
    onError: (err: unknown) => {
      setActionError(err);
      setConfirmTarget(null);
    },
  });

  const columns: readonly DataTableColumn<BookingSummary>[] = [
    {
      id: 'id',
      header: 'Mã lịch',
      cell: (row) => <span className="font-mono text-xs tabular-nums">{row.id}</span>,
    },
    {
      id: 'member',
      header: 'Hội viên',
      cell: (row) => <span className="font-medium text-ink">{row.memberName}</span>,
    },
    {
      id: 'trainer',
      header: 'Huấn luyện viên',
      cell: (row) => (
        <span className="text-slate-body">{row.trainerName ?? 'Tự tập (Không PT)'}</span>
      ),
    },
    {
      id: 'slot',
      header: 'Khung giờ (Asia/Ho_Chi_Minh)',
      cell: (row) => (
        <span className="font-mono text-xs tabular-nums text-ink">
          {formatDateVN(row.startTime)} ·{' '}
          {formatTimeRangeVN({ start: row.startTime, end: row.endTime })}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (row) => <StatusBadge domain="bookingStatus" value={row.status} />,
    },
    {
      id: 'actions',
      header: 'Thao tác',
      align: 'right',
      cell: (row) =>
        row.status === 'PROPOSED' ? (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              setActionError(null);
              setConfirmTarget(row);
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Xác nhận giữ chỗ
          </Button>
        ) : (
          <span className="text-xs text-muted">—</span>
        ),
    },
  ];

  const summary = dashboardQuery.data;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-brand-hover focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {viDictionary.app.skipToContent}
      </a>

      <SimulationModeBanner />

      <header className="border-b border-border-default bg-surface">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-nav text-accent-signal">
              <Activity className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-ink">
                {viDictionary.app.brand} — Nền tảng Frontend Giai đoạn 1
              </h1>
              <p className="text-xs text-slate-body">
                Hệ thống Quản lý Phòng Gym Thông minh · Tối ưu xếp lịch đa ràng buộc & Điểm danh
                khuôn mặt
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge domain="solverResultStatus" value="FEASIBLE" />
            <StatusBadge domain="consentStatus" value="GRANTED" />
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto flex max-w-[1440px] flex-col gap-6 px-6 py-6">
        {actionError ? (
          <ErrorBanner
            error={actionError}
            onRetry={() => {
              setActionError(null);
            }}
          />
        ) : null}

        {dashboardQuery.isError ? (
          <ErrorBanner
            error={dashboardQuery.error}
            onRetry={() => {
              void dashboardQuery.refetch();
            }}
          />
        ) : null}

        <section aria-labelledby="kpi-heading">
          <h2 id="kpi-heading" className="mb-3 text-base font-semibold text-ink">
            Chỉ số vận hành tổng quan ({summary?.branchName ?? 'Đang tải chi nhánh…'})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border-default bg-surface p-5">
              <p className="text-[13px] font-medium text-slate-body">
                Công suất phòng gym hiện tại
              </p>
              <p className="mt-2 font-mono text-[28px] leading-[1.2] font-bold tabular-nums text-ink">
                {summary ? `${summary.currentOccupancy}/${summary.maxGymOccupancy}` : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-body">Kiểm soát ra vào theo sức chứa thực tế</p>
            </div>

            <div className="rounded-xl border border-border-default bg-surface p-5">
              <p className="text-[13px] font-medium text-slate-body">Tỷ lệ xếp lịch thành công</p>
              <p className="mt-2 font-mono text-[28px] leading-[1.2] font-bold tabular-nums text-status-success-fg">
                {summary ? `${summary.schedulingSuccessRate}%` : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-body">Mô phỏng CP-SAT (0 vi phạm cứng)</p>
            </div>

            <div className="rounded-xl border border-border-default bg-surface p-5">
              <p className="text-[13px] font-medium text-slate-body">Hiệu suất sử dụng tải HLV</p>
              <p className="mt-2 font-mono text-[28px] leading-[1.2] font-bold tabular-nums text-ink">
                {summary ? `${summary.trainerUtilizationRate}%` : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-body">Cân bằng tải trong giới hạn giờ làm</p>
            </div>

            <div className="rounded-xl border border-border-default bg-surface p-5">
              <p className="text-[13px] font-medium text-slate-body">
                Danh sách chờ đang hoạt động
              </p>
              <p className="mt-2 font-mono text-[28px] leading-[1.2] font-bold tabular-nums text-status-warning-fg">
                {summary ? summary.pendingWaitlistCount : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-body">Xếp hạng công bằng theo W/E/F/P</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="bookings-heading" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock
                className="h-5 w-5 text-brand-hover"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 id="bookings-heading" className="text-base font-semibold text-ink">
                Danh sách lịch đặt mẫu (Qua API Client chuẩn OpenAPI + MSW)
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-body">
              Tổng số: {bookingsQuery.data?.pagination.total ?? 0} bản ghi
            </span>
          </div>

          {bookingsQuery.isError ? (
            <ErrorBanner
              error={bookingsQuery.error}
              onRetry={() => {
                void bookingsQuery.refetch();
              }}
            />
          ) : (
            <DataTable
              columns={columns}
              data={bookingsQuery.data?.items ?? []}
              getRowKey={(row) => row.id}
              caption="Danh sách lịch đặt mẫu kiểm chứng API Client và MSW"
              isLoading={bookingsQuery.isLoading}
              emptyTitle="Chưa có lịch đặt nào trong danh sách"
              emptyDescription="Hãy chuyển kịch bản mô phỏng hoặc tạo mới yêu cầu xếp lịch ở Giai đoạn 4–5."
            />
          )}
        </section>

        <section
          aria-labelledby="status-domains-heading"
          className="rounded-xl border border-border-default bg-surface p-5"
        >
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-brand-hover"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2 id="status-domains-heading" className="text-base font-semibold text-ink">
              10 miền trạng thái tách biệt (WCAG 1.4.1 — Màu sắc + Biểu tượng + Nhãn tiếng Việt)
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge domain="accountStatus" value="ACTIVE" />
            <StatusBadge domain="membershipStatus" value="FROZEN" />
            <StatusBadge domain="bookingStatus" value="PROPOSED" />
            <StatusBadge domain="solverJobStatus" value="RUNNING" />
            <StatusBadge domain="solverResultStatus" value="UNKNOWN" />
            <StatusBadge domain="gymAttendanceStatus" value="CHECKED_IN" />
            <StatusBadge domain="sessionAttendanceStatus" value="LATE" />
            <StatusBadge domain="recognitionStatus" value="VERIFIED" />
            <StatusBadge domain="livenessStatus" value="FAIL" />
            <StatusBadge domain="consentStatus" value="WITHDRAWN" />
          </div>
        </section>
      </main>

      <ConfirmDialog
        open={confirmTarget !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setConfirmTarget(null);
        }}
        title="Xác nhận giữ chỗ buổi tập"
        description={
          confirmTarget
            ? `Xác nhận lịch đặt ${confirmTarget.id} cho hội viên ${confirmTarget.memberName}? Thao tác này gửi Idempotency-Key và kiểm tra version lạc quan (${confirmTarget.version}).`
            : ''
        }
        confirmLabel="Xác nhận buổi tập"
        isPending={confirmMutation.isPending}
        onConfirm={() => {
          if (confirmTarget) {
            confirmMutation.mutate(confirmTarget);
          }
        }}
      />
    </div>
  );
}
