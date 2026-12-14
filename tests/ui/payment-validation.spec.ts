import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { PaymentPage } from '../../pages/payment.page';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

// Skip before hooks run when local synthetic credentials are unavailable.
test.skip(!username || !password, 'Test credentials are not configured');

// Use a valid description so amount validation is isolated from other fields.
const validDescription = 'QE Payment Validation';

// Non-numeric input was observed to be cleared with visible feedback.
const invalidFormatCases = [
    { id: 'PAY-008', inputAmount: 'abc', retainedValue: '' }
];

// These formatted values are invalid because a payment must be greater than zero.
const nonPositiveAmountCases = [
    {
        id: 'PAY-006',
        inputAmount: '0.00',
        retainedValue: '$0.00',
        defectId: 'BUG-003',
        defectDescription: 'Zero-value payment is accepted'
    },
    {
        id: 'PAY-007',
        inputAmount: '-10.00',
        retainedValue: '-$10.00',
        defectId: 'BUG-004',
        defectDescription: 'Negative payment is accepted and credits the sender balance'
    }
];

// Restore the shared synthetic database before every independent scenario.
test.beforeEach(async ({ request }) => {
    const response = await request.post(
        'http://localhost:3001/testData/seed'
    );

    expect(response.status()).toBe(200);
});

test('PAY-005: Reject invalid payment amount', async ({ page }) => {
    // Authenticate before recording the sender's initial balance.
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username!, password!);

    const accountBalance = page.locator('[data-test="sidenav-user-balance"]');
    await expect(accountBalance).toHaveText(
        /^\$\d{1,3}(?:,\d{3})*\.\d{2}$/   //text in a dollar amount format eg $xxx,xxx.xx
    );
    const initialBalanceText = await accountBalance.innerText();

    // Establish a valid form before replacing the amount with invalid input.
    const paymentPage = new PaymentPage(page);
    await paymentPage.openNewTransaction();
    await paymentPage.selectRecipient('Arvilla_Hegmann');
    await paymentPage.enterPaymentDetails('10.00', validDescription);

    const amountInput = page.getByRole('textbox', { name: 'Amount' });
    const amountError = page.locator(
        '#transaction-create-amount-input-helper-text'
    );
    const payButton = page.getByRole('button', {
        name: 'Pay',
        exact: true
    });

    await expect(payButton).toBeEnabled();

    // Record any transaction POST requests during the invalid-input interaction.
    // To verify later that no POST /transactions request occurs during the test.
    const transactionRequests: string[] = [];
    page.on('request', request => {
        if (
            request.method() === 'POST' &&
            new URL(request.url()).pathname === '/transactions'
        ) {
            transactionRequests.push(request.url());
        }
    });

    await amountInput.fill('');

    // Validation must prevent submission and preserve the sender's balance.
    await expect(amountInput).toHaveValue('');
    await expect(amountError).toHaveText('Please enter a valid amount');
    await expect(payButton).toBeDisabled();
    expect(transactionRequests).toHaveLength(0);
    await expect(accountBalance).toHaveText(initialBalanceText);
});

// Verify the application's observed rejection of non-numeric input.
for (const testCase of invalidFormatCases) {
    test(`${testCase.id}: Reject invalid payment amount`, async ({ page }) => {
        // Authenticate and establish valid recipient and description preconditions.
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(username!, password!);

        const paymentPage = new PaymentPage(page);
        await paymentPage.openNewTransaction();
        await paymentPage.selectRecipient('Arvilla_Hegmann');
        await paymentPage.enterPaymentDetails(
            testCase.inputAmount,
            validDescription
        );

        const amountInput = page.getByRole('textbox', { name: 'Amount' });
        const amountError = page.locator(
            '#transaction-create-amount-input-helper-text'
        );
        const payButton = page.getByRole('button', {
            name: 'Pay',
            exact: true
        });

        // A cleared value alone is not sufficient evidence of successful validation.
        await expect(amountInput).toHaveValue(testCase.retainedValue);
        await expect(amountError).toHaveText('Please enter a valid amount');
        await expect(payButton).toBeDisabled();
    });
}

// Enforce the proposed requirement that every payment amount is positive.
for (const testCase of nonPositiveAmountCases) {
    const testDetails = {
        tag: '@known-defect',
        annotation: {
            type: 'issue',
            description: `${testCase.defectId}: ${testCase.defectDescription}`
        }
    };

    test(`${testCase.id}: Reject non-positive payment amount`, testDetails, async ({ page }) => {
        // Authenticate and establish valid recipient and description preconditions.
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(username!, password!);

        const paymentPage = new PaymentPage(page);
        await paymentPage.openNewTransaction();
        await paymentPage.selectRecipient('Arvilla_Hegmann');
        await paymentPage.enterPaymentDetails(
            testCase.inputAmount,
            validDescription
        );

        const amountInput = page.getByRole('textbox', { name: 'Amount' });
        const payButton = page.getByRole('button', {
            name: 'Pay',
            exact: true
        });

        // Preserve the observed formatting while asserting the required rejection.
        await expect(amountInput).toHaveValue(testCase.retainedValue);
        await expect(payButton).toBeDisabled();
    });
}
