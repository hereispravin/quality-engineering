# Quality Engineering · Financial transactions

This Playwright test automation framework checks financial integrity and access control in Cypress Real World App. Its UI and API tests compare payment amounts, account balances, and transaction records with independently defined expectations, and check whether access to private transactions is denied to unauthorized users.

The Cypress RWA is a [**Venmo**](https://venmo.com/) app clone that allows users to sign up for an account, add a bank account and send/receive money between friends.

**50 automated tests** · [**40/40 regular regression tests passed in the recorded CI run**](https://github.com/hereispravin/quality-engineering/actions/runs/51165936124/job/158023082188) · **10 separately executed known-defect tests** · **5 documented defects** · **2 controlled defect injection experiments**

## What makes this portfolio different?

The portfolio uses controlled application faults to show which automated tests catch financial errors and where assertion coverage ends. In [MUT-001](docs/test-effectiveness.md#mut-001--incorrect-sender-balance-deduction), the retained failure capture shows [PAY-001](tests/ui/payment.spec.ts#L14) detecting a **$1.00 sender over-debit**. It expected a balance of $1,499.53 and observed $1,498.53. [API-PAY-001](tests/api/payment.spec.ts#L141) stayed green in the recorded run because its assertions cover transaction data without checking the sender’s balance.

| Start here | What the tests demonstrate |
|---|---|
| [Payment precision and balances](tests/api/payment.spec.ts#L228) | Compare independently specified integer cents with the amount returned and stored, plus the sender debit and recipient credit. |
| [Ownership and private access](tests/api/security.spec.ts#L190) | Verify that the authenticated sender owns the payment, the recipient receives the credit, and a third account stays unchanged. A separate test checks private-record access with independently authenticated users and participant controls. |
| [Transaction history](tests/ui/transaction-history.spec.ts#L130) | Check the amount, sender and recipient on one identified transaction, then verify the same record after refresh. |


[Business requirements](docs/business-requirements.md) · [Risk-based test strategy](docs/test-strategy.md) · [Defect reports](docs/defects/) · [Effectiveness evidence](docs/test-effectiveness.md)

## Tech Stack

- **Playwright Test** runs browser and browserless API tests in the same runner. UI assertions retry while the page updates.
- **TypeScript** catches type errors before Playwright runs. For example, the balance helper takes two numbers representing integer cents, so passing a formatted currency string such as `"$10.50"` is a type error. The test data supplies the expected amount in cents, and CI runs `npm run typecheck` before executing the suite. [Balance helper](utils/money.ts)
- **Zod** validates the JSON the API actually returns. The transaction schema requires participant IDs, a status, and a payment amount expressed as positive integer cents. For example, `1000` cents passes the schema check, but a $10.50 payment should return `1050`. Separate assertions catch that discrepancy and verify the stored amount and both account balance changes. [Transaction schema](schemas/transaction.ts) · [Payment API tests](tests/api/payment.spec.ts)
- **Node.js, Docker, and GitHub Actions** pin the runtime and browser environment for reproducible CI runs. [CI workflow](.github/workflows/playwright.yml)

## Test effectiveness

Test effectiveness is the ability of a test to detect the defect it is designed to catch. It matters because a payment can appear successful while the sender is charged the wrong amount. These mutation experiments introduce a specific fault and check whether an existing assertion fails for the intended reason.

| Experiment | Recorded detection | Comparison |
|---|---|---|
| [MUT-001](docs/test-effectiveness.md#mut-001--incorrect-sender-balance-deduction) · Sender over-debit | [SEC-003](tests/api/security.spec.ts#L190) and [PAY-001](tests/ui/payment.spec.ts#L14) passed, failed under mutation, then passed after restoration. | See the [PAY-001](tests/ui/payment.spec.ts#L14) and [API-PAY-001](tests/api/payment.spec.ts#L141) comparison above. |
| [MUT-002](docs/test-effectiveness.md#mut-002--incorrect-transaction-recipient-displayed) · Wrong recipient displayed | [HIST-001](tests/ui/transaction-history.spec.ts#L54) and [HIST-002](tests/ui/transaction-history.spec.ts#L130) passed, failed on the recipient assertion, then passed after restoration. [HIST-002](tests/ui/transaction-history.spec.ts#L130) failed before refresh. | [API-PAY-002](tests/api/payment.spec.ts#L177) stayed passing and checked the persisted recipient on a separate API transaction. |

The experiments used unchanged tests and two repetitions per phase. Historical baseline reports, [MUT-001](docs/test-effectiveness.md#mut-001--incorrect-sender-balance-deduction) restoration reports and the [MUT-002](docs/test-effectiveness.md#mut-002--incorrect-transaction-recipient-displayed) API comparison report are unavailable. The [experiment record](docs/test-effectiveness.md) explains the retained evidence and reproduction commands, and links to the [MUT-002 UI recovery capture](docs/evidence/MUT-002-recovery.png). These results cover two selected faults. Authorization and sensitive-data coverage are limited to the scenarios specified for this demo application.

## Windows quickstart

Install Git and **Node.js 22.20.0** with npm and Corepack. Use **Yarn Classic 1.22.22** for the app. Open both Command Prompt windows in the same parent directory. Ports 3000 and 3001 must be free.

**Terminal 1 — clone and start the application**

```cmd
git clone https://github.com/hereispravin/quality-engineering.git
git clone https://github.com/cypress-io/cypress-realworld-app.git
cd cypress-realworld-app
git checkout --detach 0729f68ac220f7cda4ad09c5693dba11d7c532c6
git rev-parse HEAD
node --version
corepack enable
corepack prepare yarn@1.22.22 --activate
yarn --version
set "CYPRESS_INSTALL_BINARY=0"
set "HUSKY=0"
yarn install --frozen-lockfile
yarn start
```

Leave this terminal running. Startup seeds the database and runs the frontend and API in development mode.

**Terminal 2 — install and run the test suites**

Read the synthetic sender's username from the Ted Parisian record in the upstream `data\database-seed.json`, and the default seed password from `SEED_DEFAULT_USER_PASSWORD` in the upstream `.env`. Replace both placeholders below before running the tests. Use only the synthetic account. A portfolio `.env` file is not loaded by the current config.

```cmd
cd quality-engineering
curl.exe -fsS -o NUL http://localhost:3000/
curl.exe -fsS http://localhost:3001/
npm ci
npx playwright install chromium
set "CI="
set "TEST_USERNAME=REPLACE_WITH_SEEDED_USERNAME"
set "TEST_PASSWORD=REPLACE_WITH_SEED_PASSWORD"
npm run typecheck
npm run test:regression
npx playwright show-report
```

The backend probe should return `Cypress Realworld App - backend`. Once you have viewed the regression report, stop the report server with Ctrl+C and run the separate known-defect suite.

```cmd
npm run test:known-defects
npx playwright show-report
```

Known-defect assertions can exit nonzero. Each run replaces the local Playwright HTML report.

**Do not share local Playwright HTML reports publicly.** They can contain sensitive authentication data, including passwords embedded in UI step titles. See the [environment guide](docs/test-environment.md) for seed and setup details.

## GitHub Actions

[![Regular regression tests on main](https://github.com/hereispravin/quality-engineering/actions/workflows/playwright.yml/badge.svg?branch=main&event=push)](https://github.com/hereispravin/quality-engineering/actions/workflows/playwright.yml?query=branch%3Amain+event%3Apush)

The [workflow](.github/workflows/playwright.yml) runs the pinned upstream app and Playwright in the official `mcr.microsoft.com/playwright:v1.66.0-noble` image. The image supplies Chromium and its system dependencies, eliminating the separate CI browser installation. Both suites retain zero retries and run with one worker for [database isolation](docs/test-environment.md#seed-data-and-credentials).

Pushes to `main` and `master` run regular regression. Manual runs default to `regular` and can select `known-defects`. The verified Docker runs recorded **40 passed, 0 failed, 0 skipped, 0 flaky** for regular regression and **10 failed, 0 skipped, 0 flaky** for the known-defect suite. The known-defect run preserves its failed status. Existing CI quality gates still reject failures, skips, flakes, and invalid or empty reports. [CI results checker](scripts/check-ci-results.cjs)

For a fork, configure repository variable `TEST_USERNAME` and secret `TEST_PASSWORD` with the same synthetic credentials. CI publishes counts and a per-test table with title, project, result and duration in the job summary and `regression-summary` artifact. Raw reports and application logs stay on the runner. CI traces, screenshots and videos are disabled.

### CI runtimes with and without Docker

**The median Docker CI run took 126 seconds, 34 seconds less than the 160-second non-Docker run.** That’s a 21.25% reduction in a small benchmark of one non-Docker run and three Docker runs. The Playwright image comes with Chromium ready to use, saving a separate browser setup step in CI.

| Measurement | Result |
|---|---:|
| Non-Docker CI reference | 160 s |
| Docker run 1 | 148 s |
| Docker run 2 | 126 s |
| Docker run 3 | 126 s |
| Median Docker duration | 126 s |
| Observed reduction against reference | 21.25% |

## Repository map

- [UI tests](tests/ui/) and [API tests](tests/api/) cover user workflows and service behavior. [Fundamentals](tests/fundamentals/) exercise small examples and framework utilities.
- [Page objects](pages/), [schemas](schemas/) and [utilities](utils/) hold reusable browser interactions, response validation and balance calculations.
- [Documentation](docs/README.md) indexes requirements, strategy, defects and experimental evidence.

## AI-assisted development

Codex assists with repository inspection, focused implementation and review. [AGENTS.md](AGENTS.md) and the [review prompts](prompts/) require observed application contracts, independent expected results, honest reporting of missing evidence and human review before commits.
