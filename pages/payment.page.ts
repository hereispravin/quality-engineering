import type { Locator, Page } from '@playwright/test';

// Encapsulates only the reusable interactions in the payment workflow.
export class PaymentPage {
    private readonly newTransactionLink: Locator;
    private readonly recipientSearchInput: Locator;
    private readonly amountInput: Locator;
    private readonly descriptionInput: Locator;
    private readonly payButton: Locator;

    constructor(private readonly page: Page) {
        // These locators were verified against the running application.
        this.newTransactionLink = page.getByRole('link', {
            name: 'New',
            exact: true
        });
        this.recipientSearchInput = page.getByRole('textbox', {
            name: 'Search...'
        });
        this.amountInput = page.getByRole('textbox', { name: 'Amount' });
        this.descriptionInput = page.getByRole('textbox', {
            name: 'Add a note'
        });
        this.payButton = page.getByRole('button', {
            name: 'Pay',
            exact: true
        });
    }

    // Open the first step of the new transaction workflow.
    async openNewTransaction(): Promise<void> {
        await this.newTransactionLink.click();
    }

    // Search by username and select the matching recipient.
    async selectRecipient(username: string): Promise<void> {
        await this.recipientSearchInput.fill(username);
        await this.page.getByRole('listitem').filter({
            hasText: `U: ${username}`
        }).click();
    }

    // Enter the values required to enable payment submission.
    async enterPaymentDetails(
        amount: string,
        description: string
    ): Promise<void> {
        await this.amountInput.fill(amount);
        await this.descriptionInput.fill(description);
    }

    // Submit the completed payment form.
    async submitPayment(): Promise<void> {
        await this.payButton.click();
    }
}
