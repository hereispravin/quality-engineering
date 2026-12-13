
// Calculates the expected remaining balance after a payment.
// All monetary values are represented in integer cents.

export function calculateExpectedBalance(
    initialBalance: number,
    paymentAmount: number
): number {

    return initialBalance - paymentAmount;

}
