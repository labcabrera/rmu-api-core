# Testing

This document describes how rmu-api-core is tested and how to run its test suites. It is intended for developers working on the service.

## Strategy

Unit tests cover the domain, the handlers and the shared module, without infrastructure. End-to-end tests start the whole application against an in-memory MongoDB and call it over HTTP, one file per resource, with real tokens checked against a local JWKS. Only the Kafka producer and rmu-api-users are replaced. A smoke script calls a running service.

## Test types

| Type | Scope | Location | Tooling |
| --- | --- | --- | --- |
| Unit | Domain, handlers and shared module | `test/unit/` | Vitest |
| End-to-end | The whole application over HTTP | `test/e2e/` | Vitest, supertest, mongodb-memory-server |
| Smoke | One endpoint of every controller of a running service | `scripts/smoke.sh` | curl |

## Running the tests

| Command | What it runs |
| --- | --- |
| `pnpm test` | Unit tests. |
| `pnpm test:e2e` | End-to-end tests. The first run downloads a `mongod` binary. |
| `pnpm test:cov` | Both suites with coverage. CI runs this. |
| `pnpm check` | Lint, type check, the SWC decorator check and the unit tests. |
| `make check` | `pnpm check` and the end-to-end tests. |
| `make test` | `make test-unit` and `make test-integration`, which run `pnpm test` and `pnpm test:e2e`. |
| `make test-coverage` | `pnpm test:cov`. |
| `pnpm openapi:check` | Fails when the committed OpenAPI contract differs from the one the code generates. |
| `pnpm openapi:lint` | Validates the committed OpenAPI contract with Spectral and the rules of `.spectral.yaml`. |
| `make test-smoke SMOKE_BASE_URL=<url>` | `scripts/smoke.sh` against a running service, with a service token. |

## Test data

Tests create their own data. Request bodies shared by the end-to-end files are in `test/e2e/support/fixtures.ts`. There is no `testdata/` directory.

## Quality criteria

Coverage of both suites together must stay at or above 95.5 % of lines, 95 % of statements, 97 % of functions and 89 % of branches (`vitest.config.ts`). The build fails on any test failure, on a lint or type error, and on a high or critical advisory in a production dependency.
