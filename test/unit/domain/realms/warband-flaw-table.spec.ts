import { describe, expect, it } from 'vitest';
import {
  checkWarbandFlawTable,
  INVALID_WARBAND_FLAW_TABLE,
  type WarbandFlawCatalogEntry,
  type WarbandFlawRow,
} from '../../../../src/modules/realms/domain/value-objects/warband-flaw-table.vo.js';
import { UpdateRealmHandler } from '../../../../src/modules/realms/application/cqrs/handlers/update-realm.handler.js';
import { UpdateRealmCommand } from '../../../../src/modules/realms/application/cqrs/commands/update-realm.command.js';
import { RealmGuardAdapter } from '../../../../src/modules/realms/infrastructure/security/realm-guard.adapter.js';
import { Realm } from '../../../../src/modules/realms/domain/aggregates/realm.js';
import { InMemoryRealmRepository } from '../../support/in-memory-realm.repository.js';
import { RecordingEventPublisher } from '../../support/recording-event-publisher.js';
import { FixedRealmTraits } from '../../support/fixed-realm-traits.js';
import { OWNER } from '../../support/users.js';

const TRAITS: WarbandFlawCatalogEntry[] = [
  { id: 'heavy-sleeper', isTalent: false, isTierBased: false, maxTier: null, specialization: null },
  { id: 'poor-vision', isTalent: false, isTierBased: true, maxTier: 3, specialization: null },
  { id: 'phobia', isTalent: false, isTierBased: false, maxTier: null, specialization: 'text' },
  { id: 'quick-draw', isTalent: true, isTierBased: false, maxTier: null, specialization: null },
];
const catalog = new Map(TRAITS.map(trait => [trait.id, trait]));
const check = (rows: WarbandFlawRow[]) => checkWarbandFlawTable(rows, catalog);
const invalid = { code: INVALID_WARBAND_FLAW_TABLE };

describe('checkWarbandFlawTable (workspace spec 117)', () => {
  it('keeps the rows, giving a tier based flaw the highest tier of the catalog when none is sent', () => {
    expect(
      check([
        { traitId: 'heavy-sleeper', weight: 6 },
        { traitId: 'poor-vision', weight: 3 },
      ]),
    ).toEqual([
      { traitId: 'heavy-sleeper', weight: 6 },
      { traitId: 'poor-vision', weight: 3, maxTier: 3 },
    ]);
    expect(check([{ traitId: 'poor-vision', weight: 1, maxTier: 2 }])).toEqual([{ traitId: 'poor-vision', weight: 1, maxTier: 2 }]);
  });

  it('repeats a flaw only with another specialization', () => {
    expect(
      check([
        { traitId: 'phobia', weight: 1, specialization: 'spiders' },
        { traitId: 'phobia', weight: 1, specialization: ' fire ' },
      ]),
    ).toEqual([
      { traitId: 'phobia', weight: 1, specialization: 'spiders' },
      { traitId: 'phobia', weight: 1, specialization: 'fire' },
    ]);
    expect(() =>
      check([
        { traitId: 'phobia', weight: 1, specialization: 'spiders' },
        { traitId: 'phobia', weight: 2, specialization: 'spiders' },
      ]),
    ).toThrow(expect.objectContaining(invalid));
    expect(() =>
      check([
        { traitId: 'heavy-sleeper', weight: 1 },
        { traitId: 'heavy-sleeper', weight: 2 },
      ]),
    ).toThrow(expect.objectContaining(invalid));
  });

  it.each<[string, WarbandFlawRow]>([
    ['a trait that is not in the catalog', { traitId: 'missing', weight: 1 }],
    ['a talent', { traitId: 'quick-draw', weight: 1 }],
    ['a weight of 0', { traitId: 'heavy-sleeper', weight: 0 }],
    ['a weight with decimals', { traitId: 'heavy-sleeper', weight: 1.5 }],
    ['a weight over the limit', { traitId: 'heavy-sleeper', weight: 101 }],
    ['a tier over the ones of the flaw', { traitId: 'poor-vision', weight: 1, maxTier: 4 }],
    ['a tier in a flaw without tiers', { traitId: 'heavy-sleeper', weight: 1, maxTier: 1 }],
    ['a flaw without the specialization it needs', { traitId: 'phobia', weight: 1 }],
    ['a specialization in a flaw that takes none', { traitId: 'heavy-sleeper', weight: 1, specialization: 'x' }],
  ])('rejects %s', (_, row) => {
    expect(() => check([row])).toThrow(expect.objectContaining(invalid));
  });
});

describe('UpdateRealmHandler with a warband flaw table (workspace spec 117)', () => {
  const stored = () =>
    Realm.fromProps({
      id: 'realm-1',
      name: 'Middle-earth',
      magicPresence: 'limited',
      owner: OWNER.id,
      entitySource: 'user',
      accessType: 'private',
      generic: false,
      shares: [],
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  const command = (rows: WarbandFlawRow[] | undefined) =>
    new UpdateRealmCommand(
      'realm-1',
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      OWNER.id,
      [...OWNER.roles],
      undefined,
      undefined,
      undefined,
      rows,
    );
  const build = () => {
    const realms = new InMemoryRealmRepository(stored());
    const events = new RecordingEventPublisher();
    return { events, handler: new UpdateRealmHandler(realms, new RealmGuardAdapter(), events, new FixedRealmTraits(TRAITS)) };
  };

  it('reads a realm stored without a table as an empty one', () => {
    expect(stored().warbandFlawTable).toEqual([]);
  });

  it('stores the table checked against the catalog, and removes it with an empty list', async () => {
    const { handler, events } = build();
    const updated = await handler.execute(command([{ traitId: 'poor-vision', weight: 3 }]));
    expect(updated.warbandFlawTable).toEqual([{ traitId: 'poor-vision', weight: 3, maxTier: 3 }]);
    // The same table again is not a change
    await handler.execute(command([{ traitId: 'poor-vision', weight: 3, maxTier: 3 }]));
    // Leaving it out keeps it
    expect((await handler.execute(command(undefined))).warbandFlawTable).toHaveLength(1);
    expect(events.topics).toEqual(['realm.updated']);
    expect((await handler.execute(command([]))).warbandFlawTable).toEqual([]);
  });

  it('rejects a table with a row that is not a flaw of the catalog', async () => {
    const { handler, events } = build();
    await expect(handler.execute(command([{ traitId: 'quick-draw', weight: 1 }]))).rejects.toMatchObject(invalid);
    expect(events.topics).toEqual([]);
  });
});
