# BUG-004: Negative payment accepted and credits sender balance

## Status

Confirmed in the locally running Cypress Real World App.
Application remediation is pending.

## Classification

Functional validation and sender-balance integrity defect.

## Severity

Critical and release-blocking. The application must not process a payment
with a negative monetary value or allow it to increase the sender's balance.

## Preconditions

- The application frontend and backend are running.
- The sender and recipient are valid synthetic users.
- The sender is authenticated.

## Steps to reproduce

1. Start a new transaction.
2. Select Arvilla_Hegmann as the recipient.
3. Enter `-10.00` as the payment amount.
4. Enter a valid description.
5. Observe that Pay remains enabled and submit the payment.

## Expected result

The payment is rejected because its amount is not greater than zero.
No transaction is created and account balances remain unchanged.

## Observed application behavior

During manual verification, the application accepted and completed the negative
payment to the selected receiver and increased the sender's balance.

## Potential impact

- Financial balance corruption
- Unauthorized sender balance increases
- Repeatable balance manipulation using any receiver
- Reconciliation failures
- Loss of confidence in transaction integrity

## Release assessment

[BUG-004](#observed-application-behavior) prevents a positive release recommendation. Verify the Pay-button
fix with [PAY-007](../../tests/ui/payment-validation.spec.ts#L29). Verify separately that an attempted negative payment is
rejected, creates no transaction, and leaves account balances unchanged.

## Related requirement

- [REQ-PAY-004: Positive payment amount](../business-requirements.md#req-pay-004-positive-payment-amount)
- [REQ-INT-001: Sender balance accuracy](../business-requirements.md#req-int-001-sender-balance-accuracy)

## Automated regression coverage

- Test: [PAY-007](../../tests/ui/payment-validation.spec.ts#L29)
- Tag: `@known-defect`

[PAY-007](../../tests/ui/payment-validation.spec.ts#L29) checks the displayed amount and requires Pay to be disabled. It fails
when Pay remains enabled. It does not submit the payment or independently
verify rejection, absence of transaction creation, or unchanged balances.

## Limitations

Testing uses synthetic data in a locally hosted demonstration application.
The sender balance increase has been confirmed, but its full downstream
financial and reporting impact has not been independently measured.
