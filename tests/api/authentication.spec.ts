import {
    test,
    expect,
    request as playwrightRequest,
    type APIRequestContext,
    type APIResponse
} from '@playwright/test';

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

// These synthetic values cannot authenticate as a valid test user.
const incorrectPassword = 'API-AUTH-002-deliberately-incorrect';
const nonexistentUsername = 'api_auth_003_nonexistent_user';

// Reuse the experimentally verified login request without sharing sessions.
async function login(
    request: APIRequestContext,
    loginUsername: string,
    loginPassword: string
): Promise<APIResponse> {
    return request.post('/login', {
        data: {
            username: loginUsername,
            password: loginPassword
        }
    });
}

test('API-AUTH-001: Authenticate with valid credentials', async ({ request }) => {
    test.skip(!username || !password, 'Test credentials are not configured');

    const loginResponse = await login(request, username!, password!);
    expect(loginResponse.status()).toBe(200);

    // Assert only the required identity property, not the complete user object.
    const loginBody = await loginResponse.json() as {
        user?: { username?: string };
    };
    expect(loginBody.user?.username).toBe(username);

    // Inspect only safe cookie metadata and never expose the cookie value.
    const sessionCookie = (await request.storageState()).cookies.find(
        cookie => cookie.name === 'connect.sid'
    );
    expect(sessionCookie !== undefined).toBe(true);
    expect(sessionCookie?.httpOnly).toBe(true);

    // The same request context must carry the authenticated session cookie.
    const checkAuthResponse = await request.get('/checkAuth');
    expect(checkAuthResponse.status()).toBe(200);

    const checkAuthBody = await checkAuthResponse.json() as {
        user?: { username?: string };
    };
    expect(checkAuthBody.user?.username).toBe(username);
});

test('API-AUTH-002: Reject an incorrect password', async ({ request }) => {
    test.skip(!username, 'TEST_USERNAME is not configured');

    const loginResponse = await login(
        request,
        username!,
        incorrectPassword
    );
    expect(loginResponse.status()).toBe(401);
    expect(await loginResponse.text()).toBe('Unauthorized');

    // Failed authentication must not create an authenticated session cookie.
    const hasSessionCookie = (await request.storageState()).cookies.some(
        cookie => cookie.name === 'connect.sid'
    );
    expect(hasSessionCookie).toBe(false);

    const checkAuthResponse = await request.get('/checkAuth');
    expect(checkAuthResponse.status()).toBe(401);
});

test('API-AUTH-003: Reject a nonexistent username', async ({ request }) => {
    const loginResponse = await login(
        request,
        nonexistentUsername,
        'synthetic-non-secret'
    );
    expect(loginResponse.status()).toBe(401);
    expect(await loginResponse.text()).toBe('Unauthorized');

    // The fresh per-test request context must remain unauthenticated.
    const hasSessionCookie = (await request.storageState()).cookies.some(
        cookie => cookie.name === 'connect.sid'
    );
    expect(hasSessionCookie).toBe(false);

    const checkAuthResponse = await request.get('/checkAuth');
    expect(checkAuthResponse.status()).toBe(401);
});

test('API-AUTH-004: Access transactions with an authenticated session', async ({ request }) => {
    test.skip(!username || !password, 'Test credentials are not configured');

    const loginResponse = await login(request, username!, password!);
    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json() as {
        user?: { username?: string };
    };
    expect(loginBody.user?.username).toBe(username);

    const transactionsResponse = await request.get('/transactions');
    expect(transactionsResponse.status()).toBe(200);

    // Reduce assertions to safe shape checks instead of printing transaction data.
    const transactionsBody = await transactionsResponse.json() as {
        pageData?: unknown;
        results?: unknown;
    };
    expect(
        Object.prototype.hasOwnProperty.call(transactionsBody, 'pageData')
    ).toBe(true);
    expect(
        Object.prototype.hasOwnProperty.call(transactionsBody, 'results')
    ).toBe(true);
    expect(Array.isArray(transactionsBody.results)).toBe(true);
});

test('API-AUTH-005: Reject unauthenticated protected requests', async ({ request }) => {
    // Playwright creates a fresh request context for this independent test.
    const checkAuthResponse = await request.get('/checkAuth');
    expect(checkAuthResponse.status()).toBe(401);

    const checkAuthBody = await checkAuthResponse.json() as {
        error?: string;
    };
    expect(checkAuthBody.error).toBe('User is unauthorized');

    const transactionsResponse = await request.get('/transactions');
    expect(transactionsResponse.status()).toBe(401);

    const transactionsBody = await transactionsResponse.json() as {
        error?: string;
    };
    expect(transactionsBody.error).toBe('Unauthorized');
});

test('API-AUTH-006: Logout invalidates the authenticated session', async ({ request }) => {
    test.skip(!username || !password, 'Test credentials are not configured');

    const loginResponse = await login(request, username!, password!);
    expect(loginResponse.status()).toBe(200);

    // Establish that the session works before invalidating it.
    const authenticatedResponse = await request.get('/checkAuth');
    expect(authenticatedResponse.status()).toBe(200);

    const authenticatedBody = await authenticatedResponse.json() as {
        user?: { username?: string };
    };
    expect(authenticatedBody.user?.username).toBe(username);

    // Retain the original cookie only in memory for server-side invalidation proof.
    const originalSessionCookie = (await request.storageState()).cookies.find(
        cookie => cookie.name === 'connect.sid'
    );
    expect(originalSessionCookie !== undefined).toBe(true);

    // Create an isolated context containing only the original session state.
    const configuredBaseURL = test.info().project.use.baseURL;
    expect(typeof configuredBaseURL).toBe('string');

    const backendOrigin = new URL(configuredBaseURL as string).origin;
    const oldSessionContext = await playwrightRequest.newContext({
        baseURL: backendOrigin,
        storageState: {
            cookies: [originalSessionCookie!],
            origins: []
        }
    });

    try {
        // Verify safe metadata before using the cookie against this origin.
        const replayCookie = (await oldSessionContext.storageState()).cookies.find(
            cookie => cookie.name === 'connect.sid'
        );
        expect(replayCookie !== undefined).toBe(true);
        expect(replayCookie?.domain.replace(/^\./, '')).toBe(
            new URL(backendOrigin).hostname
        );
        expect(replayCookie?.path).toBe('/');
        expect(replayCookie?.secure).toBe(false);

        // A successful pre-logout request proves the old cookie is supplied.
        const oldSessionBeforeLogout = await oldSessionContext.get(
            '/checkAuth'
        );
        expect(new URL(oldSessionBeforeLogout.url()).origin).toBe(
            backendOrigin
        );
        expect(oldSessionBeforeLogout.status()).toBe(200);

        const oldSessionBody = await oldSessionBeforeLogout.json() as {
            user?: { username?: string };
        };
        expect(oldSessionBody.user?.username).toBe(username);

        const logoutResponse = await request.post('/logout', {
            maxRedirects: 0
        });
        expect(logoutResponse.status()).toBe(302);
        expect(logoutResponse.headers().location).toBe('/');

        // Verify removal by cookie name without exposing its former value.
        const hasSessionCookie = (await request.storageState()).cookies.some(
            cookie => cookie.name === 'connect.sid'
        );
        expect(hasSessionCookie).toBe(false);

        const checkAuthResponse = await request.get('/checkAuth');
        expect(checkAuthResponse.status()).toBe(401);

        const transactionsResponse = await request.get('/transactions');
        expect(transactionsResponse.status()).toBe(401);

        // Reusing the proven cookie must now fail after server invalidation.
        const oldSessionCheck = await oldSessionContext.get('/checkAuth');
        expect(new URL(oldSessionCheck.url()).origin).toBe(backendOrigin);
        expect(oldSessionCheck.status()).toBe(401);

        const oldSessionTransactions = await oldSessionContext.get(
            '/transactions'
        );
        expect(new URL(oldSessionTransactions.url()).origin).toBe(
            backendOrigin
        );
        expect(oldSessionTransactions.status()).toBe(401);
    } finally {
        await oldSessionContext.dispose();
    }
});

// Missing-field checks need no valid credentials and remain independently runnable.
const missingFieldCases = [
    {
        id: 'API-AUTH-007',
        title: 'Reject login without a username',
        body: { password: 'synthetic-non-secret' }
    },
    {
        id: 'API-AUTH-008',
        title: 'Reject login without a password',
        body: { username: 'api_auth_missing_field_check' }
    }
];

for (const testCase of missingFieldCases) {
    test(`${testCase.id}: ${testCase.title}`, async ({ request }) => {
        const loginResponse = await request.post('/login', {
            data: testCase.body
        });
        expect(loginResponse.status()).toBe(400);

        const hasSessionCookie = (await request.storageState()).cookies.some(
            cookie => cookie.name === 'connect.sid'
        );
        expect(hasSessionCookie).toBe(false);
    });
}
