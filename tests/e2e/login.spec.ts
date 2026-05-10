import { test, expect } from '@playwright/test';

test.describe('登录关键路径', () => {
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
  });

  test('未登录直访 /users → 跳 /login → 登录成功 → 看到用户列表', async ({ page }) => {
    await page.goto('/users');
    await expect(page).toHaveURL(/\/login\?next=%2Fusers/);
    await expect(page.getByRole('heading', { name: '登录' })).toBeVisible();

    await page.getByLabel('邮箱').fill('alice@example.com');
    await page.getByLabel('密码').fill('password123');
    await page.getByRole('button', { name: /登录/ }).click();

    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByRole('cell', { name: 'Alice Wang' })).toBeVisible();
  });

  test('登录失败时显示错误提示且不跳转', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('邮箱').fill('alice@example.com');
    await page.getByLabel('密码').fill('wrongPass1');
    await page.getByRole('button', { name: /登录/ }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
