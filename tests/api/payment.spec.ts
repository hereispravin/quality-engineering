import {
    test,
    expect,
    type APIRequestContext
} from '@playwright/test';
import { transactionResponseSchema } from '../../schemas/transaction';

// Read synthetic credentials from the environment without exposing their values.
const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

// These stable identities come from the verified synthetic database seed.
const sender = {
    id: 'uBmeaz5pX',
    username: 'Heath93'
};

const recipient = {
    id: 'GjWovtg2hr',
    username: 'Arvilla_Hegmann'
};

const inputAmount = '10.00';
const expectedAmountCents = 1000;

// Authentication is repeated in each test so no session state is shared.
async function login(
    request: APIRequestContext
): Promise<{ id: string }> {
    // Fail without printing a differently configured username.
    expect(
        username === sender.username,
        'TEST_USERNAME must identify the verified synthetic sender'
    ).toBe(true);

    const response = await request.post('/login', {
        data: {
            username: username!,
            password: password!
        }
    });
    expect(response.status()).toBe(200);

    // Read only the identity properties needed by these tests.
    const body = await response.json() as {
        user?: {
            id?: string;
            username?: string;
        };
    };
    expect(body.user?.username).toBe(sender.username);
    expect(body.user?.id).toBe(sender.id);

    return {
        id: sender.id
    };
}

// Retrieve the account owner's balance while verifying the seeded identity.
async function getSenderBalance(request: APIRequestContext): Promise<number> {
    const response = await request.get(`/users/${sender.id}`);
    expect(response.status()).toBe(200);

    const body = await response.json() as {
        user?: { id?: string; username?: string; balance?: number };
    };
    expect(body.user?.id).toBe(sender.id);
    expect(body.user?.username).toBe(sender.username);
    expect(typeof body.user?.balance).toBe('number');

    return body.user!.balance!;
}

// Search by the verified username and return only the matched user's balance.
async function getRecipientBalance(request: APIRequestContext): Promise<number> {
    const response = await request.get('/users/search', {
        params: { q: recipient.username }
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as {
        results?: Array<{ id?: string; username?: string; balance?: number }>;
    };
    const matches = body.results?.filter(
        user => user.username === recipient.username
    );
    expect(matches).toHaveLength(1);
    expect(matches?.[0]?.id).toBe(recipient.id);
    expect(typeof matches?.[0]?.balance).toBe('number');

    return matches![0].balance!;
}

// Extract only safe evidence needed after a schema failure, never parsed data.
function readTransactionEvidence(body: unknown): {
    id?: string;
    amount?: number;
} {
    if (typeof body !== 'object' || body === null || !('transaction' in body)) {
        return {};
    }

    const transaction = (body as { transaction?: unknown }).transaction;
    if (typeof transaction !== 'object' || transaction === null) {
        return {};
    }

    const fields = transaction as { id?: unknown; amount?: unknown };
    return {
        id: typeof fields.id === 'string' ? fields.id : undefined,
        amount: typeof fields.amount === 'number' ? fields.amount : undefined
    };
}

// Expected cents are defined independently of the backend's conversion logic.
const precisionCases = [
    {
        id: 'API-PAY-003',
        title: 'Preserve decimal payment precision',
        inputAmount: '10.50',
        expectedCents: 1050
    },
    {
        id: 'API-PAY-004',
        title: 'Preserve minimum positive payment',
        inputAmount: '0.01',
        expectedCents: 1
    }
];

test.describe('Payment API', () => {
    // Skip the suite before its reset hook when credentials are not configured.
    test.skip(!username || !password, 'Test credentials are not configured');

    // Restore the synthetic seed before every independent payment scenario.
    test.beforeEach(async ({ request }) => {
        const resetResponse = await request.post('/testData/seed');
        expect(resetResponse.status()).toBe(200);
    });

    test('API-PAY-001: Create a valid payment and verify response correctness', async ({ request }) => {
        const sender = await login(request);
        const description = `API Payment API-PAY-001 ${Date.now()}`;

        // Confirm that the intended seeded recipient is present before payment.
        await getRecipientBalance(request);

        // The backend derives senderId from this test's authenticated session.
        const paymentResponse = await request.post('/transactions', {
            data: {
                transactionType: 'payment',
                receiverId: recipient.id,
                amount: inputAmount,
                description
            }
        });
        expect(paymentResponse.status()).toBe(200);

        const parseResult = transactionResponseSchema.safeParse(
            await paymentResponse.json()
        );
        expect(
            parseResult.success,
            'Payment response must match transactionResponseSchema'
        ).toBe(true);
        if (!parseResult.success) return;

        const transaction = parseResult.data.transaction;
        expect(transaction.id).toMatch(/^[A-Za-z0-9_-]+$/);
        expect(transaction.amount).toBe(expectedAmountCents);
        expect(transaction.senderId).toBe(sender.id);
        expect(transaction.receiverId).toBe(recipient.id);
        expect(transaction.description).toBe(description);
        expect(transaction.status).toBe('complete');
    });

    test('API-PAY-002: Retrieve a newly created transaction and verify stored details', async ({ request }) => {
        const sender = await login(request);
        const description = `API Payment API-PAY-002 ${Date.now()}`;

        // Create the independent whole-dollar payment that this test retrieves.
        const createResponse = await request.post('/transactions', {
            data: {
                transactionType: 'payment',
                receiverId: recipient.id,
                amount: inputAmount,
                description
            }
        });
        expect(createResponse.status()).toBe(200);

        const createResult = transactionResponseSchema.safeParse(
            await createResponse.json()
        );
        expect(
            createResult.success,
            'Created payment must match transactionResponseSchema'
        ).toBe(true);
        if (!createResult.success) return;

        const createdTransactionId = createResult.data.transaction.id;
        expect(createdTransactionId).toMatch(/^[A-Za-z0-9_-]+$/);

        const retrieveResponse = await request.get(
            `/transactions/${createdTransactionId}`
        );
        expect(retrieveResponse.status()).toBe(200);

        const retrieveResult = transactionResponseSchema.safeParse(
            await retrieveResponse.json()
        );
        expect(
            retrieveResult.success,
            'Retrieved payment must match transactionResponseSchema'
        ).toBe(true);
        if (!retrieveResult.success) return;

        // Every assertion is independent of the retrieved response values.
        const transaction = retrieveResult.data.transaction;
        expect(transaction.id).toBe(createdTransactionId);
        expect(transaction.amount).toBe(expectedAmountCents);
        expect(transaction.senderId).toBe(sender.id);
        expect(transaction.receiverId).toBe(recipient.id);
        expect(transaction.description).toBe(description);
        expect(transaction.status).toBe('complete');
    });

    for (const testCase of precisionCases) {
        test(`${testCase.id}: ${testCase.title}`, {
            tag: '@known-defect',
            annotation: {
                type: 'issue',
                description: 'BUG-002: Decimal payment amount truncated by backend'
            }
        }, async ({ request }) => {
            // Authenticate and independently establish both seeded identities.
            await login(request);
            const initialSenderBalance = await getSenderBalance(request);
            const initialRecipientBalance = await getRecipientBalance(request);
            expect(initialSenderBalance).toBeGreaterThanOrEqual(
                testCase.expectedCents
            );

            const description =
                `API Payment ${testCase.id} ${Date.now()}`;

            const paymentResponse = await request.post('/transactions', {
                data: {
                    transactionType: 'payment',
                    receiverId: recipient.id,
                    amount: testCase.inputAmount,
                    description
                }
            });
            expect(paymentResponse.status()).toBe(200);

            const paymentBody: unknown = await paymentResponse.json();
            const paymentResult = transactionResponseSchema.safeParse(
                paymentBody
            );
            await expect.soft(
                paymentResult.success,
                `${testCase.id} response must match transactionResponseSchema`
            ).toBe(true);

            // Safe evidence remains available even when a zero amount is rejected
            // by the schema, allowing independent balance checks to continue.
            const created = readTransactionEvidence(paymentBody);
            await expect.soft(
                created.amount,
                `${testCase.id} processed amount in cents`
            ).toBe(testCase.expectedCents);
            await expect.soft(
                typeof created.id === 'string' && created.id.length > 0,
                `${testCase.id} must return a transaction ID`
            ).toBe(true);

            if (created.id) {
                const retrieveResponse = await request.get(
                    `/transactions/${created.id}`
                );
                await expect.soft(
                    retrieveResponse.status(),
                    `${testCase.id} transaction retrieval status`
                ).toBe(200);

                if (retrieveResponse.status() === 200) {
                    const retrieveBody: unknown = await retrieveResponse.json();
                    const retrieveResult = transactionResponseSchema.safeParse(
                        retrieveBody
                    );
                    await expect.soft(
                        retrieveResult.success,
                        `${testCase.id} stored transaction must match transactionResponseSchema`
                    ).toBe(true);

                    const stored = readTransactionEvidence(retrieveBody);
                    await expect.soft(
                        stored.amount,
                        `${testCase.id} recorded amount in cents`
                    ).toBe(testCase.expectedCents);
                }
            }

            // Compare independent before-and-after balance evidence in cents.
            const updatedSenderBalance = await getSenderBalance(request);
            const updatedRecipientBalance = await getRecipientBalance(request);
            const senderLoss = initialSenderBalance - updatedSenderBalance;
            const recipientGain =
                updatedRecipientBalance - initialRecipientBalance;

            await expect.soft(
                senderLoss,
                `${testCase.id} sender balance reduction in cents`
            ).toBe(testCase.expectedCents);
            await expect.soft(
                recipientGain,
                `${testCase.id} recipient balance increase in cents`
            ).toBe(testCase.expectedCents);
        });
    }
});
