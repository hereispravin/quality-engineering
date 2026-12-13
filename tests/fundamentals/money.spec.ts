
import { test, expect } from '@playwright/test';
import { calculateExpectedBalance } from '../../utils/money';
import { moneyTestCases } from '../../test-data/money-cases';

// Generate an independent automated test for each dataset entry.
for (const testCase of moneyTestCases) {

    test(`${testCase.id}: ${testCase.description}`, () => {

        // Execute our independent balance calculation.
        const actualBalance = calculateExpectedBalance(
            testCase.initialBalance,
            testCase.paymentAmount
        );

        // Compare the calculated result with the expected result.
        expect(actualBalance).toBe(testCase.expectedBalance);

    });

}
