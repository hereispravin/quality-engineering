import { test, expect, type Locator } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { PaymentPage } from '../../pages/payment.page';

// Read valid synthetic credentials from the environment without exposing them.
const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

// The reset seed maps the configured synthetic user Heath93 to Ted Parisian.
const expectedSender = 'Ted Parisian';

// Skip before hooks run when local synthetic credentials are unavailable.
test.skip(!username || !password, 'Test credentials are not configured');

// Reset shared test data so the payment and its history record are reproducible.
test.beforeEach(async ({ request }) => {
    const response = await request.post(
        'http://localhost:3001/testData/seed'
    );

    expect(response.status()).toBe(200);
});

// Verify all displayed values within one specifically identified transaction row.
async function expectTransactionRecord(
    transaction: Locator,
    expected: {
        id: string;
        description: string;
        amount: string;
        sender: string;
        recipient: string;
    }
): Promise<void> {
    await expect(transaction).toHaveCount(1);
    await expect(transaction).toHaveAttribute(
        'data-test',
        `transaction-item-${expected.id}`
    );
    await expect(
        transaction.getByText(expected.description, { exact: true })
    ).toBeVisible();
    await expect(
        transaction.locator('span[data-test^="transaction-amount-"]')
    ).toHaveText(expected.amount);
    await expect(
        transaction.locator('span[data-test^="transaction-sender-"]')
    ).toHaveText(expected.sender);
    await expect(
        transaction.locator('span[data-test^="transaction-receiver-"]')
    ).toHaveText(expected.recipient);
}

test('HIST-001: Verify newly created payment in transaction history', async ({ page }) => {
    // A unique description lets this test select only the payment it creates.
    const description = `QE Transaction History HIST-001 ${Date.now()}`;

    // Authenticate with the existing verified login workflow.
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username!, password!);

    await expect(page).not.toHaveURL(/\/signin/);

    // Create the approved $15.00 payment using the reusable payment workflow.
    const paymentPage = new PaymentPage(page);
    await paymentPage.openNewTransaction();
    await paymentPage.selectRecipient('Arvilla_Hegmann');
    await paymentPage.enterPaymentDetails('15.00', description);

    // Capture the application's transaction response for the UI/API comparison.
    const transactionResponsePromise = page.waitForResponse((response) =>
        response.url() === 'http://localhost:3001/transactions' &&
        response.request().method() === 'POST'
    );

    await paymentPage.submitPayment();

    const transactionResponse = await transactionResponsePromise;
    expect(transactionResponse.status()).toBe(200);

    // The API records currency as integer cents and identifies the transaction.
    const responseBody = await transactionResponse.json() as {
        transaction: {
            id: string;
            amount: number;
            description: string;
            status: string;
        };
    };
    const createdTransaction = responseBody.transaction;

    expect(createdTransaction.id).not.toHaveLength(0);
    expect(createdTransaction.amount).toBe(1500);
    expect(createdTransaction.description).toBe(description);
    expect(createdTransaction.status).toBe('complete');

    // Confirm that the application reports the payment as completed.
    await expect(
        page.getByRole('heading', {
            name: `Paid $15.00 for ${description}`,
            exact: true
        })
    ).toBeVisible();

    // Return to the transaction feed before opening the personal history tab.
    await page.getByRole('link', {
        name: 'Return To Transactions',
        exact: true
    }).click();

    // Open the authenticated user's personal transaction history.
    await page.getByRole('tab', { name: 'Mine', exact: true }).click();
    await expect(page).toHaveURL(/\/personal$/);

    // Scope every record assertion to the row with the unique description.
    const transaction = page.getByRole('listitem').filter({
        hasText: description
    });

    await expectTransactionRecord(transaction, {
        id: createdTransaction.id,
        description,
        amount: '-$15.00',
        sender: expectedSender,
        recipient: 'Kristian Bradtke'
    });
});

test('HIST-002: Verify transaction persistence after page refresh', async ({ page }) => {
    // Generate a unique value before payment so it identifies this transaction.
    const description = `QE Transaction History HIST-002 ${Date.now()}`;

    // Authenticate with the existing verified login workflow.
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username!, password!);

    await expect(page).not.toHaveURL(/\/signin/);

    // Create the approved $20.00 payment using the reusable payment workflow.
    const paymentPage = new PaymentPage(page);
    await paymentPage.openNewTransaction();
    await paymentPage.selectRecipient('Arvilla_Hegmann');
    await paymentPage.enterPaymentDetails('20.00', description);

    // Capture the API-assigned identity for the persistence check after reload.
    const transactionResponsePromise = page.waitForResponse((response) =>
        response.url() === 'http://localhost:3001/transactions' &&
        response.request().method() === 'POST'
    );

    await paymentPage.submitPayment();

    const transactionResponse = await transactionResponsePromise;
    expect(transactionResponse.status()).toBe(200);

    // Verify that the API recorded the independently expected payment values.
    const responseBody = await transactionResponse.json() as {
        transaction: {
            id: string;
            amount: number;
            description: string;
            status: string;
        };
    };
    const createdTransaction = responseBody.transaction;

    expect(createdTransaction.id).not.toHaveLength(0);
    expect(createdTransaction.amount).toBe(2000);
    expect(createdTransaction.description).toBe(description);
    expect(createdTransaction.status).toBe('complete');

    // Confirm that the application reports the payment as completed.
    await expect(
        page.getByRole('heading', {
            name: `Paid $20.00 for ${description}`,
            exact: true
        })
    ).toBeVisible();

    // Return to the transaction feed and open the personal history.
    await page.getByRole('link', {
        name: 'Return To Transactions',
        exact: true
    }).click();
    await page.getByRole('tab', { name: 'Mine', exact: true }).click();
    await expect(page).toHaveURL(/\/personal$/);

    // Initially find the new record through its unique description.
    const transaction = page.getByRole('listitem').filter({
        hasText: description
    });
    const expectedRecord = {
        id: createdTransaction.id,
        description,
        amount: '-$20.00',
        sender: expectedSender,
        recipient: 'Kristian Bradtke'
    };

    await expectTransactionRecord(transaction, expectedRecord);

    // Reload without resetting data or creating another transaction.
    await page.reload();
    await expect(page).toHaveURL(/\/personal$/);

    // Use the original API identity to prove that the same record persisted.
    const persistedTransaction = page.locator(
        `[data-test="transaction-item-${createdTransaction.id}"]`
    );
    await expectTransactionRecord(persistedTransaction, expectedRecord);
});
