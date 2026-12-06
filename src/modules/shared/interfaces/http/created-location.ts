import {
  applyDecorators,
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
  type Type,
  UseInterceptors,
} from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants.js';
import { ApiCreatedResponse } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { type Observable, tap } from 'rxjs';

/**
 * The reference that takes from the path of a request to another path of the API, as RFC 3986 resolves it:
 * from `/v1/races` to `/v1/races/elf` it is `races/elf`. The gateway serves the API under a prefix it strips, so a
 * path starting with `/` would point outside the API.
 */
export function relativeReference(from: string, to: string): string {
  const base = from.split('/').slice(0, -1);
  const target = to.split('/');
  let common = 0;
  while (common < base.length && common < target.length - 1 && base[common] === target[common]) common++;
  return [...base.slice(common).map(() => '..'), ...target.slice(common)].join('/');
}

/** Sends `Location` with the address of the entity a request has created: the collection of its controller and its id. */
@Injectable()
export class CreatedLocationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      tap(body => {
        const id = (body as { id?: unknown } | undefined)?.id;
        if (typeof id !== 'string' || id === '') return;
        const http = context.switchToHttp();
        const collection = String(Reflect.getMetadata(PATH_METADATA, context.getClass()) ?? '').replace(/^\/|\/$/g, '');
        const target = `/${collection}/${encodeURIComponent(id)}`;
        http.getResponse<Response>().setHeader('Location', relativeReference(http.getRequest<Request>().path, target));
      }),
    );
  }
}

/** Documents the 201 of an endpoint that creates an entity and sends its `Location`. */
export function ApiCreated(type: Type<unknown>, description = 'Created') {
  return applyDecorators(
    ApiCreatedResponse({
      type,
      description,
      headers: {
        Location: {
          description: 'Address of the new entity, as a reference relative to the address of the request',
          schema: { type: 'string', examples: ['races/elf'] },
        },
      },
    }),
    UseInterceptors(CreatedLocationInterceptor),
  );
}
