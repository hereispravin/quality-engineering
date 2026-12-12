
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

Cypress Real World App is the proposed application running locally.
Available at https://github.com/cypress-io/cypress-realworld-app .
Installation and suitability validation are pending.

## Current status

Project under development.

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
