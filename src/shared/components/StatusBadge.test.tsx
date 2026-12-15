import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge — đủ 10 miền trạng thái với nhãn tiếng Việt & biểu tượng Lucide', () => {
  it('hiển thị đầy đủ cả 10 miền trạng thái kèm SVG icon và văn bản tiếng Việt', () => {
    const { container } = renderWithProviders(
      <div>
        <StatusBadge domain="accountStatus" value="ACTIVE" />
        <StatusBadge domain="membershipStatus" value="FROZEN" />
        <StatusBadge domain="bookingStatus" value="PROPOSED" />
        <StatusBadge domain="solverJobStatus" value="RUNNING" />
        <StatusBadge domain="solverResultStatus" value="UNKNOWN" />
        <StatusBadge domain="gymAttendanceStatus" value="OPEN_MISSING_CHECKOUT" />
        <StatusBadge domain="sessionAttendanceStatus" value="LATE" />
        <StatusBadge domain="recognitionStatus" value="AMBIGUOUS" />
        <StatusBadge domain="livenessStatus" value="FAIL" />
        <StatusBadge domain="consentStatus" value="WITHDRAWN" />
      </div>,
    );

    expect(screen.getByText('Đang hoạt động')).toBeInTheDocument();
    expect(screen.getByText('Đang bảo lưu')).toBeInTheDocument();
    expect(screen.getByText('Đang đề xuất giữ chỗ')).toBeInTheDocument();
    expect(screen.getByText('Đang tối ưu hóa')).toBeInTheDocument();
    expect(screen.getByText('Chưa tìm được nghiệm — Hết giờ')).toBeInTheDocument();
    expect(screen.getByText('Thiếu lượt check-out')).toBeInTheDocument();
    expect(screen.getByText('Đến muộn')).toBeInTheDocument();
    expect(screen.getByText('Cần xác minh bổ sung')).toBeInTheDocument();
    expect(screen.getByText('Cảnh báo giả mạo')).toBeInTheDocument();
    expect(screen.getByText('Đã rút đồng ý')).toBeInTheDocument();

    // Mỗi badge bắt buộc có 1 SVG icon aria-hidden="true" (WCAG 1.4.1 không phụ thuộc màu sắc đơn thuần)
    expect(container.querySelectorAll('svg[aria-hidden="true"]').length).toBe(10);
  });
});
