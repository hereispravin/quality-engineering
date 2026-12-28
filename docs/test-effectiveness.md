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

### Recorded Test Results

| Test ID | Baseline | Mutated | Restored |
|---|---|---|---|
| [SEC-003](../tests/api/security.spec.ts#L190) | PASS | FAIL | PASS |
| [PAY-001](../tests/ui/payment.spec.ts#L14) | PASS | FAIL | PASS |
| [API-PAY-001](../tests/api/payment.spec.ts#L141) | PASS | PASS | PASS |

The table records observations from the live experiment. The retained UI
capture corroborates the [PAY-001](../tests/ui/payment.spec.ts#L14) mutation failure. Baseline and restoration
reports were overwritten. The API outcomes are recorded observations without
retained execution artifacts in this repository.

### Detection Evidence

[PAY-001](../tests/ui/payment.spec.ts#L14) detected the incorrect balance:

- Expected balance: $1,499.53
- Actual balance: $1,498.53
- Discrepancy: $1.00
- Assertion: `tests/ui/payment.spec.ts:114`

[SEC-003](../tests/api/security.spec.ts#L190) provides API-level financial integrity
coverage through independent account balance
assertions.

[API-PAY-001](../tests/api/payment.spec.ts#L141) remained passing because it validates
transaction data but does not validate the sender's
balance.

The original failure capture is not embedded because
it includes an unnecessary local filesystem path.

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

The initial [SEC-003](../tests/api/security.spec.ts#L190) execution after mutation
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

## MUT-002 — Incorrect Transaction Recipient Displayed

### Business Risk

A customer sees incorrect recipient information in
transaction history even though the underlying
transaction was processed and stored correctly.

Related requirements: [REQ-INT-003](business-requirements.md#req-int-003-transaction-record-accuracy), [REQ-INT-004](business-requirements.md#req-int-004-ui-and-api-consistency).

### Application Mutation

File: `src/components/TransactionTitle.tsx`

Original implementation:

```tsx
{transaction.receiverName}
```

Mutated implementation:

```tsx
{transaction.senderName}
```

The mutation changes only the displayed recipient
name. Transaction identity, amount, description,
account balances and backend data remain unchanged.

### Recorded Test Results

| Test ID | Baseline | Mutated | Restored |
|---|---|---|---|
| [HIST-001](../tests/ui/transaction-history.spec.ts#L54) | PASS | FAIL | PASS |
| [HIST-002](../tests/ui/transaction-history.spec.ts#L130) | PASS | FAIL | PASS |
| [API-PAY-002](../tests/api/payment.spec.ts#L177) | PASS | PASS | PASS |

The table records observations from the live experiment. Retained UI captures
corroborate both mutation failures and the restored UI passes. Historical
baseline reports and the mutation-phase API comparison report are unavailable.

### Detection Evidence

Both UI tests detected the incorrect recipient:

- Expected: Kristian Bradtke
- Actual: Ted Parisian
- Assertion: `tests/ui/transaction-history.spec.ts:51`

The assertion was scoped to the uniquely identified
transaction row.

[HIST-001](../tests/ui/transaction-history.spec.ts#L54) detected the defect at its transaction
record verification.

[HIST-002](../tests/ui/transaction-history.spec.ts#L130) detected the defect before page refresh.

The original failure captures are not embedded
because they include unnecessary local filesystem
paths.

[API-PAY-002](../tests/api/payment.spec.ts#L177) passed during the mutation and verified
the persisted recipient identity. Its mutation-phase
report was later overwritten.

The retained recovery capture shows both UI tests passing twice. Two restored
[API-PAY-002](../tests/api/payment.spec.ts#L177) passes were reported during the experiment.
![Transaction history tests pass after restoration](evidence/MUT-002-recovery.png)

### Reproduction

Execute the following commands during each
experiment phase:

```cmd
npx playwright test tests/ui/transaction-history.spec.ts --project=chromium --grep "HIST-001|HIST-002" --workers=1 --retries=0 --repeat-each=2
npx playwright test tests/api/payment.spec.ts --project=api --grep "API-PAY-002" --workers=1 --retries=0 --repeat-each=2
```

Perform a full application restart after introducing
and removing the mutation.

### Conclusion

The existing integration tests detect incorrect
frontend transaction information even when
backend transaction persistence remains correct.

The experiment demonstrates why API response
validation should be complemented by UI-level
business data assertions.

### Limitations

- [HIST-002](../tests/ui/transaction-history.spec.ts#L130) failed before page refresh. Therefore,
  this mutation does not independently validate
  its post-refresh assertion.
- The mutated component is shared by transaction
  history and transaction detail views.
- [API-PAY-002](../tests/api/payment.spec.ts#L177) uses a separate test transaction,
  providing complementary backend evidence.
- Original baseline execution artifacts were not
  retained.
- Mutation failure details and UI recovery evidence
  were retained. The mutation-phase API comparison
  report was overwritten.

## Effectiveness Summary

| Mutation | Defect Category | Detecting Tests | Unaffected Comparison |
|---|---|---|---|
| [MUT-001](#mut-001--incorrect-sender-balance-deduction) | Backend financial integrity | [SEC-003](../tests/api/security.spec.ts#L190), [PAY-001](../tests/ui/payment.spec.ts#L14) | [API-PAY-001](../tests/api/payment.spec.ts#L141) |
| [MUT-002](#mut-002--incorrect-transaction-recipient-displayed) | Frontend data consistency | [HIST-001](../tests/ui/transaction-history.spec.ts#L54), [HIST-002](../tests/ui/transaction-history.spec.ts#L130) | [API-PAY-002](../tests/api/payment.spec.ts#L177) |

Both controlled application mutations were detected
by existing automated tests without changing their
assertions.

The comparison tests demonstrate differences in
individual test responsibilities and assertion
coverage.

Application source code was restored after each
experiment.

These results demonstrate effectiveness against
two selected business risks, rather than
comprehensive mutation coverage.
