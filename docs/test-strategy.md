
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
| Invalid authentication | High | REQ-AUTH-002 | Implemented | AUTH-002, AUTH-003, API-AUTH-002, API-AUTH-003 check rejection of invalid credentials. |
| Password hash exposure | High | REQ-AUTH-003 | Implemented | SEC-001 and SEC-002 check that authentication responses omit the password property. |
| Unauthorised access | High | REQ-AUTH-004, REQ-SEC-001/002 | Implemented | AUTH-004, AUTH-005, API-AUTH-005, API-AUTH-006 and SEC-003/004 cover session protection, ownership and private-record access. |
| Incorrect payment amount | Critical | REQ-PAY-002 | Implemented | PAY-001–004 and API-PAY-001–004 check amounts against independently defined cents. |
| Incorrect recipient | Critical | REQ-PAY-003 | Implemented | API-PAY-001/002 and HIST-001/002 check the intended recipient. |
| Incorrect account balances | Critical | REQ-INT-001/002 | Implemented | API-PAY-003/004 and SEC-003 verify sender debits and recipient credits. |
| Invalid payment accepted | High | REQ-PAY-004/005 | Partial | PAY-005–008 check UI input validation and Pay-button state. Zero and negative submission outcomes lack automated coverage. |
| Inconsistent transaction data | High | REQ-INT-003/004 | Implemented | API-PAY-002 and HIST-001/002 check stored or displayed transaction details. |
| Duplicate payment | Critical | REQ-REL-002 | Deferred | No automated duplicate-submission scenario. |
| Failed payment changes balance | Critical | REQ-REL-001 | Partial | PAY-005 verifies unchanged sender balance and no transaction POST during the invalid-input interaction. Post-submission failure is uncovered. |
| Unclear failure feedback | Medium | REQ-REL-003 | Partial | PAY-005 and PAY-008 check invalid-amount feedback. Post-submission failure feedback is uncovered. |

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
