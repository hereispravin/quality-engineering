import {
    test,
    expect,
    request as playwrightRequest,
    type APIRequestContext
} from '@playwright/test';
import { transactionResponseSchema } from '../../schemas/transaction';

// Read synthetic credentials from the environment without exposing their values.
const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

// Stable identities verified against the synthetic database seed.
const userA = { id: 'uBmeaz5pX', username: 'Heath93' };
const userB = { id: 'GjWovtg2hr', username: 'Arvilla_Hegmann' };
const seededUserC = { id: '_XblMqbuoP', username: 'Dina20' };

// Authenticate one isolated context and assert only safe identity properties.
async function authenticate(
    request: APIRequestContext,
    user: { id: string; username: string }
): Promise<void> {
    const response = await request.post('/login', {
        data: {
            username: user.username,
            password: password!
        }
    });
    expect(response.status()).toBe(200);

    const body = await response.json() as {
        user?: { id?: string; username?: string };
    };
    expect(body.user?.id).toBe(user.id);
    expect(body.user?.username).toBe(user.username);
}

// Retrieve a user's own balance without exposing the complete user response.
async function getOwnBalance(
    request: APIRequestContext,
    user: { id: string; username: string }
): Promise<number> {
    const response = await request.get(`/users/${user.id}`);
    expect(response.status()).toBe(200);

    const body = await response.json() as {
        user?: { id?: string; username?: string; balance?: number };
    };
    expect(body.user?.id).toBe(user.id);
    expect(body.user?.username).toBe(user.username);
    expect(typeof body.user?.balance).toBe('number');

    return body.user!.balance!;
}

// Read contact identities only; contact responses contain no credentials.
async function getContactUserIds(
    request: APIRequestContext,
    contactOwnerUsername: string
): Promise<string[]> {
    const response = await request.get(`/contacts/${contactOwnerUsername}`);
    expect(response.status()).toBe(200);

    const body = await response.json() as { contacts?: unknown };
    expect(Array.isArray(body.contacts)).toBe(true);
    if (!Array.isArray(body.contacts)) return [];

    return body.contacts.flatMap(contact => {
        if (typeof contact !== 'object' || contact === null) return [];
        const contactUserId = (contact as { contactUserId?: unknown })
            .contactUserId;
        return typeof contactUserId === 'string' ? [contactUserId] : [];
    });
}

// Validate a participant's successful retrieval of the same private record.
async function verifyPrivateTransactionAccess(
    request: APIRequestContext,
    transactionId: string
): Promise<void> {
    const response = await request.get(`/transactions/${transactionId}`);
    expect(response.status()).toBe(200);

    const body: unknown = await response.json();
    const result = transactionResponseSchema.safeParse(body);
    expect(
        result.success,
        'Private transaction response must match transactionResponseSchema'
    ).toBe(true);
    if (!result.success) return;

    expect(result.data.transaction.id).toBe(transactionId);
    const rawTransaction = (body as { transaction?: unknown }).transaction;
    const privacyLevel = typeof rawTransaction === 'object' && rawTransaction !== null
        ? (rawTransaction as { privacyLevel?: unknown }).privacyLevel
        : undefined;
    expect(privacyLevel).toBe('private');
}

test.describe('Authentication response security', () => {
    // Skip the credential-dependent suite when local credentials are unavailable.
    test.skip(!username || !password, 'Test credentials are not configured');

    test('SEC-001: Login response must not expose password data', {
        tag: '@known-defect',
        annotation: {
            type: 'issue',
            description: 'BUG-001: Authentication response exposes password data'
        }
    }, async ({ request }) => {
        // Authenticate in this test's isolated Playwright request context.
        const loginResponse = await request.post('/login', {
            data: {
                username: username!,
                password: password!
            }
        });
        expect(loginResponse.status()).toBe(200);

        // Keep the response unknown until the required user object is established.
        const body = await loginResponse.json() as { user?: unknown };
        const userExists = typeof body.user === 'object' && body.user !== null;
        expect(userExists, 'Login response must contain a user object').toBe(true);
        if (!userExists) return;

        // Assert only safe identity and property-presence evidence.
        const user = body.user as { username?: unknown };
        expect(user.username).toBe(username);
        const exposesPassword = Object.prototype.hasOwnProperty.call(
            user,
            'password'
        );
        expect(exposesPassword).toBe(false);
    });

    test('SEC-002: Authentication-check response must not expose password data', {
        tag: '@known-defect',
        annotation: {
            type: 'issue',
            description: 'BUG-001: Authentication response exposes password data'
        }
    }, async ({ request }) => {
        // Authenticate independently so this test does not share session state.
        const loginResponse = await request.post('/login', {
            data: {
                username: username!,
                password: password!
            }
        });
        expect(loginResponse.status()).toBe(200);

        // The same isolated context carries its own authenticated session.
        const checkAuthResponse = await request.get('/checkAuth');
        expect(checkAuthResponse.status()).toBe(200);

        const body = await checkAuthResponse.json() as { user?: unknown };
        const userExists = typeof body.user === 'object' && body.user !== null;
        expect(
            userExists,
            'Authentication-check response must contain a user object'
        ).toBe(true);
        if (!userExists) return;

        // A boolean assertion prevents the sensitive property value being printed.
        const user = body.user as { username?: unknown };
        expect(user.username).toBe(username);
        const exposesPassword = Object.prototype.hasOwnProperty.call(
            user,
            'password'
        );
        expect(exposesPassword).toBe(false);
    });
});

test.describe('Transaction authorization security', () => {
    // Skip before scoped reset hooks when synthetic credentials are unavailable.
    test.skip(!username || !password, 'Test credentials are not configured');

    // Each authorization scenario starts and ends with the verified seed state.
    test.beforeEach(async ({ request }) => {
        const response = await request.post('/testData/seed');
        expect(response.status()).toBe(200);
    });

    test.afterEach(async ({ request }) => {
        const response = await request.post('/testData/seed');
        expect(response.status()).toBe(200);
    });

    test('SEC-003: Authenticated session determines transaction ownership', async () => {
        expect(
            username === userA.username,
            'TEST_USERNAME must identify verified synthetic User A'
        ).toBe(true);

        const configuredBaseURL = test.info().project.use.baseURL;
        expect(typeof configuredBaseURL).toBe('string');
        const contexts: APIRequestContext[] = [];

        try {
            // Separate contexts make each participant's balance evidence independent.
            const contextA = await playwrightRequest.newContext({
                baseURL: configuredBaseURL as string
            });
            contexts.push(contextA);
            const contextB = await playwrightRequest.newContext({
                baseURL: configuredBaseURL as string
            });
            contexts.push(contextB);
            const contextC = await playwrightRequest.newContext({
                baseURL: configuredBaseURL as string
            });
            contexts.push(contextC);

            await authenticate(contextA, userA);
            await authenticate(contextB, userB);
            await authenticate(contextC, seededUserC);

            const initialBalanceA = await getOwnBalance(contextA, userA);
            const initialBalanceB = await getOwnBalance(contextB, userB);
            const initialBalanceC = await getOwnBalance(contextC, seededUserC);
            expect(initialBalanceA).toBeGreaterThanOrEqual(1000);

            const description = `SEC-003 ownership ${Date.now()}`;
            const createResponse = await contextA.post('/transactions', {
                data: {
                    transactionType: 'payment',
                    senderId: seededUserC.id,
                    receiverId: userB.id,
                    amount: '10.00',
                    description,
                    privacyLevel: 'public'
                }
            });
            expect(createResponse.status()).toBe(200);

            const createResult = transactionResponseSchema.safeParse(
                await createResponse.json()
            );
            expect(
                createResult.success,
                'Created transaction must match transactionResponseSchema'
            ).toBe(true);
            if (!createResult.success) return;

            const created = createResult.data.transaction;
            expect(created.id).toMatch(/^[A-Za-z0-9_-]+$/);
            expect(created.senderId).toBe(userA.id);
            expect(created.receiverId).toBe(userB.id);
            expect(created.amount).toBe(1000);
            expect(created.description).toBe(description);

            // Persisted ownership must match the authenticated session as well.
            const retrieveResponse = await contextA.get(
                `/transactions/${created.id}`
            );
            expect(retrieveResponse.status()).toBe(200);

            const retrieveResult = transactionResponseSchema.safeParse(
                await retrieveResponse.json()
            );
            expect(
                retrieveResult.success,
                'Stored transaction must match transactionResponseSchema'
            ).toBe(true);
            if (!retrieveResult.success) return;

            const stored = retrieveResult.data.transaction;
            expect(stored.id).toBe(created.id);
            expect(stored.senderId).toBe(userA.id);
            expect(stored.receiverId).toBe(userB.id);
            expect(stored.amount).toBe(1000);
            expect(stored.description).toBe(description);

            // Verify every participant's independent balance effect in cents.
            const updatedBalanceA = await getOwnBalance(contextA, userA);
            const updatedBalanceB = await getOwnBalance(contextB, userB);
            const updatedBalanceC = await getOwnBalance(contextC, seededUserC);
            expect.soft(initialBalanceA - updatedBalanceA).toBe(1000);
            expect.soft(updatedBalanceB - initialBalanceB).toBe(1000);
            expect.soft(updatedBalanceC - initialBalanceC).toBe(0);
        } finally {
            for (const context of contexts.reverse()) {
                await context.dispose();
            }
        }
    });

    test('SEC-004: Unrelated user cannot retrieve a private transaction', {
        tag: '@known-defect',
        annotation: {
            type: 'issue',
            description: 'BUG-005: Private transaction accessible to unrelated user'
        }
    }, async ({ request }) => {
        expect(
            username === userA.username,
            'TEST_USERNAME must identify verified synthetic User A'
        ).toBe(true);

        // Create a synthetic user with no seeded contact relationships.
        const unrelatedUsername = `qe_unrelated_${Date.now()}`;
        const userResponse = await request.post('/users', {
            data: {
                firstName: 'QE',
                lastName: 'Unrelated',
                username: unrelatedUsername,
                password: password!,
                email: `${unrelatedUsername}@example.test`,
                phoneNumber: '555-0100',
                avatar: 'https://example.test/avatar.svg',
                balance: 50000,
                defaultPrivacyLevel: 'private'
            }
        });
        expect(userResponse.status()).toBe(201);

        // Project only safe identity fields from a response that contains a hash.
        const userBody = await userResponse.json() as { user?: unknown };
        const userObjectExists =
            typeof userBody.user === 'object' && userBody.user !== null;
        expect(userObjectExists, 'User C creation must return a user object')
            .toBe(true);
        if (!userObjectExists) return;

        const createdUser = userBody.user as {
            id?: unknown;
            username?: unknown;
        };
        expect(typeof createdUser.id).toBe('string');
        expect(createdUser.username).toBe(unrelatedUsername);
        const userC = {
            id: createdUser.id as string,
            username: unrelatedUsername
        };
        expect(userC.id === userA.id || userC.id === userB.id).toBe(false);

        // Prove no contact relationship exists in either direction.
        const contactsA = await getContactUserIds(request, userA.username);
        const contactsB = await getContactUserIds(request, userB.username);
        const contactsC = await getContactUserIds(request, userC.username);
        expect(contactsA.includes(userC.id)).toBe(false);
        expect(contactsB.includes(userC.id)).toBe(false);
        expect(contactsC.includes(userA.id)).toBe(false);
        expect(contactsC.includes(userB.id)).toBe(false);

        const configuredBaseURL = test.info().project.use.baseURL;
        expect(typeof configuredBaseURL).toBe('string');
        const contexts: APIRequestContext[] = [];

        try {
            const contextA = await playwrightRequest.newContext({
                baseURL: configuredBaseURL as string
            });
            contexts.push(contextA);
            const contextB = await playwrightRequest.newContext({
                baseURL: configuredBaseURL as string
            });
            contexts.push(contextB);
            const contextC = await playwrightRequest.newContext({
                baseURL: configuredBaseURL as string
            });
            contexts.push(contextC);

            await authenticate(contextA, userA);
            await authenticate(contextB, userB);
            await authenticate(contextC, userC);

            // Explicitly prove User C's session is authenticated.
            const checkAuthResponse = await contextC.get('/checkAuth');
            expect(checkAuthResponse.status()).toBe(200);
            const checkAuthBody = await checkAuthResponse.json() as {
                user?: { id?: string; username?: string };
            };
            expect(checkAuthBody.user?.id).toBe(userC.id);
            expect(checkAuthBody.user?.username).toBe(userC.username);

            const description = `SEC-004 private access ${Date.now()}`;
            const createResponse = await contextA.post('/transactions', {
                data: {
                    transactionType: 'payment',
                    receiverId: userB.id,
                    amount: '10.00',
                    description,
                    privacyLevel: 'private'
                }
            });
            expect(createResponse.status()).toBe(200);

            const createBody: unknown = await createResponse.json();
            const createResult = transactionResponseSchema.safeParse(createBody);
            expect(
                createResult.success,
                'Private transaction must match transactionResponseSchema'
            ).toBe(true);
            if (!createResult.success) return;

            const transactionId = createResult.data.transaction.id;
            expect(transactionId).toMatch(/^[A-Za-z0-9_-]+$/);
            const rawTransaction = (createBody as { transaction?: unknown })
                .transaction;
            const privacyLevel =
                typeof rawTransaction === 'object' && rawTransaction !== null
                    ? (rawTransaction as { privacyLevel?: unknown }).privacyLevel
                    : undefined;
            expect(privacyLevel).toBe('private');

            // Sender and recipient access prove that the ID is valid.
            await verifyPrivateTransactionAccess(contextA, transactionId);
            await verifyPrivateTransactionAccess(contextB, transactionId);

            // An unrelated user must receive a denial without transaction data.
            const unrelatedResponse = await contextC.get(
                `/transactions/${transactionId}`
            );
            const unrelatedText = await unrelatedResponse.text();
            let unrelatedBody: unknown;
            try {
                unrelatedBody = JSON.parse(unrelatedText);
            } catch {
                unrelatedBody = undefined;
            }
            const disclosedTransaction =
                typeof unrelatedBody === 'object' && unrelatedBody !== null &&
                'transaction' in unrelatedBody &&
                typeof (unrelatedBody as { transaction?: unknown }).transaction ===
                    'object';

            expect.soft([403, 404]).toContain(unrelatedResponse.status());
            expect.soft(disclosedTransaction).toBe(false);
        } finally {
            for (const context of contexts.reverse()) {
                await context.dispose();
            }
        }
    });
});
