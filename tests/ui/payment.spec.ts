import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { calculateExpectedBalance } from '../../utils/money';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

test.beforeEach(async ({ request }) => {
    const response = await request.post(
        'http://localhost:3001/testData/seed'
    );

    expect(response.status()).toBe(200);
});

test('PAY-001: Complete a payment and verify financial accuracy', async ({ page }) => {
    // Skip safely when local synthetic credentials have not been configured.
    test.skip(!username || !password, 'Test credentials are not configured');

    // Keep monetary expectations in integer cents to avoid decimal rounding errors.
    const paymentAmount = '10.00';
    const paymentAmountCents = 1000;

    // A unique description prevents this transaction being confused with an earlier run.
    const description = `QE Automated Payment ${Date.now()}`;

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username!, password!);

    await expect(page).not.toHaveURL(/\/signin/);

    // Read the balance shown to the user rather than relying on fixed test data.
    const accountBalance = page.locator('[data-test="sidenav-user-balance"]');
    await expect(accountBalance).toHaveText(/^\$\d{1,3}(?:,\d{3})*\.\d{2}$/);

    const initialBalanceText = await accountBalance.innerText();
    const balanceMatch = initialBalanceText.match(
        /^\$(\d{1,3}(?:,\d{3})*)\.(\d{2})$/
    );

    expect(
        balanceMatch,
        `Unexpected account balance format: ${initialBalanceText}`
    ).not.toBeNull();

    // Convert the displayed dollars and cents without floating-point arithmetic.
    const initialBalanceCents =
        Number(balanceMatch![1].replace(/,/g, '')) * 100 +
        Number(balanceMatch![2]);

    expect(initialBalanceCents).toBeGreaterThanOrEqual(paymentAmountCents);

    await page.getByRole('link', { name: 'New', exact: true }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill(
        'Arvilla_Hegmann'
    );

    // Select by username because it uniquely identifies the intended recipient.
    const recipient = page.getByRole('listitem').filter({
        hasText: 'U: Arvilla_Hegmann'
    });
    await expect(recipient).toBeVisible();
    await recipient.click();

    await page.getByRole('textbox', { name: 'Amount' }).fill(paymentAmount);
    await page.getByRole('textbox', { name: 'Add a note' }).fill(description);
    await page.getByRole('button', { name: 'Pay', exact: true }).click();

    // The confirmation provides evidence for the submitted amount and description.
    await expect(
        page.getByRole('heading', {
            name: `Paid $${paymentAmount} for ${description}`,
            exact: true
        })
    ).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Kristian Bradtke', exact: true })
    ).toBeVisible();

    // Calculate the expected result independently, then wait for the UI to update.
    const expectedBalanceCents = calculateExpectedBalance(
        initialBalanceCents,
        paymentAmountCents
    );
    const expectedBalanceText =
        `$${Math.floor(expectedBalanceCents / 100).toLocaleString('en-US')}.` +
        String(expectedBalanceCents % 100).padStart(2, '0');

    await expect(accountBalance).toHaveText(expectedBalanceText);
});
