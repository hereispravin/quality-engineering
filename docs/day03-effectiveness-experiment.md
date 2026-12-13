
## Follow-up: Data-driven regression coverage

The original three unit tests were refactored into
six data-driven tests using an independent dataset.

### Objective

Verify that refactoring preserves defect detection.

### Controlled mutation

Replace subtraction with addition in utils/money.ts.

### Expected experimental results

| Execution | Passed | Failed |
|---|---:|---:|
| Baseline | 6 | 0 |
| Mutated implementation | 1 | 5 |
| Restored implementation | 6 | 0 |

### Actual results

Matching Expected Results.

### Analysis

The zero-value test cannot distinguish addition from
subtraction because both operations produce the same
result when the payment amount is zero.

This is not a weakness in the assertion.

Different test scenarios detect different defects.

### Measurement

One mutation was introduced.

If the mutation is detected by at least one test
for the intended reason, the suite has detected it.

The percentage of failing tests is not equivalent
to the mutation detection rate.
