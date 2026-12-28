
# BUG-002: Decimal payment amount truncated by backend

## Status

Reproduced through UI and API regression testing.
Root cause identified through source review.

## Classification

Functional defect - financial data integrity.

## Proposed severity

High, assuming production financial transaction requirements.
Actual impact is limited to this demonstration application.

## Environment

- Application: Cypress Real World App
- Application commit:
  0729f68ac220f7cda4ad09c5693dba11d7c532c6
- Operating system: Windows
- Node.js: 22.20.0
- Yarn: 1.22.22
- Browser: Chrome

## Preconditions

- Application frontend and backend are running.
- Sender has sufficient funds.
- Sender and recipient are valid synthetic users.

## Test data

- Sender: Heath93
- Recipient: Arvilla_Hegmann
- Amount: $10.50
- Description: QE Test Payment 001
- Initial sender balance: $1509.53

## Steps to reproduce

1. Sign in as Heath93.
2. Start a new transaction.
3. Select Arvilla_Hegmann as the recipient.
4. Enter 10.50 as the payment amount.
5. Enter QE Test Payment 001 as the description.
6. Click Pay.
7. Observe the payment confirmation and account balance.
8. Inspect the POST /transactions API response.

## Expected result

Based on the proposed monetary accuracy requirement:

- Payment amount: $10.50
- API transaction amount: 1050 cents
- Remaining sender balance: $1499.03

## Actual result

- Payment amount: $10.00
- API transaction amount: 1000 cents
- Remaining sender balance: $1499.53
- HTTP status: 200 OK

The submitted decimal portion of $0.50 is lost.

## API evidence

Endpoint: POST http://localhost:3001/transactions

Request payload:

    {
      "transactionType": "payment",
      "amount": "10.50",
      "description": "QE Test Payment 001",
      "senderId": "uBmeaz5pX",
      "receiverId": "GjWovtg2hr"
    }

Relevant response excerpt:

    {
      "transaction": {
        "id": "qyv-Gt46N",
        "amount": 1000,
        "description": "QE Test Payment 001",
        "receiverId": "GjWovtg2hr",
        "senderId": "uBmeaz5pX",
        "status": "complete"
      }
    }

## Root cause analysis

The transaction amount validator in backend/validators.ts
uses:

    body("amount").isNumeric().trim().toInt(),

This converts the submitted amount to an integer,
discarding the decimal portion.

The transaction creation function in backend/database.ts
then multiplies that integer by 100:

    amount: transactionDetails.amount * 100,

Consequently, 10.50 becomes 1000 cents instead of
1050 cents.

This explanation is supported by source-code review
and the observed API response.

## Potential business impact

- Incorrect payment amounts
- Incorrect sender and recipient balances
- Financial reconciliation discrepancies
- Reduced customer confidence
- Potential cumulative monetary discrepancies

## Proposed remediation

Validate monetary input and convert it accurately
into integer cents without losing decimal precision.

The implementation must also handle invalid amounts,
rounding rules and monetary boundaries.

## Automation recommendation

Implement automated regression tests that independently
verify:

- Submitted payment amount
- API response amount
- Persisted transaction amount
- Sender balance
- Recipient balance
- UI confirmation message

Expected monetary values must not be calculated using
the same potentially defective application logic.

## Test effectiveness opportunity

1. Execute a regression test against the original defect.
2. Confirm failure for the expected monetary assertion.
3. Apply a reviewed correction in a separate branch.
4. Execute the unchanged test.
5. Confirm that the test passes.
6. Reintroduce the defect in a controlled environment.
7. Verify that the test detects the defect again.

## Limitations

This finding concerns a locally hosted demonstration
application containing synthetic financial data.

The proposed business requirement is independently
defined for this QA portfolio and is not claimed to
be an official upstream product requirement.

No application fix has been implemented or verified.

## Related requirement

[REQ-PAY-002: Monetary precision](../business-requirements.md#req-pay-002-monetary-precision)

## Automated regression coverage

| Test file | Regression tests |
|---|---|
| tests/ui/payment.spec.ts | [PAY-002](../../tests/ui/payment.spec.ts#L15), [PAY-003](../../tests/ui/payment.spec.ts#L16), [PAY-004](../../tests/ui/payment.spec.ts#L17) |
| tests/api/payment.spec.ts | [API-PAY-003](../../tests/api/payment.spec.ts#L118), [API-PAY-004](../../tests/api/payment.spec.ts#L124) |

All listed tests are confirmed [BUG-002](#root-cause-analysis) regressions and tagged
`@known-defect` without weakening their business assertions.

Latest API regression results:

| Test | Submitted | Expected | Processed and stored | Sender reduction | Recipient increase | Result |
|---|---:|---:|---:|---:|---:|---|
| [API-PAY-003](../../tests/api/payment.spec.ts#L118) | $10.50 | 1050 cents | 1000 cents | 1000 cents | 1000 cents | Failed for [BUG-002](#root-cause-analysis) |
| [API-PAY-004](../../tests/api/payment.spec.ts#L124) | $0.01 | 1 cent | 0 cents | 0 cents | 0 cents | Failed for [BUG-002](#root-cause-analysis). Zero amount also failed the positive-amount schema. |

Execute using:

    npm run test:known-defects

Business assertions remain unchanged.

Application remediation is pending.
