
import { test, expect } from '@playwright/test';

test('Framework can launch a browser and verify content', async ({ page }) => {

    // Create a simple web page inside the browser.
    await page.setContent(`
    <html>
      <body>
        <h1>Quality Engineering</h1>
        <p>Framework is ready.</p>
      </body>
    </html>
  `);

    // Locate the heading and verify that it is visible.
    await expect(
        page.getByRole('heading', {
            name: 'Quality Engineering'
        })
    ).toBeVisible();

});
