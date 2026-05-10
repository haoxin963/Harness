import { test, expect } from '@playwright/test';

test.describe('用户管理 - 列表页', () => {
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
    // 先登录
    await page.goto('/login');
    await page.getByLabel('邮箱').fill('alice@example.com');
    await page.getByLabel('密码').fill('password123');
    await page.getByRole('button', { name: /登录/ }).click();
    await expect(page).toHaveURL(/\/users$/);
  });

  test('页面加载后展示用户行', async ({ page }) => {
    await expect(page.getByRole('heading', { name: '用户列表' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Alice Wang' })).toBeVisible();
  });

  test('搜索框过滤用户', async ({ page }) => {
    await page.getByLabel('搜索用户').fill('carol');
    await expect(page.getByRole('cell', { name: 'Carol Liu' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Alice Wang' })).toHaveCount(0);
  });

  test('点击详情进入用户详情页', async ({ page }) => {
    await page.getByRole('link', { name: '详情' }).first().click();
    await expect(page).toHaveURL(/\/users\/u_/);
    // 用户详情页的 h2 标题显示用户名
    await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
  });
});
