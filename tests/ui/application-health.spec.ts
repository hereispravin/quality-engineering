
import { test, expect } from '@playwright/test';

test('HEALTH-001: Application sign-in page is accessible', async ({ page }) => {

    // Navigate to the application using the configured baseURL.
    const response = await page.goto('/');

    // Verify that the navigation received a response.
    expect(response).not.toBeNull();

    // Verify that the server returned a successful HTTP response.
    expect(response?.ok()).toBe(true);

    // Verify that the browser reaches the sign-in page.
    await expect(page).toHaveURL(/\/signin/);

    // Verify that the sign-in form is visible.
    await expect(
        page.getByRole('textbox', { name: /username/i })
    ).toBeVisible();

    await expect(
        page.getByRole('button', { name: /sign in/i })
    ).toBeVisible();

});
