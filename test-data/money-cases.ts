
// Defines the required structure of a monetary test case.
export interface MoneyTestCase {
    id: string;
    description: string;
    initialBalance: number;
    paymentAmount: number;
    expectedBalance: number;
}

// All monetary amounts are represented in integer cents.
// Expected results are defined independently of the utility.
export const moneyTestCases: MoneyTestCase[] = [
    {
        id: 'MONEY-001',
        description: 'Whole-dollar payment',
        initialBalance: 5000,
        paymentAmount: 1000,
        expectedBalance: 4000
    },
    {
        id: 'MONEY-002',
        description: 'Decimal payment',
        initialBalance: 150953,
        paymentAmount: 1050,
        expectedBalance: 149903
    },
    {
        id: 'MONEY-003',
        description: 'Payment ending in 99 cents',
        initialBalance: 5000,
        paymentAmount: 1099,
        expectedBalance: 3901
    },
    {
        id: 'MONEY-004',
        description: 'One-cent payment',
        initialBalance: 1000,
        paymentAmount: 1,
        expectedBalance: 999
    },
    {
        id: 'MONEY-005',
        description: 'Full balance payment',
        initialBalance: 5000,
        paymentAmount: 5000,
        expectedBalance: 0
    },
    {
        id: 'MONEY-006',
        description: 'Zero-value subtraction',
        initialBalance: 5000,
        paymentAmount: 0,
        expectedBalance: 5000
    }
];
