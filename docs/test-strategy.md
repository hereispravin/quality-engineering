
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

| Risk | Priority | Requirement | Test approach |
|---|---|---|---|
| Invalid authentication | High | REQ-AUTH-002 | UI, API |
| Password hash exposure | High | REQ-AUTH-003 | API |
| Unauthorised access | High | REQ-AUTH-004, REQ-SEC-001/002 | API |
| Incorrect payment amount | Critical | REQ-PAY-002 | API, Hybrid |
| Incorrect recipient | Critical | REQ-PAY-003 | UI, API |
| Incorrect account balances | Critical | REQ-INT-001/002 | Hybrid |
| Invalid payment accepted | High | REQ-PAY-004/005 | API |
| Inconsistent transaction data | High | REQ-INT-003/004 | Hybrid |
| Duplicate payment | Critical | REQ-REL-002 | API, Hybrid |
| Failed payment changes balance | Critical | REQ-REL-001 | API, Hybrid |
| Unclear failure feedback | Medium | REQ-REL-003 | UI |

Priorities reflect potential production business impact,
not measured risk in this demonstration application.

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
