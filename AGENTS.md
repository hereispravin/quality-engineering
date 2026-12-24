
# AI Agent Instructions

## Project objective

Build a maintainable, evidence-driven quality engineering
portfolio using Playwright and TypeScript.

Develop it incrementally for a better learning outcome. Prefer simple,
readable solutions and explain unfamiliar concepts.

## Development environment

- Operating system: Windows.
- Terminal: Windows Command Prompt (cmd.exe).
- Do not provide PowerShell commands.
- Use Windows-compatible file paths and commands.

## Development workflow

- Inspect the existing project before making changes.
- Propose a short implementation plan.
- Make small, focused changes.
- Reuse existing components where appropriate.
- Avoid unnecessary dependencies and abstractions.
- Explain important implementation decisions.
- Add useful comments for a novice TypeScript developer.
- Run relevant validation commands.
- Report actual results and remaining problems.
- Do not commit or push changes without owner approval.

## Testing principles

- Derive expected results from approved requirements.
- Never invent application behaviour or API contracts.
- Discover actual locators and endpoints before using them.
- Prefer meaningful business assertions.
- Keep tests independent and reproducible.
- Avoid hardcoded sleep statements.
- Do not suppress legitimate test failures.

## Failure investigation

A failing test is evidence that requires investigation.

Determine whether the failure is caused by:

- An application defect
- A test implementation defect
- Incorrect test data
- An environment problem
- An incorrect or ambiguous requirement

Never weaken an assertion, skip a test, increase a timeout
or change expected behaviour merely to make a test pass.

Any such change must have an independently justified reason
and be reviewed by the project owner.

## Test effectiveness

Controlled defects must be explicitly identified as
experiments.

A valid test effectiveness experiment requires:

1. A passing baseline.
2. A documented application defect.
3. Execution of the unchanged test.
4. Failure for the intended reason.
5. Restoration of correct application behaviour.
6. Confirmation that the test passes again.

Do not count unrelated infrastructure failures as
successful defect detection.

Never modify the test assertion merely to obtain the
desired experimental result.

## Security and integrity

- Use synthetic test data only.
- Never commit secrets, tokens or private credentials.
- Do not use proprietary former-employer code or data.
- Preserve third-party attribution and licence requirements.
- Never invent test results or defect evidence.

## Engineering Principles

- Prioritise simplicity, readability and maintainability.
- Avoid premature abstractions and over-engineering.
- Prefer native Playwright functionality.
- Introduce dependencies only when justified.
- Focus on meaningful, risk-based test coverage.
- Define expected results independently of application logic.
- Keep documentation concise and evidence-based.
- Do not create files solely to demonstrate design patterns.
- Do not inflate test counts with redundant scenarios.
- Prioritise demonstrable value to a QA hiring manager.
- Do not hardcode authentication credentials in test code.
- Obtain credentials from environment variables and
  never expose actual secrets in logs or published artifacts.


## Playwright Automation Rules

- Use Playwright with TypeScript.
- Inspect existing code before creating new components.
- Keep code simple, readable and maintainable.
- Avoid premature abstractions and over-engineering.
- Prefer native Playwright functionality.
- Prefer role, label and stable test ID locators.
- Never invent locators, API endpoints or response fields.
- Await asynchronous operations.
- Prefer auto-retrying assertions over fixed waits.
- Keep tests independent of execution order.
- Use synthetic test data only.
- Derive expected results from business requirements,
  not from potentially defective application logic.
- Never weaken assertions to make a failing test pass.
- Never silently skip or disable failing tests.
- Do not modify the application under test without approval.
- Do not introduce dependencies without approval.
- Add concise comments for all parts of the code. The more comments, the better.
- Keep documentation minimal and evidence-based.
- Use Windows Command Prompt commands, not PowerShell.

## File purpose headers

- Every hand-maintained repository file should explain its purpose near the top. This convention applies to existing files as well as new or modified files.
- Use a short comment in source code, tests, scripts, and configuration files that support comments. For documentation, use a short introduction when the title alone does not explain the purpose.
- For formats that do not support comments, such as JSON, explain the purpose in the nearest relevant README or guide when clarification is needed. Leave generated, vendored, and binary files untouched.

## Validation

After modifying executable code:

1. Run npm run typecheck.
2. Execute the affected Playwright tests.
3. Investigate unexpected failures.
4. Report actual results and remaining limitations.
5. Never claim that unexecuted tests have passed.

Human review is required before committing changes.
Do not commit or push changes without approval.
