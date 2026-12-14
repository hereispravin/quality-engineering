
# BUG-001: Password hash exposed in login API response

## Status

Observed - pending further investigation.

## Classification

Potential API security defect.

## Proposed severity

Medium, pending impact assessment.

## Environment

- Application: Cypress Real World App
- Application commit:
  0729f68ac220f7cda4ad09c5693dba11d7c532c6
- Operating system: Windows
- Node.js: 22.20.0
- Browser: Chrome
- Backend: http://localhost:3001

## Preconditions

- Application frontend and backend are running.
- A valid synthetic test user exists.

## Steps to reproduce

1. Open the application sign-in page.
2. Open Chrome Developer Tools.
3. Select the Network tab.
4. Sign in using valid test credentials.
5. Inspect the POST /login response.

## Expected result

Authentication succeeds.

The response contains only the user properties
necessary for the client.

The password and password hash should not be
included in the response.

## Actual result

Authentication succeeds with HTTP 200 OK.

The response contains a password property
holding a bcrypt-formatted password hash.

## Evidence

Sanitised response excerpt:

    {
      "user": {
        "username": "Heath93",
        "password": "[HASH REDACTED]"
      }
    }

## Potential impact

Unnecessary exposure of credential-related data
to the client.

Further investigation is required to determine
the full scope and security impact.

## Proposed remediation

Exclude the password property when constructing
the authentication response.

## Automation recommendation

Implement an API regression test that verifies
the password property is absent from the response.

## References

OWASP API3:2023 - Broken Object Property Level
Authorization.

## Limitations

This finding was observed in a locally hosted
demonstration application using synthetic data.

The underlying source-code cause has not yet
been investigated.

The defect was observed during exploration,
not deliberately introduced.

## Related requirement

[REQ-AUTH-003: Sensitive data protection](../business-requirements.md#req-auth-003-sensitive-data-protection)
