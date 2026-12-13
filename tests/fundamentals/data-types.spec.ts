
import { test, expect } from '@playwright/test';

test('TS-001: Represent financial transaction data', () => {

    // Text values are represented using the string type.
    const sender: string = 'Heath93';
    const recipient: string = 'Arvilla_Hegmann';

    // Monetary values are represented in integer cents.
    const initialBalance: number = 150953;
    const paymentAmount: number = 1050;

    // A boolean represents a true or false condition.
    const paymentSuccessful: boolean = true;

    // Calculate the expected remaining balance.
    const expectedBalance: number =
        initialBalance - paymentAmount;

    // Verify the values.
    expect(sender).toBe('Heath93');
    expect(recipient).toBe('Arvilla_Hegmann');
    expect(paymentSuccessful).toBe(true);
    expect(expectedBalance).toBe(149903);

});
