# GAME9K

Game Education + Game Loyalty + Game Funding ecosystem.

This repository contains the current product specifications, technical blueprints, prototypes, API/database contracts and developer handoff assets.

## Repository map

- `docs/` — Product, technical, UI screen, sprint, backlog, MVP build plan and source review documents.
- `prototype/` — Product prototype (`index.html`), interactive Admin CMS HTML and its JavaScript source.
- `reference/` — Baseline OpenAPI, SQL schema and reference DOCX documents.
- `migrations/` — PostgreSQL schema and additive integrity hardening migrations.
- `sdk/` — TypeScript browser Game SDK and integration example.

## Prototype preview

The prototypes are published to GitHub Pages from `main` by [`.github/workflows/static.yml`](.github/workflows/static.yml): <https://khanhbsth.github.io/Game9K/>.

Only the contents of `prototype/` are published. The site root opens the product prototype (`prototype/index.html`); the Admin CMS prototype opens from its Admin menu. Both run on local mock data in the browser and are not deployed production services.

## Start here

1. [Product Blueprint](docs/PRODUCT_BLUEPRINT.md)
2. [Technical Blueprint](docs/TECHNICAL_BLUEPRINT.md)
3. [UI/UX Screen Specification](docs/GAME9K_UI_Screen_Spec_v1.0.md)
4. [Sprint Sequence](docs/GAME9K_Sprint_Sequence_v1.0.md)
5. [Product Backlog (34 stories)](docs/GAME9K_Backlog_v1.0.csv)
6. [MVP Build Plan](docs/GAME9K_MVP_Build_Plan_v1.0.md)
7. [Source Review Notes](docs/GAME9K_Source_Review_Notes_main.md)
8. [Developer Execution Package](docs/DEVELOPER_EXECUTION.md)

## Important scope and safety boundary

Launchpad currently supports curated project/version/milestone information and explicit non-binding interest registration only. Financial execution, payment collection, token issuance, investment commitments and disbursement remain disabled pending a separately approved legal, commercial, security and operational design.

The Admin CMS and Game SDK are reference implementations/prototypes. They are not production-ready services. UI role labels are not authorization; production authorization and separation of duties must be enforced by the backend.

## Status

Specification and prototype repository with implementation planning. Not a deployed production service.