import type { RealmTraitQueryPort } from '../../../src/modules/realms/application/ports/realm-trait-query.port.js';
import type { WarbandFlawCatalogEntry } from '../../../src/modules/realms/domain/value-objects/warband-flaw-table.vo.js';

/** The trait catalog the realms module reads (workspace spec 117), from a fixed list. */
export class FixedRealmTraits implements RealmTraitQueryPort {
  constructor(private readonly traits: WarbandFlawCatalogEntry[] = []) {}

  findTraits(ids: string[]): Promise<WarbandFlawCatalogEntry[]> {
    return Promise.resolve(this.traits.filter(trait => ids.includes(trait.id)));
  }
}
