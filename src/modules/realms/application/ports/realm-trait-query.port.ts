import type { WarbandFlawCatalogEntry } from '../../domain/value-objects/warband-flaw-table.vo.js';

export const REALM_TRAIT_QUERY = Symbol('RealmTraitQueryPort');

/**
 * What the realms module reads of the trait catalog to check the warband flaw table of a realm (workspace spec 117).
 * The adapter reads the `traits` collection directly, without depending on the traits module code.
 */
export interface RealmTraitQueryPort {
  /** The traits of the catalog with those ids; the missing ones are left out. */
  findTraits(ids: string[]): Promise<WarbandFlawCatalogEntry[]>;
}
