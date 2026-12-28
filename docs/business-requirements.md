
# Business Requirements

## 1. Purpose

Define independently specified quality requirements
for testing Cypress Real World App.

The requirements guide test design, risk analysis,
automation coverage and defect investigation.

These are proposed requirements for this quality
engineering portfolio, not official upstream
product specifications.

## 2. Business objective

Enable authenticated users to transfer money
accurately, securely and reliably while maintaining
consistent account balances and transaction records.

## 3. Authentication requirements

### REQ-AUTH-001: Valid authentication

A user with valid credentials shall be able to
sign in successfully.

### REQ-AUTH-002: Invalid authentication

A user with invalid credentials shall not be
granted authenticated access.

### REQ-AUTH-003: Sensitive data protection

Authentication responses shall not expose
passwords or password hashes.

### REQ-AUTH-004: Session protection

Unauthenticated users shall not be able to
access protected application resources.

## 4. Authorisation requirements

### REQ-SEC-001: Transaction ownership

Users shall not be able to initiate payments
on behalf of another user without authorisation.

### REQ-SEC-002: Private transaction access

Private transaction information shall be
accessible only to authorised users.

## 5. Payment requirements

### REQ-PAY-001: Successful payment

An authenticated user shall be able to initiate
a valid payment to an eligible recipient.

### REQ-PAY-002: Monetary precision

The processed payment amount shall exactly match
the valid amount submitted by the user.

Amounts with up to two decimal places shall
preserve their monetary value.

### REQ-PAY-003: Recipient accuracy

The processed payment shall identify the
recipient selected by the sender.

### REQ-PAY-004: Positive payment amount

A payment amount shall be greater than zero.

### REQ-PAY-005: Valid monetary format

Invalid monetary input shall not result in
a completed payment.

## 6. Transaction integrity requirements

### REQ-INT-001: Sender balance accuracy

For a successful balance-funded payment,
without fees or concurrent balance changes,
the sender balance shall decrease by exactly
the processed payment amount.

### REQ-INT-002: Recipient balance accuracy

For a successful payment credited to the
recipient's application balance, that balance
shall increase by exactly the payment amount.

### REQ-INT-003: Transaction record accuracy

A completed transaction record shall contain
the correct sender, recipient, amount,
description and transaction status.

### REQ-INT-004: UI and API consistency

The payment information displayed in the user
interface shall be consistent with the
corresponding API transaction data.

### REQ-INT-005: Unique transaction identity

Each distinct completed transaction shall
have a unique transaction identifier.

## 7. Reliability requirements

### REQ-REL-001: Failed transaction integrity

A failed payment shall not produce an
unintended financial balance change.

### REQ-REL-002: Duplicate submission protection

Repeated submissions of the same logical
payment operation shall not produce unintended
duplicate payments.

The exact duplicate-identification mechanism
requires further investigation.

### REQ-REL-003: Failure feedback

When a payment cannot be completed, the user
shall receive meaningful failure feedback.

## 8. Scope limitations

The following areas require additional
application discovery or specification:

- External bank funding behaviour
- Insufficient balance handling
- Transaction fees
- Maximum payment amounts
- Session expiration policies
- Concurrent transaction processing
- Duplicate request identification
- Transaction reversal and refund behaviour

Requirements shall not be treated as verified
application capabilities until supported by
appropriate testing evidence.

## 9. Existing quality findings

| Requirement | Finding |
|---|---|
| [REQ-AUTH-003](#req-auth-003-sensitive-data-protection) | [BUG-001](defects/BUG-001-password-hash-exposure.md): Password hash exposure |
| [REQ-SEC-002](#req-sec-002-private-transaction-access) | [BUG-005](defects/BUG-005-private-transaction-access-control.md): Private transaction accessible to unrelated authenticated user |
| [REQ-PAY-002](#req-pay-002-monetary-precision) | [BUG-002](defects/BUG-002-payment-precision-loss.md): Payment precision loss |
| [REQ-PAY-004](#req-pay-004-positive-payment-amount) | [BUG-003](defects/BUG-003-zero-value-payment-accepted.md): Zero-value payment accepted |
| [REQ-PAY-004](#req-pay-004-positive-payment-amount), [REQ-INT-001](#req-int-001-sender-balance-accuracy) | [BUG-004](defects/BUG-004-negative-payment-accepted.md): Negative payment accepted and credits sender balance |

The findings were discovered during initial
manual application exploration.
