
import { test, expect } from '@playwright/test';
import { transactionSchema } from '../../schemas/transaction';

// Synthetic transaction response used for schema testing.
const validTransaction = {
    id: 'transaction-001',
    amount: 1050,
    description: 'QE Test Payment',
    senderId: 'uBmeaz5pX',
    receiverId: 'GjWovtg2r',
    status: 'complete'
};

test('SCHEMA-001: Accept valid transaction data', () => {

    const result = transactionSchema.safeParse(validTransaction);

    expect(result.success).toBe(true);

});

test('SCHEMA-002: Reject amount represented as text', () => {

    const invalidTransaction = {
        ...validTransaction,
        amount: '1050'
    };

    const result = transactionSchema.safeParse(invalidTransaction);

    expect(result.success).toBe(false);

});

test('SCHEMA-003: Reject fractional cents', () => {

    const invalidTransaction = {
        ...validTransaction,
        amount: 10.50
    };

    const result = transactionSchema.safeParse(invalidTransaction);

    expect(result.success).toBe(false);

});

test('SCHEMA-004: Reject missing transaction identifier', () => {

    const invalidTransaction = {
        ...validTransaction,
        id: undefined
    };

    const result = transactionSchema.safeParse(invalidTransaction);

    expect(result.success).toBe(false);

});

test('SCHEMA-005: Reject negative payment amount', () => {

    const invalidTransaction = {
        ...validTransaction,
        amount: -1050
    };

    const result = transactionSchema.safeParse(invalidTransaction);

    expect(result.success).toBe(false);

});


test('SCHEMA-006: Valid schema does not guarantee business correctness', () => {

    // Simulate the incorrect amount observed in BUG-002.
    const incorrectTransaction = {
        ...validTransaction,
        amount: 1000
    };

    // The structure is still valid.
    const result = transactionSchema.safeParse(incorrectTransaction);

    expect(result.success).toBe(true);

    // The monetary value is nevertheless incorrect.
    expect(incorrectTransaction.amount).not.toBe(1050);

});
