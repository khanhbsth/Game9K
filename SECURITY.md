# Security Policy

## Supported scope

GAME9K is currently a specification and prototype repository, not a deployed production service. The API, Admin CMS, and Game SDK are reference implementations and must not be treated as production-ready.

Security reports are welcome for code and configuration in this repository, especially authentication, authorization, launch-ticket handling, game-event validation, data access, and CI workflows.

## Reporting a vulnerability

Please use GitHub's **Report a vulnerability** feature in the repository's Security tab to submit a private vulnerability report. Do not open a public issue for an unpatched vulnerability.

Include:
- The affected path, component, and commit or branch.
- A concise description of the impact and preconditions.
- Reproduction steps or a minimal proof of concept.
- Any suggested mitigation, if known.

Do not include real user data, credentials, access tokens, or production secrets in a report.

## Response expectations

The maintainers will acknowledge reports as soon as practical, assess severity and reproducibility, and coordinate a fix and disclosure timeline with the reporter. No fixed response-time SLA is currently offered.

## Safe-h harbor

Please make a good-faith effort to avoid privacy violations, data destruction, service disruption, and access to data that does not belong to you. Stop testing and report immediately if you encounter sensitive data.
