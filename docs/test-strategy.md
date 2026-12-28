
# Test Strategy

## Objective

Verify that Cypress Real World App processes financial
transactions accurately, securely and reliably.

Demonstrate maintainable UI, API and integration automation
with evidence of effective defect detection.

## Scope

- Authentication and session protection
- Payment processing and monetary accuracy
- Transaction records and account balances
- Authorisation and sensitive data protection
- Error handling and transaction reliability

## Risk-based coverage

| Risk | Priority | Requirement | Coverage | Automated evidence |
|---|---|---|---|---|
| Invalid authentication | High | [REQ-AUTH-002](business-requirements.md#req-auth-002-invalid-authentication) | Implemented | [AUTH-002](../tests/ui/authentication.spec.ts#L25), [AUTH-003](../tests/ui/authentication.spec.ts#L45), [API-AUTH-002](../tests/api/authentication.spec.ts#L59), [API-AUTH-003](../tests/api/authentication.spec.ts#L80) check rejection of invalid credentials. |
| Password hash exposure | High | [REQ-AUTH-003](business-requirements.md#req-auth-003-sensitive-data-protection) | Implemented | [SEC-001](../tests/api/security.spec.ts#L104) and [SEC-002](../tests/api/security.spec.ts#L136) check that authentication responses omit the password property. |
| Unauthorised access | High | [REQ-AUTH-004](business-requirements.md#req-auth-004-session-protection), [REQ-SEC-001](business-requirements.md#req-sec-001-transaction-ownership), [REQ-SEC-002](business-requirements.md#req-sec-002-private-transaction-access) | Implemented | [AUTH-004](../tests/ui/authentication.spec.ts#L62), [AUTH-005](../tests/ui/authentication.spec.ts#L81), [API-AUTH-005](../tests/api/authentication.spec.ts#L127), [API-AUTH-006](../tests/api/authentication.spec.ts#L146) and [SEC-003](../tests/api/security.spec.ts#L190), [SEC-004](../tests/api/security.spec.ts#L289) cover session protection, ownership and private-record access. |
| Incorrect payment amount | Critical | [REQ-PAY-002](business-requirements.md#req-pay-002-monetary-precision) | Implemented | [PAY-001](../tests/ui/payment.spec.ts#L14), [PAY-002](../tests/ui/payment.spec.ts#L15), [PAY-003](../tests/ui/payment.spec.ts#L16), [PAY-004](../tests/ui/payment.spec.ts#L17) and [API-PAY-001](../tests/api/payment.spec.ts#L141), [API-PAY-002](../tests/api/payment.spec.ts#L177), [API-PAY-003](../tests/api/payment.spec.ts#L118), [API-PAY-004](../tests/api/payment.spec.ts#L124) check amounts against independently defined cents. |
| Incorrect recipient | Critical | [REQ-PAY-003](business-requirements.md#req-pay-003-recipient-accuracy) | Implemented | [API-PAY-001](../tests/api/payment.spec.ts#L141), [API-PAY-002](../tests/api/payment.spec.ts#L177) and [HIST-001](../tests/ui/transaction-history.spec.ts#L54), [HIST-002](../tests/ui/transaction-history.spec.ts#L130) check the intended recipient. |
| Incorrect account balances | Critical | [REQ-INT-001](business-requirements.md#req-int-001-sender-balance-accuracy), [REQ-INT-002](business-requirements.md#req-int-002-recipient-balance-accuracy) | Implemented | [API-PAY-003](../tests/api/payment.spec.ts#L118), [API-PAY-004](../tests/api/payment.spec.ts#L124) and [SEC-003](../tests/api/security.spec.ts#L190) verify sender debits and recipient credits. |
| Invalid payment accepted | High | [REQ-PAY-004](business-requirements.md#req-pay-004-positive-payment-amount), [REQ-PAY-005](business-requirements.md#req-pay-005-valid-monetary-format) | Partial | [PAY-005](../tests/ui/payment-validation.spec.ts#L46), [PAY-006](../tests/ui/payment-validation.spec.ts#L22), [PAY-007](../tests/ui/payment-validation.spec.ts#L29), [PAY-008](../tests/ui/payment-validation.spec.ts#L16) check UI input validation and Pay-button state. Zero and negative submission outcomes lack automated coverage. |
| Inconsistent transaction data | High | [REQ-INT-003](business-requirements.md#req-int-003-transaction-record-accuracy), [REQ-INT-004](business-requirements.md#req-int-004-ui-and-api-consistency) | Implemented | [API-PAY-002](../tests/api/payment.spec.ts#L177) and [HIST-001](../tests/ui/transaction-history.spec.ts#L54), [HIST-002](../tests/ui/transaction-history.spec.ts#L130) check stored or displayed transaction details. |
| Duplicate payment | Critical | [REQ-REL-002](business-requirements.md#req-rel-002-duplicate-submission-protection) | Deferred | No automated duplicate-submission scenario. |
| Failed payment changes balance | Critical | [REQ-REL-001](business-requirements.md#req-rel-001-failed-transaction-integrity) | Partial | [PAY-005](../tests/ui/payment-validation.spec.ts#L46) verifies unchanged sender balance and no transaction POST during the invalid-input interaction. Post-submission failure is uncovered. |
| Unclear failure feedback | Medium | [REQ-REL-003](business-requirements.md#req-rel-003-failure-feedback) | Partial | [PAY-005](../tests/ui/payment-validation.spec.ts#L46) and [PAY-008](../tests/ui/payment-validation.spec.ts#L16) check invalid-amount feedback. Post-submission failure feedback is uncovered. |

Priorities reflect potential production business impact,
not measured risk in this demo application. Coverage describes the automated
scenarios, including checks that fail on known defects.

## Automation approach

- UI: Critical user journeys and user-facing behaviour.
- API: Business logic, validation and authorisation.
- Hybrid: Cross-layer transaction and balance verification.
- Unit: Verification of reusable framework utilities.

Avoid duplicating coverage across layers without justification.

## Test data and reliability

- Use synthetic test users and transactions.
- Establish known test preconditions.
- Isolate tests from previous execution state.
- Calculate expected results independently.
- Prefer Playwright auto-retrying assertions over fixed waits.

## Known findings

- [BUG-001: Password hash exposure](defects/BUG-001-password-hash-exposure.md)
- [BUG-002: Monetary precision loss](defects/BUG-002-payment-precision-loss.md)
- [BUG-003: Zero-value payment accepted](defects/BUG-003-zero-value-payment-accepted.md)
- [BUG-004: Negative payment accepted and credits sender balance](defects/BUG-004-negative-payment-accepted.md)

## Quality gates

- TypeScript type checking succeeds.
- Critical business scenarios are covered.
- Regression tests produce reproducible results.
- Known defects are explicitly reported.
- Controlled defect experiments demonstrate detection.
- CI execution produces accessible test reports.

Unresolved critical defects prevent a positive
release recommendation.

## Out of scope

- Production-scale performance testing
- Comprehensive penetration testing
- Real banking integrations
- Exhaustive browser and device compatibility

## Requirements

See [Business Requirements](business-requirements.md).

Requirements and risk priorities are proposed for this
portfolio and are not official upstream specifications.
