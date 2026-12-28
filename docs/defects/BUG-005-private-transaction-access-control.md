# BUG-005 — Unauthorized Access to Private Transactions

| Field | Details |
|---|---|
| Severity | High |
| Status | Open |
| Component | Transaction API |
| Requirement | [REQ-SEC-002](../business-requirements.md#req-sec-002-private-transaction-access) |
| Automated test | [SEC-004](../../tests/api/security.spec.ts#L289) |
| Endpoint | `GET /transactions/:transactionId` |
| Defect type | Broken Object Level Authorization (BOLA) |

## Description

An authenticated user who is neither a participant nor a contact of either participant can retrieve a private transaction by its ID.

The application verifies authentication but does not enforce transaction-level authorization.

## Preconditions

- User A is the sender.
- User B is the recipient.
- User C is an authenticated user with no contact relationship with either participant.
- The transaction has its privacy level set to `private`.

## Steps to Reproduce

1. Authenticate as User A.
2. Create a private payment of $10.00 to User B.
3. Verify that User A and User B can retrieve the transaction.
4. Authenticate as User C using an independent API request context.
5. Attempt to retrieve the private transaction using its ID.

## Expected Result

User C receives HTTP `403 Forbidden` or `404 Not Found`, without disclosure of private transaction data, according to the portfolio's authorization requirement.

## Actual Result

The API returns HTTP `200 OK` and exposes the private transaction to User C.

## Business Impact

Unauthorized users may gain access to private financial information, including transaction amounts, descriptions and participant identities.

This compromises transaction confidentiality and user privacy.

## Root Cause

The transaction detail endpoint checks whether the requesting user is authenticated but does not verify whether the user is authorized to access the requested private transaction.

Relevant application source:

- `backend/transaction-routes.ts` — line 155
- `backend/database.ts` — line 335

## Recommended Fix

Enforce object-level authorization on the transaction detail endpoint based on the authenticated user's identity, transaction participants and applicable privacy rules.

## Automated Regression Test

- Test file: `tests/api/security.spec.ts`
- Test ID: [`SEC-004`](../../tests/api/security.spec.ts#L289)
- Tag: `@known-defect`

The test verifies legitimate participant access as positive controls before asserting that an unrelated authenticated user is denied access.

## Scope and Limitations

The defect was reproduced against the locally running Cypress Real World App using synthetic test users.

The expected authorization behavior is defined by the portfolio requirement [REQ-SEC-002](../business-requirements.md#req-sec-002-private-transaction-access). An equivalent explicit upstream requirement has not been established.
