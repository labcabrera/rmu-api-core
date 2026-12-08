import { ValidationError } from '../../../shared/domain/errors/errors.js';

/**
 * One row of the table a warband rolls its random flaws on (workspace spec 117). The chance of a row is its weight
 * over the sum of the weights of the table.
 */
export interface WarbandFlawRow {
  /** A flaw of the trait catalog. */
  traitId: string;
  weight: number;
  /** Only for a tier based flaw: the highest tier that may be rolled. */
  maxTier?: number;
  /** Only for a flaw with a specialization, which the row fixes. */
  specialization?: string;
}

/** What the table checks of a trait of the catalog. */
export interface WarbandFlawCatalogEntry {
  id: string;
  isTalent: boolean;
  isTierBased: boolean;
  maxTier?: number | null;
  specialization?: string | null;
}

export const WARBAND_FLAW_MAX_ROWS = 300;
export const WARBAND_FLAW_MAX_WEIGHT = 100;
export const INVALID_WARBAND_FLAW_TABLE = 'invalid-warband-flaw-table';

const invalid = (message: string) => new ValidationError(message, INVALID_WARBAND_FLAW_TABLE);

const hasSpecialization = (entry: WarbandFlawCatalogEntry) => !!entry.specialization && entry.specialization !== 'none';

/**
 * The rows as they are stored, or `invalid-warband-flaw-table`: every row names a flaw of the catalog, with a weight
 * of 1 to 100, a highest tier within the ones of the flaw (the highest of the catalog when missing) and the
 * specialization the flaw asks for. A flaw is repeated only with another specialization.
 */
export function checkWarbandFlawTable(rows: WarbandFlawRow[], catalog: Map<string, WarbandFlawCatalogEntry>): WarbandFlawRow[] {
  if (rows.length > WARBAND_FLAW_MAX_ROWS) throw invalid(`A warband flaw table has at most ${WARBAND_FLAW_MAX_ROWS} rows`);
  const seen = new Set<string>();
  return rows.map(row => {
    const entry = catalog.get(row.traitId);
    if (!entry || entry.isTalent) throw invalid(`${row.traitId} is not a flaw of the catalog`);
    if (!Number.isInteger(row.weight) || row.weight < 1 || row.weight > WARBAND_FLAW_MAX_WEIGHT) {
      throw invalid(`The weight of ${row.traitId} is an integer from 1 to ${WARBAND_FLAW_MAX_WEIGHT}`);
    }
    const result: WarbandFlawRow = { traitId: row.traitId, weight: row.weight };
    if (entry.isTierBased) {
      const highest = entry.maxTier ?? undefined;
      const maxTier = row.maxTier ?? highest ?? 1;
      if (!Number.isInteger(maxTier) || maxTier < 1 || (highest !== undefined && maxTier > highest)) {
        throw invalid(`The highest tier of ${row.traitId} is an integer from 1 to ${highest ?? 'its tiers'}`);
      }
      result.maxTier = maxTier;
    } else if (row.maxTier !== undefined && row.maxTier !== null) {
      throw invalid(`${row.traitId} has no tiers`);
    }
    const specialization = row.specialization?.trim() || undefined;
    if (hasSpecialization(entry) && !specialization) throw invalid(`${row.traitId} needs a specialization`);
    if (!hasSpecialization(entry) && specialization) throw invalid(`${row.traitId} takes no specialization`);
    if (specialization) result.specialization = specialization;
    const key = `${row.traitId}@${specialization ?? ''}`;
    if (seen.has(key)) throw invalid(`${row.traitId} is repeated in the table`);
    seen.add(key);
    return result;
  });
}
