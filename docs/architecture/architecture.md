# Architecture

This document describes how rmu-api-core is built: its architectural style, components, technology and dependencies. It is intended for developers and architects working on or reviewing the service.

## Overview

rmu-api-core serves the catalogs every RMU Engine application shares: realms, races, professions, cultures, skills and their categories, traits, enumerations and fighting styles. It also serves the rule tables and calculations of maneuvers, resistance rolls, healing, poisons and psychology. Users create their own realms and catalog entries, and the rulebook entries are maintained by administrators.

## Architectural style

The service follows hexagonal architecture with CQRS. Each feature is a module under `src/modules/<feature>/` with four layers:

- `domain`: aggregates, catalog entities, value objects, domain services and events. It imports nothing from the other layers.
- `application`: commands, queries and their handlers under `cqrs/`, and the ports the handlers depend on under `ports/`.
- `infrastructure`: adapters of the ports, such as Mongo repositories, access guards and the client of another API.
- `interfaces`: REST controllers with their DTOs under `http/`, and Kafka consumers under `messaging/`.

Dependencies point inwards. Ports are interfaces with a `Symbol` token exported next to them, and each module binds the token to its adapter. Modules do not call each other's commands: they react to each other's events through Kafka, like any other service.

A module only gets every layer when its data can change. `armor-types` and `character-sizes` are fixed catalogs served from memory, and `resistance-rolls` and `maneuvers` are calculations, so they have no aggregates, persistence or events.

`src/modules/shared/` holds what every module uses: the base aggregate and repository, the domain event publisher, RSQL search, the JWT strategy and guards, and the error filter.

## Context

![C4 context](../diagrams/c4-context.svg)

Source: [c4-context.puml](../diagrams/c4-context.puml). Players and game masters use the RMU Engine frontends, which call this API through the gateway. The other RMU APIs read the catalogs and rule tables. The service stores its data in MongoDB, validates tokens issued by Keycloak, asks rmu-api-users about friendships and exchanges events through Kafka.

## Components

![C4 components](../diagrams/c4-component.svg)

Source: [c4-component.puml](../diagrams/c4-component.puml). The main aggregates are in [class-diagram.puml](../diagrams/class-diagram.puml).

| Component | Responsibility |
| --- | --- |
| REST controllers | Expose the operations of the [OpenAPI contract](../apis/provided/rmu-api-core-v1.yaml), validate requests and map results to response DTOs. |
| Authentication and guards | Validate access tokens and check read and write access to each entity. |
| Command and query handlers | Run the use cases of each catalog module. |
| Domain model | Aggregates, catalog entities and rule calculations. |
| Repository adapters | Load and save aggregates in MongoDB with a version check. |
| Domain event publisher | Publishes the events of the aggregates to Kafka. |
| Event consumers | Keep races and the realm copies of games, shares and user names in step with other services. |
| Friendship client | Asks rmu-api-users whether two users are friends. |

## Technology stack

| Technology | Version | Purpose |
| --- | --- | --- |
| Node.js | 24 | Runtime. |
| TypeScript | 6 | Language, as ES modules. |
| NestJS | 12 | Application framework, with its CQRS, microservices, Swagger, Terminus and throttler modules. |
| Mongoose | 9 | MongoDB object modelling. |
| kafkajs | 2 | Kafka producer and consumer. |
| Passport JWT and jwks-rsa | 4 | Access token validation. |
| Joi | 18 | Validation of the environment at start-up. |
| SWC | 1 | Build, without type checking. |
| Vitest | 5 | Unit and end-to-end tests. |
| pnpm | 10 | Package manager. |

## External dependencies

| Dependency | Type | Purpose | Reference |
| --- | --- | --- | --- |
| MongoDB | Database | Stores catalogs and rule tables. | [Persistence](persistence.md) |
| Kafka | Broker | Publishes catalog events and receives the events of other services. | [Messaging](messaging.md) |
| Keycloak | Identity provider | Issues the access tokens the service validates and its own service token. | [Security](security.md) |
| rmu-api-users | REST API | Tells whether two users are friends, before a realm is shared. | [Integrations](integrations.md) |

## Related decisions

Not applicable. The project has no architectural decision records under `docs/adr/` yet.
