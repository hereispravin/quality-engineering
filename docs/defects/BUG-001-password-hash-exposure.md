
# BUG-001: Password hash exposed in authentication API responses

## Status

Confirmed through API investigation and automated regression testing.

## Classification

API security defect.

## Proposed severity

Medium.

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
6. Using the authenticated session, inspect GET /checkAuth.

## Expected result

Authentication succeeds.

The response contains only the user properties
necessary for the client.

The password and password hash should not be
included in the response.

## Actual result

Both endpoints return HTTP 200 OK.

Both responses contain a password property of type
string. The property value was not printed during
automated investigation or regression execution.

## Evidence

Sanitised response shape observed for both endpoints:

    {
      "user": {
        "username": "Heath93",
        "password": "[HASH REDACTED]"
      }
    }

## Potential impact

Unnecessary exposure of credential-related data
to the client.

The exposure occurs during initial login and subsequent
session validation, increasing the number of responses
that unnecessarily return credential-related data.

## Root cause

The Passport local strategy returns the complete database
user object after authentication. POST /login sends
`req.user` directly in its response.

Passport serialises the user ID and later deserialises it
back into the complete database user object. GET /checkAuth
also sends that unsanitised `req.user` object directly.

Both endpoints therefore share the same underlying cause:
the authentication response layer does not remove the
password property before serialisation.

## Proposed remediation

Exclude the password property when constructing every
authentication response, including POST /login and
GET /checkAuth.

## Automation recommendation

Implemented in tests/api/security.spec.ts:

- [SEC-001](../../tests/api/security.spec.ts#L104) verifies POST /login.
- [SEC-002](../../tests/api/security.spec.ts#L136) verifies GET /checkAuth.

Both tests retain the required security assertion and are
tagged `@known-defect` for [BUG-001](#actual-result).

Latest execution result: both endpoints returned HTTP 200,
the configured synthetic identity matched, and each test
failed only because the password property was present.

## References

OWASP API3:2023 - Broken Object Property Level
Authorization.

## Limitations

This finding was observed in a locally hosted
demonstration application using synthetic data.

The defect was observed during exploration,
not deliberately introduced.

## Related requirement

[REQ-AUTH-003: Sensitive data protection](../business-requirements.md#req-auth-003-sensitive-data-protection)
