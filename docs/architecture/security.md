# Security

This document describes how rmu-api-core authenticates and authorizes requests and protects secrets and sensitive data. It is intended for developers and security reviewers.

## Overview

The service exposes a REST API to the RMU Engine frontends and to the other RMU APIs, consumes Kafka events and calls rmu-api-users. Every REST operation needs a valid access token except `GET /v1/health`, an operational endpoint outside the contract. Requests pass through `helmet`, a request limit per client IP and, when `RMU_CORS_ORIGINS` is set, CORS for those origins only.

## Inbound authentication

REST requests carry an OAuth 2.0 bearer access token issued by the Keycloak realm of RMU. The service validates its RS256 signature against the JWKS of `RMU_IAM_JWK_URI`, its issuer (`RMU_IAM_ISSUER_URI`), its audience (`RMU_IAM_AUDIENCE`) and its expiry. The keys are cached.

Kafka events are not authenticated by the service: access to the broker is restricted by the network it runs in.

## Authorization

Permissions come from the `groups` claim of the token:

| Group | What it allows |
| --- | --- |
| `rmu-user` | Create entities, and change or delete the ones it owns. |
| `rmu-admin` | Everything, including the rulebook (`system`) entities and the catalogs without an owner. |
| `rmu-core-law` | Read the rule tables that come from the rulebook. |

A `public` entity is read by every authenticated user, and a `private` one by its owner and by administrators. A realm is also read by the friends it is shared with and by the members of the games played in it, and its races and enumerations follow the realm. Only the owner or an administrator changes or deletes an entity, and a `system` entity is changed only by an administrator. The checks live in the guard adapter of each module (`infrastructure/security`).

The contract declares the scopes `read` and `write`, but the service does not check scopes.

## Outbound credentials

Calls to rmu-api-users use a service token obtained from Keycloak with the client credentials flow (`RMU_IAM_TOKEN_URI`, `RMU_IAM_CLIENT_ID`, `RMU_IAM_CLIENT_SECRET`). The token is cached until it expires. The connections to MongoDB and Kafka use what their connection settings carry.

## Secrets management

| Secret | Store | Injection |
| --- | --- | --- |
| `RMU_IAM_CLIENT_SECRET` | Environment of the deployment | Environment variable at start-up |
| `RMU_MONGO_CORE_URI` | Environment of the deployment | Environment variable at start-up |

No rotation procedure is defined.

## Sensitive data

The service stores the Keycloak id of the owner of each entity and, in the shares of a realm, the id and the display name of the users it is shared with. It stores no email addresses, passwords or payment data. Error responses carry a stable code and a message, never a stack trace.

## API security profile

Frontend-to-backend for the RMU Engine frontends, which sign in with Authorization Code and PKCE, and backend-to-backend for the calls between RMU APIs. No exceptions are recorded.
