# Dependency audit — 3 December 2026

Scope: repository `package-lock.json`, checked with `npm ci` and `npm audit` using the npm advisory database available on that date. This is a snapshot, not a guarantee about other environments or future advisories.

## Findings

- `npm audit`: 18 moderate entries, no high or critical entries. The entries include transitive dependants, not 18 independent vulnerabilities.
- `npm audit --omit=dev`: zero reported vulnerabilities. This does not cover deployment configuration, application vulnerabilities, or dependencies outside npm.
- The reported paths are under the API's development/test tooling: Jest and ts-jest, via `glob`, `minimatch`, and `test-exclude`. The identified advisories are [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4). These describe resource exhaustion or pattern-matching issues; impact depends on whether untrusted patterns reach the tooling.
- npm's proposed remediation includes a major dependency change, and the suggested Jest version is lower than the currently installed version. It was **not** applied automatically. Forcing an unrelated major transitive override without compatibility testing could break tests or introduce other issues.

## Follow-up

Re-run `npm audit` as upstream releases change. Review compatible updates to Jest, ts-jest and their transitive glob dependencies; test the API suite and coverage collection before accepting any major upgrades or overrides. Avoid passing untrusted glob patterns to development tooling. Record the versions, test results and any remaining advisories when updating the lockfile.
