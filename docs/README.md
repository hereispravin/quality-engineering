
# Quality Engineering

An independent quality engineering portfolio demonstrating
risk-based UI and API test automation using Playwright and
TypeScript.

## Project objectives

- Test critical transactional business workflows.
- Implement maintainable UI and API automation.
- Verify data integrity across application layers.
- Investigate and document software failures.
- Demonstrate test framework effectiveness through controlled defects.
- Integrate automated tests into CI quality gates.
- Apply AI-assisted development with human review.

## Technology stack

- Playwright
- TypeScript
- Node.js
- Git and GitHub
- GitHub Actions


## Application under test

[Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app)

A locally hosted financial transaction demonstration
application with a browser interface and REST API.

The application is maintained separately from this
automation framework.

## Current status

### Completed foundations

- Playwright and TypeScript project setup
- Browser framework health test
- Local application environment
- Frontend health test
- Backend API health test
- Manual authentication testing
- Initial API discovery
- Manual financial transaction testing
- Initial defect investigation

### Initial quality findings

| ID | Finding |
|---|---|
| ENV-001 | Windows command compatibility issue |
| BUG-001 | Password hash exposure in login response |
| BUG-002 | Monetary precision loss during payment |

### Documentation

- [Test environment](docs/test-environment.md)
- [API analysis](docs/api-analysis.md)
- [Password hash exposure](docs/defects/BUG-001-password-hash-exposure.md)
- [Payment precision loss](docs/defects/BUG-002-payment-precision-loss.md)
- [Introductory test effectiveness experiment](docs/day01-effectiveness-experiment.md)
- [Risk-based test strategy](docs/test-strategy.md)

## Getting started

Install dependencies:

    npm ci

Install Playwright browsers:

    npx playwright install

Run the framework health test:

    npx playwright test tests/framework-health.spec.ts --project=chromium

View the test report:

    npx playwright show-report

## Test effectiveness

This project aims to demonstrate not only that tests pass
against correct application behaviour, but also that they
detect deliberately introduced defects.

## AI-assisted development

AI coding tools may assist implementation and documentation.
Requirements, assertions, engineering decisions and test
results remain subject to human review.

## References

The project is informed by public QA engineering portfolios
and official Playwright documentation.

Detailed references will be maintained in docs/references.md.
