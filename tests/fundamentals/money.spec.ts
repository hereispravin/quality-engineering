
import { test, expect } from '@playwright/test';
import { calculateExpectedBalance } from '../../utils/money';

test('TS-003: Calculate balance after a decimal payment', () => {

    // $1509.53 represented in cents.
    const initialBalance = 150953;

    // $10.50 represented in cents.
    const paymentAmount = 1050;

    // Execute our reusable calculation function.
    const actualBalance = calculateExpectedBalance(
        initialBalance,
        paymentAmount
    );

    // Independently defined expected result: $1499.03.
    expect(actualBalance).toBe(149903);

});

test('TS-004: Calculate balance after full balance payment', () => {

    const actualBalance = calculateExpectedBalance(5000, 5000);

    expect(actualBalance).toBe(0);

});

test('TS-005: Preserve precision for a one-cent payment', () => {

    const actualBalance = calculateExpectedBalance(1000, 1);

    expect(actualBalance).toBe(999);

});
