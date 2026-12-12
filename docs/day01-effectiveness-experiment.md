
# Experiment EXP-001: Heading Validation

## Objective

Verify that an automated test can detect a controlled
violation of a defined requirement.

## Requirement

The page must display the heading "Quality Engineering".

## Test

tests/framework-health.spec.ts

## Baseline behaviour

The page displays the correct heading.

Result: Pending verification.

## Controlled defect

Replace the heading with "Quality Application",
without modifying the assertion.

Result: Pending verification.

## Restored behaviour

Restore the original heading.

Result: Pending verification.

## Conclusion

To be completed after execution.

## Limitations

This is an introductory learning experiment using
HTML embedded inside a test.

It is not a production application defect or a
formal application mutation experiment.

Future experiments will introduce defects into
application code independently of test code.
