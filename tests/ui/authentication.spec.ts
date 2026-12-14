import { test, expect } from '@playwright/test';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

test('AUTH-001: Sign in with valid credentials', async ({ page }) => {
    test.skip(!username || !password, 'Test credentials are not configured');

    // Playwright provides each test with a fresh, isolated browser context.
    await page.goto('/signin');

    await page.getByRole('textbox', { name: 'Username' }).fill(username!);
    await page.getByRole('textbox', { name: 'Password' }).fill(password!);
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Successful authentication redirects away from the public sign-in page.
    await expect(page).not.toHaveURL(/\/signin/);

    // Logout is available only after an authenticated session is established.
    await expect(
        page.getByRole('button', { name: 'Logout' })
    ).toBeVisible();

});
