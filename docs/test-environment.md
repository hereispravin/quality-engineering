
# Test Environment

## Application under test

- Application: Cypress Real World App
- Repository:
  https://github.com/cypress-io/cypress-realworld-app
- Baseline commit:
  0729f68ac220f7cda4ad09c5693dba11d7c532c6
- Environment: Locally hosted demonstration application
- Test data: Synthetic users and financial transactions

## Development environment

| Component | Version |
|---|---|
| Operating system | Windows |
| Terminal | Command Prompt (cmd.exe) |
| Node.js for application | 22.20.0 |
| Node.js for automation development | 24.13.0 |
| npm under Node.js 22 | 10.9.3 |
| Yarn Classic | 1.22.22 |
| Automation framework | Playwright |
| Programming language | TypeScript |

## Application architecture

| Component | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001 |

The frontend and backend run locally.

The application and automation framework are maintained
in separate Git repositories.

## Application installation

Clone the application:

    git clone https://github.com/cypress-io/cypress-realworld-app.git

    cd cypress-realworld-app

Select the tested application revision:

    git checkout 0729f68ac220f7cda4ad09c5693dba11d7c532c6

Verify Node.js and Yarn versions:

    node --version
    yarn --version

Install dependencies:

    yarn install --frozen-lockfile

Start the application:

    yarn dev

## Environment verification

Open the frontend:

    http://localhost:3000

Verify the backend from a separate terminal:

    curl -i http://localhost:3001

Expected backend result:

- HTTP status: 200 OK
- Response body: Cypress Realworld App - backend

## Known environment issues

### ENV-001: Windows command compatibility

The upstream command:

    yarn list:dev:users

fails in Windows Command Prompt because it uses
the Unix cat command.

Verified workaround:

    node -e "const db = require('./data/database.json'); console.table(db.users.map(u => ({id: u.id, username: u.username})))"

The upstream package.json was not modified.

### ENV-002: Dependency and startup warnings

Warnings were observed concerning:

- Vite peer dependencies
- Yarn workspaces
- Outdated Browserslist data
- Vite configuration compatibility
- Deprecated Express validation middleware

These warnings did not prevent successful application
installation or startup.

Dependencies were deliberately left unchanged to
preserve the original application baseline.

## Test data management

The application provides predefined synthetic users.

Application data may change when tests create transactions.

Reliable test data isolation and database resetting
will be implemented in later development phases.

## Security

- Use synthetic test data only.
- Never commit authentication cookies or tokens.
- Redact password hashes from published evidence.
- Never use real financial transactions.

## Baseline limitations

Application availability has been verified locally.

CI environment compatibility and automated application
startup have not yet been established.
