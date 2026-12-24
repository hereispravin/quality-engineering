
# API Analysis

## Objective

Document observed API behaviour before designing
automated API and integration tests.

Observations are distinguished from independently
defined quality requirements.

## API base URL

http://localhost:3001

## Discovered endpoints

| Method | Endpoint | Purpose | Observed status |
|---|---|---|---|
| GET | / | Backend health | 200 |
| POST | /login | User authentication | 200 |
| POST | /transactions | Create transaction | 200 |

## Authentication

### Request

POST /login

Request body:

    {
      "type": "LOGIN",
      "username": "Heath93",
      "password": "s3cret"
    }

These are local demonstration credentials.

### Observed response

- User ID
- Username
- User profile information
- Account balance
- Password hash

### Quality concerns

The response exposes a password hash.

See:

[BUG-001](../../docs/defects/BUG-001-password-hash-exposure.md)

## Payment transaction

### Request

POST /transactions

Request body:

    {
      "transactionType": "payment",
      "amount": "10.50",
      "description": "QE Test Payment 001",
      "senderId": "uBmeaz5pX",
      "receiverId": "GjWovtg2hr"
    }

### Observed response

- HTTP status: 200
- Transaction ID: Present
- Amount: 1000 cents
- Sender ID: Correct
- Receiver ID: Correct
- Transaction status: complete

### Quality concerns

The submitted amount was $10.50, but the
processed amount was $10.00.

See:

[BUG-002](../../docs/defects/BUG-002-payment-precision-loss.md)

## Planned API coverage

- Positive authentication
- Negative authentication
- Sensitive response data validation
- Transaction creation
- Monetary precision
- API response schema validation
- Transaction data integrity
- Authorisation
- Invalid request payloads
- Boundary-value testing

## Limitations

This document records initial manual observations.

Complete API contracts, authentication mechanisms,
negative response codes and additional endpoints
require further investigation.
