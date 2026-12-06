# Persistence

This document describes how rmu-api-core stores its data. It is intended for developers and for whoever administers the database.

## Database

MongoDB, reached through Mongoose with the connection string of `RMU_MONGO_CORE_URI`. Locally it is the `rmu-mongo` container started from rmu-platform. The end-to-end tests use an in-memory server.

## Schema ownership

The service owns the `rmu-core` database. No other application reads or writes it: the other RMU APIs get this data through the REST API and its events.

## Data model

One collection per catalog, named after its resource. Stored aggregates carry `id`, `owner`, `version`, `createdAt` and `updatedAt`, and most of them `accessType` (`public` or `private`) and `entitySource` (`system` for rulebook entries, `user` otherwise). The main aggregates are in [class-diagram.puml](../diagrams/class-diagram.puml).

| Collection | Content |
| --- | --- |
| `realms` | Game worlds, with their shares and the games played in them. |
| `races` | Races of a realm. |
| `cultures` | Cultures. |
| `professions` | Professions. |
| `skills` | Skills. |
| `skill-categories` | Skill categories. |
| `skill-difficulties` | Example difficulties of each skill. |
| `traits` | Talents and flaws. |
| `enumerations` | Lists of values, global or of a realm. |
| `effect-types` | Types of effect. |
| `fighting-styles` | Fighting styles. |
| `maneuver-modifiers` | Modifiers of maneuvers. |
| `maneuver-tables` | Result tables of maneuvers. |
| `healing-tables` | Healing tables, one document. |
| `poison-tables` | Poison tables. |
| `psychology-tables` | Fear and morale tables, one document. |

Writes use optimistic concurrency: an update is applied only while the stored `version` is still the one that was loaded, and each write adds one to it.

The numbers of the rulebook tables are not in this repository. They are imported by hand into each environment, and the endpoints that serve them answer `404` until then.

## Migrations

The service runs no migrations at start-up. Mongoose creates the collections and indexes it declares. Changes to stored documents are scripts kept in rmu-platform and applied with its `make mongo-migrate`, which records the ones already run.

## Data retention

Data is kept until its owner or an administrator deletes it. Deleting a realm also deletes its races. There is no scheduled purge.
