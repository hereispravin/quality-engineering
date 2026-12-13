
import { test, expect } from '@playwright/test';

test('HEALTH-002: Backend API is accessible', async ({ request }) => {

    // Send an HTTP GET request directly to the backend.
    const response = await request.get('http://localhost:3001/');

    // Verify that the server returned HTTP 200.
    expect(response.status()).toBe(200);

    // Read the response body as text.
    const responseBody = await response.text();

    // Verify that the correct application is responding.
    expect(responseBody).toBe('Cypress Realworld App - backend');

});
