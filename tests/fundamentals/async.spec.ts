
import { test, expect } from '@playwright/test';

test('TS-006: Understand promises and await', async ({ page }) => {

    // Create a controlled webpage for this learning exercise.
    await page.setContent('<h1>Transaction Complete</h1>');

    // Locate the heading.
    const heading = page.getByRole('heading');

    // Start retrieving the text without awaiting the result.
    const textPromise = heading.textContent();

    // Verify that the returned object is a Promise.
    expect(textPromise).toBeInstanceOf(Promise);

    // Wait for the Promise to resolve.
    const actualText = await textPromise;

    // Verify the resolved text.
    //expect(actualText).toBe('Transaction Complete');

    // shortest form of the above code
    // await expect(page.getByRole('heading')).toHaveText('Transaction Complete');

});


test('TS-007: Verify automatic assertion waiting', async ({ page }) => {

    // Create an initial transaction status.
    await page.setContent('<h1>Processing Payment</h1>');

    // Simulate an application updating its status after 1 second.
    await page.evaluate(() => {

        setTimeout(() => {
            document.querySelector('h1')!.textContent =
                'Transaction Complete';
        }, 1000);

    });

    // Playwright retries the assertion until the text changes.
    await expect(page.getByRole('heading')).toHaveText(
        'Transaction Complete'
    );

});
