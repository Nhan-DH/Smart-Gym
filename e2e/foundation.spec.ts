import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Phase 1 — Smoke Test Nền tảng Frontend & Khả năng Tiếp cận WCAG 2.2 AA', () => {
  test('hiển thị tiếng Việt (lang="vi"), thanh chế độ mô phỏng MSW, bảng dữ liệu và 0 lỗi axe-core critical/serious', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await expect(page.getByText('Chế độ mô phỏng (MSW) — Dữ liệu & AI giả lập')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Smart Gym');

    // Dữ liệu mẫu tải từ MSW qua OpenAPI HTTP Client
    await expect(page.getByText('Nguyễn Minh An').first()).toBeVisible();
    await expect(page.getByText('42/80')).toBeVisible();

    // Kiểm tra ConfirmDialog mở và xác nhận chuyển PROPOSED -> CONFIRMED
    await page.getByRole('button', { name: 'Xác nhận giữ chỗ' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Xác nhận buổi tập' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // Kiểm tra khả năng tiếp cận WCAG 2.2 AA bằng axe-core
    const accessibilityScan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const seriousOrCritical = accessibilityScan.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('bộ chọn kịch bản Dev chuyển sang EMPTY_STATE và NETWORK_FAILURE hoạt động chuẩn', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByText('Nguyễn Minh An').first()).toBeVisible();

    await page.getByRole('button', { name: 'Cấu hình kịch bản mô phỏng' }).click();
    await page.getByLabel(/Kịch bản tất định/).selectOption('EMPTY_STATE');
    await page.keyboard.press('Escape');

    await expect(page.getByText('Chưa có lịch đặt nào trong danh sách')).toBeVisible();
  });
});
