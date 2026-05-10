import { test, expect } from '@playwright/test';

test.describe('修改密码关键路径', () => {
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    // 登录
    await page.getByLabel('邮箱').fill('alice@example.com');
    await page.getByLabel('密码').fill('password123');
    await page.getByRole('button', { name: /登录/ }).click();
    await expect(page).toHaveURL(/\/users$/);
    // 等待用户列表加载完成
    await expect(page.getByRole('cell', { name: 'Alice Wang' })).toBeVisible();
  });

  test('登录用户修改密码成功 → 显示成功提示', async ({ page }) => {
    // 使用链接导航而非 goto，避免页面刷新导致状态丢失
    await page.getByRole('link', { name: '修改密码' }).click();
    await expect(page).toHaveURL(/\/settings\/password/);
    await expect(page.getByRole('heading', { name: '修改密码' })).toBeVisible();

    await page.getByLabel('当前密码').fill('password123');
    await page.getByLabel('新密码', { exact: true }).fill('newpassword123');
    await page.getByLabel('确认新密码').fill('newpassword123');
    await page.getByRole('button', { name: /修改密码/ }).click();

    await expect(page.getByRole('status')).toContainText('密码修改成功');
  });

  test('当前密码错误时显示错误提示', async ({ page }) => {
    await page.getByRole('link', { name: '修改密码' }).click();
    await expect(page).toHaveURL(/\/settings\/password/);
    await expect(page.getByRole('heading', { name: '修改密码' })).toBeVisible();

    await page.getByLabel('当前密码').fill('wrongpassword');
    await page.getByLabel('新密码', { exact: true }).fill('newpassword123');
    await page.getByLabel('确认新密码').fill('newpassword123');
    await page.getByRole('button', { name: /修改密码/ }).click();

    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('从 UserBadge 跳转到修改密码页', async ({ page }) => {
    await expect(page.getByRole('link', { name: '修改密码' })).toBeVisible();
    await page.getByRole('link', { name: '修改密码' }).click();
    await expect(page).toHaveURL(/\/settings\/password/);
    await expect(page.getByRole('heading', { name: '修改密码' })).toBeVisible();
  });
});

test.describe('未登录访问修改密码页', () => {
  test('未登录用户访问 /settings/password 跳转到登录页', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login');
    await page.evaluate(() => window.localStorage.clear());
    await page.goto('/settings/password');
    await expect(page).toHaveURL(/\/login/);
  });
});
