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

## Actual result

The application accepts and completes the negative payment to the selected
receiver. Instead of rejecting the transaction, it deposits money into the
sender's account and increases the sender's balance.

## Potential impact

- Financial balance corruption
- Unauthorized sender balance increases
- Repeatable balance manipulation using any receiver
- Reconciliation failures
- Loss of confidence in transaction integrity

## Release assessment

BUG-004 prevents a positive release recommendation until remediation is
implemented and verified with the unchanged regression test.

## Related requirement

- [REQ-PAY-004: Positive payment amount](../business-requirements.md#req-pay-004-positive-payment-amount)
- [REQ-INT-001: Sender balance accuracy](../business-requirements.md#req-int-001-sender-balance-accuracy)

## Automated regression coverage

- Test file: `tests/ui/payment-validation.spec.ts`
- Test: PAY-007
- Tag: `@known-defect`

The business assertion requires the Pay button to be disabled.
The test currently fails because Pay remains enabled.

Automated verification of the resulting sender balance increase is not yet
included in PAY-007.

## Limitations

Testing uses synthetic data in a locally hosted demonstration application.
The sender balance increase has been confirmed, but its full downstream
financial and reporting impact has not been independently measured.
