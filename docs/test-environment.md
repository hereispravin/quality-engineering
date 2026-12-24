# Test environment

Follow the [two-terminal Windows Command Prompt quickstart](../README.md#windows-quickstart) for cloning, installing, starting and running the suites.

## Versions and services

| Component | Required setup |
|---|---|
| Node.js | 22.20.0 for both repositories, with npm and Corepack |
| Yarn Classic | 1.22.22 for the upstream application |
| Upstream application | [Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app) at `0729f68ac220f7cda4ad09c5693dba11d7c532c6` |
| Frontend | `http://localhost:3000/` |
| Backend | `http://localhost:3001/` |

Keep the repositories in sibling directories. The app uses `yarn install --frozen-lockfile`, and the portfolio uses `npm ci`. Keep the app's postinstall scripts enabled so its dependency patch is applied. The Cypress binary and Git hook installation can be disabled as shown in the quickstart. Playwright needs only its pinned Chromium browser for these suites.

## Seed data and credentials

`yarn start` seeds the app and runs it in development mode, which exposes the test database reset endpoint. Stateful tests reset the shared synthetic database as part of setup. Run one suite at a time against a dedicated app instance. Both npm suite commands use a single Playwright worker.

Use the synthetic sender account specified in the quickstart. Set `TEST_USERNAME` and `TEST_PASSWORD` in the portfolio Command Prompt, because the Playwright configuration does not load a portfolio `.env` file. Missing credentials can skip local tests. The GitHub Actions workflow validates both values before running the suite.

## Windows notes

- The upstream `yarn list:dev:users` command uses Unix `cat`. The quickstart uses the pinned seed file directly.
- If `corepack enable` cannot write shims beside a system-wide Node installation, enable them once from an elevated Command Prompt and return to a normal prompt for project setup.
- A clean upstream checkout is the documented setup. The Ubuntu workflow validates the pinned installation, while a fresh Windows install has not been independently replayed.
- Keep local reports private. They can contain authentication step arguments. CI publishes only the sanitized regression summary.
