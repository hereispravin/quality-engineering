const fs = require('node:fs');

// The workflow passes the ignored Playwright JSON report explicitly.
const reportPath = process.argv[2] || 'test-results/ci-results.json';

function stop(message) {
    console.error(`CI results validation failed: ${message}`);
    process.exit(1);
}

function isObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

if (!fs.existsSync(reportPath)) {
    stop('the Playwright JSON report is missing');
}

let report;
try {
    report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
} catch {
    stop('the Playwright JSON report is not valid JSON');
}

if (
    !isObject(report) ||
    !isObject(report.config) ||
    !isObject(report.stats) ||
    !Array.isArray(report.suites) ||
    !Array.isArray(report.errors)
) {
    stop('the Playwright JSON report has an unexpected structure');
}

const countNames = ['expected', 'unexpected', 'flaky', 'skipped'];
// Validate aggregate fields before using them so malformed reports fail safely.
for (const name of countNames) {
    const value = report.stats[name];
    if (!Number.isInteger(value) || value < 0) {
        stop(`the aggregate ${name} count is invalid`);
    }
}

const recordedCounts = Object.fromEntries(
    countNames.map(name => [name, 0])
);
let recordedTests = 0;

// Projects and repeat executions are separate test records. Retry attempts stay
// inside one record's results array and must not increase the test count.
function countTestRecords(suites) {
    for (const suite of suites) {
        if (
            !isObject(suite) ||
            !Array.isArray(suite.specs) ||
            (suite.suites !== undefined && !Array.isArray(suite.suites))
        ) {
            stop('the Playwright JSON report has an unexpected suite structure');
        }

        for (const spec of suite.specs) {
            if (!isObject(spec) || !Array.isArray(spec.tests)) {
                stop('the Playwright JSON report has an unexpected spec structure');
            }

            for (const test of spec.tests) {
                if (
                    !isObject(test) ||
                    !Array.isArray(test.results) ||
                    !countNames.includes(test.status)
                ) {
                    stop('the Playwright JSON report has an unexpected test structure');
                }

                recordedTests += 1;
                recordedCounts[test.status] += 1;
            }
        }

        countTestRecords(suite.suites ?? []);
    }
}

countTestRecords(report.suites);

const aggregateTests = countNames.reduce(
    (total, name) => total + report.stats[name],
    0
);

if (recordedTests !== aggregateTests) {
    stop('test records do not match the aggregate test count');
}

for (const name of countNames) {
    if (recordedCounts[name] !== report.stats[name]) {
        stop(`test record statuses do not match the aggregate ${name} count`);
    }
}

const passed = report.stats.expected;
const failed = report.stats.unexpected;
const flaky = report.stats.flaky;
const skipped = report.stats.skipped;
const executed = passed + failed + flaky;

// Print counts only; never echo test errors, attachments or response data.
console.log(`Executed: ${executed}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Flaky: ${flaky}`);
console.log(`Skipped: ${skipped}`);

if (failed > 0 || report.errors.length > 0) {
    stop('unexpected test or reporter failures occurred');
}

if (flaky > 0) {
    stop('flaky tests occurred');
}

if (skipped > 0) {
    stop('tests were skipped');
}

if (executed === 0) {
    stop('no tests executed');
}
