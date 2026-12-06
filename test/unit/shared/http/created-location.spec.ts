import { Controller } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CreatedLocationInterceptor, relativeReference } from '../../../../src/modules/shared/interfaces/http/created-location.js';

@Controller('v1/races')
class RacesController {}

async function locationOf(path: string, body: unknown): Promise<string | undefined> {
  const setHeader = vi.fn();
  const context = {
    getClass: () => RacesController,
    switchToHttp: () => ({ getRequest: () => ({ path }), getResponse: () => ({ setHeader }) }),
  } as unknown as ExecutionContext;
  await lastValueFrom(new CreatedLocationInterceptor().intercept(context, { handle: () => of(body) }));
  return setHeader.mock.calls[0]?.[1] as string | undefined;
}

describe('relativeReference', () => {
  it('goes from a collection to one of its entities', () => {
    expect(relativeReference('/v1/races', '/v1/races/elf')).toBe('races/elf');
  });

  it('goes up from an action of another entity', () => {
    expect(relativeReference('/v1/races/elf/copy', '/v1/races/elf-2')).toBe('../elf-2');
  });

  it('resolves to the target whatever prefix the gateway adds', () => {
    for (const [from, to] of [
      ['/v1/races', '/v1/races/elf'],
      ['/v1/races/elf/copy', '/v1/races/elf-2'],
      ['/v1/realms', '/v1/realms/a b'],
    ]) {
      const resolved = new URL(relativeReference(from, to), `http://localhost/api/core${from}`);
      expect(resolved.pathname).toBe(encodeURI(`/api/core${to}`));
    }
  });
});

describe('CreatedLocationInterceptor', () => {
  it('sends the address of the created entity', async () => {
    expect(await locationOf('/v1/races', { id: 'elf' })).toBe('races/elf');
    expect(await locationOf('/v1/races/elf/copy', { id: 'elf-2' })).toBe('../elf-2');
  });

  it('encodes the id', async () => {
    expect(await locationOf('/v1/races', { id: 'a/b' })).toBe('races/a%2Fb');
  });

  it('sends nothing when the response has no id', async () => {
    expect(await locationOf('/v1/races', {})).toBeUndefined();
    expect(await locationOf('/v1/races', undefined)).toBeUndefined();
  });
});
