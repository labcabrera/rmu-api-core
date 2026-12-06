# Integrations

This document describes the external APIs rmu-api-core consumes. It is intended for developers of the service and of the APIs it calls.

## Overview

rmu-api-core calls one other API, rmu-api-users, with a synchronous REST call. Before a realm is shared with another user, the service asks whether that user is an accepted friend of the owner. The call carries the service token obtained from Keycloak with client credentials and has a timeout of `RMU_HTTP_TIMEOUT_MS`. A missing friendship is a normal answer. Any other failure is returned to the caller as a `502` or a `504`, so a realm is never shared on a guess.

The adapter is `src/modules/realms/infrastructure/api-clients/api.friendship.adapter.ts`, behind the `FriendshipPort` of the realms module.

## Consumed APIs

| API | Purpose | Owner | Contract |
| --- | --- | --- | --- |
| rmu-api-users | Reads the friendship between two users (`GET /friendships/between/{a}/{b}`). | RMU Engine | Not copied to `docs/apis/consumed/`. It is served by rmu-api-users at `/api-spec`. |
