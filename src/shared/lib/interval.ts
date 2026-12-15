import { DEFAULT_TIMEZONE } from './env';

export interface TimeInterval {
  readonly start: string | Date;
  readonly end: string | Date;
}

function toTimestamp(value: string | Date): number {
  const ms = value instanceof Date ? value.getTime() : Date.parse(value);
  if (Number.isNaN(ms)) {
    throw new RangeError(`Thời điểm ISO-8601 không hợp lệ: ${String(value)}`);
  }
  return ms;
}

/**
 * Kiểm tra tính hợp lệ của khoảng thời gian nửa mở [start, end): bắt buộc start < end.
 */
export function isValidInterval(interval: TimeInterval): boolean {
  try {
    return toTimestamp(interval.start) < toTimestamp(interval.end);
  } catch {
    return false;
  }
}

/**
 * Kiểm tra chồng lấn giữa hai khoảng nửa mở [a.start, a.end) và [b.start, b.end).
 * Hai buổi chạm biên (ví dụ 17:00-18:00 và 18:00-19:00) KHÔNG chồng lấn.
 * Xử lý chính xác cả khung giờ vắt qua 00:00 (TC-02, TC-33).
 */
export function intervalsOverlap(a: TimeInterval, b: TimeInterval): boolean {
  const aStart = toTimestamp(a.start);
  const aEnd = toTimestamp(a.end);
  const bStart = toTimestamp(b.start);
  const bEnd = toTimestamp(b.end);

  if (aStart >= aEnd || bStart >= bEnd) {
    throw new RangeError('Khoảng thời gian nửa mở [start, end) bắt buộc thỏa mãn start < end.');
  }

  return aStart < bEnd && bStart < aEnd;
}

/**
 * Kiểm tra xung đột có tính thêm thời gian nghỉ/di chuyển bắt buộc giữa hai buổi (HC-11, HC-16, HC-19).
 */
export function intervalsOverlapWithBuffer(
  a: TimeInterval,
  b: TimeInterval,
  bufferMinutes: number,
): boolean {
  if (bufferMinutes < 0) {
    throw new RangeError('bufferMinutes phải lớn hơn hoặc bằng 0.');
  }
  const bufferMs = bufferMinutes * 60_000;
  const aStart = toTimestamp(a.start);
  const aEnd = toTimestamp(a.end);
  const bStart = toTimestamp(b.start);
  const bEnd = toTimestamp(b.end);

  if (aStart >= aEnd || bStart >= bEnd) {
    throw new RangeError('Khoảng thời gian nửa mở [start, end) bắt buộc thỏa mãn start < end.');
  }

  return aStart < bEnd + bufferMs && bStart < aEnd + bufferMs;
}

/**
 * Tính thời lượng buổi tập theo phút (hỗ trợ chính xác buổi vắt qua 00:00 — TC-33).
 */
export function intervalDurationMinutes(interval: TimeInterval): number {
  const start = toTimestamp(interval.start);
  const end = toTimestamp(interval.end);
  if (start >= end) {
    throw new RangeError('Khoảng thời gian nửa mở [start, end) bắt buộc thỏa mãn start < end.');
  }
  return Math.round((end - start) / 60_000);
}

/**
 * Kiểm tra khoảng hiệu lực gói tập `outer` có bao phủ trọn vẹn buổi tập `inner` hay không (BR-M-01, TC-04).
 */
export function coversFullInterval(outer: TimeInterval, inner: TimeInterval): boolean {
  const outerStart = toTimestamp(outer.start);
  const outerEnd = toTimestamp(outer.end);
  const innerStart = toTimestamp(inner.start);
  const innerEnd = toTimestamp(inner.end);

  if (outerStart >= outerEnd || innerStart >= innerEnd) {
    return false;
  }

  return outerStart <= innerStart && innerEnd <= outerEnd;
}

function getDateKeyInZone(value: string | Date, timeZone: string): string {
  const date = value instanceof Date ? value : new Date(toTimestamp(value));
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * Kiểm tra khoảng thời gian nửa mở [start, end) có vắt qua mốc 00:00 tại múi giờ chỉ định hay không (TC-33).
 * Lưu ý: kết thúc đúng 00:00 hôm sau (ví dụ 23:00-00:00) được tính bằng end - 1ms nên cùng ngày bắt đầu.
 */
export function isCrossMidnightInTimezone(
  interval: TimeInterval,
  timeZone: string = DEFAULT_TIMEZONE,
): boolean {
  const startMs = toTimestamp(interval.start);
  const endMs = toTimestamp(interval.end);
  if (startMs >= endMs) {
    return false;
  }
  const startDay = getDateKeyInZone(new Date(startMs), timeZone);
  const lastIncludedDay = getDateKeyInZone(new Date(endMs - 1), timeZone);
  return startDay !== lastIncludedDay;
}

export function formatDateTimeVN(
  value: string | Date,
  timeZone: string = DEFAULT_TIMEZONE,
): string {
  const date = value instanceof Date ? value : new Date(toTimestamp(value));
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDateVN(value: string | Date, timeZone: string = DEFAULT_TIMEZONE): string {
  const date = value instanceof Date ? value : new Date(toTimestamp(value));
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatTimeRangeVN(
  interval: TimeInterval,
  timeZone: string = DEFAULT_TIMEZONE,
): string {
  const start =
    interval.start instanceof Date ? interval.start : new Date(toTimestamp(interval.start));
  const end = interval.end instanceof Date ? interval.end : new Date(toTimestamp(interval.end));
  const timeFmt = new Intl.DateTimeFormat('vi-VN', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const suffix = isCrossMidnightInTimezone(interval, timeZone) ? ' (+1 ngày)' : '';
  return `${timeFmt.format(start)}–${timeFmt.format(end)}${suffix}`;
}

export function formatCurrencyVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}
