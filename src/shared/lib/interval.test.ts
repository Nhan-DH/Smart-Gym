import { describe, expect, it } from 'vitest';
import {
  coversFullInterval,
  formatCurrencyVND,
  formatTimeRangeVN,
  intervalDurationMinutes,
  intervalsOverlap,
  intervalsOverlapWithBuffer,
  isCrossMidnightInTimezone,
  isValidInterval,
} from './interval';

describe('Tiện ích khoảng nửa mở [start, end) và múi giờ Asia/Ho_Chi_Minh (TC-02, TC-33, BR-M-01)', () => {
  it('xác nhận tính hợp lệ start < end và từ chối start >= end', () => {
    expect(
      isValidInterval({
        start: '2026-12-14T10:00:00.000Z',
        end: '2026-12-14T11:00:00.000Z',
      }),
    ).toBe(true);
    expect(
      isValidInterval({
        start: '2026-12-14T11:00:00.000Z',
        end: '2026-12-14T11:00:00.000Z',
      }),
    ).toBe(false);
    expect(
      isValidInterval({
        start: '2026-12-14T12:00:00.000Z',
        end: '2026-12-14T11:00:00.000Z',
      }),
    ).toBe(false);
  });

  it('phát hiện đúng hai buổi chồng lấn và cho phép hai buổi chạm biên (TC-02)', () => {
    const slotA = { start: '2026-12-14T10:00:00.000Z', end: '2026-12-14T11:00:00.000Z' };
    const slotAdjacent = { start: '2026-12-14T11:00:00.000Z', end: '2026-12-14T12:00:00.000Z' };
    const slotOverlap = { start: '2026-12-14T10:30:00.000Z', end: '2026-12-14T11:30:00.000Z' };

    expect(intervalsOverlap(slotA, slotAdjacent)).toBe(false);
    expect(intervalsOverlap(slotA, slotOverlap)).toBe(true);
  });

  it('kiểm tra đúng thời gian nghỉ bắt buộc giữa hai buổi PT (HC-11, TC-07)', () => {
    const slotA = { start: '2026-12-14T10:00:00.000Z', end: '2026-12-14T11:00:00.000Z' };
    const slot10MinAfter = { start: '2026-12-14T11:10:00.000Z', end: '2026-12-14T12:10:00.000Z' };
    const slot15MinAfter = { start: '2026-12-14T11:15:00.000Z', end: '2026-12-14T12:15:00.000Z' };

    expect(intervalsOverlapWithBuffer(slotA, slot10MinAfter, 15)).toBe(true);
    expect(intervalsOverlapWithBuffer(slotA, slot15MinAfter, 15)).toBe(false);
  });

  it('tính đúng thời lượng, chồng lấn và hiển thị cho buổi tập vắt qua 00:00 giờ Việt Nam (TC-33)', () => {
    // 23:30 Asia/Ho_Chi_Minh = 16:30 UTC; 00:30 hôm sau = 17:30 UTC
    const crossMidnight = {
      start: '2026-12-14T16:30:00.000Z',
      end: '2026-12-14T17:30:00.000Z',
    };
    const afterMidnight = {
      start: '2026-12-14T17:00:00.000Z',
      end: '2026-12-14T18:00:00.000Z',
    };

    expect(intervalDurationMinutes(crossMidnight)).toBe(60);
    expect(isCrossMidnightInTimezone(crossMidnight, 'Asia/Ho_Chi_Minh')).toBe(true);
    expect(intervalsOverlap(crossMidnight, afterMidnight)).toBe(true);
    expect(formatTimeRangeVN(crossMidnight, 'Asia/Ho_Chi_Minh')).toContain('(+1 ngày)');
  });

  it('kiểm tra gói tập bao phủ trọn vẹn buổi tập (BR-M-01, TC-04)', () => {
    const subscription = { start: '2026-12-01T00:00:00.000Z', end: '2026-12-14T11:30:00.000Z' };
    const sessionInside = { start: '2026-12-14T10:00:00.000Z', end: '2026-12-14T11:00:00.000Z' };
    const sessionExpiresMidway = {
      start: '2026-12-14T11:00:00.000Z',
      end: '2026-12-14T12:00:00.000Z',
    };

    expect(coversFullInterval(subscription, sessionInside)).toBe(true);
    expect(coversFullInterval(subscription, sessionExpiresMidway)).toBe(false);
    expect(formatCurrencyVND(4800000)).toContain('4.800.000');
  });
});
