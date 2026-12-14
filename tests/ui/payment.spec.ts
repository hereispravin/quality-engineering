import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { PaymentPage } from '../../pages/payment.page';
import { calculateExpectedBalance } from '../../utils/money';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

// Expected cents are specified independently of the application's conversion logic.
const paymentTestCases = [
    { id: 'PAY-001', inputAmount: '10.00', expectedCents: 1000, defectId: null },
    { id: 'PAY-002', inputAmount: '10.50', expectedCents: 1050, defectId: 'BUG-002' },
    { id: 'PAY-003', inputAmount: '10.99', expectedCents: 1099, defectId: 'BUG-002' },
    { id: 'PAY-004', inputAmount: '0.01', expectedCents: 1, defectId: 'BUG-002' }
];

// Reset the shared application database before every independent scenario.
test.beforeEach(async ({ request }) => {
    const response = await request.post(
        'http://localhost:3001/testData/seed'
    );

    expect(response.status()).toBe(200);
});

// Generate one independent regression test for each approved monetary scenario.
for (const testCase of paymentTestCases) {
    const testDetails = testCase.defectId
        ? {
            tag: '@known-defect',
            annotation: {
                type: 'issue',
                description: `${testCase.defectId}: Decimal payment amount truncated by backend`
            }
        }
        : {};

    test(`${testCase.id}: Preserve ${testCase.inputAmount} payment value`, testDetails, async ({ page }) => {
        // Skip safely when local synthetic credentials have not been configured.
        test.skip(!username || !password, 'Test credentials are not configured');

        // Include the case ID and timestamp so each transaction can be identified.
        const description =
            `QE Automated Payment ${testCase.id} ${Date.now()}`;

        // Authenticate through the verified reusable login workflow.
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(username!, password!);

        await expect(page).not.toHaveURL(/\/signin/);

        // Read the balance shown to the user rather than relying on fixed test data.
        const accountBalance = page.locator('[data-test="sidenav-user-balance"]');
        await expect(accountBalance).toHaveText(
            /^\$\d{1,3}(?:,\d{3})*\.\d{2}$/
        );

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

        expect(initialBalanceCents).toBeGreaterThanOrEqual(
            testCase.expectedCents
        );

        // Submit the payment through the verified reusable workflow.
        const paymentPage = new PaymentPage(page);
        await paymentPage.openNewTransaction();
        await paymentPage.selectRecipient('Arvilla_Hegmann');
        await paymentPage.enterPaymentDetails(
            testCase.inputAmount,
            description
        );
        await paymentPage.submitPayment();

        // First confirm that the application reached its completed-payment state.
        const confirmation = page.getByRole('heading').filter({
            hasText: description
        });
        await expect(confirmation).toBeVisible();

        // Soft checks collect independent confirmation, recipient and balance evidence.
        await expect.soft(confirmation).toHaveText(
            `Paid $${testCase.inputAmount} for ${description}`
        );
        await expect.soft(
            page.getByRole('heading', {
                name: 'Kristian Bradtke',
                exact: true
            })
        ).toBeVisible();

        // Calculate the expected balance independently using the approved cents value.
        const expectedBalanceCents = calculateExpectedBalance(
            initialBalanceCents,
            testCase.expectedCents
        );
        const expectedBalanceText =
            `$${Math.floor(expectedBalanceCents / 100).toLocaleString('en-US')}.` +
            String(expectedBalanceCents % 100).padStart(2, '0');

        await expect.soft(accountBalance).toHaveText(expectedBalanceText);
    });
}
