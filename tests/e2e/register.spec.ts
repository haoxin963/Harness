import { test, expect } from '@playwright/test';

test.describe('注册关键路径', () => {
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
  });

  test('访客注册成功 → 自动登录 → 看到用户列表', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: '注册' })).toBeVisible();

    await page.getByLabel('姓名').fill('New Test User');
    await page.getByLabel('邮箱').fill('newtest@example.com');
    await page.getByLabel('密码').fill('password123');
    await page.getByRole('button', { name: /注册/ }).click();

    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByRole('cell', { name: 'Alice Wang' })).toBeVisible();
  });

  test('邮箱已存在时显示错误提示且不跳转', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel('姓名').fill('Alice Clone');
    await page.getByLabel('邮箱').fill('alice@example.com');
    await page.getByLabel('密码').fill('password123');
    await page.getByRole('button', { name: /注册/ }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/register/);
  });

  test('从登录页跳转到注册页', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('link', { name: '立即注册' }).click();
    await expect(page).toHaveURL(/\/register/);
    await expect(page.getByRole('heading', { name: '注册' })).toBeVisible();
  });
});
