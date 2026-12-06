# Messaging

This document describes the Kafka topics rmu-api-core produces and consumes. It is intended for developers of the service and of the services that exchange events with it.

## Overview

The service publishes an event whenever one of its aggregates is created, updated or deleted, and reads the events of realms, strategic games, friendships and users to keep its own data in step. There is no AsyncAPI contract for these topics yet.

Every event is JSON with the same envelope: `eventType`, `eventVersion`, `eventTime`, `producer` (the value of `RMU_KAFKA_CLIENT_ID`) and `data` with the state of the entity.

## Produced topics

Topic names are `internal.rmu-core.<aggregate>.<event>.v1`, where the event is `created`, `updated` or `deleted`.

| Topic | Key | Schema | Contract |
| --- | --- | --- | --- |
| `internal.rmu-core.realm.{created,updated,deleted}.v1` | None | JSON, the realm | None |
| `internal.rmu-core.race.{created,updated,deleted}.v1` | None | JSON, the race | None |
| `internal.rmu-core.culture.{created,updated,deleted}.v1` | None | JSON, the culture | None |
| `internal.rmu-core.profession.{created,updated,deleted}.v1` | None | JSON, the profession | None |
| `internal.rmu-core.trait.{created,updated,deleted}.v1` | None | JSON, the trait | None |

## Consumed topics

The consumer group is `RMU_KAFKA_CONSUMER_GROUP_ID`, `rmu-api-core-consumer` by default.

| Topic | Consumer group | Schema | Purpose |
| --- | --- | --- | --- |
| `internal.rmu-core.realm.updated.v1` | `rmu-api-core-consumer` | JSON | Copies the changes of a realm to its races. |
| `internal.rmu-core.realm.deleted.v1` | `rmu-api-core-consumer` | JSON | Deletes the races of a deleted realm. |
| `internal.rmu-strategic.game.{created,updated,deleted}.v1` | `rmu-api-core-consumer` | JSON | Keeps the games of each realm, which decide who reads it. |
| `internal.rmu-users.friendship.{updated,deleted}.v1` | `rmu-api-core-consumer` | JSON | Revokes the realm shares between two users who stop being friends. |
| `internal.rmu-users.user.updated.v1` | `rmu-api-core-consumer` | JSON | Renames a user in the realm shares that copy its name. |

## Delivery and ordering

The producer waits for the acknowledgement of every in-sync replica (`acks=-1`) and retries five times. The events of one request are sent one at a time, in the order they happened. Messages have no key. The producer chooses the partition itself, from a hash of the entity id over `RMU_KAFKA_DEFAULT_PARTITIONS`, so the events of one entity keep their order.

Events are published after the change is saved, outside any transaction. A publication that still fails after the retries is logged as lost and the request succeeds, so a consumer can miss an event.

## Error handling

The service defines no dead letter topics and no retry topics. A consumer that fails logs the error and throws it again, so the message is not acknowledged and Kafka delivers it again.
