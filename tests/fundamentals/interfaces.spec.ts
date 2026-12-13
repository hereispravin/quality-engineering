
import { test, expect } from '@playwright/test';
import type { Transaction } from '../../types/transaction';

test('TS-002: Represent structured transaction data', () => {

    // Create an object that follows the Transaction interface.
    const transaction: Transaction = {
        sender: 'Heath93',
        recipient: 'Arvilla_Hegmann',
        amount: 1050,
        description: 'QE Test Payment 001'
    };

    // Verify individual transaction properties.
    expect(transaction.sender).toBe('Heath93');
    expect(transaction.recipient).toBe('Arvilla_Hegmann');
    expect(transaction.amount).toBe(1050);
    expect(transaction.description).toBe('QE Test Payment 001');

});
