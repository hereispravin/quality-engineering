# BUG-003: Zero-value payment accepted

## Status

Confirmed in the locally running Cypress Real World App.
Application remediation is pending.

## Classification

Functional validation defect - financial data integrity.

## Severity

High. A payment must transfer a positive monetary value.

## Preconditions

- The application frontend and backend are running.
- The sender and recipient are valid synthetic users.
- The sender is authenticated.

## Steps to reproduce

1. Start a new transaction.
2. Select Arvilla_Hegmann as the recipient.
3. Enter `0.00` as the payment amount.
4. Enter a valid description.
5. Observe that Pay remains enabled and submit the payment.

## Expected result

The payment is rejected because its amount is not greater than zero.
No transaction is created and account balances remain unchanged.

## Actual result

The application accepts and completes the zero-value payment.

## Potential impact

- Invalid transaction records
- Reconciliation noise
- Misleading payment history
- Inconsistent enforcement of monetary rules

## Related requirement

[REQ-PAY-004: Positive payment amount](../business-requirements.md#req-pay-004-positive-payment-amount)

## Automated regression coverage

- Test file: `tests/ui/payment-validation.spec.ts`
- Test: [PAY-006](../../tests/ui/payment-validation.spec.ts#L22)
- Tag: `@known-defect`

The business assertion requires the Pay button to be disabled.
The test currently fails because Pay remains enabled.

## Limitations

Testing uses synthetic data in a locally hosted demonstration application.
Downstream reporting effects have not been independently measured.
