# Quality Engineering Repository – Explanation for a Novice

## 1. What the project is for

| Goal | Description |
|------|-------------|
| **Domain** | A “Venmo‑style” clone called **Cypress Real World App** that lets users sign‑up, add a bank account, and send/receive money. |
| **Purpose** | Automated **UI** and **API** tests that verify *financial integrity* (correct amounts, balances, transaction records) and *access control* (only the right users can see private transactions). |
| **Deliverables** | ~50 tests (40 regular regression + 10 known‑defect tests), documentation of defects, and “mutation‑testing” evidence that shows which tests actually catch bugs. |
| **Key metric** | **Test effectiveness** – does a test really detect the defect it was written for? The repo uses controlled fault‑injection experiments (MUT‑001, MUT‑002) to prove it. |

> **Bottom line:** This is a sandbox for *quality engineers* to demonstrate how well their automated suite catches real‑world money‑moving bugs.

---

## 2. High‑level structure

```
.
├── .github/workflows/playwright.yml      # CI pipeline
├── package.json                          # npm scripts & deps
├── tsconfig.json, tsconfig.json etc.
├── README.md                             # main “user manual”
├── AGENTS.md, prompts/                   # AI‑assistants guidelines
├── docs/                                 # all narrative docs
├── scripts/                              # helper scripts (CI result checker)
├── pages/                                # Playwright Page‑Object classes
├── schemas/                              # Zod contracts for API responses
├── utils/                                # helper functions (money.ts)
├── test-data/                            # static test data
├── tests/
│   ├── ui/                               # UI‑only Playwright specs
│   ├── api/                              # API‑only Playwright specs
│   └── fundamentals/                     # tiny unit‑style tests (e.g. money)
├── .gitignore
└── .env.example (not checked in)         # env‑var placeholders
```

### 2.1 `tests/ui/` – end‑to‑end browser tests
*Run real browsers (Chromium, Firefox, WebKit).*
Typical file: `payment.spec.ts` – logs in, creates a payment, checks the updated balance, verifies the recipient.

### 2.2 `tests/api/` – API‑only tests
*Send HTTP requests directly, no browser.*
Typical file: `payment.spec.ts` – validates JSON payloads against Zod schemas, checks balance changes via the backend.

### 2.3 `tests/fundamentals/` – tiny unit‑style tests
*Exercise small functions in isolation.*
`money.spec.ts` calls `calculateExpectedBalance` and asserts the result.

### 2.4 `pages/` – **Page Objects**
Reusable wrappers around UI actions (e.g. `LoginPage`, `PaymentPage`).
*Why?* Keeps tests readable and lets you change the UI without touching every test.

### 2.5 `schemas/` – **Zod contracts**
Validate the exact shape of JSON the real API returns.
Example: `transaction.ts` requires `participant IDs`, `status`, and `amount` as **positive integer cents**.

### 2.6 `utils/money.ts` – **Balance helper**
All money is stored as **integer cents** to avoid floating‑point errors.
`calculateExpectedBalance(initial, payment)` → `initial - payment`.

### 2.7 `docs/` – **Living documentation**
| File | What you’ll find |
|------|------------------|
| `business-requirements.md` | Functional specs (who can do what, monetary precision rules). |
| `test-strategy.md` | Why we have UI vs API tests, how we measure effectiveness. |
| `test-environment.md` | How to seed the DB, which usernames/passwords to use. |
| `defects/BUG-*.md` | Documented bugs (e.g. password‑hash exposure, payment‑precision loss). |
| `test-effectiveness.md` | Mutation‑experiment results (MUT‑001, MUT‑002). |

### 2.8 `.github/workflows/playwright.yml` – **CI**
*Runs on every push to `main`/`master`.*
- Uses the official `mcr.microsoft.com/playwright:v1.66.0-noble` Docker image (Chromium pre‑installed).  
- Two jobs: **regular regression** (grep‑invert `@known-defect`) and **known‑defect** (run only the `@known-defect` tests).  
- Reports: aggregate JSON, no screenshots/videos in CI for privacy.

### 2.9 `package.json` – **npm scripts**

| Script | What it does |
|--------|--------------|
| `typecheck` | `tsc --noEmit` – catches TypeScript errors before tests run. |
| `test:regression` | `playwright test --project=chromium --project=api --grep-invert @known-defect` – runs all tests **except** the known‑defect suite. |
| `test:known-defects` | `playwright test --project=chromium --project=api --grep @known-defect --retries=0` – runs only the 10 defect‑focused tests. |
| `test:ui` / `test:api` | Run a single layer (UI or API) if you want fast feedback. |

### 2.10 `scripts/check-ci-results.cjs` – **CI health checker**
A small Node program that validates the JSON report produced by the workflow (ensures no failures, skips, or flaky tests).

---

## 3. How tests actually work (illustrated with a couple of files)

### 3.1 UI payment test (`tests/ui/payment.spec.ts`)

```ts
test.skip(!username || !password, 'Test credentials are not configured');
```
*Skips the whole file if the runner hasn’t been given a synthetic user/password.*

```ts
for (const testCase of paymentTestCases) {
    test(`${testCase.id}: Preserve ${testCase.inputAmount} payment value`, ...);
```
*Loops over data‑driven cases (`PAY‑001`, `PAY‑002`, …). Each case carries an `expectedCents` value that is **independent** of the app’s internal conversion.*

The test:
1. Seeds the DB (`request.post('http://localhost:3001/testData/seed')`).
2. Logs in via the reusable `LoginPage`.
3. Reads the displayed balance, parses dollars‑cents into **cents**.
4. Opens the payment flow via `PaymentPage`.
5. Sends the payment (`inputAmount`).
6. Asserts the **soft** balance after the payment equals `initialCents - expectedCents`.

If the backend mis‑calculates the debit, the assertion fails – that’s the **defect detection**.

### 3.2 API payment test (`tests/api/payment.spec.ts`)

Similar flow, but instead of a browser it calls `http://localhost:3001/api/...`.  
It validates the returned JSON against the **Zod schema** (`schemas/transaction.ts`) and then does extra assertions on sender/receiver balances.

### 3.3 Fundamental money test (`tests/fundamentals/money.spec.ts`)

Pure function test – just calls `calculateExpectedBalance` and checks the result against hard‑coded expected values from `test-data/money-cases.ts`.

---

## 4. Running the suite locally

The README gives a **full “quick‑start”**, but the essential steps are:

1. **Prerequisites**  
   * Node 22.20.0 (or the version specified).  
   * Yarn 1.22.22 (Corepack can activate it).  
   * Two ports free: **3000** (frontend) and **3001** (API).  

2. **Start the app** (Terminal 1)  
   ```bash
   git clone https://github.com/cypress-realworld-app.git
   cd cypress-realworld-app
   git checkout --detach 0729f68ac220f7cda4ad09c5693dba11d7c532c6
   corepack enable
   corepack prepare yarn@1.22.22 --activate
   yarn install --frozen-lockfile
   set CYPRESS_INSTALL_BINARY=0
   set HUSKY=0
   yarn start               # seeds DB, runs frontend+API on localhost:3000/3001
   ```

3. **Install Playwright browsers** (Terminal 2)  
   ```bash
   cd quality-engineering
   npm ci                     # installs project deps
   npx playwright install chromium
   ```

4. **Provide synthetic credentials**  
   The repo expects two environment variables (replace the placeholders):
   ```bash
   set TEST_USERNAME=<username from data/database-seed.json>
   set TEST_PASSWORD=<SEED_DEFAULT_USER_PASSWORD from upstream .env>
   ```

5. **Run the tests**  
   ```bash
   npm run typecheck          # TypeScript sanity check
   npm run test:regression    # 40 regular regression tests
   # or
   npm run test:known-defects   # 10 known‑defect tests (will exit non‑zero if any fail)
   npx playwright show-report   # open the HTML report
   ```

> **Important:** The HTML report may contain passwords in step titles, so never publish it publicly.

---

## 5. CI / GitHub Actions (what happens on every push)

| Job | What it runs | Outcome (as of the README) |
|-----|--------------|----------------------------|
| **Regular regression** | `playwright test --project=chromium --project=api --grep-invert @known-defect` | **40 passed, 0 failed, 0 skipped, 0 flaky** (recorded in the badge). |
| **Known‑defect** | `playwright test --project=chromium --project=api --grep @known-defect --retries=0` | **10 failed, 0 skipped, 0 flaky** – these are *expected* failures that demonstrate documented bugs. The suite **preserves its failed status** so the gate rejects the push. |
| **CI runtime** | Docker image `mcr.microsoft.com/playwright:v1.66.0-noble` (Chromium pre‑installed). | Median Docker run **126 s** vs a non‑Docker reference **160 s** → **21 % faster**. |

The workflow also uploads a **`ci-results.json`** artifact and a **`regression-summary`** table for fork contributors.

---

## 6. Documentation you’ll use day‑to‑day

| Doc | Why it matters |
|-----|----------------|
| `docs/business-requirements.md` | Lists the exact rules (e.g. “payments must be integer cents”, “private transactions visible only to participants”). |
| `docs/test-strategy.md` | Explains the balance of UI vs API tests, and the concept of **test effectiveness**. |
| `docs/test-environment.md` | Gives the exact seed data, credentials, and how to seed the DB manually. |
| `docs/defects/BUG-*.md` | Each bug has a short narrative, steps to reproduce, and the test that currently catches (or misses) it. |
| `docs/test-effectiveness.md` | The “mutation experiment” write‑up. Shows **MUT‑001** (incorrect sender balance) and **MUT‑002** (wrong recipient displayed) and which tests caught them. |
| `AGENTS.md` & `prompts/` | Guidelines for AI‑assisted code reviews – always verify the application contract, report missing evidence, and get human sign‑off before committing. |

---

## 7. Key concepts you’ll encounter

| Concept | Explanation |
|---------|-------------|
| **Cents‑as‑integer** | All money values are stored as *integer cents* (`1000` = `$10.00`). This eliminates floating‑point rounding bugs. The helper `money.ts` does the arithmetic. |
| **Page Objects** | `LoginPage`, `PaymentPage` etc. encapsulate UI interactions; tests stay readable and maintainable. |
| **Zod schemas** | Validate the *exact* shape of API responses. If the backend sends `amount: "10.50"` instead of `1050`, the schema validation will fail *before* any business‑logic assertion runs. |
| **Known‑defect vs regular regression** | Regular regression tries to keep the app healthy; known‑defect tests are deliberately written to expose *documented* bugs (they are allowed to fail, and the CI gate actually **rejects** a clean bill of health if they pass). |
| **Test effectiveness** | Shown by mutation experiments (MUT‑001, MUT‑002). A fault is injected into the app; if an existing test fails *for the right reason*, the test is “effective”. The docs capture which tests passed/failed under mutation. |
| **CI privacy** | Traces, videos, and screenshots are turned **off** in CI to avoid leaking passwords that may appear in step titles. Only aggregate JSON results are published. |

---

## 8. Quick cheat‑sheet of the most used commands

| Goal | Command (run from `quality-engineering`) |
|------|------------------------------------------|
| Install deps & browsers | `npm ci && npx playwright install chromium` |
| Type‑check | `npm run typecheck` |
| Run all regression tests | `npm run test:regression` |
| Run only the 10 known‑defect tests | `npm run test:known-defects` |
| Run just UI tests | `npm run test:ui` |
| Run just API tests | `npm run test:api` |
| Show the last HTML report | `npx playwright show-report` |
| Check CI results locally (mimic the script) | `node scripts/check-ci-results.cjs` |
| Seed the DB manually (if you need to reset) | `curl -X POST http://localhost:3001/testData/seed` |

---

## 9. TL;DR – What you need to remember

| Category | Takeaway |
|----------|----------|
| **Repo purpose** | Automated UI + API tests for a Venmo‑clone, proving that money‑moving bugs are caught. |
| **Tech stack** | Playwright + TypeScript + Zod + Node + Docker + GitHub Actions. |
| **Directory map** | `tests/ui/`, `tests/api/`, `tests/fundamentals/`, `pages/`, `schemas/`, `utils/`, `docs/`. |
| **How to run locally** | Start the app, set `TEST_USERNAME`/`TEST_PASSWORD`, `npm run typecheck`, then `npm run test:regression` (or `known-defects`). |
| **CI behaviour** | Regular regression = 40 passed; known‑defect = 10 expected failures; CI gates reject any unexpected pass/fail. |
| **Key ideas** | Money in integer cents, page objects, Zod validation, test‑effectiveness experiments, CI privacy. |
| **Where to read more** | `README.md` (this file), `docs/` folder, `AGENTS.md`, and the individual test files shown above. |

---

### 🎯 Bottom line for a newcomer

You now have a mental map of the whole repository:

1. **Start** the real application (frontend on 3000, API on 3001).  
2. **Configure** two env vars with a synthetic user/password.  
3. **Run** `npm run typecheck && npm run test:regression` to verify the healthy suite, or `npm run test:known-defects` to see the documented bugs flagged.  
4. **Open** the HTML report with `npx playwright show-report` to inspect pass/fail details, screenshots (locally only), and trace logs.  
5. **Read** the docs if you need to understand *why* a test exists, what business rule it enforces, or how the mutation experiments prove “test effectiveness”.  

From there you can add new test cases, fix a documented bug, or even experiment with mutation testing yourself – the repo is deliberately built to let you see the full lifecycle of a quality‑engineering effort, from requirements → test design → CI gate → evidence → continuous improvement.

Happy testing! 🚀
