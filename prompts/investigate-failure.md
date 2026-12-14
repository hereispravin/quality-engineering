
# Investigate Test Failure

Investigate the specified failing Playwright test.

## Approach

1. Inspect the error message and failing assertion.
2. Review available traces, screenshots and logs.
3. Inspect the relevant test implementation.
4. Compare actual behaviour against the requirement.
5. Reproduce the failure where practical.

## Classify the failure

- Application defect
- Automation defect
- Test data issue
- Environment issue
- Unconfirmed cause

## Report

- Expected behaviour.
- Actual behaviour.
- Supporting evidence.
- Confirmed or suspected root cause.
- Recommended next action.

Clearly distinguish observations from hypotheses.

Never weaken assertions to make a test pass.

Do not modify application or test code without
explicit approval.

Follow AGENTS.md.
