# Test Effectiveness Validation

## Objective

Demonstrate that existing automated tests detect
incorrect application behavior through controlled
defect injection.

## Methodology

Each experiment follows three phases:

1. Baseline: Execute existing tests against the
   original application.
2. Mutation: Introduce one controlled application
   defect and rerun the unchanged tests.
3. Restoration: Remove the defect and verify that
   the same tests pass again.

Tests run sequentially with one worker, zero retries
and two repetitions per phase.

The application uses synthetic test data in an
isolated local environment.

## MUT-001 — Incorrect Sender Balance Deduction

### Business Risk

A customer is charged more than the recorded
payment amount, resulting in a financial discrepancy.

### Application Mutation

File: `backend/database.ts`

Original implementation:

```typescript
debitPayAppBalance(sender, transaction);
```

Mutated implementation:

```typescript
debitPayAppBalance(sender, {
  ...transaction,
  amount: transaction.amount + 100
});
```

The mutation deducts an additional 100 cents from
the sender while preserving the original transaction
amount and recipient credit.

### Test Results

| Test ID | Baseline | Mutated | Restored |
|---|---|---|---|
| SEC-003 | PASS | FAIL | PASS |
| PAY-001 | PASS | FAIL | PASS |
| API-PAY-001 | PASS | PASS | PASS |

### Detection Evidence
![PAY-001 detects incorrect sender balance](evidence/MUT-001-PAY-001-failure.png)
PAY-001 detected the incorrect balance:

- Expected balance: $1,499.53
- Actual balance: $1,498.53
- Discrepancy: $1.00
- Assertion: `tests/ui/payment.spec.ts:114`

SEC-003 provides API-level financial integrity
coverage through independent account balance
assertions.

API-PAY-001 remained passing because it validates
transaction data but does not validate the sender's
balance.

### Reproduction

Execute the following commands in the automation
repository during each experiment phase:

```cmd
npx playwright test tests/api/security.spec.ts --project=api --grep "SEC-003" --workers=1 --retries=0 --repeat-each=2
npx playwright test tests/ui/payment.spec.ts --project=chromium --grep "PAY-001" --workers=1 --retries=0 --repeat-each=2
npx playwright test tests/api/payment.spec.ts --project=api --grep "API-PAY-001" --workers=1 --retries=0 --repeat-each=2
```

Perform a full application restart after introducing
and removing the mutation.

### Observations

The initial SEC-003 execution after mutation
unexpectedly passed. Following a full backend
restart, the test failed in both repetitions.

This established the need for an explicit restart
after application source changes.

### Conclusion

The existing test suite detects the injected
financial integrity defect at both the API and
UI levels.

The comparison test demonstrates that successful
transaction response validation alone does not
guarantee correct financial outcomes.

### Limitations

- This experiment validates one controlled defect.
- It does not establish comprehensive mutation coverage.
- Two repetitions provide limited repeatability evidence.
- The mutation affects direct payment debits generally.
- Application mutations are temporary and are not
  committed to the application repository.
