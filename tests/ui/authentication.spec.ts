import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

test('AUTH-001: Sign in with valid credentials', async ({ page }) => {
    test.skip(!username || !password, 'Test credentials are not configured');

    // Playwright provides each test with a fresh, isolated browser context.
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username!, password!);

    // Successful authentication redirects away from the public sign-in page.
    await expect(page).not.toHaveURL(/\/signin/);

    // Logout is available only after an authenticated session is established.
    await expect(
        page.getByRole('button', { name: 'Logout' })
    ).toBeVisible();

});

test('AUTH-002: Reject an incorrect password', async ({ page }) => {
    test.skip(!username, 'TEST_USERNAME is not configured');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(
        username!,
        'AUTH-002-deliberately-incorrect'
    );

    await expect(page.getByRole('alert')).toHaveText(
        'Username or password is invalid'
    );
    await expect(page).toHaveURL(/\/signin$/);

    // The authenticated home page redirects unauthenticated users to sign in.
    await page.goto('/');
    await expect(page).toHaveURL(/\/signin$/);
});

test('AUTH-003: Reject a nonexistent username', async ({ page }) => {
    test.skip(!password, 'TEST_PASSWORD is not configured');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('auth003_nonexistent_user', password!);

    await expect(page.getByRole('alert')).toHaveText(
        'Username or password is invalid'
    );
    await expect(page).toHaveURL(/\/signin$/);

    // The authenticated home page redirects unauthenticated users to sign in.
    await page.goto('/');
    await expect(page).toHaveURL(/\/signin$/);
});

test('AUTH-004: Prevent unauthenticated access to a protected page', async ({ page }) => {
    // Each test receives a fresh browser context with no authenticated session.
    await page.goto('/user/settings');

    await expect(page).toHaveURL(/\/signin$/);
    await expect(
        page.getByRole('textbox', { name: 'Username' })
    ).toBeVisible();
    await expect(
        page.getByRole('textbox', { name: 'Password' })
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Sign In' })
    ).toBeVisible();
    await expect(
        page.getByRole('button', { name: 'Logout' })
    ).toHaveCount(0);
});

test('AUTH-005: Logout and protect the ended session', async ({ page }) => {
    test.skip(!username || !password, 'Test credentials are not configured');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username!, password!);

    await expect(page).not.toHaveURL(/\/signin/);

    const logoutButton = page.getByRole('button', { name: 'Logout' });
    await expect(logoutButton).toBeVisible();
    await logoutButton.click();

    await expect(page).toHaveURL(/\/signin$/);

    // The ended session must not grant access to a protected page.
    await page.goto('/user/settings');
    await expect(page).toHaveURL(/\/signin$/);
});
